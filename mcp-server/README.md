# MCP strežnik za Suplenco (`mcp-server/`)

MCP strežnik je zgrajen z uradnim Python MCP SDK (`mcp`) in omogoča kodirnemu agentu varen dostop do aplikacije **Suplenca** prek obstoječega FastAPI REST API-ja.

## Namestitev in zagon

1. Ustvarite virtualno okolje in namestite odvisnosti:
   ```powershell
   python -m venv mcp-server/.venv
   mcp-server\.venv\Scripts\pip.exe install -r mcp-server/requirements.txt
   ```

2. Ustvarite ločen uporabniški račun za agenta v bazi (vloga `administrator`), npr. prek `bcrypt` ustvarite zgoščeno geslo in vstavite uporabnika:
   ```sql
   INSERT INTO uporabnik (ime, priimek, email, geslo_hash, vloga, aktiven)
   VALUES ('Agent', 'MCP', 'agent@sola.si', '<bcrypt_hash_gesla>', 'administrator', 1);
   ```

3. Nastavite okoljske spremenljivke prek datoteke `.env` (poverilnic nikoli ne shranjujte v Git):
   ```powershell
   Copy-Item mcp-server\env.example mcp-server\.env
   ```
   Nato v `mcp-server/.env` vpišite `SUPLENCA_API_URL`, `SUPLENCA_AGENT_EMAIL` in `SUPLENCA_AGENT_PASSWORD` (strežnik `.env` prebere samodejno; po želji jih lahko nastavite tudi neposredno v lupini).

4. Strežnik je registriran v [`.mcp.json`](../.mcp.json) pod imenom `suplenca`, zato ga Antigravity CLI (`agy`) zažene samodejno. Ročni zagon za testiranje:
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
