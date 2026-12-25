# Jeux, API — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le modèle `Jeu` porte la fiche d'un jeu ; des services l'enregistrent, l'activent (adresse figée, lien
court `/g/<code>`) et le désactivent ; l'API sert la liste (`GET /api/v1/jeux`), la page (`GET /api/v1/jeux/{slug}`) et
leurs routes d'état ; la démonstration montre les six jeux, leurs tournois, une communauté et un jeu désactivé.

**Architecture** : tout vit dans `apps/jeux` (`services.py` pour les écritures, `lecture.py` pour les lectures,
`liens.py` pour le préfixe « g », découvert comme les routes). Un jeu a une page s'il est **actif ou déjà ouvert**
(`ouvert_le`). La base refuse de changer l'adresse d'un jeu ouvert ou de le supprimer. La page est lue dans un seul
instantané, en un nombre constant de requêtes.

**Stack** : Django 6.1, DRF, drf-spectacular 0.30, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-25-3a-jeux.md` (§ 5, 7, 9, 10 et § 14 « Organisation du travail » ; elle
fait autorité). Plan de la mission `jeux`, lot `1-jeux-api` sur 4.

## Exécution

- **Mission** : `jeux` · **Issue** : à créer
- **Branche** : `feature/jeux-1-jeux-api` · **Base** : `feature/jeux` · **Profil** : api
- **Dépendances** : aucune. Ce lot est le seul de la mission à régénérer les deux fichiers générés.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/jeux`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 5

- [x] **Tâche 1** Modèle, adresse figée par la base et fabrique · `feature/jeux-1-jeux-api`
- [x] **Tâche 2** Services, lien court « g » et ouverture des jeux existants
- [x] **Tâche 3** Lecture, routes d'état et contrat OpenAPI
- [x] **Tâche 4** Démonstration
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)
