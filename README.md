# Plateforme FBSE

Site public, comptes, compétitions et administration de la Fédération Béninoise des Sports Électroniques.
Next.js (`apps/web/`) affiche, Django (`apps/api/`) porte les données et les règles.

## Démarrer

Sur la machine, il faut Docker, `make`, `git` et `gh` (pour les PR). Rien d'autre à installer.

```bash
make up
```

| Adresse | Service |
|---|---|
| <http://localhost:3400> | Site ; l'API est sous `/api/`, les fichiers publics sous `/media/` |
| <http://localhost:3401> | Mailpit : tous les e-mails envoyés en local |
| <http://localhost:3402> | S3 local |

`make demo` charge les données de démonstration, `make down` arrête tout en gardant les données.

## Travailler

| Commande | Effet |
|---|---|
| `make test-cible T="apps/api/apps/courriel apps/web/src/api"` | Tests des chemins donnés (`.` pour tout) |
| `make coverage-diff BASE=develop` | 100 % des lignes modifiées couvertes |
| `make format`, `make lint`, `make typecheck` | Mise en forme, règles, types |
| `make generate` | Contrat d'API et types du client, après un changement d'API |
| `make e2e` | Tests dans un navigateur, sur la pile lancée |

`make help` liste toutes les commandes. Après un changement de dépendances : `make build`, puis `make up`.

## Documents

- [Règles du projet](CLAUDE.md)
- [Conception d'ensemble de la v1](docs/superpowers/specs/2026-12-23-plateforme-fbse-v1-design.md)
- [Plans](docs/superpowers/plans/) · [fiches des lots](docs/kit/lots/) · [maquettes](design/README.md)
- [Réglages devteam](.claude/devteam.projet.md), pour les missions menées par des agents
