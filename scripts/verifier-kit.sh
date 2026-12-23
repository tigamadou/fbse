#!/usr/bin/env bash
# Vérifie le kit de maquettes versionné : aucun fichier interdit dans git, consignes à jour, fiches au complet.
# Usage : scripts/verifier-kit.sh · Sorties : 0 conforme, 1 écarts listés.
set -euo pipefail
cd "$(dirname "$0")/.."

ecarts=0
signaler() { echo "verifier-kit : $*" >&2; ecarts=1; }

interdits="$(git -c core.quotePath=false ls-files | grep -E '(^|/)(jeu-[^/]*\.jpg|\.DS_Store)$|^fbse-handoff/' || true)"
[ -z "$interdits" ] || signaler "fichiers interdits dans git :
$interdits"

[ -f CLAUDE.md ] || signaler "CLAUDE.md absent"
[ -d docs/kit ] || signaler "docs/kit/ absent"
perimees="$(grep -rnEi 'vanilla|npm run css|styleguide\.html|Prompt à donner' docs/kit CLAUDE.md 2>/dev/null || true)"
[ -z "$perimees" ] || signaler "consignes périmées :
$perimees"

compter() { # <dossier> <motif> <nombre attendu>
  local n
  n="$(find "$1" -name "$2" 2>/dev/null | wc -l | tr -d ' ')"
  [ "$n" = "$3" ] || signaler "$1 : $n fichiers $2, $3 attendus"
}
compter docs/kit/lots '*.md' 9
compter design/source '*.dc.html' 29
compter design/screens '*.jpg' 29

exit "$ecarts"
