#!/usr/bin/env bash
# Donne son environnement (base, bases Redis, bucket, port) au worktree courant, ../fbse-wt-<nom>, créé à la main :
# worktree d'intégration d'une mission, correctif. Les worktrees de « make agent-up » ont déjà le leur.
# Même réservation que le moteur devteam (verrou, budget, adaptateurs) : « make agent-status » le compte,
# « make agent-down LOT=<nom> », depuis le dépôt principal, l'arrête. Relançable.
set -euo pipefail
cd "$(dirname "$0")/.."

PROFIL=complet
refuser() { echo "env-worktree : $*" >&2; exit 1; }

git_commun="$(git rev-parse --path-format=absolute --git-common-dir)"
[ "$(git rev-parse --path-format=absolute --git-dir)" != "$git_commun" ] ||
  refuser "le dépôt principal a déjà la pile principale : commande réservée aux worktrees"
principal="$(dirname "$git_commun")"
set -a
# shellcheck disable=SC1091
. "$principal/devteam.agent.conf"
set +a

dossier="$(basename "$PWD")"
lot="${dossier#"$DEVTEAM_PROJET"-wt-}"
[ "$lot" != "$dossier" ] && [ "$(dirname "$PWD")" = "$(cd "$principal/.." && pwd -P)" ] ||
  refuser "le worktree doit être à côté du dépôt principal et s'appeler $DEVTEAM_PROJET-wt-<nom> : $PWD"
[[ "$lot" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] && [ "${#lot}" -le "$DEVTEAM_LOT_MAX" ] || refuser "nom invalide : $lot"

if grep -qx 'export AGENT_ACTIF=1' .agent.env 2>/dev/null; then
  echo "env-worktree : environnement déjà en place (lot $lot)"
  exit 0
fi

verrou="$git_commun/devteam-agent-env.lock"
essais=0
until mkdir "$verrou" 2>/dev/null; do
  essais=$((essais + 1))
  [ "$essais" -le 30 ] || refuser "verrou toujours tenu : $verrou"
  sleep 1
done
trap 'rmdir "$verrou" 2>/dev/null || true' EXIT

libre="$("$principal/scripts/devteam/agent-env/agent-env.sh" budget | sed 's/.*libre_mo=//')"
cout="DEVTEAM_COUT_MO_$PROFIL"
[ "$libre" -ge "${!cout}" ] || { echo "agent-env : pas de place : $libre Mo libres, ${!cout} nécessaires" >&2; exit 75; }

DEVTEAM_ENVS_ACTIFS="$(grep -lx 'export AGENT_ACTIF=1' "$principal/../$DEVTEAM_PROJET"-wt-*/.agent.env 2>/dev/null || true)"
DEVTEAM_ENV_LOT="$PWD/.agent.env"
export DEVTEAM_ENVS_ACTIFS DEVTEAM_ENV_LOT

chaque_ressource() { # <action>
  local r param
  for r in $DEVTEAM_RESSOURCES; do
    param="${r#*:}"
    "$principal/scripts/devteam-adaptateurs/${r%%:*}.sh" "$1" "$lot" "${param//\{lot\}/$lot}" || return
  done
}

variables="$(chaque_ressource variables)"
chaque_ressource creer
printf 'export AGENT_LOT=%s\nexport AGENT_PROFIL=%s\nexport AGENT_ACTIF=1\n%s\n' "$lot" "$PROFIL" "$variables" > .agent.env
echo "env-worktree : environnement prêt (lot $lot). Ensuite : make up"
