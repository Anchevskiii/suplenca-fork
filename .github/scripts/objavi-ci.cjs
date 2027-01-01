const { constants, promises: fs } = require('node:fs')
const path = require('node:path')

async function preberiPorocilo(artefakt, datoteka, najvecBajtov) {
  const pot = path.join(process.env.MAPA_POROCIL, artefakt, datoteka)
  let podatki
  try {
    const osnova = await fs.realpath(process.env.MAPA_POROCIL)
    if (await fs.realpath(pot) !== path.join(osnova, artefakt, datoteka)) return ''
    podatki = await fs.open(pot, constants.O_RDONLY | constants.O_NOFOLLOW)
    const lastnosti = await podatki.stat()
    if (!lastnosti.isFile() || lastnosti.size > najvecBajtov) return ''
    return await podatki.readFile('utf8')
  } catch (napaka) {
    if (napaka.code === 'ENOENT') return ''
    throw napaka
  } finally {
    await podatki?.close()
  }
}

function odlomek(besedilo) {
  if (!besedilo.trim()) return ''
  const varno = besedilo.trim().slice(0, 3600).replace(/@/g, '＠').replace(/~{3,}/g, '')
  const konec = besedilo.trim().length > 3600 ? '\n…' : ''
  return `\n\n~~~~text\n${varno}${konec}\n~~~~`
}

async function povzetekTestov() {
  const porocilo = await preberiPorocilo('pr-porocilo-e2e', 'rezultati.json', 1024 * 1024)
  if (!porocilo) return ''
  let statistika
  try {
    statistika = JSON.parse(porocilo).stats
  } catch {
    return ' — neberljiv izpis Playwright'
  }
  const { expected, unexpected, skipped, flaky } = statistika || {}
  if (![expected, unexpected, skipped, flaky].every(Number.isSafeInteger)) return ''
  return ` — uspešni ${expected}, neuspešni ${unexpected}, preskočeni ${skipped}, nestalni ${flaky}`
}

module.exports = async function objavi({ github, context, core }) {
  const zagon = context.payload.workflow_run
  const repozitorij = context.repo
  if (!zagon.head_repository) return

  // Pri prispevkih iz forka seznam pull_requests v dogodku lahko manjka.
  const kandidati = zagon.pull_requests?.length
    ? await Promise.all(zagon.pull_requests.map(async ({ number }) => (
      await github.rest.pulls.get({ ...repozitorij, pull_number: number })
    ).data))
    : await github.paginate(github.rest.pulls.list, {
      ...repozitorij, base: 'main', head: `${zagon.head_repository.owner.login}:${zagon.head_branch}`, state: 'open',
    })
  const pr = kandidati.find((k) =>
    k.state === 'open' && k.base.ref === 'main' && k.head.sha === zagon.head_sha &&
    k.head.repo?.id === zagon.head_repository.id && k.head.ref === zagon.head_branch,
  )
  if (!pr) {
    core.info('Za zagon ni odprtega PR-ja z enakim commitom v main.')
    return
  }

  const opravila = await github.paginate(github.rest.actions.listJobsForWorkflowRun, {
    ...repozitorij, run_id: zagon.id, filter: 'latest',
  })
  const artefakti = await github.paginate(github.rest.actions.listWorkflowRunArtifacts, {
    ...repozitorij, run_id: zagon.id,
  })
  function povezava(ime, opis) {
    const artefakt = artefakti.find((a) => !a.expired && a.name === ime)
    return artefakt ? `[${opis}](${zagon.html_url}/artifacts/${artefakt.id})` : ''
  }
  function izid(ime) {
    return opravila.find((opravilo) => opravilo.name === ime)?.conclusion
  }

  const oznake = { success: 'uspešno', failure: 'neuspešno', cancelled: 'prekinjeno', skipped: 'preskočeno' }
  const oznaka = (ime) => oznake[izid(ime)] || 'brez rezultata'
  const e2e = 'E2E (Playwright)'
  const agent = 'Varnostni pregled agenta'
  const video = izid(e2e) === 'failure' ? povezava('e2e-video', 'Videoposnetki neuspelih testov') : ''
  const mega = odlomek(await preberiPorocilo('pr-porocilo-megalinter', 'megalinter-report.md', 64 * 1024))
  const pregled = odlomek(await preberiPorocilo('pr-porocilo-agent', 'agent-scan.txt', 128 * 1024))
  const povezavaAgenta = povezava('pr-porocilo-agent', 'Celoten izpis pregleda')
  const rezultatAgenta = izid(agent) === 'success' && !povezavaAgenta
    ? 'preskočeno, ker se konfiguracija ni spremenila'
    : oznaka(agent)

  const oznacevalec = '<!-- suplenca-ci-rezultati -->'
  const objava = [
    oznacevalec,
    `## Rezultati CI za \`${zagon.head_sha.slice(0, 7)}\``,
    `[Podrobnosti zagona](${zagon.html_url})`,
    [
      `**${e2e}** — ${oznaka(e2e)}${await povzetekTestov()}`,
      video,
      povezava('pr-porocilo-e2e', 'Rezultati testov'),
    ].filter(Boolean).join(' · '),
    [
      `**MegaLinter** — ${oznaka('MegaLinter')}`,
      povezava('megalinter-reports', 'Poročila linterjev in varnostnih pregledov'),
    ].filter(Boolean).join(' · ') + mega,
    [
      `**${agent}** — ${rezultatAgenta}`,
      povezavaAgenta,
    ].filter(Boolean).join(' · ') + pregled,
  ].join('\n\n')

  const obstojeci = (await github.paginate(github.rest.issues.listComments, {
    ...repozitorij, issue_number: pr.number,
  })).find((komentar) => komentar.user?.login === 'github-actions[bot]' && komentar.body?.startsWith(oznacevalec))
  const { data: aktualni } = await github.rest.pulls.get({ ...repozitorij, pull_number: pr.number })
  if (aktualni.state !== 'open' || aktualni.head.sha !== zagon.head_sha || aktualni.base.ref !== 'main') return

  if (obstojeci) {
    await github.rest.issues.updateComment({ ...repozitorij, comment_id: obstojeci.id, body: objava })
  } else {
    await github.rest.issues.createComment({ ...repozitorij, issue_number: pr.number, body: objava })
  }
}
