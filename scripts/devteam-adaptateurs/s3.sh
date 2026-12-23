#!/usr/bin/env bash
# Adaptateur devteam : un bucket S3 par lot. Ressource : s3:<bucket> (ex. s3:fbse-{lot}).
# Rien à créer ici : l'API crée son bucket et règle ses droits au démarrage (commande preparer_stockage).
set -euo pipefail

action="${1:-}" bucket="${3:-}"

case "$action" in variables | creer | liberer) ;; *) echo "Usage : $0 variables|creer|liberer <lot> <bucket>" >&2; exit 2 ;; esac
[[ "$bucket" =~ ^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$ ]] || { echo "s3 : nom de bucket invalide « $bucket »" >&2; exit 1; }

[ "$action" != variables ] || echo "export S3_BUCKET=$bucket"
