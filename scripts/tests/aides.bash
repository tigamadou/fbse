# Dépôt jetable et faux docker, communs aux tests des scripts.
preparer() {
  SCRIPTS="$(cd "$BATS_TEST_DIRNAME/.." && pwd)"
  export APPELS="$BATS_TEST_TMPDIR/appels"
  : > "$APPELS"
  export PATH="$BATS_TEST_DIRNAME/fakes:$PATH" COMPOSE="docker compose -p essai"
  DEPOT="$BATS_TEST_TMPDIR/depot"
  mkdir -p "$DEPOT/scripts" "$DEPOT/apps/api/apps/courriel" "$DEPOT/apps/web/src/api"
  cp "$SCRIPTS"/*.sh "$DEPOT/scripts/"
  cp -R "$SCRIPTS/devteam" "$SCRIPTS/devteam-adaptateurs" "$DEPOT/scripts/"
  cp -R "$SCRIPTS/../Makefile" "$SCRIPTS/../make" "$SCRIPTS/../devteam.agent.conf" "$DEPOT/"
  touch "$DEPOT/apps/api/apps/courriel/test_a.py" "$DEPOT/apps/web/src/api/a.test.ts" "$DEPOT/README.md"
  cd "$DEPOT" || return 1
  git init -q -b develop .
  git add -A
  git -c user.name=t -c user.email=t@example.com commit -q --allow-empty -m init
}
appel() { grep -qF -- "$1" "$APPELS" || { echo "appel attendu absent : $1"; cat "$APPELS"; return 1; }; }
pas_d_appel() { ! grep -qF -- "$1" "$APPELS" || { echo "appel interdit : $1"; cat "$APPELS"; return 1; }; }
aucun_appel() { [ ! -s "$APPELS" ] || { cat "$APPELS"; return 1; }; }
message() { [[ "$output" == *"$1"* ]] || { echo "message absent : $1 ; reçu : $output"; return 1; }; }
