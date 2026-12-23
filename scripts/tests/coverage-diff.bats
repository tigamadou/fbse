load aides
setup() { preparer; }

@test "BASE absente : refus" {
  run scripts/coverage-diff.sh ""
  [ "$status" -eq 2 ]
  message "Usage"
  aucun_appel
}

@test "BASE introuvable : refus" {
  run scripts/coverage-diff.sh "inconnue"
  [ "$status" -eq 2 ]
  message "inconnue"
  aucun_appel
}

@test "BASE connue seulement du dépôt distant : acceptée" {
  git update-ref refs/remotes/origin/feature/x HEAD
  FAUX_ECHEC="pytest" run scripts/coverage-diff.sh "feature/x"
  [ "$status" -eq 1 ]
  appel "pytest"
}

@test "tests en échec : code non nul, pas de calcul de couverture" {
  FAUX_ECHEC="vitest" run scripts/coverage-diff.sh "develop"
  [ "$status" -eq 1 ]
  ! grep -q diff-cover "$APPELS"
}
