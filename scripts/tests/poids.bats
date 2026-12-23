# Contrôle du poids des pages : verdict, orchestration et contrôles du site en production.
setup() {
  SCRIPTS="$(cd "$BATS_TEST_DIRNAME/.." && pwd)"
  MESURES="$BATS_TEST_TMPDIR/mesures.json"
}

message() { [[ "$output" == *"$1"* ]] || { echo "message absent : $1 ; reçu : $output"; return 1; }; }
pas_de_message() { [[ "$output" != *"$1"* ]] || { echo "message interdit : $1 ; reçu : $output"; return 1; }; }

ressource() { # <chemin> <genre> <mime> <octets>
  printf '{"url":"http://x%s","genre":"%s","mime":"%s","octets":%s}' "$1" "$2" "$3" "$4"
}
document() { ressource / Document text/html 1000; }
script() { ressource "/_next/$1.js" Script application/javascript "$2"; }
police() { ressource "/fonts/$1.woff2" Font font/woff2 "$2"; }
page() { # <chemin> <type> <statut> [ressource…]
  local chemin="$1" type="$2" statut="$3" IFS=,
  shift 3
  printf '{"nom":"p","chemin":"%s","type":"%s","statut":%s,"ressources":[%s]}' "$chemin" "$type" "$statut" "$*"
}
verdict() { # [page…]
  local IFS=,
  printf '{"pages":[%s]}' "$*" > "$MESURES"
  run python3 "$SCRIPTS/poids-verdict.py" "${PLAFONDS:-$SCRIPTS/poids-plafonds.json}" < "$MESURES"
}

@test "une page pile au plafond passe" {
  verdict "$(page /demo/mesure standard 200 "$(document)" "$(script a 200000)")"
  [ "$status" -eq 0 ]
  message "OK /demo/mesure (standard) : JavaScript 200,0/200 Ko"
}

@test "un octet de JavaScript en trop fait échouer" {
  verdict "$(page /demo/mesure standard 200 "$(document)" "$(script gros 200001)")"
  [ "$status" -eq 1 ]
  message "DÉPASSEMENT /demo/mesure (standard) : JavaScript"
  message "/_next/gros.js"
  message "relever un plafond demande l'accord du porteur"
}

@test "les polices au-delà de 175 Ko font échouer" {
  verdict "$(page / standard 200 "$(document)" "$(police Geist-400 175001)")"
  [ "$status" -eq 1 ]
  message "DÉPASSEMENT / (standard) : polices"
}

@test "le total au-delà de 405 Ko fait échouer, chaque type restant sous son plafond" {
  verdict "$(page / standard 200 "$(document)" "$(script a 190000)" "$(police Geist-400 170000)" \
    "$(ressource /a.css Stylesheet text/css 45000)")"
  [ "$status" -eq 1 ]
  message "DÉPASSEMENT / (standard) : total"
  pas_de_message "DÉPASSEMENT / (standard) : JavaScript"
}

@test "les images ne comptent pas" {
  verdict "$(page / standard 200 "$(document)" "$(ressource /a.jpg Image image/jpeg 900000)" \
    "$(ressource /icon.svg Other image/svg+xml 900000)")"
  [ "$status" -eq 0 ]
}

@test "les fichiers Rajdhani ext ne comptent pas" {
  verdict "$(page / standard 200 "$(document)" "$(police Geist-400 170000)" "$(police Rajdhani-600-ext 39000)")"
  [ "$status" -eq 0 ]
  message "hors plafond"
  message "Rajdhani-600-ext.woff2"
}

@test "l'accueil a ses propres plafonds" {
  verdict "$(page / accueil 200 "$(document)" "$(script a 220000)")"
  [ "$status" -eq 0 ]
  verdict "$(page / standard 200 "$(document)" "$(script a 220000)")"
  [ "$status" -eq 1 ]
}

@test "toutes les pages sont jugées" {
  verdict "$(page /un standard 200 "$(document)" "$(script a 300000)")" \
    "$(page /deux standard 200 "$(document)" "$(script b 300000)")"
  [ "$status" -eq 1 ]
  message "DÉPASSEMENT /un (standard)"
  message "DÉPASSEMENT /deux (standard)"
}

@test "une page qui ne répond pas 200 échoue" {
  verdict "$(page /absente standard 404 "$(document)")"
  [ "$status" -eq 1 ]
  message "/absente"
  message "404"
}

@test "une page sans document mesuré échoue" {
  verdict "$(page /vide standard 200)"
  [ "$status" -eq 1 ]
  message "/vide"
}

@test "un type inconnu ou aucune page : configuration refusée" {
  verdict "$(page / mystere 200 "$(document)")"
  [ "$status" -eq 2 ]
  message "mystere"
  verdict
  [ "$status" -eq 2 ]
}
