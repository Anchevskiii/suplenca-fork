# Suplenca

[![CI/CD Pipeline](https://github.com/Anchevskiii/suplenca-fork/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/Anchevskiii/suplenca-fork/actions/workflows/ci-cd.yml)

Spletna aplikacija za razporejanje nadomeščanj (suplenc) odsotnih učiteljev v srednji šoli.
Organizator ob odsotnosti učitelja dobi seznam izpadlih ur in predlog primernih kandidatov
po pravilih šole, učitelji vidijo svoje suplence, dijaki pa spremembe urnika svojega oddelka.

Projekt nastaja pri predmetu Razvoj informacijskih rešitev in storitev (FERI, 2026/27).

## Nameščena aplikacija (Produkcija)

- **Spletna aplikacija (Frontend – Vercel):** https://suplenca-fork.vercel.app

## CI/CD cevovod (GitHub Actions)

Avtomatiziran cevovod (`.github/workflows/ci-cd.yml`) se sproži ob vsakem `push` in `pull_request` dogodku na vejo `main`.

1. **`lint`** – preveri slog in kakovost kode za backend (**Ruff**, `backend/pyproject.toml`) in frontend (**ESLint**, `frontend/eslint.config.js`).
2. **`build`** – namesti odvisnosti z uporabo predpomnjenja (`pip` in `npm` cache), prevede oz. zgradi backend in frontend ter shrani rezultata gradnje kot artefakta (`backend-build` in `frontend-dist`).
3. **`test`** – izvede teste za backend (**Pytest**) in frontend (**Node test runner**) ter shrani poročilo o pokritosti kode kot artefakt (`coverage-report`).
4. **`deploy`** – se izvede samo ob `push` na vejo `main`, če so uspešno zaključene faze `lint`, `build` in `test`. Prenese že zgrajena artefakta iz faze `build` (brez ponovne gradnje) in ju namesti v okolje `production` (Render za backend in Vercel za frontend).

Ob PR-ju v `main` se izvedejo še naslednja preverjanja.

- **E2E (Playwright)** zažene pet testov v Chromiumu s FastAPI in začasno bazo SQLite. Posnetki neuspelih testov so v artefaktu `e2e-video`.
- **MegaLinter** uporabi ESLint, Ruff, JSCPD in Semgrep na spremembah v PR-ju. JSCPD zavrne podvajanje nad 10 %. Trivy pregleda celoten npm lockfile ter razrešene neposredne in posredne odvisnosti backenda in zavrne znane visoke ali kritične ranljivosti.
- **Varnostni pregled agenta** pregleda spremenjene skille s Cisco Skill Scannerjem ter konfiguracije agenta in MCP z YARA. Obe orodji delujeta statično, zato se med pregledom strežniki MCP ne zaženejo.

Workflow `porocilo-pr.yml` iz privzete veje na PR-ju objavi povzetek in povezave do artefaktov. Če pade **E2E (Playwright)** ali **MegaLinter**, pade tudi obstoječe obvezno preverjanje `test`, ki mora uspeti za združitev v `main`.

Za lokalni zagon brskalniških testov namesti odvisnosti backenda in aktiviraj njegovo virtualno okolje. Nato v `frontend/` zaženi `npm ci`, `npx playwright install chromium` in `npm run test:e2e`.

## Tehnologije

| Del | Tehnologija |
|---|---|
| Frontend | React + Vite |
| Backend | Python, FastAPI |
| Podatkovna baza | MySQL |
| Avtentikacija | JWT, bcrypt |
| Lokalni razvoj | Docker Compose, Git + GitHub |

## Dokumentacija

- [Zasnova rešitve](docs/01-zasnova-resitve.md)
- [Funkcionalnosti in obseg](docs/02-funkcionalnosti-in-obseg.md)
- [Podatkovni model](docs/03-podatkovni-model.md)
- [Arhitektura in tehnološki sklad](docs/04-arhitektura-in-tehnoloski-sklad.md)
- [Uporabniške zgodbe](docs/05-uporabniske-zgodbe.md)
- [Wireframes](docs/06-wireframes.md)
- [Pregled projekta](docs/07-pregled-projekta.md)
- [Arhitekturne odločitve (ADR)](docs/adr/)

## Lokalni zagon

Potrebno: [Docker Desktop](https://www.docker.com/products/docker-desktop/) in Git.

1. Kloniraj repozitorij in se premakni v mapo projekta:
   ```
   git clone https://github.com/frajbosti/suplenca.git
   cd suplenca
   ```
2. Zaženi bazo, backend in frontend:
   ```
   docker compose up -d --build
   ```
3. Ob prvem zagonu vnesi testne uporabnike in dneve brez pouka (geslo za MySQL: `test123`):
   ```
   docker compose exec baza mysql -u suplenca -p suplenca
   ```
   in v `mysql>` prilepi:
   ```sql
   INSERT INTO uporabnik (ime, priimek, email, geslo_hash, vloga, aktiven) VALUES
   ('Ana', 'Admin', 'admin@sola.si', '$2b$12$kK44OnKnxjq4N3kL1eboe.QpTVOTHAKIzl7eokHDARj0cCq8JJxVO', 'administrator', 1),
   ('Olga', 'Organizator', 'organizator@sola.si', '$2b$12$kK44OnKnxjq4N3kL1eboe.QpTVOTHAKIzl7eokHDARj0cCq8JJxVO', 'organizator', 1),
   ('Janez', 'Novak', 'novak@sola.si', '$2b$12$kK44OnKnxjq4N3kL1eboe.QpTVOTHAKIzl7eokHDARj0cCq8JJxVO', 'ucitelj', 1),
   ('Dejan', 'Dijak', 'dijak@sola.si', '$2b$12$kK44OnKnxjq4N3kL1eboe.QpTVOTHAKIzl7eokHDARj0cCq8JJxVO', 'dijak', 1),
   ('Bojan', 'Bivsi', 'bivsi@sola.si', '$2b$12$kK44OnKnxjq4N3kL1eboe.QpTVOTHAKIzl7eokHDARj0cCq8JJxVO', 'ucitelj', 0);

   -- dnevi brez pouka (prazniki, počitnice): zanje se izpadle ure ne ustvarijo
   INSERT INTO prost_dan (datum, opis) VALUES
   ('2026-12-25', 'Božič'),
   ('2026-12-26', 'Dan samostojnosti in enotnosti'),
   ('2027-01-01', 'Novo leto');
   
   -- ko administrator vnese oddelke: testnemu dijaku dodeli oddelek (id iz tabele oddelek)
   UPDATE uporabnik SET oddelek_id = 1 WHERE email = 'dijak@sola.si';
   exit
   ```
4. Odpri:
   - aplikacija: http://localhost:5173
   - dokumentacija API: http://localhost:8000/docs

Testni uporabniki (geslo `test123`): `admin@sola.si`, `organizator@sola.si`, `novak@sola.si`, `dijak@sola.si`, `bivsi@sola.si` (deaktiviran).

Po spremembi kode ponovno zaženi `docker compose up -d --build`. Ustavitev: `docker compose stop`.

## Agentno programiranje

Projekt je pripravljen za delo s kodirnim agentom **Antigravity CLI (`agy`)** (model Gemini 4 Hydrogen).

### Zagon agenta na projektu

1. Nastavite okoljsko spremenljivko za GitHub MCP (brez shranjevanja žetonov v repozitorij):
   ```powershell
   $env:GITHUB_PERSONAL_ACCESS_TOKEN = "<vas_github_token>"
   ```
2. Če želite uporabljati lokalni **Suplenca MCP strežnik**, mora **vsak uporabnik ob prvem kloniranju (ali `git pull` na novem računalniku)** enkratno zagnati namestitev v korenu repozitorija:
   ```powershell
   python mcp-server/setup.py
   ```
   To je potrebno na vsakem računalniku, ker `.venv`, `.env` in lokalna registracija v `agy` niso del repozitorija. Skripta ustvari `mcp-server/.venv`, namesti odvisnosti, po potrebi ustvari `.env` iz `mcp-server/env.example` in registrira strežnik `suplenca` v `agy`.
3. V datoteki `.env` v korenu projekta nastavite svoj `SUPLENCA_API_KEY` (in po potrebi `SUPLENCA_API_URL`, privzeto `http://localhost:8000`) ter zaženite oz. posodobite Docker sklad, da backend prejme isti ključ:
   ```powershell
   docker compose up -d --build
   ```
4. V korenu repozitorija zaženite Antigravity CLI:
   ```bash
   agy
   ```
   Podrobna navodila za MCP orodja, vire in ročno nastavitev so v [mcp-server/README.md](mcp-server/README.md).

### Pregled datotek za agenta

| Datoteka / mapa | Namen |
|---|---|
| `AGENTS.md` | Glavna navodila za agenta: ukazi (zagon, lint, testi), struktura, konvencije, zaščitene datoteke |
| `.agents/skills/dodaj-api-koncno-tocko/SKILL.md` | Ponovljiv postopek za dodajanje nove FastAPI končne točke |
| `.agents/skills/pisanje-testov/SKILL.md` | Ponovljiv postopek za pisanje backend (`pytest`) in frontend (`node:test`) testov |
| `.agents/skills/pregled-skladnosti-pr/SKILL.md` | Pregled združenega PR-ja glede na specifikacije in ADR-je. [Preizkus na PR-ju #6](docs/pregled-skladnosti-pr-6.md). |

[Navodila za zanko GitHub issuejev in Pullfrog](docs/specs/004-avtomatizacija-issuejev/plan.md)
| `.agents/hooks.json` | Življenjski cikli: varnostni hook (`PreToolUse`) in samodejni lint (`PostToolUse`) |
| `.agents/scripts/` | Skripti `security_guard.py` in `post_edit_lint.py` za hooke |
| `.mcp.json` | Konfiguracija MCP strežnikov za GitHub (`GITHUB_PERSONAL_ACCESS_TOKEN`) in `suplenca` |
| `mcp-server/` | Lokalni MCP strežnik za Suplenco (`server.py`, `setup.py`, [navodila](mcp-server/README.md)) |
| `docs/specs/` | Specifikacije, načrti in naloge za razvoj novih funkcionalnosti (`spec.md`, `plan.md`, `tasks.md`) |
