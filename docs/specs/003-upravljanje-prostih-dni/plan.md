# Tehnični načrt: 003 – Upravljanje prostih dni

## Pristop
Tabela `prost_dan` (model `ProstDan` v `backend/modeli.py`) že obstaja in ima stolpce `id`, `datum` (unique) in `opis`. Sheme baze ne spreminjamo.

## Spremembe po datotekah
1. `backend/main.py`:
   - Dodaj Pydantic model `PodatkiProstegaDne` (`datum: date`, `opis: str`).
   - Dodaj `@aplikacija.post("/prosti-dnevi")` s preverjanjem `samo_administrator(poverilnice)`, validacijo praznega opisa in podvojenega datuma ter pravilnim zapiranjem `seja.close()`.
   - Dodaj `@aplikacija.delete("/prosti-dnevi/{id}")` s preverjanjem `samo_administrator(poverilnice)`, preverjanjem obstoja zapisa (`404`) in pravilnim zapiranjem `seja.close()`.
2. `backend/test_main.py`:
   - Dodaj test `test_dodaj_in_izbrisi_prosti_dan`, ki preveri dodajanje (`200`), zavrnitev podvojenega datuma (`400`), zavrnitev ne-administratorja (`403`), brisanje (`200`) in brisanje neobstoječega zapisa (`404`).
3. `frontend/src/ProstiDnevi.jsx`:
   - Dodaj obrazec za vnos novega prostega dne (`datum`, `opis`) in gumb `Izbriši` v tabeli prostih dni ter prikaz napake, če klic ne uspe.
4. `frontend/src/app.test.js`:
   - Dodaj preprost enotski test za validacijo vnosa prostega dne (npr. preverjanje praznega opisa / datuma).
5. `AGENTS.md`:
   - Dopolni navodila s specifikacijskim tokom (`docs/specs/NNN-ime/{spec.md, plan.md, tasks.md}`) in opombo za Windows zagon `ruff`/`pytest` iz `.venv`, da ima agent popoln kontekst za nadaljnje naloge.

## Preverjanje
- `ruff check .` in `pytest --cov=. --cov-report=term` v `backend/`
- `npm run lint`, `npm test`, `npm run build` v `frontend/`
