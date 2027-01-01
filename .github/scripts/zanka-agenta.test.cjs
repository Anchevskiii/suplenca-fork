const test = require('node:test')
const assert = require('node:assert/strict')
const { klasifikacija, politika, odloci, zapisi, naslednjiPopravek, opisRezultata, zakljuci } = require('./zanka-agenta.cjs')

const pr = {
  user: { login: 'pullfrog[bot]' }, head: { repo: { id: 1 } }, base: { repo: { id: 1 } },
  body: 'Opis\n\nCloses #9', labels: [], changed_files: 1, draft: false,
}
const majhen = { state: 'open', type: { name: 'Bug' }, labels: [{ name: 'size:small' }] }
const datoteke = [{ filename: 'frontend/src/Prijava.jsx' }]
const brezPotrditve = { potrjeno: false, zavrnjeno: false }

test('majhen Bug ali Task lahko napreduje samo po ločenem čistem pregledu', () => {
  for (const tip of ['Bug', 'Task']) {
    const pravila = politika(pr, { ...majhen, type: tip }, datoteke)
    assert.equal(pravila.samodejno, true)
    assert.equal(odloci(pr, pravila, brezPotrditve)[0], 'pending')
    assert.equal(odloci(pr, pravila, brezPotrditve, 'changes_required')[0], 'failure')
    assert.equal(odloci(pr, pravila, brezPotrditve, 'approve')[0], 'success')
    assert.equal(odloci(pr, pravila, { potrjeno: true, zavrnjeno: true }, 'approve')[0], 'pending')
  }
})

test('velikost mora biti določena z natanko eno oznako in odprtim issuejem', () => {
  assert.equal(klasifikacija({ ...majhen, labels: [] }), null)
  assert.equal(klasifikacija({ ...majhen, labels: [...majhen.labels, { name: 'size:large' }] }), null)
  assert.equal(klasifikacija({ ...majhen, state: 'closed' }), null)
  assert.equal(politika({ ...pr, body: 'Closes #9\nCloses #10' }, null, datoteke).clovek, true)
})

test('Feature, velik issue, predaja in občutljive poti zahtevajo človeško potrditev', () => {
  const primeri = [
    politika(pr, { ...majhen, type: 'Feature' }, datoteke),
    politika(pr, { ...majhen, labels: [{ name: 'size:large' }] }, datoteke),
    politika({ ...pr, labels: [{ name: 'needs-human' }] }, majhen, datoteke),
    politika(pr, majhen, [{ filename: '.github/workflows/ci-cd.yml' }]),
    politika(pr, majhen, [{ filename: 'docs/primer.md', previous_filename: '.mcp.json' }]),
    politika({ ...pr, changed_files: 2 }, majhen, datoteke),
  ]
  for (const pravila of primeri) {
    assert.equal(pravila.samodejno, false)
    assert.equal(odloci(pr, pravila, brezPotrditve, 'approve')[0], 'pending')
    assert.equal(odloci(pr, pravila, { potrjeno: true, zavrnjeno: false }, 'approve')[0], 'success')
  }
})

test('poskus popravka je zabeležen samo enkrat za SHA in omejen na dva', () => {
  const prvi = { vrsta: 'popravek', sha: 'a', poskus: 1 }
  const drugi = { vrsta: 'popravek', sha: 'b', poskus: 2 }
  assert.equal(naslednjiPopravek([], 'a'), 1)
  assert.equal(naslednjiPopravek([prvi], 'a'), null)
  assert.equal(naslednjiPopravek([prvi], 'b'), 2)
  assert.equal(naslednjiPopravek([prvi, drugi], 'c'), 0)
  const body = '<!-- suplenca-zanka ' + JSON.stringify(prvi) + ' -->'
  assert.deepEqual(zapisi([{ user: { login: 'prispevalec' }, body }]), [])
  assert.deepEqual(zapisi([{ user: { login: 'github-actions[bot]' }, body }]), [prvi])
})

test('odobritev s pripombami ali zahteva za spremembo brez ugotovitve ni veljaven izid', () => {
  const ocena = (verdict, findings) => JSON.stringify({ reviewed_sha: 'abc', verdict, summary: 'Povzetek', findings })
  assert.equal(opisRezultata(ocena('approve', []), 'abc').izid, 'approve')
  assert.equal(opisRezultata(ocena('changes_required', ['Problem']), 'abc').izid, 'changes_required')
  assert.throws(() => opisRezultata(ocena('approve', ['Problem']), 'abc'))
  assert.throws(() => opisRezultata(ocena('changes_required', []), 'abc'))
  assert.throws(() => opisRezultata(ocena('approve', []), 'drug commit'))
})

function preizkusZakljucka({ issue = majhen, zakljucek = 'success', zgodovina = [], reviews = [] } = {}) {
  const sha = 'a'.repeat(40)
  const repo = { owner: 'sola', repo: 'suplenca' }
  const dejanskiPr = {
    ...pr, number: 12, state: 'open', base: { ref: 'main', repo: { id: 1, full_name: 'sola/suplenca' } },
    head: { sha, ref: 'popravek', repo: { id: 1 } },
  }
  const klici = []
  const komentarji = zgodovina.map((zapis) => ({
    user: { login: 'github-actions[bot]' }, body: '<!-- suplenca-zanka ' + JSON.stringify(zapis) + ' -->',
  }))
  const github = {
    paginate: (fn, podatki) => fn(podatki),
    request: async () => ({ data: [{
      type: 'required_status_checks',
      parameters: {
        strict_required_status_checks_policy: true,
        required_status_checks: ['lint', 'build', 'test', 'agent-policy'].map((context) => ({ context })),
      },
    }] }),
    rest: {
      pulls: {
        get: async () => ({ data: dejanskiPr }),
        listFiles: async () => datoteke,
        listReviews: async () => reviews,
        merge: async (podatki) => {
          klici.push(['merge', podatki])
          return { data: { merged: true, sha: 'b'.repeat(40) } }
        },
      },
      issues: {
        get: async () => ({ data: issue }),
        listComments: async () => komentarji,
        createComment: async (podatki) => komentarji.push({ ...podatki, user: { login: 'github-actions[bot]' } }),
        addLabels: async (podatki) => klici.push(['labels', podatki]),
      },
      repos: {
        createCommitStatus: async (podatki) => klici.push(['status', podatki]),
        getCollaboratorPermissionLevel: async ({ username }) => ({ data: { permission: username === 'vzdrzevalec' ? 'write' : 'read' } }),
      },
      actions: {
        listWorkflowRuns: async () => ({ data: { workflow_runs: [{
          status: 'completed', conclusion: zakljucek, head_repository: { id: 1 }, head_branch: 'popravek',
          pull_requests: [{ number: 12 }],
        }] } }),
        createWorkflowDispatch: async (podatki) => klici.push(['dispatch', podatki]),
      },
    },
  }
  const podatki = {
    github, context: { repo, serverUrl: 'https://github.com', runId: 100 }, core: { warning() {} },
    number: dejanskiPr.number, sha, auto: true,
    rezultat: JSON.stringify({ reviewed_sha: sha, verdict: 'approve', summary: 'Pregled opravljan', findings: [] }),
  }
  return { klici, podatki }
}

test('avtomatska združitev uporabi pregledani SHA in po združitvi sproži CI na main', async () => {
  const { klici, podatki } = preizkusZakljucka()
  await zakljuci(podatki)
  assert.deepEqual(klici.map(([tip]) => tip), ['status', 'merge', 'dispatch'])
  assert.equal(klici[1][1].sha, podatki.sha)
  assert.deepEqual(klici[2][1].inputs, { agent_commit: 'b'.repeat(40) })
})

test('neuspešen CI, zastarel SHA in Feature preprečijo avtomatsko združitev', async () => {
  for (const primer of [{ zakljucek: 'failure' }, { issue: { ...majhen, type: 'Feature' } }, { zastarel: true }]) {
    const { klici, podatki } = preizkusZakljucka(primer)
    if (primer.zastarel) podatki.sha = 'c'.repeat(40)
    await zakljuci(podatki)
    assert.ok(klici.every(([tip]) => tip === 'status'))
    if (primer.issue) assert.equal(klici[0][1].state, 'pending')
  }
})

test('naslednja zavrnitev po dveh popravkih preda PR vzdrževalcu', async () => {
  const { klici, podatki } = preizkusZakljucka({ zgodovina: [
    { vrsta: 'popravek', sha: 'd'.repeat(40), poskus: 1 },
    { vrsta: 'popravek', sha: 'e'.repeat(40), poskus: 2 },
  ] })
  podatki.rezultat = JSON.stringify({
    reviewed_sha: podatki.sha, verdict: 'changes_required', summary: 'Pregled opravljen', findings: ['Napaka'],
  })
  await zakljuci(podatki)
  assert.deepEqual(klici.map(([tip]) => tip), ['labels', 'status'])
  assert.deepEqual(klici[0][1].labels, ['needs-human'])
  assert.equal(klici[1][1].state, 'pending')
})

test('Feature lahko potrdi le vzdrževalec na zadnjem commitu in ostane ročen', async () => {
  const primeri = [
    { login: 'vzdrzevalec', sha: 'a', pricakovano: 'success' },
    { login: 'vzdrzevalec', sha: 'b', pricakovano: 'pending' },
    { login: 'bralec', sha: 'a', pricakovano: 'pending' },
  ]
  for (const { login, sha, pricakovano } of primeri) {
    const { klici, podatki } = preizkusZakljucka({
      issue: { ...majhen, type: 'Feature' },
      reviews: [{ user: { type: 'User', login }, state: 'APPROVED', commit_id: sha.repeat(40) }],
    })
    await zakljuci(podatki)
    assert.deepEqual(klici.map(([tip]) => tip), ['status'])
    assert.equal(klici[0][1].state, pricakovano)
  }
})
