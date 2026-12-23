#!/usr/bin/env bash
# Tests ciblés, appelé par « make test-cible T="…" ».
# Chemins depuis la racine : api/… va à pytest, web/… à Vitest, « . » lance tout.
# Sorties : 0 tout passe, 1 un test échoue ou aucun test trouvé, 2 chemin refusé.
set -euo pipefail
cd "$(dirname "$0")/.."

refuser() { echo "test-cible : $*" >&2; exit 2; }

read -ra chemins <<< "${1:-}"
[ "${#chemins[@]}" -gt 0 ] || refuser 'aucun chemin. Usage : make test-cible T="api/apps/x web/src/y"'

api=() web=() lancer_api=0 lancer_web=0
for chemin in "${chemins[@]}"; do
  case "$chemin" in *..*) refuser "chemin hors de api/ et web/ : $chemin" ;; esac
  # « fichier.py::test » désigne un test précis de pytest
  [ -e "${chemin%%::*}" ] || refuser "chemin introuvable : $chemin"
  case "$chemin" in
    .) lancer_api=1 lancer_web=1 ;;
    api | api/) lancer_api=1 ;;
    web | web/) lancer_web=1 ;;
    api/*) lancer_api=1; api+=("${chemin#api/}") ;;
    web/*) lancer_web=1; web+=("${chemin#web/}") ;;
    *) refuser "chemin hors de api/ et web/ : $chemin" ;;
  esac
done

# Les deux outils tournent toujours : un échec du premier ne cache pas ceux du second.
# ${tableau[@]+…} : sans cela, bash 3.2 refuse un tableau vide.
code=0
if [ "$lancer_api" = 1 ]; then
  $COMPOSE run --rm -T api pytest ${api[@]+"${api[@]}"} || code=1
fi
if [ "$lancer_web" = 1 ]; then
  $COMPOSE run --rm -T --no-deps web npx vitest run ${web[@]+"${web[@]}"} || code=1
fi
exit "$code"
