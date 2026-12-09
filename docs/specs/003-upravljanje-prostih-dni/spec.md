# Specifikacija: 003 – Upravljanje prostih dni

## Uporabniška zgodba
**Vloga:** administrator  
**Zgodba:** Kot administrator želim dodati in izbrisati dni brez pouka (prazniki, počitnice), da lahko vzdržujem koledar prostih dni, za katere se izpadle ure ne ustvarjajo.

## Zahteve
- Nova končna točka `POST /prosti-dnevi` na backendu doda nov zapis v tabelo `prost_dan` (`datum`, `opis`).
  - Dostop je dovoljen samo uporabniku z vlogo `administrator` (`samo_administrator`).
  - Če je `opis` prazen ali vsebuje samo presledke, vrne `400`.
  - Če prosti dan za ta `datum` že obstaja, vrne `400`.
  - Ob uspehu vrne `200` in ustvarjeni zapis (`id`, `datum`, `opis`).
- Nova končna točka `DELETE /prosti-dnevi/{id}` na backendu izbriše prosti dan po `id`.
  - Dostop je dovoljen samo uporabniku z vlogo `administrator` (`samo_administrator`).
  - Če zapis z danim `id` ne obstaja, vrne `404`.
  - Ob uspehu vrne `200` in `{"sporocilo": "Prosti dan izbrisan"}`.
- Komponenta `frontend/src/ProstiDnevi.jsx` omogoča dodajanje novega prostega dne (obrazec z datumom in opisom) ter brisanje obstoječega prostega dne (gumb »Izbriši«), s prikazom sporočila ob napaki.

## Sprejemni kriteriji
- Administrator ob klicu `POST /prosti-dnevi` z veljavnim datumom in opisom prejme status `200` in zapis z `id`, `datum` in `opis`.
- Ob poskusu vnosa podvojenega datuma ali praznega opisa backend vrne status `400`.
- Uporabnik brez vloge `administrator` (npr. `ucitelj`) pri `POST /prosti-dnevi` ali `DELETE /prosti-dnevi/{id}` prejme status `403`.
- Administrator ob klicu `DELETE /prosti-dnevi/{id}` prejme status `200`, za neobstoječ `id` pa `404`.
- Obstoječi in novi testi (`pytest`, `npm test`), lint (`ruff check .`, `npm run lint`) ter gradnja (`npm run build`) uspešno pretečejo.
