#!/usr/bin/env bash
# Dit si la CI doit tout vérifier : « code=false » quand seule la documentation change entre BASE et HEAD.
# Au moindre doute, « code=true ». docs/kit et CLAUDE.md comptent comme du code : make lint les contrôle.
set -euo pipefail

base="${1:?Usage : ci-portee.sh BASE HEAD}"
head="${2:?Usage : ci-portee.sh BASE HEAD}"

if ! fichiers="$(git -c core.quotePath=false diff --name-only --no-renames "$base...$head")" || [ -z "$fichiers" ]; then
  echo "code=true"
  exit 0
fi

while IFS= read -r fichier; do
  case "$fichier" in
    docs/kit/*) echo "code=true"; exit 0 ;;
    docs/* | README.md) ;;
    *) echo "code=true"; exit 0 ;;
  esac
done <<<"$fichiers"

echo "code=false"
