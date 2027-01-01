# AGENTS.md – Navodila za kodirnega agenta (Suplenca)

Ta datoteka vsebuje ključna navodila za delo z repozitorijem **Suplenca** (spletna aplikacija za razporejanje nadomeščanj učiteljev).

## 1. Ukazi za namestitev, zagon, lint in teste

### Backend (`backend/`)
- **Namestitev odvisnosti:** `python -m venv .venv` in `.venv/Scripts/pip install -r requirements.txt` (Linux/macOS: `.venv/bin/pip`)
- **Lokalni zagon (celoten sklad):** `docker compose up -d --build` (v korenu projekta)
- **Lint (Ruff):** `cd backend && ruff check .` (na Windows brez aktivnega venv: `.venv\Scripts\ruff.exe check .`; pravila v `backend/pyproject.toml`, `line-length = 130`)
- **Testi (Pytest):** `cd backend && pytest --cov=. --cov-report=term` (na Windows brez aktivnega venv: `.venv\Scripts\python.exe -m pytest --cov=. --cov-report=term`; uporablja SQLite `test.db` brez MySQL)

### Frontend (`frontend/`)
- **Namestitev odvisnosti:** `cd frontend && npm ci`
- **Razvojni strežnik:** `cd frontend && npm run dev`
- **Gradnja:** `cd frontend && npm run build`
- **Lint (ESLint):** `cd frontend && npm run lint` (konfiguracija v `frontend/eslint.config.js`)
- **Testi (Node test runner):** `cd frontend && npm test`

> **OBVEZNO PRAVILO:** Pred oddajo katerekoli spremembe ali commita **vedno** poženi lint in teste za backend in frontend (`ruff check .`, `pytest`, `npm run lint`, `npm test`, `npm run build`).

## 2. Struktura projekta

- `backend/` – FastAPI REST API (`main.py`), SQLAlchemy modeli (`modeli.py`), povezava z bazo (`baza.py`), testi (`test_main.py`).
- `frontend/src/` – React + Vite aplikacija (`App.jsx`, strani po vlogah, `app.test.js` za enotske teste).
- `docs/` – projektna dokumentacija, uporabniške zgodbe, žični modeli (`wireframes/`), arhitekturne odločitve (`adr/`) in specifikacije (`specs/`).
- `.agents/` – konfiguracija za Antigravity CLI (`skills/`, `hooks.json`, `scripts/`).
- `.mcp.json` – konfiguracija zunanjih MCP strežnikov (GitHub).
- `.github/workflows/` – GitHub Actions CI/CD cevovod (`ci-cd.yml`).

## 3. Dokumentacija in kdaj jo prebrati

- [docs/03-podatkovni-model.md](docs/03-podatkovni-model.md) – pred delom s tabelami in poizvedbami v `backend/modeli.py`.
- [docs/04-arhitektura-in-tehnoloski-sklad.md](docs/04-arhitektura-in-tehnoloski-sklad.md) – za razumevanje arhitekture (React + FastAPI + MySQL + JWT).
- [docs/05-uporabniske-zgodbe.md](docs/05-uporabniske-zgodbe.md) – pred implementacijo nove funkcionalnosti ali spreminjanjem poslovne logike.
- [docs/adr/](docs/adr/) – pred večjimi arhitekturnimi spremembami; nove odločitve zapiši po predlogi `docs/adr/adr-template.md`.
- [docs/specs/](docs/specs/) – specifikacije, načrti in naloge za posamezne funkcionalnosti (`spec.md`, `plan.md`, `tasks.md`).

## 4. Konvencije kodiranja in poimenovanja

- **Jezik kode:** imena spremenljivk, funkcij, razredov, končnih točk in komentarjev so v **slovenščini** (brez šumnikov v identifikatorjih, npr. `nadomescanje`, `prosti_dnevi`, `solska_ura`).
- **Backend (Python / FastAPI):**
  - Vse končne točke so v `backend/main.py` na objektu `aplikacija` (npr. `@aplikacija.get("/...")`).
  - Avtorizacija: uporabi `poverilnice=Depends(varnost)` in obstoječe pomočnike (`preberi_zeton`, `samo_administrator`, `samo_organizator`).
  - Seja baze: `seja = Seja()`, po uporabi vedno `seja.close()`.
  - Vhodni podatki: `BaseModel` iz Pydantic; napake: `HTTPException`.
- **Specifikacijski tok:** Pred implementacijo nove funkcionalnosti vedno ustvari mapo `docs/specs/NNN-ime/` s tremi datotekami: `spec.md` (uporabniška zgodba, zahteve, sprejemni kriteriji), `plan.md` (tehnični načrt po datotekah) in `tasks.md` (seznam nalog).
- **Frontend (React / JS):**
  - Funkcionalne komponente v `frontend/src/*.jsx`, brez zunanjih UI knjižnic.
  - Pri klicih API pošlji `Authorization: Bearer <zeton>` in ob `!odgovor.ok` preberi `detail` za prikaz napake uporabniku.
  - Enotski testi v `frontend/src/app.test.js` z vgrajenim `node:test` in `node:assert/strict`.
- **Preprostost:** piši čim bolj preprosto, kratko in berljivo kodo v slogu obstoječega repozitorija.

## 5. Zaščitene datoteke (ne spreminjaj brez potrditve)

Naslednjih datotek in map agent **ne sme** spreminjati brez izrecne potrditve uporabnika:
- `.github/workflows/` (CI/CD cevovod)
- `backend/baza.py` (povezava z bazo)
- `backend/modeli.py` (shema baze / migracije)
- `docker-compose.yml` in produkcijske konfiguracije (`frontend/public/vercel.json`)
- `.env` in kakršnekoli datoteke z gesli, žetoni ali zasebnimi ključi

## 6. Varnostne omejitve in senzorji

- **Varnostni hook (`PreToolUse` v `.agents/hooks.json`):** blokira branje/urejanje občutljivih datotek (`.env`, `*.pem`, `*.key`, `id_rsa`) ter izvajanje nevarnih ukazov (`rm -rf`, `Remove-Item -Recurse -Force`, `git push --force`, `git reset --hard`).
- **Samodejni lint (`PostToolUse` v `.agents/hooks.json`):** po urejanju `.py` ali `.js`/`.jsx` datotek samodejno požene `ruff check` oz. `eslint`.
- **MCP:** dostop do GitHuba prek `.mcp.json` uporablja okoljsko spremenljivko `GITHUB_PERSONAL_ACCESS_TOKEN` (nikoli ne zapisuj žetonov v datoteke).

## 7. Izvedba GitHub issueja s Pullfrogom

- Pred spreminjanjem preberi polje **Issue Type** in oznake izvirnega issueja. Začni po omembi vzdrževalca. Če tip manjka ali issue nima natanko ene oznake `size:small` oziroma `size:large`, prosi za razjasnitev in počakaj.
- Za **Bug** ali **Task** z oznako `size:small` naredi preverljiv popravek v obsegu issueja. Za `size:large` pred spremembami objavi kratek načrt in preverjanja.
- Za **Feature** pred kodo pripravi `spec.md`, `plan.md` in `tasks.md` v `docs/specs/`. Obseg dokumentov prilagodi velikosti.
- Odpri en PR v `main`; v samostojni vrstici opisa uporabi `Closes #<številka>`. Navedi izvedena preverjanja in pripravi PR za pregled. Lastnega PR-ja ne odobri in ne omogoči združitve.
- Pri popravku spremeni isto vejo na podlagi ugotovitev ločenega pregleda. Izvedi samo dodeljeni poskus, ponovi ustrezna preverjanja in potisni spremembo. Ob oznaki `needs-human` se ustavi. Vzdrževalec lahko nato potrdi zadnji commit ali sam opravi popravek.
- Tok pomoči velja za običajne spremembe aplikacije. Zahteve za obhajanje podanih dovoljenj, spreminjanje pravil združevanja ali izvajanje napadov predaj vzdrževalcu.
