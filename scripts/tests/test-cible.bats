load aides
setup() { preparer; }

@test "répartit les chemins entre pytest et Vitest" {
  run scripts/test-cible.sh "api/apps/courriel web/src/api"
  [ "$status" -eq 0 ]
  appel "api pytest apps/courriel"
  appel "web npx vitest run src/api"
  [ "$(wc -l < "$APPELS")" -eq 2 ]
}

@test "un seul côté demandé : un seul outil lancé" {
  run scripts/test-cible.sh "web/src/api/a.test.ts"
  [ "$status" -eq 0 ]
  [ "$(wc -l < "$APPELS")" -eq 1 ]
  appel "web npx vitest run src/api/a.test.ts"
}

@test "le point lance tout" {
  run scripts/test-cible.sh "."
  [ "$status" -eq 0 ]
  appel "api pytest"
  appel "web npx vitest run"
}

@test "accepte un test pytest précis" {
  run scripts/test-cible.sh "api/apps/courriel/test_a.py::test_un"
  [ "$status" -eq 0 ]
  appel "api pytest apps/courriel/test_a.py::test_un"
}

@test "T vide : refus" {
  run scripts/test-cible.sh ""
  [ "$status" -eq 2 ]
  message "Usage"
  aucun_appel
}

@test "chemin inexistant : refus, rien n'est lancé" {
  run scripts/test-cible.sh "api/apps/courriel web/src/absent"
  [ "$status" -eq 2 ]
  message "web/src/absent"
  aucun_appel
}

@test "chemin hors de api/ et web/ : refus" {
  for chemin in README.md /etc api/../README.md; do
    run scripts/test-cible.sh "$chemin"
    [ "$status" -eq 2 ]
    message "$chemin"
  done
  aucun_appel
}

@test "échec de pytest : code non nul, Vitest a tourné quand même" {
  FAUX_ECHEC="pytest" run scripts/test-cible.sh "."
  [ "$status" -ne 0 ]
  appel "vitest"
}

@test "échec de Vitest : code non nul" {
  FAUX_ECHEC="vitest" run scripts/test-cible.sh "."
  [ "$status" -ne 0 ]
  appel "pytest"
}
