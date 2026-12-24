#!/usr/bin/env bash
# Compile le site pour la production, mesure le poids de ses pages, puis contrôle le site démarré en production.
# La mesure monte sa propre pile jetable avec « docker run », sur un réseau à son nom : PostgreSQL, Redis, S3, API avec
# les données de démonstration, site compilé et proxy Caddy. Ni port publié, ni volume nommé : la pile en cours et son
# « .next » ne sont pas touchés, et tout est supprimé à la fin. Compose ne sert qu'à construire les images et à donner
# leurs noms.
# Une seule mesure à la fois par lot : le nettoyage initial supprime tout ce qui porte le nom « fbse-poids-<lot> », y
# compris la pile d'une mesure en cours. Il ne refuse pas de démarrer : il doit aussi retirer les conteneurs restés en
# marche après une exécution tuée.
# Usage : COMPOSE="docker compose …" scripts/poids.sh · Variables : PLAFONDS, AGENT_LOT, POIDS_DELAI (secondes, 180 par
# défaut : attente de chaque service ; pour le site, compilation comprise)
# Sorties : 0 tout passe, 1 dépassement, écart en production ou service qui ne démarre pas, 2 configuration invalide.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${COMPOSE:?COMPOSE absente : lancer « make poids »}"
read -ra compose <<< "$COMPOSE"
plafonds="${PLAFONDS:-scripts/poids-plafonds.json}"
delai="${POIDS_DELAI:-180}"
base="fbse-poids-${AGENT_LOT:-principal}"
conteneurs=("$base" "$base-postgres" "$base-redis" "$base-s3" "$base-api" "$base-proxy" "$base-mesure")
mesures="$(mktemp)"

nettoyer() {
  docker rm -f -v "${conteneurs[@]}" >/dev/null 2>&1 || true
  docker network rm "$base" >/dev/null 2>&1 || true
}
trap 'rm -f "$mesures"' EXIT

# Images de l'infrastructure : leurs versions restent écrites dans le seul « compose.infra.yml »
infra="$(docker compose -f compose.infra.yml config --images)"
image_infra() {
  grep -m 1 "^$1:" <<< "$infra" || { echo "poids : image « $1 » absente de compose.infra.yml" >&2; exit 2; }
}
image_postgres="$(image_infra postgres)"
image_redis="$(image_infra redis)"
image_s3="$(image_infra rustfs/rustfs)"

"${compose[@]}" build api web e2e >&2
image_api="$("${compose[@]}" config --images api)"
image_web="$("${compose[@]}" config --images web)"
image_e2e="$("${compose[@]}" --profile e2e config --images e2e)"
image_proxy="$("${compose[@]}" config --images proxy)"

# Reliquat d'une exécution tuée
nettoyer
trap 'rm -f "$mesures"; nettoyer' EXIT

# La mesure a ses propres tests, qui demandent le Node et le navigateur de l'image « e2e » : avant tout démarrage
docker run --rm --name "$base-mesure" --network none --init --ipc host -v "$PWD/scripts:/poids:ro" \
  "$image_e2e" node --test /poids/tests/poids-mesure.test.mjs >&2

lancer() { # <conteneur> <alias sur le réseau> <option de docker run…> <image> [commande…]
  local conteneur="$1" alias="$2"
  shift 2
  docker run -d --name "$conteneur" --network "$base" --network-alias "$alias" "$@" >/dev/null
}

attendre() { # <conteneur> <commande de sonde, lancée dedans…>
  local conteneur="$1" limite=$((SECONDS + delai)) nom="le conteneur $1" precision="" cause
  [ "$conteneur" != "$base" ] || { nom="le site compilé" precision=", compilation comprise"; }
  shift
  until docker exec "$conteneur" "$@" >/dev/null 2>&1; do
    cause=""
    if [ "$(docker inspect -f '{{.State.Running}}' "$conteneur")" != true ]; then
      cause="$nom s'est arrêté"
    elif [ "$SECONDS" -ge "$limite" ]; then
      cause="$nom ne répond pas au bout de $delai s$precision (POIDS_DELAI)"
    fi
    if [ -n "$cause" ]; then
      docker logs "$conteneur" >&2
      echo "poids : $cause" >&2
      exit 1
    fi
    sleep 1
  done
}

docker network create "$base" >/dev/null

# Identifiants locaux, les mêmes que dans les fichiers Compose
lancer "$base-postgres" postgres -e POSTGRES_USER=fbse -e POSTGRES_PASSWORD=fbse -e POSTGRES_DB=fbse "$image_postgres"
lancer "$base-redis" redis "$image_redis"
lancer "$base-s3" s3 -e RUSTFS_ACCESS_KEY=fbse -e RUSTFS_SECRET_KEY=fbse-local "$image_s3"
attendre "$base-postgres" pg_isready -t 3 -h 127.0.0.1 -U fbse -d fbse
attendre "$base-redis" timeout 3 redis-cli ping
attendre "$base-s3" curl --max-time 3 -fsS http://127.0.0.1:9000/health

# Aucun envoi d'e-mail n'est attendu : « mailpit » n'est pas lancé
lancer "$base-api" api -v "$PWD/apps/api:/app:ro" \
  -e FBSE_ENV=local -e SITE_URL=http://localhost:3400 \
  -e DB_HOST=postgres -e DB_NAME=fbse -e DB_USER=fbse -e DB_PASSWORD=fbse \
  -e REDIS_URL_CACHE=redis://redis:6379/0 -e REDIS_URL_FILE=redis://redis:6379/1 \
  -e S3_ENDPOINT=http://s3:9000 -e S3_ENDPOINT_NAVIGATEUR=http://proxy -e S3_BUCKET=fbse \
  -e S3_ACCESS_KEY=fbse -e S3_SECRET_KEY=fbse-local -e EMAIL_HOST=mailpit -e EMAIL_PORT=1025 \
  "$image_api" sh -c "python manage.py migrate --noinput && python manage.py preparer_stockage \
&& python manage.py donnees_demo && exec python manage.py runserver 0.0.0.0:8000 --noreload"
attendre "$base-api" \
  python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/v1/sante', timeout=3)"

# Le site n'est compilé qu'une fois l'API peuplée : une page prérendue lit ainsi les vraies données.
# Une seule compilation, deux démarrages : le port 3000 en « local » pour la mesure (les démonstrations y sont
# ouvertes), le port 3001 en « production » pour les contrôles.
lancer "$base" web -v "$PWD/apps/web:/app" -v /app/node_modules -v /app/.next \
  -e FBSE_ENV=local -e SITE_URL=http://localhost:3400 -e API_URL=http://api:8000 "$image_web" sh -c \
  "npx next build && { FBSE_ENV=production npx next start --hostname 0.0.0.0 --port 3001 & exec npx next start --hostname 0.0.0.0 --port 3000; }"
lancer "$base-proxy" proxy -v "$PWD/docker/Caddyfile:/etc/caddy/Caddyfile:ro" -e S3_BUCKET=fbse "$image_proxy"

# Toute réponse HTTP des deux serveurs vaut « prêt »
sonde="Promise.all([3000, 3001].map((port) => fetch('http://127.0.0.1:' + port + '/', { redirect: 'manual', signal: AbortSignal.timeout(10000) }))).then(() => process.exit(0), () => process.exit(1))"
attendre "$base" node -e "$sonde"
attendre "$base-proxy" wget -T 3 -q -O /dev/null http://127.0.0.1:80/_proxy

# Témoin : sans « /media/ », les images manqueraient et les pages paraîtraient plus légères
temoin="from django.core.files.base import ContentFile; from django.core.files.storage import storages; \
public = storages['public']; print(public.url(public.save('poids/temoin.txt', ContentFile(b'temoin'))))"
lecture="fetch(process.argv[1], { signal: AbortSignal.timeout(10000) }).then((r) => process.exit(r.status === 200 ? 0 : 1), () => process.exit(1))"
adresse="$(docker exec "$base-api" python manage.py shell -v 0 -c "$temoin")"
if ! docker exec "$base" node -e "$lecture" "http://proxy$adresse"; then
  docker logs "$base-proxy" >&2
  docker logs "$base-s3" >&2
  echo "poids : /media/ n'est pas servi" >&2
  exit 1
fi

docker run --rm --name "$base-mesure" --network "$base" --init --ipc host \
  -v "$PWD/scripts:/poids:ro" -v "$PWD/apps/web/poids:/pages:ro" "$image_e2e" \
  node /poids/poids-mesure.mjs http://proxy /pages > "$mesures"

# Tous les jugements ont toujours lieu : une exécution montre tout ce qui ne va pas
verdict=0
docker run --rm -i -v "$PWD:/depot:ro" -w /depot fbse-outils \
  python3 scripts/poids-verdict.py "$plafonds" < "$mesures" || verdict=$?
controler_production() { # [--api-arretee]
  docker run --rm --network "container:$base" -v "$PWD:/depot:ro" -w /depot fbse-outils \
    python3 scripts/poids-production.py http://127.0.0.1:3001 "$@"
}
production=0
controler_production || production=$?
# En dernier : les 503 demandent une API arrêtée
docker stop "$base-api" >/dev/null
controler_production --api-arretee || production=$?

[ "$verdict" -eq 0 ] || exit "$verdict"
exit "$production"
