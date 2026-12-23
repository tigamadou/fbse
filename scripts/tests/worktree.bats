load aides
setup() {
  preparer
  unset COMPOSE
  WT="$BATS_TEST_TMPDIR/fbse-wt-integration"
  git worktree add -q -b feature/x "$WT"
}

@test "worktree sans environnement : aucune commande n'atteint la pile principale" {
  cd "$WT"
  for cible in up down demo "test-cible T=." migrations-check generate e2e; do
    run make $cible
    [ "$status" -ne 0 ]
    message "make env-worktree"
  done
  aucun_appel
}

@test "worktree sans environnement : l'aide reste disponible" {
  cd "$WT"
  run make help
  [ "$status" -eq 0 ]
}

@test "dépôt principal : les commandes visent la pile principale" {
  run make migrations-check
  [ "$status" -eq 0 ]
  appel "compose -p fbse "
}

@test "env-worktree donne au worktree ses propres ressources" {
  cd "$WT"
  run make env-worktree
  [ "$status" -eq 0 ]
  grep -qx "export AGENT_LOT=integration" .agent.env
  grep -qx "export AGENT_ACTIF=1" .agent.env
  grep -qx "export DB_NAME=fbse_integration" .agent.env
  grep -qx "export S3_BUCKET=fbse-integration" .agent.env
  grep -qx "export AGENT_PORT=3410" .agent.env
  run make migrations-check
  [ "$status" -eq 0 ]
  appel "compose -p fbse-ag-integration "
  pas_d_appel "compose -p fbse "
}

@test "env-worktree : deux worktrees n'ont ni port ni numéro Redis en commun" {
  git worktree add -q -b fix/y "$BATS_TEST_TMPDIR/fbse-wt-y"
  (cd "$WT" && make env-worktree)
  (cd "$BATS_TEST_TMPDIR/fbse-wt-y" && make env-worktree)
  communs="$(cat "$WT/.agent.env" "$BATS_TEST_TMPDIR/fbse-wt-y/.agent.env" | grep -E "REDIS|PORT" | cut -d= -f2 | sort | uniq -d)"
  [ -z "$communs" ]
}

@test "env-worktree : relancée, elle garde le même environnement" {
  cd "$WT"
  make env-worktree
  avant="$(cat .agent.env)"
  run make env-worktree
  [ "$status" -eq 0 ]
  [ "$(cat .agent.env)" = "$avant" ]
}

@test "env-worktree : refusée dans le dépôt principal, sous un autre nom ou sans mémoire libre" {
  run make env-worktree
  [ "$status" -ne 0 ]
  [ ! -f .agent.env ]
  git worktree add -q -b autre "$BATS_TEST_TMPDIR/ailleurs"
  cd "$BATS_TEST_TMPDIR/ailleurs"
  run make env-worktree
  [ "$status" -ne 0 ]
  message "fbse-wt-"
  cd "$WT"
  FAUX_MEMOIRE=3000000000 run make env-worktree
  [ "$status" -ne 0 ]
  message "pas de place"
  [ ! -f .agent.env ]
}

@test "migrations-check nomme chaque app : une app sans dossier migrations est contrôlée aussi" {
  cd "$DEPOT"
  mkdir -p apps/api/apps/jeux apps/api/apps/brouillon
  touch apps/api/apps/jeux/apps.py apps/api/apps/courriel/apps.py
  run make migrations-check
  [ "$status" -eq 0 ]
  appel "--check --dry-run courriel jeux"
}
