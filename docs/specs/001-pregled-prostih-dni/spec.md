# Specifikacija: 001 – Pregled prostih dni

## Uporabniška zgodba
**Vloga:** prijavljen uporabnik (administrator, organizator, učitelj, dijak)  
**Zgodba:** Kot prijavljen uporabnik želim videti seznam dni brez pouka (prazniki, počitnice), da vem, za katere datume se izpadle ure ne ustvarjajo.

## Zahteve
- Nova končna točka `GET /prosti-dnevi` na backendu vrne seznam vseh zapisov iz tabele `prost_dan`.
- Dostop je dovoljen samo prijavljenim uporabnikom z veljavnim JWT žetonom.
- Vsak element v odgovoru vsebuje `id`, `datum` in `opis`.
- Seznam je urejen naraščajoče po `datum`.

## Sprejemni kriteriji
- Prijavljen uporabnik ob klicu `GET /prosti-dnevi` prejme status `200` in seznam prostih dni, urejen po datumu.
- Neprijavljen uporabnik (brez žetona) prejme status `401` ali `403`.
- Obstoječi in novi testi (`pytest`) ter lint (`ruff check .`, `npm run lint`, `npm test`, `npm run build`) uspešno pretečejo.
