"""Enkratna nastavitev MCP strežnika Suplenca na novem računalniku.

Ustvari virtualno okolje mcp-server/.venv (če še ne obstaja), namesti odvisnosti,
pripravi .env iz predloge env.example in registrira strežnik v Antigravity CLI (agy).
"""

import os
import shutil
import subprocess
import sys
from pathlib import Path

MCP_MAPA = Path(__file__).resolve().parent
KOREN_PROJEKTA = MCP_MAPA.parent
VENV_MAPA = MCP_MAPA / ".venv"


def _pot_v_venv(ime: str) -> Path:
    if os.name == "nt":
        return VENV_MAPA / "Scripts" / f"{ime}.exe"
    return VENV_MAPA / "bin" / ime


def pripravi_venv() -> Path:
    """Ustvari virtualno okolje in namesti odvisnosti, če še ne obstaja."""
    python_venv = _pot_v_venv("python")
    if not python_venv.exists():
        print("Ustvarjam virtualno okolje v mcp-server/.venv ...")
        subprocess.run([sys.executable, "-m", "venv", str(VENV_MAPA)], check=True)
        print("Nameščam odvisnosti iz mcp-server/requirements.txt ...")
        subprocess.run(
            [str(python_venv), "-m", "pip", "install", "-r", str(MCP_MAPA / "requirements.txt")],
            check=True,
        )
    else:
        print("Virtualno okolje mcp-server/.venv že obstaja.")
    return python_venv


def pripravi_env() -> None:
    """Kopira env.example v .env v korenu projekta, če .env še ne obstaja."""
    ciljni_env = KOREN_PROJEKTA / ".env"
    if not ciljni_env.exists():
        shutil.copyfile(MCP_MAPA / "env.example", ciljni_env)
        print("Ustvarjena datoteka .env iz mcp-server/env.example.")
        print("OPOZORILO: V .env nastavite svoj SUPLENCA_API_KEY pred zagonom Dockerja/MCP.")
    else:
        print("Datoteka .env že obstaja.")


def registriraj_v_agy(python_venv: Path) -> None:
    """Registrira MCP strežnik suplenca v Antigravity CLI (agy)."""
    agy_ukaz = shutil.which("agy")
    if not agy_ukaz:
        print("Opozorilo: Ukaz 'agy' ni najden v PATH. MCP registracijo izvedite ročno:")
        print(f'  agy mcp add suplenca "{python_venv}" "{MCP_MAPA / "server.py"}"')
        return

    subprocess.run(
        [agy_ukaz, "mcp", "add", "suplenca", str(python_venv), str(MCP_MAPA / "server.py")],
        check=True,
    )
    print("MCP strežnik 'suplenca' je registriran v agy.")


def main() -> None:
    python_venv = pripravi_venv()
    pripravi_env()
    registriraj_v_agy(python_venv)


if __name__ == "__main__":
    main()
