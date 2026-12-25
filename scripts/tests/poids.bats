# Contrôle du poids des pages : verdict, orchestration et contrôles du site en production.
setup() {
  SCRIPTS="$(cd "$BATS_TEST_DIRNAME/.." && pwd)"
  MESURES="$BATS_TEST_TMPDIR/mesures.json"
}

message() { [[ "$output" == *"$1"* ]] || { echo "message absent : $1 ; reçu : $output"; return 1; }; }
pas_de_message() { [[ "$output" != *"$1"* ]] || { echo "message interdit : $1 ; reçu : $output"; return 1; }; }

ressource() { # <chemin> <genre> <mime> <octets>
  printf '{"url":"http://x%s","genre":"%s","mime":"%s","octets":%s,"statut":%s}' "$1" "$2" "$3" "$4" "${5:-200}"
}
document() { ressource / Document text/html 1000; }
script() { ressource "/_next/$1.js" Script application/javascript "$2"; }
police() { ressource "/fonts/$1.woff2" Font font/woff2 "$2"; }
page() { # <chemin> <type> <statut> [ressource…]
  local chemin="$1" type="$2" statut="$3" IFS=,
  shift 3
  printf '{"nom":"p","chemin":"%s","final":"%s","type":"%s","statut":%s,"ressources":[%s]}' \
    "$chemin" "${FINAL:-$chemin}" "$type" "$statut" "$*"
}
page_images() { # <budget, tel quel en JSON> <chemin> <type> <statut> [ressource…]
  local budget="$1"
  shift
  local json
  json="$(page "$@")"
  printf '%s,"images":%s}' "${json%\}}" "$budget"
}
photo() { ressource "/media/$1.jpg" Image image/jpeg "$2"; }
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

# --- budget d'images, facultatif, déclaré par la page ---

@test "des images pile au budget passent" {
  verdict "$(page_images 120 / accueil 200 "$(document)" "$(photo a 120000)")"
  [ "$status" -eq 0 ]
  message "OK / (accueil)"
  message "· images 120,0/120 Ko"
}

@test "un octet d'image en trop fait échouer" {
  verdict "$(page_images 120 / accueil 200 "$(document)" "$(photo lourde 120001)")"
  [ "$status" -eq 1 ]
  message "DÉPASSEMENT / (accueil) : images"
  message "/media/lourde.jpg"
  message "relever un plafond demande l'accord du porteur"
}

@test "toutes les images comptent ensemble" {
  verdict "$(page_images 120 / accueil 200 "$(document)" "$(photo a 70000)" \
    "$(ressource /icon.svg Other image/svg+xml 60000)")"
  [ "$status" -eq 1 ]
  message "images 130,0 Ko pour 120 Ko (+10,0 Ko)"
}

@test "sans budget, les images ne sont ni jugées ni affichées" {
  verdict "$(page / accueil 200 "$(document)" "$(photo a 900000)")"
  [ "$status" -eq 0 ]
  pas_de_message "images"
}

@test "un budget nul refuse la moindre image" {
  verdict "$(page_images 0 / accueil 200 "$(document)" "$(photo a 1)")"
  [ "$status" -eq 1 ]
  message "DÉPASSEMENT / (accueil) : images"
}

@test "les images ne pèsent pas dans le total" {
  verdict "$(page_images 600 / standard 200 "$(document)" "$(photo a 500000)")"
  [ "$status" -eq 0 ]
  message "total 1,0/405 Ko"
}

@test "un budget d'images invalide est refusé" {
  for budget in '"120"' true -1; do
    verdict "$(page_images "$budget" /liste accueil 200 "$(document)")"
    [ "$status" -eq 2 ] || { echo "accepté : $budget"; return 1; }
    message "/liste"
  done
}

# --- poids.sh, avec un faux docker qui journalise chaque appel ---
@test "une ressource en 4xx ou 5xx échoue, nommée, même si le poids passe" {
  verdict "$(page /demo/mesure standard 200 "$(document)" \
    "$(ressource /fonts/absente.woff2 Font text/html 500 404)" "$(ressource /_next/casse.js Script text/plain 20 500)")"
  [ "$status" -eq 1 ]
  message "http://x/fonts/absente.woff2 répond 404"
  message "http://x/_next/casse.js répond 500"
  pas_de_message "OK /demo/mesure"
}

@test "une page redirigée échoue : une autre page serait pesée sous son nom" {
  FINAL=/connexion verdict "$(FINAL=/connexion page /compte standard 200 "$(document)")"
  [ "$status" -eq 1 ]
  message "/compte"
  message "redirigée vers /connexion"
  pas_de_message "OK /compte"
  # Jugée même sans document mesuré : celui de la page abandonnée peut manquer
  FINAL=/connexion verdict "$(FINAL=/connexion page /compte standard 200)"
  message "redirigée vers /connexion"
}


faux_docker() {
  export APPELS="$BATS_TEST_TMPDIR/appels"
  : > "$APPELS"
  mkdir -p "$BATS_TEST_TMPDIR/bin"
  cat > "$BATS_TEST_TMPDIR/bin/docker" <<'FAUX'
#!/usr/bin/env bash
echo "docker $*" >> "$APPELS"
case "$*" in
  *"config --images api") echo img-api ;;
  *"config --images web") echo img-web ;;
  *"config --images e2e") echo img-e2e ;;
  *"config --images proxy") echo img-proxy ;;
  # « - » et non « :- » : une liste vide reste vide
  *"compose.infra.yml config --images"*) printf '%b' "${FAUX_INFRA-redis:8\npostgres:18\nrustfs/rustfs:1\n}" ;;
  inspect*) echo "${FAUX_ETAT:-true}" ;;
  *"manage.py shell"*) echo /media/poids/temoin.txt ;;
  exec*http://proxy/media/*) exit "${FAUX_MEDIA:-0}" ;;
  "exec ${FAUX_SONDE_DE:-aucun} "*) exit 1 ;;
  exec*) exit 0 ;;
  logs*) echo "journal du serveur" ;;
  *poids-mesure.mjs*) echo '{"pages": []}' ;;
  *poids-mesure.test.mjs*) exit "${FAUX_TESTS:-0}" ;;
  *poids-verdict.py*) exit "${FAUX_VERDICT:-0}" ;;
  *poids-production.py*--api-arretee) exit "${FAUX_PANNE:-0}" ;;
  *poids-production.py*) exit "${FAUX_PRODUCTION:-0}" ;;
esac
FAUX
  chmod +x "$BATS_TEST_TMPDIR/bin/docker"
  export PATH="$BATS_TEST_TMPDIR/bin:$PATH" COMPOSE="docker compose -p essai"
  unset AGENT_LOT PLAFONDS POIDS_DELAI FAUX_INFRA
}
appel() { grep -qF -- "$1" "$APPELS" || { echo "appel attendu absent : $1"; cat "$APPELS"; return 1; }; }
pas_d_appel() { ! grep -qF -- "$1" "$APPELS" || { echo "appel interdit : $1"; cat "$APPELS"; return 1; }; }
rang() { grep -nF -m 1 -- "$1" "$APPELS" | cut -d: -f1; }
dernier_appel() { [[ "$(tail -n 1 "$APPELS")" == "$1"* ]] || { echo "dernier appel attendu : $1"; cat "$APPELS"; return 1; }; }

@test "compile et sert dans un conteneur jetable, supprimé à la fin" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "next build"
  appel "next start --hostname 0.0.0.0 --port 3000"
  appel "FBSE_ENV=local"
  appel "rm -f -v fbse-poids-principal"
  dernier_appel "docker network rm fbse-poids-principal"
  pas_d_appel " exec web"
  pas_d_appel " up "
  pas_d_appel " down"
}

@test "une seule compilation, et un second démarrage en production qui est contrôlé" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  [ "$(grep -o 'next build' "$APPELS" | wc -l)" -eq 1 ]
  appel "FBSE_ENV=production npx next start --hostname 0.0.0.0 --port 3001"
  appel "--network container:fbse-poids-principal"
  appel "poids-production.py http://127.0.0.1:3001"
}

@test "un lot a sa propre pile" {
  faux_docker
  AGENT_LOT=4-poids run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "network create fbse-poids-4-poids"
  appel "--name fbse-poids-4-poids "
  for service in postgres redis s3 api proxy mesure; do appel "--name fbse-poids-4-poids-$service "; done
  appel "network rm fbse-poids-4-poids"
  pas_d_appel "fbse-poids-principal"
}

@test "un verdict en échec fait échouer et supprime le conteneur" {
  faux_docker
  FAUX_VERDICT=1 run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  # Les contrôles de production ont lieu quand même : tout se voit en une exécution
  appel "poids-production.py"
  dernier_appel "docker network rm"
}

@test "un écart en production fait échouer" {
  faux_docker
  FAUX_PRODUCTION=1 run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  appel "poids-verdict.py"
  dernier_appel "docker network rm"
}

@test "un serveur arrêté échoue avec ses journaux, sans mesurer" {
  faux_docker
  FAUX_ETAT=false FAUX_SONDE_DE=fbse-poids-principal run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  appel "logs fbse-poids-principal"
  pas_d_appel "poids-mesure.mjs"
  message "journal du serveur"
}

@test "un serveur qui ne répond pas est abandonné au bout du délai" {
  faux_docker
  POIDS_DELAI=1 FAUX_SONDE_DE=fbse-poids-principal run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  appel "logs fbse-poids-principal"
  pas_d_appel "poids-mesure.mjs"
}

@test "chaque sonde d'attente est bornée : un service muet ne bloque pas la boucle" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "exec fbse-poids-principal-postgres pg_isready -t 3 "
  appel "exec fbse-poids-principal-redis timeout 3 redis-cli ping"
  appel "exec fbse-poids-principal-s3 curl --max-time 3 "
  appel "timeout=3)"
  appel "AbortSignal.timeout(10000)"
  appel "exec fbse-poids-principal-proxy wget -T 3 "
}

@test "PLAFONDS choisit le fichier de plafonds" {
  faux_docker
  PLAFONDS=scripts/tests/poids-plafonds-nuls.json run "$SCRIPTS/poids.sh"
  appel "poids-verdict.py scripts/tests/poids-plafonds-nuls.json"
}

@test "les 503 sont contrôlés sur le même site, une fois l'API arrêtée" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "docker stop fbse-poids-principal-api"
  appel "poids-production.py http://127.0.0.1:3001 --api-arretee"
  [ "$(rang 'poids-mesure.mjs http')" -lt "$(rang 'stop fbse-poids-principal-api')" ]
  [ "$(rang 'poids-production.py')" -lt "$(rang 'stop fbse-poids-principal-api')" ]
  [ "$(rang 'stop fbse-poids-principal-api')" -lt "$(rang '--api-arretee')" ]
}

@test "un écart API arrêtée fait échouer" {
  faux_docker
  FAUX_PANNE=1 run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  dernier_appel "docker network rm"
}

@test "un écart avant l'arrêt n'empêche pas le contrôle des 503, et fait échouer" {
  faux_docker
  FAUX_PRODUCTION=1 run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  appel "--api-arretee"
}

# --- contrôles du site démarré en production, sur un faux site ---

teardown() {
  [ -z "${SITE_PID:-}" ] || kill "$SITE_PID" 2>/dev/null || true
}

production() { # [défaut du faux site…] ; « api-arretee » contrôle le site dans cet état
  local port="$BATS_TEST_TMPDIR/port" option=()
  [[ " $* " != *" api-arretee "* ]] || option=(--api-arretee)
  python3 "$BATS_TEST_DIRNAME/poids-faux-site.py" "$port" "$@" 3>&- &
  SITE_PID=$!
  timeout 10 sh -c "until [ -s '$port' ]; do sleep 0.05; done"
  run python3 "$SCRIPTS/poids-production.py" "http://127.0.0.1:$(cat "$port")" ${option[@]+"${option[@]}"}
}
relancer() { # [défaut…] : un autre faux site dans le même test
  kill "$SITE_PID"
  rm "$BATS_TEST_TMPDIR/port"
  production "$@"
}
refuse() { # <chemin>… : en échec, chacun nommé
  [ "$status" -eq 1 ] || { echo "accepté ; reçu : $output"; return 1; }
  local chemin
  for chemin in "$@"; do message "ÉCHEC $chemin :" || return 1; done
}

@test "un site fermé comme attendu passe" {
  production
  [ "$status" -eq 0 ]
  message "OK /demo/mesure : 404"
  message "OK /en/inconnu : 404"
}

@test "une démonstration ouverte en production échoue" {
  production demo-ouverte
  [ "$status" -eq 1 ]
  message "ÉCHEC /demo/composants"
  message "ÉCHEC /en/demo/composants"
  message "ÉCHEC /fr/demo/composants"
  message "ÉCHEC /demo/mesure"
}

@test "une démonstration ouverte au seul en-tête RSC échoue" {
  production rsc-ouverte
  [ "$status" -eq 1 ]
  message "ÉCHEC /demo/composants (RSC)"
  pas_de_message "ÉCHEC /demo/mesure"
}

@test "un 404 qui envoie quand même la démonstration échoue" {
  production demo-envoyee
  [ "$status" -eq 1 ]
  message "octets"
}

@test "une redirection au lieu du 404 échoue" {
  production redirection
  [ "$status" -eq 1 ]
  message "ÉCHEC /fr/demo/composants"
  message "308"
}

@test "un accueil en panne échoue : le contrôle ne réussit pas à vide" {
  production accueil
  [ "$status" -eq 1 ]
  message "ÉCHEC / :"
}

@test "une 404 sans rendu serveur échoue" {
  production vide-rendue-par-le-navigateur
  [ "$status" -eq 1 ]
  ecart /inconnu "h1 « Cette page n’existe pas ou a été déplacée » absent du HTML servi"
  ecart /en/inconnu "h1 « This page does not exist or has been moved » absent du HTML servi"
}

@test "une 404 sans la langue, le titre, l'en-tête, le pied ou le statut échoue" {
  for defaut in langue titre sans-entete sans-pied statut-introuvable; do
    production "$defaut"
    [ "$status" -eq 1 ] || { echo "accepté : $defaut"; return 1; }
    message "ÉCHEC /en/inconnu"
    kill "$SITE_PID"
    rm "$BATS_TEST_TMPDIR/port"
  done
}

RETIRE=/actualites/ancien-appel-aux-benevoles
ARTICLE=/actualites/la-selection-tekken-devoilee-pour-les-championnats-dafrique

@test "API en marche : l'accueil, la liste et l'article servis avec leurs contenus passent" {
  production
  [ "$status" -eq 0 ]
  for chemin in / /en /actualites /en/actualites "$ARTICLE" "/en$ARTICLE"; do message "OK $chemin : 200"; done
}

@test "API en marche : un accueil portant le message de panne échoue" {
  production accueil-panne
  refuse / /en
  ecart / "message de panne servi"
  ecart /en "message de panne servi"
  ecart / "API de la pile de mesure"
  pas_de_message "aucun lien vers un article"
}

@test "API en marche : un accueil sans aucun article échoue" {
  production accueil-sans-article
  refuse / /en
  ecart / "aucun lien vers un article"
  ecart /en "aucun lien vers un article"
  pas_de_message "message de panne servi"
}

@test "API en marche : la page de secours de l'accueil servie en 200 échoue" {
  production accueil-secours
  refuse / /en
  ecart /en "message de panne servi"
  ecart /en "aucun lien vers un article"
}

@test "API en marche : une liste avec son message d'erreur en 200 échoue" {
  production liste-en-panne
  refuse /actualites /en/actualites
  ecart /actualites "message d'erreur servi"
  ecart /en/actualites "message d'erreur servi"
  ecart /actualites "API de la pile de mesure"
  pas_de_message "ÉCHEC $ARTICLE"
}

@test "API en marche : une liste sans aucun article échoue" {
  production liste-sans-article
  refuse /actualites /en/actualites
  ecart /en/actualites "aucun lien vers un article"
}

@test "API en marche : un article avec son message d'erreur en 200 échoue" {
  production article-en-panne
  refuse "$ARTICLE" "/en$ARTICLE"
  ecart "$ARTICLE" "message d'erreur servi"
  ecart "/en$ARTICLE" "message d'erreur servi"
  pas_de_message "ÉCHEC /actualites :"
}

@test "API en marche : un article sans son chapô échoue" {
  production article-sans-chapo
  refuse "$ARTICLE" "/en$ARTICLE"
  ecart "/en$ARTICLE" "chapô de l'article absent"
}

@test "les fiches absentes et retirées sont contrôlées dans les deux langues" {
  production
  [ "$status" -eq 0 ]
  message "OK /actualites/article-inconnu : 404"
  message "OK /en/actualites/article-inconnu : 404"
  message "OK $RETIRE : 410"
  message "OK /en$RETIRE : 410"
  pas_de_message "503"
}

@test "un article inconnu qui ne répond pas 404 échoue" {
  production article-inconnu-present
  refuse /actualites/article-inconnu /en/actualites/article-inconnu
  message "404 attendu"
  pas_de_message "ÉCHEC /inconnu"
  pas_de_message "ÉCHEC $RETIRE"
}

@test "un article retiré qui répond 404 au lieu de 410 échoue" {
  production retire-oublie
  refuse "$RETIRE" "/en$RETIRE"
  message "410 attendu"
  message "h1 « This content no longer exists » absent"
  pas_de_message "ÉCHEC /actualites/article-inconnu"
}

@test "API arrêtée : la liste et la fiche répondent 503, et l'accueil 200" {
  production api-arretee
  [ "$status" -eq 0 ]
  message "OK / : 200"
  for chemin in /actualites /en/actualites "$ARTICLE" "/en$ARTICLE"; do message "OK $chemin : 503"; done
  pas_de_message "410"
}

@test "API arrêtée : une liste ou une fiche qui ne répond pas 503 échoue" {
  production api-arretee panne-ignoree
  refuse /actualites /en/actualites "$ARTICLE" "/en$ARTICLE"
  message "503 attendu"
}

@test "API arrêtée : un accueil en panne échoue" {
  production api-arretee accueil
  refuse /
}

@test "une fiche 410 ou 503 sans la langue, le titre, l'en-tête, le pied ou le rendu serveur échoue" {
  production
  for defaut in langue titre sans-entete sans-pied vide-rendue-par-le-navigateur; do
    relancer "$defaut"
    refuse "/en$RETIRE" || { echo "accepté (410) : $defaut"; return 1; }
    relancer api-arretee "$defaut"
    refuse /en/actualites "/en$ARTICLE" || { echo "accepté (503) : $defaut"; return 1; }
  done
}

@test "l'article dont le 503 est vérifié répond d'abord 200, dans les deux langues" {
  production
  [ "$status" -eq 0 ]
  message "OK $ARTICLE : 200"
  message "OK /en$ARTICLE : 200"
}

@test "un article renommé échoue avant l'arrêt de l'API" {
  production article-renomme
  refuse "$ARTICLE" "/en$ARTICLE"
  message "répond 404, 200 attendu"
  # La panne répond 503 pour n'importe quelle adresse : elle seule ne verrait rien
  relancer api-arretee article-renomme
  [ "$status" -eq 0 ]
}

@test "un article témoin dans la mauvaise langue échoue" {
  production langue
  refuse "/en$ARTICLE"
}

@test "API arrêtée : l'accueil de secours passe dans les deux langues" {
  production api-arretee
  [ "$status" -eq 0 ]
  message "OK / : 200"
  message "OK /en : 200"
}

PISTE=" (libellé changé ? mettre à jour SECOURS d'après les dictionnaires « carrousel », « accueil-cartes » et « accueil »)"
ecart() { # <chemin> <texte> : sur la ligne d'échec de ce chemin, pas ailleurs
  local ligne
  ligne="$(grep -F -- "ÉCHEC $1 : " <<< "$output")" || { echo "aucun échec pour $1 ; reçu : $output"; return 1; }
  [[ "$ligne" == *"$2"* ]] || { echo "écart absent pour $1 : $2 ; reçu : $ligne"; return 1; }
}

@test "API arrêtée : un accueil sans h1 est refusé par le contrôle du h1, dans les deux langues" {
  production api-arretee sans-h1
  refuse / /en
  ecart / "h1 « Fédération Béninoise des Sports Électroniques » absent du HTML servi$PISTE"
  ecart /en "h1 « Benin Esports Federation » absent du HTML servi$PISTE"
}

@test "API arrêtée : un accueil sans la présentation échoue et nomme la copie à vérifier" {
  production api-arretee sans-presentation
  refuse / /en
  ecart / "présentation de la fédération absente du HTML servi$PISTE"
  ecart /en "présentation de la fédération absente du HTML servi$PISTE"
}

@test "API arrêtée : un accueil sans « Pourquoi nous rejoindre » échoue et nomme la copie à vérifier" {
  production api-arretee sans-rejoindre
  refuse / /en
  ecart / "h2 « Pourquoi nous rejoindre » absent du HTML servi$PISTE"
  ecart /en "h2 « Why join us » absent du HTML servi$PISTE"
}

@test "API arrêtée : un accueil sans le message court échoue et nomme la copie à vérifier" {
  production api-arretee sans-message
  refuse / /en
  ecart / "message de panne absent du HTML servi$PISTE"
  ecart /en "message de panne absent du HTML servi$PISTE"
}

@test "API arrêtée : un accueil sans titre de document échoue, sans renvoyer aux copies" {
  production api-arretee sans-title
  for defaut in sans-title title-vide; do
    relancer api-arretee "$defaut"
    refuse / /en || { echo "accepté : $defaut"; return 1; }
    ecart / "title vide ou absent"
    ecart /en "title vide ou absent"
    pas_de_message "SECOURS"
  done
}

@test "API arrêtée : un accueil sans la langue, l'en-tête ou le pied échoue" {
  production api-arretee langue
  refuse /en
  ecart /en "lang « fr », « en » attendu"
  for defaut in sans-entete:en-tête sans-pied:pied; do
    relancer api-arretee "${defaut%:*}"
    refuse / /en || { echo "accepté : $defaut"; return 1; }
    ecart / "${defaut#*:} absent du HTML servi"
    ecart /en "${defaut#*:} absent du HTML servi"
  done
}

@test "un argument inconnu est refusé" {
  run python3 "$SCRIPTS/poids-production.py" http://127.0.0.1:1 --autre
  [ "$status" -eq 2 ]
}

@test "un site injoignable échoue" {
  run python3 "$SCRIPTS/poids-production.py" http://127.0.0.1:1
  [ "$status" -eq 1 ]
  message "ÉCHEC /"
}

@test "les tests de la mesure passent avant la compilation" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "e2e node --test /poids/tests/poids-mesure.test.mjs"
  [ "$(grep -n 'poids-mesure.test.mjs' "$APPELS" | cut -d: -f1)" -lt "$(grep -n 'next build' "$APPELS" | cut -d: -f1)" ]
}

@test "des tests de la mesure en échec arrêtent tout, sans compiler" {
  faux_docker
  FAUX_TESTS=1 run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  pas_d_appel "next build"
  pas_d_appel "network create"
}

@test "le message du délai dépassé dit que la compilation y est comprise" {
  faux_docker
  POIDS_DELAI=1 FAUX_SONDE_DE=fbse-poids-principal run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  message "au bout de 1 s, compilation comprise (POIDS_DELAI)"
}

# --- la pile jetable : API, données de démonstration et /media/ ---

@test "la mesure a sa propre pile, sans toucher à une pile existante" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "network create fbse-poids-principal"
  appel "--name fbse-poids-principal "
  for service in postgres redis s3 api proxy; do appel "--name fbse-poids-principal-$service "; done
  for interdit in " up" " down" " exec -p" "fbse_infra" "-p 127.0.0.1" " --publish"; do pas_d_appel "$interdit"; done
  ! grep -E 'compose .* run ' "$APPELS" || { echo "conteneur lancé par Compose"; return 1; }
}

@test "l'API est peuplée et prête avant la compilation du site" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "-e API_URL=http://api:8000"
  pas_d_appel "127.0.0.1:9 "
  [ "$(rang donnees_demo)" -lt "$(rang api/v1/sante)" ]
  [ "$(rang api/v1/sante)" -lt "$(rang 'next build')" ]
}

@test "la mesure passe par le proxy, qui sert /media/" {
  faux_docker
  run "$SCRIPTS/poids.sh"
  [ "$status" -eq 0 ]
  appel "docker/Caddyfile:/etc/caddy/Caddyfile:ro"
  appel "poids-mesure.mjs http://proxy /pages"
  [ "$(rang http://proxy/media/poids/temoin.txt)" -lt "$(rang 'poids-mesure.mjs http')" ]
}

@test "un /media/ non servi échoue sans mesurer" {
  faux_docker
  FAUX_MEDIA=1 run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  message "poids : /media/ n'est pas servi"
  appel "logs fbse-poids-principal-proxy"
  appel "logs fbse-poids-principal-s3"
  pas_d_appel "poids-mesure.mjs http"
}

@test "une API qui ne démarre pas échoue avec ses journaux" {
  faux_docker
  POIDS_DELAI=1 FAUX_SONDE_DE=fbse-poids-principal-api run "$SCRIPTS/poids.sh"
  [ "$status" -eq 1 ]
  message "fbse-poids-principal-api"
  appel "logs fbse-poids-principal-api"
  pas_d_appel "next build"
}

@test "tout est supprimé à la fin, succès ou échec" {
  local noms="fbse-poids-principal" service
  for service in postgres redis s3 api proxy mesure; do noms="$noms fbse-poids-principal-$service"; done
  for verdict in 0 1; do
    faux_docker
    FAUX_VERDICT="$verdict" run "$SCRIPTS/poids.sh"
    [ "$status" -eq "$verdict" ]
    [ "$(tail -n 2 "$APPELS")" = "docker rm -f -v $noms"$'\n'"docker network rm fbse-poids-principal" ] \
      || { cat "$APPELS"; return 1; }
  done
}

@test "une image d'infrastructure introuvable arrête tout" {
  faux_docker
  FAUX_INFRA="" run "$SCRIPTS/poids.sh"
  [ "$status" -eq 2 ]
  message "compose.infra.yml"
  pas_d_appel "network create"
}
