#!/usr/bin/env bash
# Vérifie que 100 % des lignes modifiées par rapport à BASE sont couvertes, dans apps/api/ et apps/web/.
# Appelé par « make coverage-diff BASE=<branche> ». Sorties : 0 couvert, 1 manque ou test en échec, 2 BASE refusée.
set -euo pipefail
cd "$(dirname "$0")/.."

base="${1:-}"
[ -n "$base" ] || { echo "coverage-diff : BASE absente. Usage : make coverage-diff BASE=develop" >&2; exit 2; }
commit="$(git rev-parse -q --verify "$base^{commit}" || git rev-parse -q --verify "origin/$base^{commit}")" || {
  echo "coverage-diff : branche introuvable : $base" >&2
  exit 2
}

code=0
$COMPOSE run --rm -T api sh -c \
  'coverage run -m pytest -q && coverage xml -q -o couverture/api.xml' || code=1
$COMPOSE run --rm -T --no-deps web npx vitest run --coverage || code=1
[ "$code" = 0 ] || exit 1

racine="$PWD"
git_commun="$(git rev-parse --path-format=absolute --git-common-dir)"
docker build -q -t fbse-outils -f docker/outils.Dockerfile docker > /dev/null

# Le .git d'un worktree renvoie hors de celui-ci : dépôt et dossier git commun sont montés à leur chemin réel.
# Les rapports portent les chemins des conteneurs : ils sont ramenés à ceux du dépôt.
# diff-cover refuse de mélanger XML et LCOV : un appel par rapport.
docker run --rm -v "$racine:$racine:ro" -v "$git_commun:$git_commun:ro" -w "$racine" fbse-outils sh -c '
  sed "s|<source>/app</source>|<source>$PWD/apps/api</source>|" apps/api/couverture/api.xml > /tmp/api.xml
  sed "s|^SF:|SF:apps/web/|" apps/web/couverture/lcov.info > /tmp/web.lcov
  code=0
  for rapport in /tmp/api.xml /tmp/web.lcov; do
    diff-cover "$rapport" --compare-branch="$1" --include-untracked --fail-under=100 || code=1
  done
  exit $code
' sh "$commit"
