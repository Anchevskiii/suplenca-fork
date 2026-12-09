---
name: dodaj-api-koncno-tocko
description: >-
  Postopek za dodajanje nove FastAPI REST API končne točke v backend/main.py
  po konvencijah projekta Suplenca. Uporabi ta skill, kadar dodajaš nov
  endpoint (GET, POST, PUT, DELETE) na backendu.
---

# Dodajanje nove API končne točke (FastAPI)

Ta skill opisuje ponovljiv postopek za dodajanje nove končne točke v `backend/main.py`.

## Koraki

1. **Preveri podatkovni model in zgodbe:**
   - Preberi `backend/modeli.py` in `docs/03-podatkovni-model.md`, da preveriš obstoječe tabele in polja.
   - Preveri `docs/05-uporabniske-zgodbe.md` ali `docs/specs/` za zahteve in vloge uporabnikov.

2. **Določi vhodni model (če je POST/PUT):**
   - V `backend/main.py` definiraj Pydantic razred `BaseModel` s slovenskimi imeni polj (brez šumnikov), npr. `PodatkiProstegaDne`.

3. **Implementiraj končno točko v `backend/main.py`:**
   - Registriraj pot na `@aplikacija.<metoda>("/...")` s slovenskim imenom poti (kebab-case).
   - Dodaj komentar nad funkcijo v obliki `# METODA /pot – kratek opis`.
   - Za avtorizacijo uporabi `poverilnice=Depends(varnost)` ter preveri vlogo z `samo_administrator(poverilnice)`, `samo_organizator(poverilnice)` ali `preberi_zeton(poverilnice)`.
   - Odpri sejo z `seja = Seja()`, izvedi poizvedbo ali zapis, pokliči `seja.commit()` (če spreminjaš podatke) in pred vsakim `return` ali `raise HTTPException(...)` zapri sejo s `seja.close()`.

4. **Preveri slog in teste:**
   - Poženi `ruff check .` v `backend/`.
   - Dodaj ali posodobi teste z uporabo skilla `pisanje-testov` in poženi `pytest --cov=. --cov-report=term`.
