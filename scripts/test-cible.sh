#!/usr/bin/env bash
# Tests ciblés, appelé par « make test-cible T="…" ».
# Chemins depuis la racine : api/… va à pytest, web/… à Vitest, « . » lance tout.
# Sorties : 0 tout passe, 1 un test échoue, 2 chemin refusé (inconnu ou sans test).
set -euo pipefail
cd "$(dirname "$0")/.."

refuser() { echo "test-cible : $*" >&2; exit 2; }

read -ra chemins <<< "${1:-}"
[ "${#chemins[@]}" -gt 0 ] || refuser 'aucun chemin. Usage : make test-cible T="api/apps/x web/src/y"'

api=() web=() lancer_api=0 lancer_web=0 tout_api=0 tout_web=0
for chemin in "${chemins[@]}"; do
  chemin="${chemin%/}"
  case "$chemin" in *..*) refuser "chemin hors de api/ et web/ : $chemin" ;; esac
  # « fichier.py::test » désigne un test précis de pytest
  fichier="${chemin%%::*}"
  [ -e "$fichier" ] || refuser "chemin introuvable : $chemin"
  case "$chemin" in
    .) tout_api=1 tout_web=1; continue ;;
    api) tout_api=1; continue ;;
    web) tout_web=1; continue ;;
    api/* | web/*) ;;
    *) refuser "chemin hors de api/ et web/ : $chemin" ;;
  esac
  # Un chemin sans test est refusé, même à côté d'autres qui en ont : rien n'indiquerait qu'il n'a pas été testé
  [ -n "$(find "$fichier" -type f \( -name 'test_*.py' -o -name '*.test.ts' -o -name '*.test.tsx' \) -not -path '*/node_modules/*')" ] ||
    refuser "aucun test dans : $chemin"
  case "$chemin" in
    api/*) lancer_api=1; api+=("${chemin#api/}") ;;
    web/*)
      # Vitest filtre par morceau de chemin : la barre finale écarte les dossiers voisins au nom proche
      [ ! -d "$chemin" ] || chemin="$chemin/"
      lancer_web=1; web+=("${chemin#web/}")
      ;;
  esac
done
[ "$tout_api" = 0 ] || { lancer_api=1; api=(); }
[ "$tout_web" = 0 ] || { lancer_web=1; web=(); }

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
