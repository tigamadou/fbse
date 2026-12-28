# Inscription : API, l'ouverture des inscriptions se voit — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : les lectures des tournois servent « ouvert » et « complet », des places à jour et le lien `i` ; un compte
règle ses messages de tournoi.

**Architecture** : aucune règle d'inscription ici. L'état d'inscription vient d'`apps.inscriptions` (lot 1) ;
`apps/tournois/serializers.py` en déduit le statut montré, `lien` et `inscription`. Les vues font périmer les
réservations avant de lire. La préférence est le champ `Utilisateur.rappels` de la 5a. Aucune migration, aucune page.

**Stack** : Django, DRF, drf-spectacular, PostgreSQL, pytest ; Next.js, TypeScript, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 5, 7, 8, 12 ; § 15 « Organisation du travail » ; elle
fait autorité). Plan de la mission `inscription`, lot `6-api-ouverture` sur 11. Critères du § 12 couverts côté
lecture : mineur sans accord jamais compté ; place tenue 24 h puis rendue ; frontière de clôture à l'heure du Bénin ;
français et anglais ; 100 % du code modifié.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-6-api-ouverture` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-courriels-tournoi`, `3-demonstration`, `5-api-inscription`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche sur la branche du lot : une ligne, Conventional Commits en français,
  sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande. Jamais sur
  `develop`, `main` ou `feature/inscription`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Pastilles « Inscriptions ouvertes » et « Complet » · `feature/inscription-6-api-ouverture`
- [ ] **Tâche 2** Annuaire et calendrier : statut, places à jour
- [ ] **Tâche 3** Fiche : statut, `inscription`, lien `i`, demandes en attente hors des nombres
- [ ] **Tâche 4** Préférence des messages dans « Mon compte »
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter sous `> Reprise :` l'étape, les fichiers touchés et la suite.

## Arbitrages demandés avant le lancement

Sans arbitrage inscrit ici (avec les globs ajoutés ci-dessous), s'arrêter à la tâche concernée et le signaler.

- **A1 — fonction d'état manquante au contrat du lot 1.** Les lectures (ici), la page QR (4) et l'API d'inscription (5)
  ont besoin de la même règle « ouvert, clos, complet ». **Proposition** : le lot 1 la livre, sans écriture et en
  requêtes constantes :

```python
# apps/inscriptions/nombres.py (lot 1)
@dataclass(frozen=True)
class EtatOuverture: ouverte: bool; motif: Literal["close", "complet"] | None
def etats_inscription(tournois: Sequence[Tournoi], maintenant: datetime) -> dict[int, EtatOuverture]: ...
#   hors statut « inscriptions-ouvertes » : (False, None) ; clôture passée : « close », même si complet ;
#   « complet » : toutes les épreuves ont un nombre de places et toutes sont prises
```

- **A2 — `typecheck` et composants hors des globs (tâche 1 à 4).** `StatutTournoi` élargi ne passe plus dans
  `<Status>`, et `inscription` puis `rappels`, obligatoires, cassent les objets écrits à la main. **Proposition**, à
  ajouter aux fichiers du lot, chemins sous `apps/web/` :
  - `src/composants/Status/{Status.tsx,status.scss,Status.test.tsx}`, `src/i18n/dictionnaires/cartes.{fr,en}.ts`,
    `src/app/[langue]/(demo)/demo/composants/c-status/{page.tsx,page.test.tsx}`, `e2e/tests/demo/c-status.spec.ts`,
    `docs/composants/c-status.md` (racine) ;
  - `src/composants/TournamentInfo/**` et `TournamentHeader/**`, leurs démonstrations, les tests de
    `src/app/[langue]/(site)/tournois/[slug]/` (fichiers nommés : le sous-dossier `inscription/` est au lot 8) ;
  - les tests et démonstrations qui écrivent `MonCompte` (`src/app/[langue]/(site)/compte/*`, fichiers nommés par
    `git grep -l MonCompte -- apps/web/src`).
- **A3 — e2e et API voisines.** La démonstration a des tournois aux inscriptions ouvertes : les e2e de la 4a qui
  affirment l'absence d'« Inscriptions ouvertes » (`e2e/tests/{tournois,tournoi,calendrier}.spec.ts` et parcours)
  tomberont, et ces fichiers sont au lot 3. **Proposition** : ce lot attend aussi `3-demonstration` et reçoit les seules
  assertions concernées. L'accueil, la page d'un jeu, d'un lieu et d'une communauté servent encore « a-venir »
  (`api:{accueil,jeux}/serializers.py`) : aucun lot ne les possède, alors que le § 5 dit « partout » (à attribuer).

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend les lots 2, 3 et 5. Reçoit `Status`, `cartes.*`, `TournamentInfo`, `TournamentHeader`, les sérialiseurs de `accueil` et de `jeux` (repris par lieux et communautés) et les tests e2e qui affirmaient l'absence d'inscriptions ouvertes.
- `Status` : `ouvert` remplace `inscriptions-ouvertes`, `complet` s'ajoute. « Inscriptions closes » n'est pas un statut : `inscription.motif = 'close'`, montré sur la seule page du tournoi.
- Un seul réglage, `Utilisateur.rappels` (5a), pour le rappel et les résultats : `MonCompte.rappels` et `PATCH /compte/profil { rappels }`. Pas de `ReglageAvis`.
- `etats_inscription` (lot 1) est la seule source ; `perimer()` est appelé dans les vues, avant la lecture.

## Fichiers du lot (exclusifs)

Nouveaux composants : sans objet.

- `apps/api/apps/tournois/annuaire.py`
- `apps/api/apps/tournois/calendrier.py`
- `apps/api/apps/tournois/fiche.py`
- `apps/api/apps/tournois/serializers.py`
- `apps/api/apps/tournois/views.py`
- `apps/api/apps/tournois/tests/test_api*.py`
- `apps/api/apps/tournois/tests/test_schema.py`
- `apps/api/apps/comptes/serializers.py`
- `apps/api/apps/comptes/views.py`
- `apps/api/apps/comptes/tests/test_api*.py`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/src/api/tournois*.ts`
- `apps/web/src/api/calendrier*.ts`
- `apps/web/src/api/fiche-tournoi*.ts`
- `apps/web/src/api/compte*.ts`
- `apps/web/src/fiches/**`
- `apps/web/src/proxy.test.ts`
- `docs/superpowers/plans/inscription/6-api-ouverture.md` (ce plan : Avancement)

`src/fiches/**` et `proxy.test.ts` : aucune adresse nouvelle n'est prévue ici ; ne les toucher que si un test l'exige.
- `apps/web/src/composants/Status/**`
- `apps/web/src/composants/TournamentInfo/**`
- `apps/web/src/composants/TournamentHeader/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-status/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-info/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-tournament-header/**`
- `apps/web/e2e/tests/demo/c-status.spec.ts`
- `docs/composants/c-status.md`
- `apps/web/src/i18n/dictionnaires/cartes.*`
- `apps/web/src/app/[langue]/(site)/tournois/[slug]/*.test.tsx`
- `apps/api/apps/accueil/serializers.py`
- `apps/api/apps/jeux/serializers.py`
- `apps/api/apps/jeux/tests/test_api*.py`
- `apps/web/src/api/accueil*.ts`
- `apps/web/src/api/fiche-jeu*.ts`
- `apps/web/src/api/lieux*.ts`
- `apps/web/src/api/communautes*.ts`
- `apps/web/e2e/tests/tournois.spec.ts`
- `apps/web/e2e/tests/tournoi.spec.ts`
- `apps/web/e2e/tests/calendrier.spec.ts`
- `apps/web/e2e/tests/parcours-*.spec.ts`
- `apps/api/apps/accueil/tests/test_sections.py`
- `apps/api/apps/accueil/tests/test_schema.py`
- `apps/api/apps/jeux/tests/test_schema.py`

## Fichiers en lecture seule

- `apps/api/apps/{inscriptions,comptes,liens,matchs,circuits,accueil,jeux,lieux,communautes}/**` hors la liste,
  `tournois/{models,services,lecture,liens,agenda}.py`, `tournois/tests/fabriques.py`, `apps/api/config/**`
- Le reste de `apps/web/**` (sauf A2), `docker/**`, `make/**`, `scripts/**`, `docs/superpowers/specs/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Non codés à l'écriture. Un nom différent se suit ; une fonction absente arrête la tâche (jamais de seconde règle).

- `inscriptions.nombres.etats_inscription` et `EtatOuverture` (A1).
- `inscriptions.services.perimer(maintenant=None) -> int` (ou la péremption déjà faite par les lectures du lot 1 :
  alors ne pas l'appeler deux fois).
- `inscriptions.nombres.{COMPTEES,inscrits,inscrits_par_epreuve}` comptent `attente-courriel` non périmée, jamais
  `attente-accord`.
- `inscriptions.lecture.participants` : `attente-courriel` comptée et non listée (dans `non_affiches`), `attente-accord`
  ni l'une ni l'autre.
- `inscriptions.services.{demander,se_retirer}` et les fabriques d'inscriptions (états, `reservee_jusqu_a`).
- Lien `i` posé par le lot 1 avec `cible == str(tournoi.pk)` et le même code que `t`, tournois existants compris.
- `joueurs.lecture.code_court(prefixe, cible)` ; `tournois.serializers.{commun,statut_servi}` (4b) ;
  `tournois.fiche.lire_fiche` ; `FicheTournoi.{phases,onglets,etapes}` (4b, 4c).
- Qui appelle `commun` hors de `apps.tournois` (fil des résultats, blocs de circuits).
- Web : le type du bracket (4b) reprend-il `StatutTournoi` ? Si oui, sa preuve de type casse : signaler.
- `comptes.Utilisateur.rappels` ; où le `PATCH /compte/profil` de la 5a traite ses champs (`views.py` ou `profil.py`) ;
  `MonCompte` et `lireMonCompte` dans `src/api/compte.ts`.

## Décisions

**Statut montré** (`statut`, à la ligne, au calendrier et à la fiche) : celui de la 4b (`statut_servi`) ; seul
« a-venir » peut devenir `ouvert` (état ouvert) ou `complet` (motif `complet`). Clôture passée : `a-venir`, et la fiche
dit `inscription.motif == "close"`. Le statut en base ne change jamais ; `statut_public` reste intact.

**Filtre** `?statut=a-venir` : comprend `ouvert` et `complet` ; `ouvert` et `complet` comme valeurs de filtre sont
ignorés, comme toute valeur inconnue. Tris inchangés.

**Péremption à la lecture** : `perimer()` est appelé dans la vue, **avant** `instantane()` (il écrit et verrouille) :
annuaire, calendrier, fiche, participants et état des participants.

**Cache** : rien à ajouter. Les routes sont `never_cache`, le client web lit en `no-store` : une clôture ou une place
rendue se voit à la demande suivante, sans écriture ni signal. Le cache du bracket (4b) n'est pas touché.

**Lien** : `{prefixe: "i", code}` si `inscription.ouverte` et le code `i` existe ; sinon `t`. Le texte « Scannez pour
vous inscrire » est déjà celui du préfixe `i` dans les dictionnaires de partage.

**Messages** : un seul réglage, `rappels`, pour le rappel et les résultats (un seul champ en base ; deux réglages
demanderaient une migration que nul lot ne possède). Le lot 2 le lit pour les deux messages.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques et services. Ne pas
  modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni `retry` ni
  attente fixe. Commandes par `make` (et `git`).
- Dates fixées par `monkeypatch` de `django.utils.timezone.now`, heure du Bénin (`Africa/Porto-Novo`), dates littérales.
- `filterwarnings = error`, `mypy` strict, `ruff` (règles `S`). Le schéma ne contient jamais le mot « mineur ».
- Tout commit qui change l'API lance `make generate` et commite les deux fichiers générés.
- Couleurs et tailles par les tokens existants : **aucun token nouveau**.

## Points de revue

1. **Mineurs** : une demande `attente-accord` ne bouge aucun nombre (inscrits, places, « Complet », tri, `base`,
   `non_affiches`, onglet Participants), y compris par différence entre deux réponses.
2. **Heure** : à l'instant de la clôture, à la seconde près et en heure du Bénin, plus rien n'est ouvert.
3. **Péremption** : tâche arrêtée, la place est rendue à la lecture ; aucune écriture dans la transaction de lecture.
4. **N+1** : état d'inscription et codes de lien lus en lot pour l'annuaire et le calendrier.
5. **Lien mort** : jamais de `i` sans code ; un brouillon reste 404.
6. **Consommateurs oubliés** : toute condition `statut === 'a-venir'` qui doit valoir aussi pour `ouvert` et `complet`
   (« Clôture » des informations pratiques).
7. **Droits** : `rappels` n'agit que sur le compte connecté ; CSRF ; réponse `no-store`.

---

### Tâche 1 : pastilles « Inscriptions ouvertes » et « Complet »

**Fichiers** (A2) : `composants/Status/{Status.tsx,status.scss,Status.test.tsx}`, `i18n/dictionnaires/cartes.{fr,en}.ts`,
démonstration `c-status` et son test, `e2e/tests/demo/c-status.spec.ts`, `docs/composants/c-status.md`.

**Interfaces :**
- Produit : `STATUTS` gagne `'ouvert'` (« Inscriptions ouvertes » · « Registration open », teintes
  d'`inscriptions-ouvertes`) et `'complet'` (« Complet » · « Full », teintes de `termine`). Les valeurs existantes
  restent.

- [ ] **Étape 1** : tests en échec : les huit libellés FR et EN ; `STATUTS` énuméré ; huit pastilles sur photo en
  démonstration ; dans `c-status.spec.ts`, les deux listes de libellés.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Status apps/web/src/app"`, `make typecheck`,
  `make e2e ARGS="tests/demo/c-status.spec.ts"` ; contrôle visuel de `/demo/composants/c-status` à 375, 768, 1024, 1440
  et 1920 px ; cocher ; commit `feat(web): écrit les statuts ouvert et complet`.

---

### Tâche 2 : annuaire et calendrier

**Fichiers :** `tournois/{annuaire,calendrier,serializers,views}.py` ; `src/api/{tournois,calendrier}*.ts` ; générés.
- Test : `tournois/tests/{test_api_annuaire,test_api_calendrier,test_schema}.py`, `src/api/{tournois,calendrier}.test.ts`

**Interfaces :**
- Consomme : `etats_inscription`, `perimer`, `statut_servi`, `commun`.
- Produit (réemployé par la tâche 3) :

```python
# tournois/serializers.py
def statut_montre(tournoi: Tournoi, etat: EtatOuverture | None) -> str: ...
def commun(tournoi: Tournoi, demandee: Langue, *, etat: EtatOuverture | None = None) -> dict[str, Any]: ...
```

  `etat` facultatif : les autres appelants de `commun` restent valides. `Annuaire` et `CalendrierLu` portent
  `etats: dict[int, EtatOuverture]`, lus dans le même instantané. Web : `StatutTournoi` gagne `'ouvert' | 'complet'`
  (`tournois.ts` et la copie de `calendrier.ts`) ; `CriteresTournois.statut` les exclut.

- [ ] **Étape 1** : tests en échec.
  - `test_statut_ouvert_et_complet` (ligne et calendrier) : places libres → `ouvert` ; toutes prises → `complet` ; deux
    épreuves dont une libre → `ouvert` ; sans limite → `ouvert` ; « a-venir » en base et complet → `a-venir`.
  - `test_cloture_a_l_heure_du_benin` : une seconde avant → `ouvert` ; à l'instant et après → `a-venir`, sans aucune
    écriture entre les deux demandes.
  - `test_attente_accord_ne_compte_pas` : dernière place libre et trois demandes → `ouvert`, `inscrits` inchangé, et
    l'ordre de `tri=participants` inchangé.
  - `test_attente_courriel_compte` : elle prend la dernière place → `complet`, `inscrits` la comprend.
  - `test_place_perimee_rendue_a_la_lecture` : `reservee_jusqu_a` passée, aucune tâche jouée → `ouvert`, `inscrits`
    diminué, au calendrier aussi.
  - `test_filtre_a_venir_comprend_ouvert_et_complet` ; `?statut=ouvert` et `complet` : la liste par défaut.
  - `test_requetes_constantes` (1 puis 20 tournois ouverts avec inscrits, rien à périmer).
  - `test_schema` : `statut` à sept valeurs sur `LigneTournoi` et `TournoiCalendrier`.
  - Web : preuves de types dans les deux sens avec `schema.d.ts` ; `// @ts-expect-error` sur `inscriptions-ouvertes`
    conservé.
- [ ] **Étape 2** : implémenter ; `make generate`. Les attentes de la 4a « servies a-venir » pour des inscriptions
  ouvertes sont réécrites, pas supprimées.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/web/src/api"`, `make check-generated`,
  `make typecheck` ; cocher ; commit `feat(tournois): annonce les inscriptions ouvertes dans les listes`.

---

### Tâche 3 : fiche, lien à partager, nombres

**Fichiers :** `tournois/{fiche,serializers,views}.py` ; `src/api/fiche-tournoi*.ts` ; générés ; (A2)
`composants/TournamentInfo/**`.
- Test : `tournois/tests/{test_api_fiche,test_api_participants,test_schema}.py`, `src/api/fiche-tournoi.test.ts`,
  `TournamentInfo.test.tsx`

**Interfaces :**
- Produit : `FicheTournoi.inscription: { ouverte: boolean; motif: 'close' | 'complet' | null }` (composant
  `OuvertureInscription`) ; `lien` selon « Décisions » ; `FicheLue` gagne `etat: EtatOuverture` et `code_inscription: str`.

- [ ] **Étape 1** : tests en échec.
  - `test_inscription_et_statut` paramétré : ouvert `(true, null)` ; complet `(false, "complet")` ; clos
    `(false, "close")` avec `statut == "a-venir"` ; clos et complet → `close` ; à venir, en cours, terminé, annulé →
    `(false, null)`.
  - `test_lien_i_seulement_ouvert` : ouvert → `i` et même code que `t` ; complet, clos, annulé → `t` ; sans code `i` →
    `t` ; brouillon → 404.
  - `test_ouvert_et_complet_en_anglais` : `?langue=en` : mêmes `statut` et `motif`.
  - `test_attente_accord_invisible` : corps de la fiche, des participants (`base`, `total`, `non_affiches`, listes) et
    code de l'état des participants **identiques** avec et sans la demande ; seule demande d'un tournoi → état 404.
  - `test_attente_courriel_comptee_non_listee` : `inscrits` et `base` l'incluent, ni pseudo, ni nom, ni `slug`.
  - `test_perimee_a_la_lecture` sur la fiche, les participants et leur état (seule inscription périmée → 404).
  - `test_requetes_constantes` (1 puis 3 épreuves) ; schéma : `required`, `statut` à sept valeurs.
  - `TournamentInfo` : « Clôture » montrée à `a-venir`, `ouvert` et `complet`, absente ailleurs.
- [ ] **Étape 2** : implémenter ; `make generate` ; `git grep -nE "'a-venir'" -- apps/web/src` : chaque condition sur un
  statut de tournoi est examinée ; une correction hors des fichiers du lot se signale.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/web/src/api apps/web/src/composants/TournamentInfo"`,
  `make check-generated`, `make typecheck` ; cocher ; commit `feat(tournois): ouvre l'inscription sur la fiche et au partage`.

---

### Tâche 4 : préférence des messages

**Fichiers :** `comptes/{serializers,views}.py` ; `src/api/compte*.ts` ; générés ; (A2) objets `MonCompte` écrits à la
main.
- Test : `comptes/tests/test_api_compte_messages.py`, `src/api/compte.test.ts`

**Interfaces :**
- Produit : `MonCompte.rappels: boolean` ; `PATCH /api/v1/compte/profil` accepte `rappels` (seul ou avec d'autres
  champs), y compris pour un compte sans joueur, comme `langue`. L'interrupteur est au lot 11.

- [ ] **Étape 1** : tests en échec.
  - `test_rappels_actifs_par_defaut` ; `test_desactiver_puis_reactiver` (relu en base) ; `test_compte_sans_joueur` et
    compte mineur : 200 ; `test_valeur_non_booleenne_422` (`champs.rappels`, rien écrit) ;
    `test_refus_du_pseudo_n_ecrit_pas_rappels` ; `test_absent_ne_change_rien` ;
    `test_patch_anonyme_403_sans_csrf_403` ; réponse `no-store`.
- [ ] **Étape 2** : implémenter dans la transaction du `PATCH` ; `make generate`. Si le traitement est dans `profil.py`
  et ne laisse pas passer le champ depuis la vue, s'arrêter et le signaler.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/comptes apps/web/src/api"`, `make check-generated`,
  `make typecheck` ; cocher ; commit `feat(api): laisse un compte couper les rappels et les résultats`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration).
- [ ] e2e, avec le jeton du superviseur : `c-status`, puis `tournois`, `tournoi` et `calendrier` (A3) ;
  `make poids` vert.
- [ ] Périmètre : `make devteam-perimetre LOT=6-api-ouverture PLAN=docs/superpowers/plans/inscription/6-api-ouverture.md BASE=origin/feature/inscription` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
