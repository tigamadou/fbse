#!/usr/bin/env bash
# Compile le site pour la production, mesure le poids de ses pages, puis contrôle le site démarré en production.
# Tout se passe dans un conteneur jetable : la pile en cours et son « .next » ne sont pas touchés.
# Usage : COMPOSE="docker compose …" scripts/poids.sh · Variables : PLAFONDS, AGENT_LOT, POIDS_DELAI (secondes, 180 par
# défaut : attente du site compilé, compilation comprise)
# Sorties : 0 tout passe, 1 dépassement, écart en production ou site qui ne démarre pas, 2 configuration invalide.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${COMPOSE:?COMPOSE absente : lancer « make poids »}"
read -ra compose <<< "$COMPOSE"
plafonds="${PLAFONDS:-scripts/poids-plafonds.json}"
nom="fbse-poids-${AGENT_LOT:-principal}"
mesures="$(mktemp)"

nettoyer() {
  docker rm -f -v "$nom" >/dev/null 2>&1 || true
}
trap 'rm -f "$mesures"; nettoyer' EXIT

"${compose[@]}" build web e2e >&2
nettoyer

# La mesure a ses propres tests, qui demandent le Node et le navigateur du service « e2e » : avant la compilation
"${compose[@]}" run --rm -T --no-deps -v "$PWD/scripts:/poids:ro" e2e node --test /poids/tests/poids-mesure.test.mjs >&2

# Une seule compilation, deux démarrages : le port 3000 en « local » pour la mesure (les démonstrations y sont
# ouvertes), le port 3001 en « production » pour les contrôles.
# L'API est volontairement injoignable : la mesure ne dépend ni de la pile en cours ni de la machine.
"${compose[@]}" run -d --no-deps --name "$nom" \
  -e FBSE_ENV=local -e SITE_URL=http://localhost:3400 -e API_URL=http://127.0.0.1:9 web sh -c \
  "npx next build && { FBSE_ENV=production npx next start --hostname 0.0.0.0 --port 3001 & exec npx next start --hostname 0.0.0.0 --port 3000; }" >&2

# Toute réponse HTTP des deux serveurs vaut « prêt »
sonde="Promise.all([3000, 3001].map((port) => fetch('http://127.0.0.1:' + port + '/', { redirect: 'manual', signal: AbortSignal.timeout(10000) }))).then(() => process.exit(0), () => process.exit(1))"
delai="${POIDS_DELAI:-180}"
limite=$((SECONDS + delai))
until docker exec "$nom" node -e "$sonde" >/dev/null 2>&1; do
  cause=""
  if [ "$(docker inspect -f '{{.State.Running}}' "$nom")" != true ]; then
    cause="le site compilé s'est arrêté"
  elif [ "$SECONDS" -ge "$limite" ]; then
    cause="le site compilé ne répond pas au bout de $delai s, compilation comprise (POIDS_DELAI)"
  fi
  if [ -n "$cause" ]; then
    docker logs "$nom" >&2
    echo "poids : $cause" >&2
    exit 1
  fi
  sleep 1
done

"${compose[@]}" run --rm -T --no-deps -v "$PWD/scripts:/poids:ro" -v "$PWD/apps/web/poids:/pages:ro" e2e \
  node /poids/poids-mesure.mjs "http://$nom:3000" /pages > "$mesures"

# Les deux jugements ont toujours lieu : une exécution montre tout ce qui ne va pas
verdict=0
docker run --rm -i -v "$PWD:/depot:ro" -w /depot fbse-outils \
  python3 scripts/poids-verdict.py "$plafonds" < "$mesures" || verdict=$?
production=0
docker run --rm --network "container:$nom" -v "$PWD:/depot:ro" -w /depot fbse-outils \
  python3 scripts/poids-production.py http://127.0.0.1:3001 || production=$?

[ "$verdict" -eq 0 ] || exit "$verdict"
exit "$production"
