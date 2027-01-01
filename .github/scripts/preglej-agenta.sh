#!/usr/bin/env bash
set -euo pipefail

status=0
while IFS= read -r -d '' datoteka; do
  printf '\nPregled %s\n' "$datoteka"
  if [[ -L "$datoteka" ]]; then
    printf 'Konfiguracija agenta je simbolna povezava.\n'
    status=1
  elif [[ ! -f "$datoteka" ]]; then
    printf 'Datoteka je bila odstranjena.\n'
  elif [[ "${datoteka##*/}" == SKILL.md ]]; then
    if ! skill-scanner scan "./$(dirname -- "$datoteka")" --fail-on-findings; then
      status=1
    fi
  else
    if ! zadetki=$(yara -w .github/scripts/konfiguracija-agenta.yar "./$datoteka"); then
      printf 'Napaka pri statičnem pregledu konfiguracije.\n'
      status=1
    elif [[ -n "$zadetki" ]]; then
      printf '%s\n' "$zadetki"
      status=1
    else
      printf 'Brez ugotovitev po pravilih YARA.\n'
    fi
  fi
done < "$1"

exit "$status"
