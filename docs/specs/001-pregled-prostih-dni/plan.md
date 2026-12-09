# Tehnični načrt: 001 – Pregled prostih dni

## Pristop
Tabela `prost_dan` (model `ProstDan` v `backend/modeli.py`) že obstaja in vsebuje stolpce `id`, `datum` in `opis`. Sheme podatkovne baze ni treba spreminjati.

## Spremembe po datotekah
1. `backend/main.py`:
   - Po skillu `dodaj-api-koncno-tocko` dodaj končno točko `@aplikacija.get("/prosti-dnevi")`.
   - Zahtevaj avtorizacijo prek `poverilnice=Depends(varnost)` in `preberi_zeton(poverilnice)`.
   - Preberi vse zapise `ProstDan`, urejene po `ProstDan.datum`, in vrni seznam slovarjev `{"id": d.id, "datum": d.datum, "opis": d.opis}`.
   - Pravilno zapri `seja.close()`.
2. `backend/test_main.py`:
   - Po skillu `pisanje-testov` dodaj test `test_preberi_proste_dneve`, ki preveri:
     - uspešen klic `GET /prosti-dnevi` z veljavnim žetonom (vrne `200` in testni zapis `Božič` za `2026-12-25`),
     - zavrnitev klica brez žetona (`401` ali `403`).

## Preverjanje
- `ruff check .` v `backend/`
- `pytest --cov=. --cov-report=term` v `backend/`
- `npm run lint`, `npm test`, `npm run build` v `frontend/`
