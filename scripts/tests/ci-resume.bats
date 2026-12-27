# Résumé des échecs de la CI. Un faux gh répond à la place de GitHub, avec des journaux au format réel.
setup() {
  RESUME="$BATS_TEST_DIRNAME/../ci-resume.py"
  export REPONSES="$BATS_TEST_TMPDIR/reponses" GITHUB_REPOSITORY=f/d GITHUB_RUN_ID=7 GITHUB_RUN_ATTEMPT=2
  export GITHUB_STEP_SUMMARY="$BATS_TEST_TMPDIR/resume.md"
  mkdir -p "$REPONSES/journaux" "$REPONSES/annotations" "$BATS_TEST_TMPDIR/bin"
  cat > "$BATS_TEST_TMPDIR/bin/gh" <<'GH'
#!/usr/bin/env bash
for chemin; do :; done
case "$chemin" in
  repos/f/d/actions/runs/7/attempts/2/jobs*) cat "$REPONSES/jobs.json" ;;
  repos/f/d/actions/jobs/*/logs) id="${chemin%/logs}"; cat "$REPONSES/journaux/${id##*/}" ;;
  repos/f/d/check-runs/*/annotations*) id="${chemin%/annotations*}"; cat "$REPONSES/annotations/${id##*/}" ;;
  *) echo "appel inattendu : $chemin" >&2; exit 1 ;;
esac
GH
  chmod +x "$BATS_TEST_TMPDIR/bin/gh"
  export PATH="$BATS_TEST_TMPDIR/bin:$PATH"
}

job() { # <id> <nom> <conclusion> <étape arrêtée> [message d'annotation]
  python3 - "$@" <<'PY'
import json, os, sys
id, nom, fin, etape, message = (*sys.argv[1:], "Process completed with exit code 2.")[:5]
dossier = os.environ["REPONSES"]
with open(f"{dossier}/annotations/{id}", "w") as f:
    json.dump([{"message": message}], f)
etapes = [{"name": "Set up job", "conclusion": "success"}, {"name": etape, "conclusion": fin or None}]
lien = f"https://exemple.test/job/{id}"
with open(f"{dossier}/jobs", "a") as f:
    print(json.dumps({"id": int(id), "name": nom, "conclusion": fin or None, "html_url": lien, "steps": etapes}), file=f)
PY
}
journal() { # <id> : le texte lu sur l'entrée, daté ligne à ligne comme par GitHub
  sed 's/^/2026-12-27T12:09:01.7965357Z /' > "$REPONSES/journaux/$1"
}
resumer() {
  printf '{"jobs":[%s]}' "$(paste -sd, "$REPONSES/jobs")" > "$REPONSES/jobs.json"
  run python3 "$RESUME"
  [ "$status" -eq 0 ] || { echo "$output"; return 1; }
  RESUME_ECRIT="$(cat "$GITHUB_STEP_SUMMARY")"
}
annonce() { grep -qxF -- "$1" <<<"$output" || { echo "annonce absente : $1 ; reçu : $output"; return 1; }; }
resume() { [[ "$RESUME_ECRIT" == *"$1"* ]] || { echo "absent du résumé : $1 ; reçu : $RESUME_ECRIT"; return 1; }; }
pas_dans_resume() { [[ "$RESUME_ECRIT" != *"$1"* ]] || { echo "interdit : $1 ; reçu : $RESUME_ECRIT"; return 1; }; }

@test "un test navigateur en échec est nommé, avec son fichier, sa ligne et son erreur" {
  job 11 "e2e 2/12" failure 'Run make e2e ARGS="--shard=2/12"'
  journal 11 <<'FIN'
##[group]Run make e2e ARGS="--shard=2/12"
##[endgroup]
Running 3 tests using 2 workers
  ✓  1 [768] › tests/contact.spec.ts:482:3 › page conforme (1.3s)

  1) [768] › tests/demo/sommaire.spec.ts:152:1 › les titres s’alignent ─────────

    Error: expect(received).toBe(expected)
    Expected: 1

  2) [1024] › tests/demo/sommaire.spec.ts:152:1 › les titres s’alignent ─────────

    Error: expect(received).toBe(expected)

  2 failed
make: *** [make/standard.mk:63: e2e] Error 1
##[error]Process completed with exit code 2.
##[group]Run make ps
journaux des conteneurs
FIN
  resumer
  annonce "::error title=e2e 2/12::2 tests en échec — https://exemple.test/job/11"
  annonce "::error file=apps/web/e2e/tests/demo/sommaire.spec.ts,line=152,title=e2e 2/12::les titres s’alignent (768, 1024)"
  resume "[e2e 2/12](https://exemple.test/job/11)"
  resume "2 tests en échec"
  resume "Expected: 1"
  grep -q '^<pre>  1) ' "$GITHUB_STEP_SUMMARY" # en début de ligne, sinon Markdown en sort à la première ligne vide
  pas_dans_resume "journaux des conteneurs"
}

@test "un délai dépassé est dit tel quel, avec le point atteint" {
  job 12 "e2e 6/12" cancelled 'Run make e2e ARGS="--shard=6/12"' \
    "The job has exceeded the maximum execution time of 20m0s"
  journal 12 <<'FIN'
Running 842 tests using 2 workers
  ✓  840 [1920] › tests/a.spec.ts:1:1 › a (1.0s)
  ✓  841 [1920] › tests/a.spec.ts:2:1 › b (1.0s)
##[error]The operation was canceled.
FIN
  resumer
  annonce "::error title=e2e 6/12::délai dépassé (20m0s), arrêté au test 841 sur 842, aucun test en échec — https://exemple.test/job/12"
}

@test "un délai dépassé après des échecs ne dit pas « aucun test en échec »" {
  job 12 "e2e 6/12" cancelled "Run make e2e" "The job has exceeded the maximum execution time of 20m0s"
  journal 12 <<'FIN'
Running 9 tests using 2 workers
  ✘  1 [375] › tests/a.spec.ts:7:1 › a (1.0s)
  ✓  2 [375] › tests/a.spec.ts:9:1 › b (1.0s)
##[error]The operation was canceled.
FIN
  resumer
  annonce "::error title=e2e 6/12::délai dépassé (20m0s), arrêté au test 2 sur 9, 1 test en échec — https://exemple.test/job/12"
  annonce "::error file=apps/web/e2e/tests/a.spec.ts,line=7,title=e2e 6/12::a (375)"
}

@test "une panne d'installation montre l'étape et la dernière erreur" {
  job 13 "e2e 4/12" failure "Run make up"
  journal 13 <<'FIN'
##[group]Run make up
##[endgroup]
unknown: failed to copy: registry-1.docker.io: 502 Bad Gateway
make: *** [Makefile:35: infra] Error 1
##[error]Process completed with exit code 2.
FIN
  resumer
  annonce "::error title=e2e 4/12::étape « make up » en échec, avant les tests — https://exemple.test/job/13"
  resume "502 Bad Gateway"
}

@test "un échec de pytest reste visible malgré la suite de Vitest qui le suit" {
  job 14 "test-cible T=." failure "Run make test-cible T=."
  { cat <<'FIN'
=================================== FAILURES ===================================
E       assert 'mineur' not in 'texte'

apps/selections/tests/test_schema.py:31: AssertionError
=========================== short test summary info ============================
FAILED apps/selections/tests/test_schema.py::test_retenue - assert 'mineur' not in 'texte'
FIN
    for i in $(seq 100); do echo " ✓ src/fichier$i.test.ts (1 test) 5ms"; done
    echo "##[error]Process completed with exit code 2."; } | journal 14
  resumer
  annonce "::error file=apps/api/apps/selections/tests/test_schema.py,line=31,title=test-cible T=.::test_retenue"
  resume "assert &#x27;mineur&#x27; not in"
}

@test "un échec de Vitest est nommé une seule fois" {
  job 15 "test-cible T=." failure "Run make test-cible T=."
  journal 15 <<'FIN'
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/composants/Card/Card.test.tsx > Card > affiche le nom
AssertionError: expected 'a' to be 'b'
 ❯ src/composants/Card/Card.test.tsx:12:5
 FAIL  src/composants/Card/Card.test.tsx > Card > affiche le nom
##[error]Process completed with exit code 2.
FIN
  resumer
  annonce "::error title=test-cible T=.::1 test en échec — https://exemple.test/job/15"
  annonce "::error file=apps/web/src/composants/Card/Card.test.tsx,line=12,title=test-cible T=.::Card > affiche le nom"
}

@test "une autre vérification montre ses dernières lignes" {
  job 16 lint failure "Run make lint"
  { for i in $(seq 90); do echo "ligne $i."; done
    echo "##[error]Process completed with exit code 2."; } | journal 16
  resumer
  annonce "::error title=lint::étape « make lint » en échec — https://exemple.test/job/16"
  resume "ligne 90."
  pas_dans_resume "ligne 40."
}

@test "couleurs du terminal, balises et commandes GitHub d'un journal sont neutralisées" {
  job 17 lint failure "Run make lint"
  printf '\033[31mrouge\033[0m <img src=x> </pre>\n::warning::injecté\n##[error]fin\n' | journal 17
  resumer
  resume "rouge &lt;img src=x&gt; &lt;/pre&gt;"
  [[ "$output" != *"injecté"* ]]
}

@test "une ligne démesurée est coupée : GitHub refuse un résumé trop lourd" {
  job 17 lint failure "Run make lint"
  { head -c 2000000 /dev/zero | tr '\0' x; echo; echo "##[error]fin"; } | journal 17
  resumer
  [ "$(wc -c < "$GITHUB_STEP_SUMMARY")" -lt 2000 ]
}

@test "les jobs réussis, sautés ou en cours ne sont pas cités" {
  job 1 poids success "Run make poids"
  job 2 typecheck skipped "Run make typecheck"
  job 3 ci-ok "" "Résumé"
  job 16 lint failure "Run make lint"
  echo "##[error]fin" | journal 16
  resumer
  pas_dans_resume poids
  pas_dans_resume typecheck
  pas_dans_resume ci-ok
}

@test "au plus dix annonces, la limite de GitHub, et le résumé garde tout" {
  job 11 "e2e 1/12" failure "Run make e2e"
  { for i in $(seq 14); do echo "  $i) [375] › tests/a.spec.ts:$i:1 › cas $i ────"; done
    echo "##[error]fin"; } | journal 11
  resumer
  [ "$(grep -c '^::error' <<<"$output")" -eq 10 ]
  resume "cas 14"
}

@test "un journal illisible : le job reste nommé, avec son lien" {
  job 18 lint failure "Run make lint"
  resumer
  annonce "::error title=lint::étape « make lint » en échec — https://exemple.test/job/18"
  resume "Journal indisponible"
}

@test "GitHub ne répond pas : un avertissement, sans autre échec" {
  run python3 "$RESUME"
  [ "$status" -eq 0 ]
  [[ "$output" == *"::warning::Résumé des échecs indisponible"* ]]
}
