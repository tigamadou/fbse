setup() {
  PORTEE="$BATS_TEST_DIRNAME/../ci-portee.sh"
  cd "$BATS_TEST_TMPDIR"
  git init -q -b develop .
  git config user.name test
  git config user.email test@example.test
  mkdir -p docs/kit docs/specs apps/web
  touch README.md CLAUDE.md docs/kit/a.md docs/specs/a.md apps/web/a.ts
  git add . && git commit -qm base
  git switch -q -c travail
}

modifier() {
  local f
  for f in "$@"; do mkdir -p "$(dirname "$f")"; echo x >> "$f"; done
  git add -A && git commit -qm modif
}

verifier() {
  run "$PORTEE" develop HEAD
  [ "$status" -eq 0 ]
  [ "$output" = "code=$1" ]
}

@test "documentation seule : rien à vérifier" {
  modifier docs/specs/a.md "docs/specs/à lire.md" README.md
  verifier false
}

@test "du code : tout vérifier" {
  modifier apps/web/a.ts
  verifier true
}

@test "documentation et code : tout vérifier" {
  modifier docs/specs/a.md apps/web/a.ts
  verifier true
}

@test "docs/kit et CLAUDE.md sont contrôlés par make lint : tout vérifier" {
  modifier docs/kit/a.md
  verifier true
  git reset -q --hard develop
  modifier CLAUDE.md
  verifier true
}

@test "un chemin qui ressemble à docs/ : tout vérifier" {
  modifier apps/web/docs/a.md docs.sh
  verifier true
}

@test "un fichier de code déplacé dans docs/ : tout vérifier" {
  git mv apps/web/a.ts docs/a.ts && git commit -qm deplace
  verifier true
}

@test "les commits arrivés sur develop entre-temps ne comptent pas" {
  modifier docs/specs/a.md
  git switch -q develop
  modifier apps/web/a.ts
  git switch -q travail
  verifier false
}

@test "aucun changement ou base inconnue : tout vérifier" {
  verifier true
  run "$PORTEE" 0000000000000000000000000000000000000000 HEAD
  [ "$status" -eq 0 ]
  [ "${lines[${#lines[@]}-1]}" = "code=true" ]
}
