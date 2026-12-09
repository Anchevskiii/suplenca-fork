import json
import re
import sys

OBCUTLJIVE_DATOTEKE = (".env", ".pem", ".key", "id_rsa", "id_ed25519")
NEVARNI_UKAZI = (
    r"\brm\s+-[^\s]*r[^\s]*f",
    r"\brm\s+-[^\s]*f[^\s]*r",
    r"Remove-Item\b.*-Recurse.*-Force",
    r"\bgit\s+push\s+(--force|-f)\b",
    r"\bgit\s+reset\s+--hard\b",
)


def main() -> None:
    try:
        vhod = json.load(sys.stdin)
    except Exception:
        print(json.dumps({"decision": "ask"}))
        return

    klic = vhod.get("toolCall", {})
    ime = klic.get("name", "")
    args = klic.get("args", {}) or {}

    pot = str(args.get("Path", "")).replace("\\", "/").lower()
    if ime in ("read_file", "edit_file", "write_file") and pot:
        ime_datoteke = pot.rsplit("/", 1)[-1]
        if ime_datoteke == ".env" or ime_datoteke.startswith(".env.") or any(pot.endswith(k) for k in OBCUTLJIVE_DATOTEKE):
            print(json.dumps({
                "decision": "deny",
                "reason": "Dostop do občutljivih datotek (.env, zasebni ključi) je prepovedan.",
            }))
            return

    ukaz = str(args.get("CommandLine", ""))
    if ime == "run_command" and ukaz:
        for vzorec in NEVARNI_UKAZI:
            if re.search(vzorec, ukaz, re.IGNORECASE):
                print(json.dumps({
                    "decision": "deny",
                    "reason": "Izvajanje nevarnih ukazov (rm -rf, git push --force, git reset --hard) je prepovedano.",
                }))
                return

    print(json.dumps({"decision": "ask"}))


if __name__ == "__main__":
    main()
