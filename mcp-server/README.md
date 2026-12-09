# MCP strežnik za Suplenco (`mcp-server/`)

MCP strežnik je zgrajen z uradnim Python MCP SDK (`mcp`) in omogoča kodirnemu agentu varen dostop do aplikacije **Suplenca** prek obstoječega FastAPI REST API-ja z uporabo API ključa (`X-API-Key`).

## Hitra nastavitev na novem računalniku (po `git clone` / `git pull`)

To nastavitev mora **vsak uporabnik izvesti enkrat na vsakem novem računalniku oz. klonu**, saj `.venv`, `.env` in lokalna registracija strežnika v `agy` niso shranjeni v Gitu.

1. V korenu projekta zaženite enkratno namestitveno skripto (deluje na Windows, Linux in macOS):
   ```powershell
   python mcp-server/setup.py
   ```
   Skripta samodejno:
   - ustvari virtualno okolje `mcp-server/.venv` in namesti odvisnosti iz `mcp-server/requirements.txt`,
   - ustvari `.env` v korenu projekta iz `mcp-server/env.example` (če `.env` še ne obstaja),
   - registrira MCP strežnik `suplenca` v Antigravity CLI (`agy`).

2. Če je `.env` nastal na novo (ali še nima ključa), v `.env` v korenu projekta nastavite svoj `SUPLENCA_API_KEY` (npr. ustvarjen s `python -c "import secrets; print(secrets.token_urlsafe(32))"`), po potrebi pa tudi `SUPLENCA_API_URL` (privzeto `http://localhost:8000`).

3. Zaženite lokalni sklad (ali ga ponovno zgradite, da backend iz `.env` prebere isti `SUPLENCA_API_KEY`):
   ```powershell
   docker compose up -d --build
   ```

4. V korenu projekta zaženite `agy` in preverite delovanje MCP orodij (npr. `preberi_proste_dneve`).

> **Opomba ob `git pull`:** Če so se spremenile odvisnosti v `mcp-server/requirements.txt`, jih posodobite z:
> ```powershell
> mcp-server\.venv\Scripts\pip.exe install -r mcp-server/requirements.txt
> ```
> (na Linux/macOS: `mcp-server/.venv/bin/pip install -r mcp-server/requirements.txt`).

## Namestitev in zagon (ročno)

1. Ustvarite virtualno okolje in namestite odvisnosti:
   ```powershell
   python -m venv mcp-server/.venv
   mcp-server\.venv\Scripts\pip.exe install -r mcp-server/requirements.txt
   ```

2. Nastavite okoljske spremenljivke v eni datoteki `.env` v **korenu projekta** (skrivnosti nikoli ne shranjujte v Git):
   ```powershell
   Copy-Item mcp-server\env.example .env
   ```
   V `.env` vpišite svoj `SUPLENCA_API_KEY` (npr. ustvarjen s `python -c "import secrets; print(secrets.token_urlsafe(32))"`).
   - `docker compose up -d --build` samodejno prebere `.env` iz korena in ključ posreduje backendu.
   - MCP strežnik prav tako samodejno prebere `.env` iz korena (ali `mcp-server/.env`).
   - V produkciji (Render) dodajte `SUPLENCA_API_KEY` v *Environment Variables* backend servisa.

3. Strežnik je registriran v [`.mcp.json`](../.mcp.json) pod imenom `suplenca`. Ker Antigravity CLI (`agy`) ne bere `.mcp.json` ali konfiguracij MCP iz mape `.agents/`, ga za samodejni zagon v `agy` enkratno registrirate z ukazom (v korenu repozitorija):
   ```powershell
   agy mcp add suplenca "$PWD\mcp-server\.venv\Scripts\python.exe" "$PWD\mcp-server\server.py"
   ```
   Ročni zagon za testiranje:
   ```powershell
   mcp-server\.venv\Scripts\python.exe mcp-server/server.py
   ```

## Orodja (Tools)

| Orodje | Tip | Argumenti in validacija | Opis |
|---|---|---|---|
| `preberi_proste_dneve` | branje | brez argumentov | Vrne seznam vseh dni brez pouka (`GET /prosti-dnevi`). |
| `dodaj_prosti_dan` | pisanje | `datum` (`YYYY-MM-DD`), `opis` (1–100 znakov, neprazen) | Doda nov prosti dan (`POST /prosti-dnevi`). |
| `izbrisi_prosti_dan` | pisanje | `prosti_dan_id` (`int > 0`) | Izbriše prosti dan po ID-ju (`DELETE /prosti-dnevi/{id}`). |
| `preberi_oddelke` | branje | brez argumentov | Vrne seznam vseh šolskih oddelkov (`GET /oddelki`). |

## Viri (Resources)

| URI | MIME tip | Opis |
|---|---|---|
| `suplenca://podatkovni-model` | `text/markdown` | Vrne opis podatkovnega modela iz `docs/03-podatkovni-model.md`. |

## Primer uporabe z agentom (več klicev orodij)

Uporabnik agentu naroči:
> *»Preveri trenutne proste dneve v Suplenci in po potrebi dodaj Prešernov dan (2027-02-08), nato potrdi posodobljen seznam.«*

Agent izvede naslednje korake:
1. Prebere vir `suplenca://podatkovni-model` za razumevanje entitet.
2. Pokliče orodje `preberi_proste_dneve` → prejme obstoječi seznam (npr. `2026-12-25 Božič`).
3. Ker `2027-02-08` še ni na seznamu, pokliče `dodaj_prosti_dan(datum="2027-02-08", opis="Prešernov dan")` → prejme `{"id": 2, "datum": "2027-02-08", "opis": "Prešernov dan"}`.
4. Ponovno pokliče `preberi_proste_dneve` in potrdi, da je praznik uspešno shranjen.
