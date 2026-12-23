# Plateforme FBSE

Plateforme de la Fédération Béninoise des Sports Électroniques : site public, comptes, compétitions, administration.
Next.js affiche (`apps/web/`), Django porte les données et les règles (`apps/api/`).

- Conception d'ensemble, qui fait foi : `docs/superpowers/specs/2026-12-23-plateforme-fbse-v1-design.md`
- Fiches des lots : `docs/kit/lots/` · design system : `docs/kit/02-design-system.md` · données : `docs/kit/03-donnees.md`
- Maquettes : `design/` (lecture seule ; mode d'emploi dans `design/README.md`)
- Valeurs lues par devteam : `.claude/devteam.projet.md`

## Interface

- **Aucun framework CSS**, aucune bibliothèque de composants UI. SCSS natif, `@use` / `@forward`, jamais `@import`.
- `apps/web/src/styles/abstracts/_tokens.scss` est la **seule source** de couleurs, polices, tailles, espacements, rayons,
  ombres et points de rupture. Un token manque : l'y ajouter. Pas de valeur en dur ailleurs.
- **BEM** : `l-` mise en page, `c-` composant, `p-` page, `u-` utilitaire, `is-` / `has-` états.
- **Mobile d'abord** : base à 375 px, puis `@include mq(md)`. Fonds pleine largeur, contenu limité à 1440 px par
  `.l-container`.
- **Composants serveur par défaut**, composants client seulement pour une interaction. Contenu et liens utilisables
  sans JavaScript.
- **WCAG 2.1 AA** : HTML sémantique, contraste ≥ 4,5:1, focus visible, clavier, `prefers-reduced-motion`.
- **FR / EN** : aucun texte en dur dans un composant client ; prévoir 30 % de longueur en plus pour l'anglais.
- **3G** : polices auto-hébergées, images `srcset` et `loading="lazy"` sous la ligne de flottaison.
- **Couleurs** : anthracite sur blanc. Vert et rouge réservés aux statuts, jaune jamais en texte. Le vainqueur d'un
  match se lit par la graisse, jamais par la couleur.
- Le logo est le sigle texte « FBSE » en Rajdhani 700.
- Les images des maquettes sont des illustrations ; la mise en page est la référence.

## Architecture

- Next.js ne se connecte jamais à la base : il passe par l'API, avec le client typé de `apps/web/src/api/`.
- Pas d'admin Django. L'administration est le panel sur mesure dans Next.js.
- Tout e-mail passe par `apps.courriel.services.envoyer_courriel` (file Celery ; Mailpit en local).
- Tout fichier envoyé va dans S3. Le stockage par défaut est **privé** ; utiliser `StockagePublic` pour ce qui est
  affiché sur le site.
- Les jeux sont des données, jamais du code en dur.
- Fichiers **générés**, jamais modifiés à la main : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts` (`make generate`).

## Éviter les conflits entre lots

- Une app Django = un dossier `apps/api/apps/<domaine>/`, découvert par son `apps.py`. Ses routes vont dans son `urls.py`,
  ses données de démonstration dans son `demo.py`. Aucune liste centrale à modifier.
- Un composant React importe son propre SCSS, placé à côté de lui. Pas d'index central.
- Un composant = un fichier dans `docs/composants/`.

## Commandes

Sur la machine : seulement `docker`, `make`, `git`, `gh`. `make help` liste tout.

`make up` · `make test-cible T="apps/api/apps/courriel apps/web/src/api"` · `make coverage-diff BASE=develop` · `make lint` ·
`make format` · `make typecheck` · `make generate` · `make check-generated` · `make migrations-check` ·
`make e2e-fixtures` · `make e2e` · `make poids`

Chaque page livrée ajoute son fichier dans `apps/web/poids/`. Un dépassement se corrige ; relever un plafond
(`scripts/poids-plafonds.json`) demande l’accord du porteur. `make poids` lance sa propre API avec les données de
démonstration ; une page peut déclarer dans son fichier un budget d'images `"images": <Ko>`, mesuré à l'ouverture en
375 px, sans défilement.

## Tests

- Test écrit d'abord, vu en échec, puis code.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données.
- 100 % du code modifié est couvert.
- Jamais de `retry` ni d'attente fixe pour masquer une instabilité.
- Ne pas changer le code de production pour faire passer un mauvais test : le signaler.
- Chaque test vit dans l'application qu'il teste, à côté de son sujet : `apps/api/apps/<domaine>/tests/`, `*.test.ts(x)` près
  du code dans `apps/web/src/`, tests navigateur dans `apps/web/e2e/tests/`, un fichier par page.
- Toute interface : un test de bout en bout et un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

## Git

- Branche d'intégration : `develop`. Branches : `feature/<slug>`, `feature/<slug>-<lot>`, `fix/<slug>-<sujet>`.
- Conventional Commits en français, une ligne, sans trailer. Jamais de `--force` ni de `--no-verify`.
- Le dépôt est **public** : aucun secret, aucune donnée réelle, aucun fichier `jeu-*.jpg`.
