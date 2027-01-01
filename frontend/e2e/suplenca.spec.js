import { expect, test } from '@playwright/test'

async function oddajPrijavo(stran, email, geslo = 'test123') {
  await stran.goto('/')
  await stran.locator('form input:not([type="password"])').fill(email)
  await stran.locator('input[type="password"]').fill(geslo)
  await stran.getByRole('button', { name: 'Prijava' }).click()
}

test('prijava, omejitev dostopa po vlogi in odjava', async ({ page: stran }) => {
  await oddajPrijavo(stran, 'novak@sola.si', 'napačno')
  await expect(stran.getByText('Napačna e-pošta ali geslo')).toBeVisible()

  await oddajPrijavo(stran, 'novak@sola.si')
  await expect(stran.getByRole('heading', { name: 'Moje suplence' })).toBeVisible()
  await stran.goto('/administrator')
  await expect(stran.getByRole('heading', { name: 'Nimate dostopa' })).toBeVisible()

  await stran.getByRole('button', { name: 'Odjava' }).click()
  await stran.goto('/ucitelj')
  await expect(stran.getByRole('heading', { name: 'Prijava' })).toBeVisible()
})

test('administrator vnese šolsko uro in jo vidi po osvežitvi', async ({ page: stran }) => {
  await oddajPrijavo(stran, 'admin@sola.si')
  await stran.getByRole('button', { name: 'Urnik', exact: true }).click()
  const [oddelek, predmet, ucitelj, dan, ura] = await stran.getByRole('combobox').all()
  await oddelek.selectOption({ label: 'E2E-1' })
  await predmet.selectOption({ label: 'Programiranje' })
  await ucitelj.selectOption({ label: 'Novak Janez' })
  await dan.selectOption({ label: 'Sreda' })
  await ura.selectOption({ label: '3.' })
  await stran.getByPlaceholder('Učilnica').fill('R13')
  await stran.getByRole('button', { name: '+ Dodaj uro' }).click()

  const tretjaUra = stran.getByRole('row').filter({ has: stran.getByRole('cell', { name: '3.', exact: true }) })
  await expect(tretjaUra.getByRole('cell').nth(3)).toHaveText('Programiranje · Novak')
  await stran.reload()
  await stran.getByRole('button', { name: 'Urnik', exact: true }).click()
  await stran.getByRole('combobox').first().selectOption({ label: 'E2E-1' })
  await expect(tretjaUra.getByRole('cell').nth(3)).toHaveText('Programiranje · Novak')
})

test('administrator doda in izbriše prosti dan', async ({ page: stran }) => {
  await oddajPrijavo(stran, 'admin@sola.si')
  const meni = stran.getByRole('button', { name: 'Prosti dnevi' })
  await meni.click()
  await stran.locator('input[type="date"]').fill('2030-10-25')
  await stran.getByPlaceholder('Opis (npr. Božič)').fill('Šolski praznik')
  await stran.getByRole('button', { name: 'Dodaj' }).click()

  const vrstica = stran.getByRole('row').filter({ hasText: 'Šolski praznik' })
  await expect(vrstica).toContainText('2030-10-25')
  await stran.reload()
  await meni.click()
  await vrstica.getByRole('button', { name: 'Izbriši' }).click()
  await expect(vrstica).toHaveCount(0)

  await stran.reload()
  await meni.click()
  await expect(stran.getByRole('row').filter({ hasText: 'Božič' })).toBeVisible()
  await expect(vrstica).toHaveCount(0)
})

test('organizator evidentira odsotnost in učitelj vidi dodeljeno suplenco', async ({ page: stran }) => {
  const ponedeljek = new Date()
  ponedeljek.setUTCDate(ponedeljek.getUTCDate() + 8 - (ponedeljek.getUTCDay() || 7))
  const datum = ponedeljek.toISOString().slice(0, 10)

  await oddajPrijavo(stran, 'organizator@sola.si')
  await stran.getByRole('button', { name: 'Odsotnosti' }).click()
  await stran.getByRole('combobox').first().selectOption({ label: 'Novak Janez' })
  for (const polje of await stran.locator('input[type="date"]').all()) {
    await polje.fill(datum)
  }
  await stran.getByRole('combobox').last().selectOption({ label: 'Drugo' })
  await stran.getByPlaceholder('Navodila za nadomeščanje').fill('Ponovite zanke.')
  await stran.getByRole('button', { name: 'Shrani odsotnost' }).click()
  await expect(stran.getByRole('row').filter({ hasText: 'Programiranje' })).toContainText('nepokrita')

  await stran.getByRole('button', { name: 'Dnevni pregled' }).click()
  await stran.locator('input[type="date"]').fill(datum)
  const ura = stran.getByRole('row').filter({ hasText: 'Programiranje' })
  await ura.getByRole('cell', { name: 'nepokrita' }).click()
  await stran.getByRole('row').filter({ hasText: 'Kovac Maja' }).getByRole('button', { name: 'Potrdi' }).click()
  await expect(ura).toContainText('potrjena')
  await expect(ura).toContainText('Kovac')

  await stran.getByRole('button', { name: 'Odjava' }).click()
  await oddajPrijavo(stran, 'kovac@sola.si')
  await expect(stran.getByRole('heading', { name: 'Moje suplence' })).toBeVisible()
  await stran.reload()
  await expect(stran.getByText(`${datum} · 2. ura · E2E-1 · Programiranje`)).toBeVisible()
  await expect(stran.getByText('Navodila: Ponovite zanke.')).toBeVisible()
})

test('učitelj kombinira in ponastavi filtre Mojih suplenc', async ({ page: stran }) => {
  const suplence = [
    { datum: '2040-03-01', solska_ura: 1, predmet: 'Programiranje' },
    { datum: '2040-03-02', solska_ura: 2, predmet: 'Programiranje', navodila: 'Ponovite zanke.' },
    { datum: '2040-03-03', solska_ura: 3, predmet: 'Matematika' },
    { datum: '2040-03-04', solska_ura: 4, predmet: 'Programiranje' },
    { datum: '2040-03-05', solska_ura: 5, predmet: 'Programiranje' },
  ].map((suplenca) => ({ oddelek: 'E2E-1', ucilnica: 'R12', vrsta: 'suplenca', placana: false, ...suplenca }))
  let steviloZahtev = 0
  await stran.route('**/moje-suplence*', async (pot) => {
    steviloZahtev += 1
    await pot.fulfill({ json: suplence })
  })

  await oddajPrijavo(stran, 'kovac@sola.si')
  const naslovi = suplence.map((s) => `${s.datum} · ${s.solska_ura}. ura · ${s.oddelek} · ${s.predmet}`)
  const zapisi = stran.getByText(/^2040-03-\d{2} · \d\. ura · E2E-1 · /)
  const datumOd = stran.getByLabel('Datum od')
  const datumDo = stran.getByLabel('Datum do')
  const predmet = stran.getByLabel('Predmet')

  await expect(zapisi).toHaveText(naslovi)
  const zacetnoSteviloZahtev = steviloZahtev

  await datumOd.fill('2040-03-02')
  await expect(zapisi).toHaveText(naslovi.slice(1))
  await datumDo.fill('2040-03-04')
  await predmet.selectOption('Programiranje')
  await expect(zapisi).toHaveText([naslovi[1], naslovi[3]])
  await expect(stran.getByText('Navodila: Ponovite zanke.')).toBeVisible()

  await datumDo.fill('2040-03-02')
  await expect(zapisi).toHaveText([naslovi[1]])
  await predmet.selectOption('Matematika')
  const prazenRezultat = stran.getByText('Ni suplenc, ki ustrezajo izbranim filtrom.')
  await expect(prazenRezultat).toBeVisible()
  await expect(zapisi).toHaveCount(0)

  await datumDo.fill('2040-03-01')
  const neveljavenInterval = stran.getByText('Začetni datum mora biti pred končnim datumom ali enak končnemu.')
  await expect(neveljavenInterval).toBeVisible()
  await expect(prazenRezultat).toHaveCount(0)
  await expect(zapisi).toHaveCount(0)

  await stran.getByRole('button', { name: 'Ponastavi filtre' }).click()
  await expect(datumOd).toHaveValue('')
  await expect(datumDo).toHaveValue('')
  await expect(predmet).toHaveValue('')
  await expect(neveljavenInterval).toHaveCount(0)
  await expect(zapisi).toHaveText(naslovi)
  expect(steviloZahtev).toBe(zacetnoSteviloZahtev)
})

test('dijak preklopi na jutrišnji urnik in vidi odpadlo uro', async ({ page: stran }) => {
  await stran.clock.setFixedTime(new Date('2001-09-03T10:00:00Z'))
  const danasnjiUrnik = stran.waitForResponse((odgovor) =>
    odgovor.url().endsWith('/spremembe/2001-09-03') && odgovor.ok(),
  )
  await oddajPrijavo(stran, 'dijak@sola.si')
  await danasnjiUrnik
  await expect(stran.getByText('Danes ni sprememb urnika')).toBeVisible()
  await stran.getByRole('button', { name: 'Jutri' }).click()
  await expect(stran.getByText('4. ura · Programiranje')).toBeVisible()
  await expect(stran.getByText('Ura odpade')).toBeVisible()
  await stran.getByRole('button', { name: 'Danes' }).click()
  await expect(stran.getByText('Danes ni sprememb urnika')).toBeVisible()
  await expect(stran.getByText('Ura odpade')).toHaveCount(0)
})
