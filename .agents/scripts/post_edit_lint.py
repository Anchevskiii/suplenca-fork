import json
import os
import subprocess
import sys


def main() -> None:
    try:
        vhod = json.load(sys.stdin)
    except Exception:
        print("{}")
        return

    args = (vhod.get("toolCall", {}) or {}).get("args", {}) or {}
    pot = str(args.get("Path", ""))
    if not pot or not os.path.exists(pot):
        print("{}")
        return

    koren = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    norm = pot.replace("\\", "/")

    if norm.endswith(".py") and "/backend/" in norm:
        venv_ruff = os.path.join(koren, "backend", ".venv", "Scripts", "ruff.exe")
        ruff_cmd = venv_ruff if os.path.exists(venv_ruff) else "ruff"
        subprocess.run([ruff_cmd, "check", pot], cwd=os.path.join(koren, "backend"), capture_output=True)
    elif (norm.endswith(".js") or norm.endswith(".jsx")) and "/frontend/" in norm:
        subprocess.run(["npx", "eslint", pot], cwd=os.path.join(koren, "frontend"), capture_output=True, shell=True)

    print("{}")


if __name__ == "__main__":
    main()
