setup() { A="$BATS_TEST_DIRNAME/../devteam-adaptateurs"; }

@test "postgres : un nom de base sans tiret, propre au lot" {
  run "$A/postgres.sh" variables 2-actus fbse_2-actus
  [ "$status" -eq 0 ]
  [ "$output" = "export DB_NAME=fbse_2_actus" ]
}

@test "postgres : nom de base dangereux refusé" {
  run "$A/postgres.sh" variables x 'fbse"; DROP'
  [ "$status" -ne 0 ]
}

@test "s3 : un bucket propre au lot" {
  run "$A/s3.sh" variables 2-actus fbse-2-actus
  [ "$status" -eq 0 ]
  [ "$output" = "export S3_BUCKET=fbse-2-actus" ]
}

@test "redis : deux numéros, jamais ceux de la pile principale ni d'un autre lot" {
  echo "export REDIS_DB_1=2" > "$BATS_TEST_TMPDIR/a.env"
  DEVTEAM_ENVS_ACTIFS="$BATS_TEST_TMPDIR/a.env" run "$A/redis.sh" variables 2-actus 2
  [ "$status" -eq 0 ]
  [ "$output" = "export REDIS_DB_1=3
export REDIS_DB_2=4" ]
}

@test "port : le premier port libre" {
  echo "export AGENT_PORT=3410" > "$BATS_TEST_TMPDIR/a.env"
  DEVTEAM_ENVS_ACTIFS="$BATS_TEST_TMPDIR/a.env" run "$A/port.sh" variables 2-actus 3410-3419
  [ "$output" = "export AGENT_PORT=3411" ]
}

@test "port : plage pleine, code 75" {
  actifs=""
  for p in 3410 3411 3412 3413 3414 3415 3416 3417 3418 3419; do
    echo "export AGENT_PORT=$p" > "$BATS_TEST_TMPDIR/$p.env"
    actifs="$actifs$BATS_TEST_TMPDIR/$p.env
"
  done
  DEVTEAM_ENVS_ACTIFS="$actifs" run "$A/port.sh" variables 2-actus 3410-3419
  [ "$status" -eq 75 ]
}
