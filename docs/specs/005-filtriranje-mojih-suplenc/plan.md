# Tehnični načrt za filtriranje Mojih suplenc

## Spremembe po datotekah

- `frontend/src/MojeSuplence.jsx` hrani začetni datum, končni datum in predmet v stanju komponente. Možnosti predmetov izpelje iz celotnega odgovora API-ja. Nadzorne elemente označi z vidnimi oznakami in doda gumb za ponastavitev.
- Komponenta primerja datume v obliki `YYYY-MM-DD`, ki jo uporabljata API in datumsko polje. Obrnjen interval obravnava pred filtriranjem. Seznam izpelje z enim prehodom, ki ohrani vrstni red in uporabi obstoječi prikaz suplence.
- `frontend/e2e/suplenca.spec.js` preveri uporabniški tok z določenim odgovorom za Moje suplence in obstoječo prijavo učitelja. Test preveri enostranski interval, obe vključujoči meji, kombiniranje s predmetom, vrstni red, navodila, različni sporočili in ponastavitev. Prešteje tudi zahteve za Moje suplence.

## Preverjanje

- V `backend/` poženi `ruff check .` in `pytest --cov=. --cov-report=term`.
- V `frontend/` poženi `npm run lint`, `npm test`, `npm run build` in `npm run test:e2e`.
