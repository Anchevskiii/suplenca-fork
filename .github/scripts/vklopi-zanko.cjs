const { spawnSync } = require('node:child_process')

function gh(argumenti, vhod) {
  const rezultat = spawnSync('gh', argumenti, { encoding: 'utf8', input: vhod, windowsHide: true })
  if (rezultat.error) throw rezultat.error
  if (rezultat.status !== 0) throw new Error(rezultat.stderr.trim() || 'Ukaz gh ni uspel.')
  return rezultat.stdout.trim()
}

const argumenti = process.argv.slice(2)
const povezan = argumenti.includes('--pullfrog')
const samodejno = argumenti.includes('--samodejno')
if (argumenti.some((argument) => !['--pullfrog', '--samodejno'].includes(argument)) || (samodejno && !povezan)) {
  throw new Error('Uporaba: node .github/scripts/vklopi-zanko.cjs [--pullfrog [--samodejno]]')
}

const repo = gh(['repo', 'view', '--json', 'nameWithOwner', '--jq', '.nameWithOwner'])
const api = `repos/${repo}`
// Obvezen status dodamo šele, ko ga lahko privzeta veja objavi.
try {
  gh(['api', `${api}/contents/.github/workflows/zanka-agenta.yml?ref=main`, '--jq', '.sha'])
} catch (napaka) {
  if (!napaka.message.includes('HTTP 404')) throw napaka
  console.error('Pred vklopom združi PR, ki doda zanka-agenta.yml v main.')
  process.exit(1)
}
const pravilo = JSON.parse(gh(['api', `${api}/rulesets`])).find((p) => p.name === 'main-pipeline')
if (!pravilo) throw new Error('Pravilo main-pipeline ni bilo najdeno.')
const { name, target, enforcement, bypass_actors, conditions, rules } = JSON.parse(
  gh(['api', `${api}/rulesets/${pravilo.id}`]),
)
const preverjanja = rules.find((r) => r.type === 'required_status_checks')?.parameters
if (enforcement !== 'active' || !conditions.ref_name.include.includes('refs/heads/main') || !preverjanja) {
  throw new Error('Najprej preveri aktivno zaščito main in obvezna preverjanja CI.')
}

const statusi = preverjanja.required_status_checks
if (!['lint', 'build', 'test'].every((ime) => statusi.some(({ context }) => context === ime))) {
  throw new Error('Najprej označi lint, build in test kot obvezna.')
}
const githubActions = statusi.find(({ context }) => context === 'test').integration_id
if (!githubActions) throw new Error('Preverjanje test mora biti vezano na GitHub Actions.')
if (!statusi.some(({ context }) => context === 'agent-policy')) statusi.push({ context: 'agent-policy', integration_id: githubActions })
if (!rules.some(({ type }) => type === 'merge_queue')) preverjanja.strict_required_status_checks_policy = true
gh(['api', '--method', 'PUT', `${api}/rulesets/${pravilo.id}`, '--input', '-'],
  JSON.stringify({ name, target, enforcement, bypass_actors, conditions, rules }))

if (povezan) gh(['variable', 'set', 'PULLFROG_ZANKA', '--body', 'true', '--repo', repo])
if (samodejno) gh(['variable', 'set', 'PULLFROG_SAMODEJNA_ZDRUZITEV', '--body', 'true', '--repo', repo])
console.log(`V ${repo} je agent-policy obvezen za združitev v main.`)
