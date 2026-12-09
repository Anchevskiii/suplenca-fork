---
name: pisanje-testov
description: >-
  Postopek za pisanje enotskih in integracijskih testov za backend (Pytest +
  FastAPI TestClient + SQLite) in frontend (Node test runner). Uporabi ta skill
  vedno, ko dodajaš novo funkcionalnost ali popravljaš napako in moraš napisati teste.
---

# Pisanje testov po konvencijah projekta Suplenca

Ta skill opisuje standardni postopek za pisanje testov na backendu in frontendu.

## 1. Backend testi (`backend/test_main.py`)

1. **Testna baza in odjemalec:**
   - Testi uporabljajo `odjemalec = TestClient(aplikacija)` in SQLite bazo `test.db` (`NASLOV_BAZE = "sqlite:///./test.db"`).
   - Testni uporabniki iz `setup_module()` (geslo `test123`): `admin@sola.si`, `organizator@sola.si`, `novak@sola.si`, `dijak@sola.si`, `bivsi@sola.si` (deaktiviran).
   - Testni prosti dan: `2026-12-25` (`Božič`).

2. **Struktura testa:**
   - Funkcijo poimenuj `test_<opis_v_slovenščini_brez_šumnikov>()` in dodaj kratek komentar `# N. Test ...`.
   - Za avtorizirane klice uporabi pomožno funkcijo `glava = glava_za("vloga@sola.si")`.
   - Preveri `odgovor.status_code` (npr. `200`, `400`, `403`) in vsebino `odgovor.json()`.
   - Pričakuj, da testi tečejo zaporedno nad isto SQLite bazo iz `setup_module()`, zato naj bodo novi testi neodvisni ali naj ne pokvarijo obstoječih trditev.

3. **Zagon in pokritost:**
   - V `backend/` poženi: `pytest --cov=. --cov-report=term` (ali `.venv\Scripts\python.exe -m pytest --cov=. --cov-report=term`).

## 2. Frontend testi (`frontend/src/app.test.js`)

1. **Struktura testa:**
   - Uporabi vgrajeni `node:test` in `node:assert/strict`.
   - Testiraj čiste pomožne funkcije (oblikovanje datumov, filtriranje, oznake) brez zunanjih knjižnic.

2. **Zagon:**
   - V `frontend/` poženi: `npm test`.
