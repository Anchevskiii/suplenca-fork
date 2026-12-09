"""MCP strežnik za aplikacijo Suplenca.

Omogoča kodirnemu agentu branje in urejanje podatkov prek obstoječega
FastAPI backenda z uporabo namenskega računa agenta (okoljske spremenljivke).
"""

import os
from datetime import date
from pathlib import Path
from typing import Annotated

import httpx
from mcp.server.mcpserver import MCPServer
from mcp.server.mcpserver.exceptions import ToolError
from pydantic import Field

STREZNIK = MCPServer("suplenca")
OSNOVA_PROJEKTA = Path(__file__).resolve().parent.parent

_zeton_predpomnilnik: str | None = None


def _nalozi_env() -> None:
    """Naloži okoljske spremenljivke iz mcp-server/.env ali .env v korenu projekta."""
    for pot in (Path(__file__).resolve().parent / ".env", OSNOVA_PROJEKTA / ".env"):
        if not pot.exists():
            continue
        for vrstica in pot.read_text(encoding="utf-8").splitlines():
            vrstica = vrstica.strip()
            if not vrstica or vrstica.startswith("#") or "=" not in vrstica:
                continue
            kljuc, vrednost = vrstica.split("=", 1)
            kljuc = kljuc.strip()
            vrednost = vrednost.strip().strip("\"'")
            if kljuc and not os.environ.get(kljuc):
                os.environ[kljuc] = vrednost


_nalozi_env()


def _osnovni_url() -> str:
    return (os.environ.get("SUPLENCA_API_URL") or "http://localhost:8000").rstrip("/")


def _prijavi_agenta(odjemalec: httpx.Client) -> str:
    email = os.environ.get("SUPLENCA_AGENT_EMAIL", "").strip()
    geslo = os.environ.get("SUPLENCA_AGENT_PASSWORD", "")
    if not email or not geslo:
        raise RuntimeError(
            "Manjkata okoljski spremenljivki SUPLENCA_AGENT_EMAIL in SUPLENCA_AGENT_PASSWORD."
        )

    odgovor = odjemalec.post(
        f"{_osnovni_url()}/prijava",
        json={"email": email, "geslo": geslo},
    )
    if odgovor.status_code != 200:
        raise RuntimeError(f"Prijava agenta ni uspela (HTTP {odgovor.status_code}).")

    zeton = odgovor.json().get("zeton")
    if not zeton:
        raise RuntimeError("Strežnik ob prijavi ni vrnil žetona.")
    return zeton


def _zahtevek(metoda: str, pot: str, telo: dict | None = None) -> list | dict:
    global _zeton_predpomnilnik

    with httpx.Client(timeout=10.0) as odjemalec:
        if not _zeton_predpomnilnik:
            _zeton_predpomnilnik = _prijavi_agenta(odjemalec)

        glave = {"Authorization": f"Bearer {_zeton_predpomnilnik}"}
        odgovor = odjemalec.request(metoda, f"{_osnovni_url()}{pot}", headers=glave, json=telo)

        if odgovor.status_code == 401:
            _zeton_predpomnilnik = _prijavi_agenta(odjemalec)
            glave = {"Authorization": f"Bearer {_zeton_predpomnilnik}"}
            odgovor = odjemalec.request(metoda, f"{_osnovni_url()}{pot}", headers=glave, json=telo)

    if not odgovor.is_success:
        try:
            podrobnost = odgovor.json().get("detail", odgovor.text)
        except ValueError:
            podrobnost = odgovor.text
        raise ToolError(f"Napaka API ({odgovor.status_code}): {podrobnost}")

    return odgovor.json()


def _preveri_datum(datum: str) -> str:
    try:
        return date.fromisoformat(datum.strip()).isoformat()
    except ValueError as napaka:
        raise ToolError("Datum mora biti v obliki YYYY-MM-DD (npr. 2027-01-01).") from napaka


@STREZNIK.tool()
def preberi_proste_dneve() -> list[dict]:
    """Vrne seznam vseh dni brez pouka (prazniki, počitnice), urejen po datumu."""
    return _zahtevek("GET", "/prosti-dnevi")


@STREZNIK.tool()
def dodaj_prosti_dan(
    datum: Annotated[str, Field(description="Datum prostega dne v obliki YYYY-MM-DD.")],
    opis: Annotated[str, Field(min_length=1, max_length=100, description="Kratek opis prostega dne (npr. Božič).")],
) -> dict:
    """Doda nov dan brez pouka v koledar prostih dni (zahteva vlogo administratorja)."""
    veljaven_datum = _preveri_datum(datum)
    ociscen_opis = opis.strip()
    if not ociscen_opis:
        raise ToolError("Opis prostega dne ne sme biti prazen.")
    return _zahtevek("POST", "/prosti-dnevi", telo={"datum": veljaven_datum, "opis": ociscen_opis})


@STREZNIK.tool()
def izbrisi_prosti_dan(
    prosti_dan_id: Annotated[int, Field(gt=0, description="Enolični ID prostega dne za brisanje.")],
) -> dict:
    """Izbriše obstoječi prosti dan po njegovem ID-ju (zahteva vlogo administratorja)."""
    return _zahtevek("DELETE", f"/prosti-dnevi/{prosti_dan_id}")


@STREZNIK.tool()
def preberi_oddelke() -> list[dict]:
    """Vrne seznam vseh šolskih oddelkov (id in oznaka, npr. 3. b)."""
    return _zahtevek("GET", "/oddelki")


@STREZNIK.resource("suplenca://podatkovni-model", mime_type="text/markdown")
def podatkovni_model() -> str:
    """Opis podatkovnega modela aplikacije Suplenca."""
    pot = OSNOVA_PROJEKTA / "docs" / "03-podatkovni-model.md"
    if pot.exists():
        return pot.read_text(encoding="utf-8")
    return (
        "# Podatkovni model Suplenca\n\n"
        "- `uporabnik`: id, ime, priimek, email, vloga, aktiven, oddelek_id\n"
        "- `oddelek`: id, oznaka\n"
        "- `predmet`: id, kratica, naziv\n"
        "- `ura_urnika`: id, oddelek_id, predmet_id, ucitelj_id, dan_v_tednu, solska_ura, ucilnica\n"
        "- `odsotnost`: id, ucitelj_id, datum_od, datum_do, razlog, navodila\n"
        "- `prost_dan`: id, datum, opis\n"
        "- `nadomescanje`: id, odsotnost_id, ura_urnika_id, datum, nadomescajoci_id, vrsta, placana, status\n"
    )


if __name__ == "__main__":
    STREZNIK.run()
