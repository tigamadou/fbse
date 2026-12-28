# Affiches, API des données d'une affiche — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `GET /api/v1/affiches/{prefixe}/{code}` rend les données d'une affiche (tournoi, communauté, lieu, team),
ou un 404 qui ne dit rien.

**Architecture** : app `apps/affiches` sans modèle (contrat, registre, forme JSON, vue). Chaque app concernée déclare son
`affiche.py`, découvert comme les routes. La publication est jugée par les liens courts (`apps.liens.services`), puis
chaque module lit dans `selections.lecture.instantane()`. Aucune migration, aucune page, aucun PDF.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-7b-affiches.md` (§ 4 à 7 et § 9 « Organisation du travail » ; elle fait
autorité). Plan de la mission `affiches`, lot `1-api-affiche` sur 4.

## Exécution

- **Mission** : `affiches` · **Issue** : à compléter au lancement
- **Branche** : `feature/affiches-1-api-affiche` · **Base** : `feature/affiches` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche sur la branche du lot, Conventional Commits en français, une ligne, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**. Jamais de commit sur `develop`, `main` ou `feature/affiches`, jamais de
  `--force` ni de `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Contrat, registre, route et affiche d'une team · `feature/affiches-1-api-affiche`
- [ ] **Tâche 2** Affiche d'un lieu
- [ ] **Tâche 3** Affiche d'une communauté
- [ ] **Tâche 4** Affiche d'un tournoi
- [ ] **Tâche 5** Refus identiques et étanchéité
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Contrat : le « Contrat produit » du plan 1 fait foi (valeurs brutes, dates ISO, clés, ordre des lignes). Le lot 2 met en mots selon `affiche.langue` ; le lot 3 prouve la correspondance.
- Ni « Étape 3 » ni horaire d'entraînement sur l'affiche : aucune donnée ne les porte.
- Une `plateforme` vide n'est jamais envoyée ; sur autre chose qu'une communauté, ou pour un lien non contrôlé, 404. Langue inconnue : 400 de l'API.
- L'affiche d'un tournoi est déclarée dans `inscriptions/affiche.py` (préfixes `t` et `i`). Pas de texte « lieu à confirmer ».

## Fichiers du lot (exclusifs)

Aucun composant d'interface : la règle commune des nouveaux composants n'ajoute rien.

- `apps/api/apps/affiches/**` [nouveau]
- `apps/api/apps/*/affiche.py` [nouveau]
- `apps/api/apps/*/tests/test_affiche.py` [nouveau]
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `docs/superpowers/plans/affiches/1-api-affiche.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{liens,tournois,inscriptions,communautes,lieux,teams,jeux,selections,noyau,joueurs}/**`, hors leurs
  `affiche.py` et `tests/test_affiche.py`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/api/tests/**`
- Le reste de `apps/web/**`, `docker/**`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contrat produit (le lot 2 l'écrit en toutes lettres, le lot 3 prouve la correspondance)

```ts
type Affiche = {
  modele: 'tournoi' | 'communaute' | 'lieu' | 'team';
  formats: ('a4' | 'a5')[];
  langue: 'fr' | 'en';               // langue réellement servie : elle vaut aussi pour les textes fixes
  titre: string;                     // le nom, entier, jamais coupé ici
  tag: string;                       // tag de la team ; '' pour les autres modèles
  lignes: { cle: CleLigne; valeur: string }[];   // ordonnées ; une information absente n'a pas de ligne
  appel: CleAppel;
  lien: { prefixe: string; code: string; plateforme: 'wa' | 'dc' | 'tg' | 'fb' | 'tt' | 'ig' | null };
  controle_le: string | null;        // AAAA-MM-JJ, groupe seulement
  maj: string;                       // AAAA-MM-JJ, jour du Bénin de la lecture
};
type CleLigne = 'label' | 'jeu' | 'date' | 'date_fin' | 'heure' | 'lieu' | 'participation' | 'age' | 'categorie'
  | 'places' | 'ville' | 'accueil';
type CleAppel = 'inscrire' | 'suivre' | 'decouvrir-communaute' | 'rejoindre-groupe' | 'voir-tournois'
  | 'decouvrir-team';
```

Les valeurs sont des données brutes (dates ISO, clés, nombres en texte) ; le lot 2 les met en mots et en forme. Seules
`jeu`, `lieu` et `ville` sont déjà lisibles. L'adresse du QR n'est pas servie : `/<prefixe>/<code>`, suivie de
`/<plateforme>`, sur l'adresse du site.

| Modèle | `formats` | Lignes, dans l'ordre | `appel` |
|---|---|---|---|
| tournoi | `a4`, `a5` | `label`, `jeu` (une par épreuve), `date`, `date_fin`, `heure`, `lieu`, puis si inscriptions ouvertes `participation`, `categorie`, `age`, `places` | `inscrire` ou `suivre` |
| communaute | `a5` | `jeu` (une par jeu), `ville` | `decouvrir-communaute` ou `rejoindre-groupe` |
| lieu | `a5` | `accueil` | `voir-tournois` |
| team | `a4` | `jeu` (une par jeu), `ville` | `decouvrir-team` |

## Route

`GET /api/v1/affiches/<str:prefixe>/<str:code>?plateforme=&langue=` (`lire_affiche`), `never_cache`, `AllowAny`,
`authentication_classes = []`. 200 : `Affiche` ; 404 : `{"detail": "introuvable"}`, **toujours ce corps** (jamais 410) ;
400 : `langue` inconnue (`lire_langue`, avant toute lecture).

## À vérifier au lancement

- `tournois.lecture.{publies,statut_public,label,lieu_affiche,langue_du_tournoi}`
- `Tournoi.{heure,categorie,age_minimum,participation,fin,cloture_inscriptions}` ; `TournoiJeu.{participants,titulaires,places}`
- Lien `t` : `tournois/liens.py`, `PREFIXE == "t"`, brouillon `NON_PUBLIE`
- Lien `i` : `inscriptions/liens.py`, `PREFIXE == "i"`, `cible == str(tournoi.pk)`
- `inscriptions.nombres.etats_inscription(tournois, maintenant) -> dict[int, EtatOuverture]` (`ouverte`, `motif`)
- `inscriptions.services.perimer(maintenant=None) -> int`, à appeler avant `instantane()`
- 4b/6b : statuts ajoutés à `StatutTournoi` ou à `statut_public` (« en-direct » reste « en-cours » en base)
- 6c : `LienDeJonction.controle_le` ; `communautes.liens.joindre` ; lien d'une team ou d'un lieu fusionné, dépublié ou
  masqué (sa règle est dans `liens.py` ; s'il renvoie vers une autre cible que `lien.cible`, le signaler)

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données par les fabriques et les
  services. Ne jamais modifier le code de production pour faire passer un test. 100 % du code modifié couvert. Ni
  `retry` ni attente fixe. Dates d'essai relatives à `timezone.now()` / `localdate()`.
- `pytest` : `filterwarnings = error` ; `mypy` strict ; `ruff` avec les règles `S`.
- Aucune dépendance nouvelle. Tout commit qui change l'API lance `make generate` et commite les fichiers générés.
- Données d'essai visiblement fictives (dépôt public).

## Points de revue

1. **Fuites** : tous les cas cachés rendent le même statut, le même corps et les mêmes en-têtes.
2. **Personnes** : aucun joueur, membre, responsable, contact ni adresse de groupe dans une réponse. Seule exception : un
   nom de tournoi.
3. **Lien** : `i` seulement si une inscription est réellement possible maintenant (ouverture, clôture à l'heure du Bénin,
   complet) ; sinon `t`. Jamais un code vide.
4. **Groupe** : la barrière est celle de la redirection (`resoudre_service`), pas une seconde règle.
5. **« officiels »** : seulement pour un lieu homologué.
6. **Fausses promesses** : ni places ni gratuité sur une affiche « suivre ».
7. Aucun cycle : `tournois` n'importe pas `inscriptions`.

Aucune interface : ni e2e ni contrôle visuel dans ce lot.

---

### Tâche 1 : contrat, registre, route et affiche d'une team

**Fichiers :**
- Créer : `apps/api/apps/affiches/{__init__,apps,contrat,registre,serializers,views,urls}.py`,
  `apps/api/apps/affiches/tests/{__init__,test_registre,test_api,test_schema}.py`, `apps/api/apps/teams/affiche.py`
- Modifier : fichiers générés
- Test : ci-dessus et `apps/api/apps/teams/tests/test_affiche.py`

(Dans les tâches, chemins sous `apps/api/apps/`.)

**Interfaces :**
- Consomme : `liens.services.resoudre`, `joueurs.lecture.code_court`, `config.decouverte.modules_des_apps`,
  `noyau.traduction.{lire_langue,Langue,PARAMETRE_LANGUE}`, `selections.lecture.instantane`.
- Produit :

```python
# affiches/contrat.py : dataclasses gelées Ligne(cle, valeur), LienAffiche(prefixe, code, plateforme), Affiche
# (champs du contrat) ; aujourdhui() -> str (timezone.localdate().isoformat())
# Chaque apps/<domaine>/affiche.py :
PREFIXES: tuple[str, ...]
def affiche(lien: Lien, *, langue: Langue, plateforme: str | None) -> Affiche | None: ...
# affiches/registre.py
def fournisseurs() -> dict[str, ModuleType]: ...   # par préfixe ; doublon ou forme non [a-z] : ImproperlyConfigured
```

Vue, dans cet ordre : `lire_langue` ; préfixe en minuscules absent du registre → 404 (aucune requête) ;
`resoudre(prefixe, code)` rend `Absent` → 404 ; `affiche(...)` rend `None` → 404. La vue n'ouvre aucune transaction
(`instantane()` est `durable`). Composants OpenAPI `Affiche`, `LigneAffiche`, `LienAffiche` ; énumérations en ligne
(comme `textes.serializers.FormatField`).

Team (`PREFIXES = ("e",)`) : `titre` nom, `tag` `team.tag`, `jeu` = `jeu.nom` dans l'ordre de la liste, `ville`,
`lien.code = code_court("e", pk)` (vide : `None`), `plateforme` demandée : `None`. Aucune lecture des passages.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_registre` : préfixe en double ; préfixe mal formé ; chaque préfixe déclaré est un préfixe de
    `liens.registre.fournisseurs()`.
  - `teams/test_affiche` : JSON entier d'une team (deux jeux dans l'ordre saisi) ; sans jeu : la seule ligne `ville` ;
    nom avec `ɖ` et `ɔ` rendu à l'identique ; `?langue=en` → `langue == "en"` ; `plateforme=wa` → 404 ; ancien code →
    200 avec le code le plus récent ; avec une joueuse membre, ni pseudo ni nom dans le corps.
  - `test_api` : préfixe `j`, `d`, `z`, `ee` → 404 sans requête (`django_assert_num_queries(0)`) ; `langue=de` → 400 ;
    `post` 405 ; `Cache-Control` contient `no-store`.
  - `test_schema` : `required` exacts des trois composants ; annulables : `plateforme`, `controle_le` ; énumérations de
    `modele`, `formats`, `cle`, `appel` égales au contrat.
- [ ] **Étape 2** : implémenter ; `make generate`.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/affiches apps/api/apps/teams"`, `make check-generated`,
  `make typecheck` ; cocher ; commit `feat(affiches): sert les données de l'affiche d'une team`.

---

### Tâche 2 : affiche d'un lieu

**Fichiers :** créer `lieux/affiche.py`, `lieux/tests/test_affiche.py`.

**Interfaces :** consomme le contrat de la tâche 1 et `lieux.lecture.publies`. Produit `PREFIXES = ("l",)`.

Règles : `titre` nom ; une seule ligne `accueil` : `homologue` si `homologue` et `accueille_tournois`, `oui` si
`accueille_tournois` sans homologation, **aucune ligne** si le lieu n'accueille pas de tournois (homologué ou non). Ni
ville, ni adresse, ni responsable.

- [ ] **Étape 1** : écrire les tests, les voir échouer : JSON entier d'un homologué ; les quatre combinaisons
  `homologue` × `accueille_tournois` ; dépublié → 404 ; responsable avec accord, nom, téléphone, e-mail et adresse
  reconnaissables : aucun dans le corps ; `plateforme` → 404 ; sans code → 404.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/lieux apps/api/apps/affiches"` ; cocher ; commit
  `feat(affiches): sert les données de l'affiche d'un lieu`.

---

### Tâche 3 : affiche d'une communauté

**Fichiers :** créer `communautes/affiche.py`, `communautes/tests/test_affiche.py`.

**Interfaces :**
- Consomme : `communautes.lecture.publiees`, `liens.services.resoudre_service`, `LienDeJonction.controle_le`.
- Produit : `PREFIXES = ("k",)`.

Règles :
- `titre` nom ; `jeu` dans l'ordre de la liste ; `ville` omise pour une nationale. Ni lieu habituel, ni présentation, ni
  rythme d'entraînement, ni nombre de membres (§ 4).
- Sans `plateforme` : `decouvrir-communaute`, `lien.plateforme` et `controle_le` nuls, même avec des liens contrôlés.
- Avec `plateforme` (chaîne vide comprise) : `resoudre_service(lien.prefixe, lien.code, plateforme)` rend `Absent` →
  `None` ; sinon `rejoindre-groupe`, `lien.plateforme` = la valeur normalisée du service, `controle_le` = la date du lien
  de ce service. L'adresse du groupe ne sort pas.
- Un contrôle de plus de six mois reste servi avec sa date (6c : signalé, jamais retiré).

- [ ] **Étape 1** : écrire les tests, les voir échouer : JSON entier de la fiche puis d'un groupe ; date de contrôle
  d'il y a sept mois rendue telle quelle ; lien jamais contrôlé, plateforme absente, `xx`, vide, adresse non conforme en
  base → 404 ; lien retiré (`controle_le` vidé, puis ligne supprimée) → 404 alors que la fiche reste 200 ; dépubliée →
  404 avec et sans plateforme ; l'adresse du groupe absente du corps ; nationale : aucune ligne `ville` ; et pour chaque
  200 avec plateforme, `/api/v1/liens/k/<code>/<plateforme>/aller` répond 302.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/communautes apps/api/apps/affiches"` ; cocher ; commit
  `feat(affiches): sert les données de l'affiche d'une communauté`.

---

### Tâche 4 : affiche d'un tournoi

**Fichiers :** créer `inscriptions/affiche.py`, `inscriptions/tests/test_affiche.py`. Le module est dans `inscriptions`
(et non `tournois`) : il lit l'état des inscriptions, et `tournois` n'importe pas cette app.

**Interfaces :**
- Consomme : la section « À vérifier au lancement » (tournois et inscriptions).
- Produit : `PREFIXES = ("t", "i")`, même résultat pour les deux.

Règles :
- `perimer()` puis `instantane()`. Tournoi de `publies()` désigné par `lien.cible` ; `statut_public` hors `a-venir` et
  `en-cours` (donc terminé, annulé) → `None`.
- Une seule requête à l'état : `etats_inscription([tournoi], timezone.now())`. Ouvert et code `i` existant → `i`,
  `inscrire` ; sinon `t`, `suivre`. Code `t` vide dans ce second cas → `None`.
- `langue = langue_du_tournoi(tournoi, langue)`, la règle de la page, sans seconde règle. `titre` = `nom_<langue>`.
- `label` : `label(tournoi)`. `jeu`, par épreuve dans l'ordre : `"<jeu.nom> · 1v1"` pour des joueurs,
  `"<jeu.nom> · NvN"` avec N = `titulaires` pour des teams.
- `date` = `debut` ; `date_fin` seulement si `fin != debut` ; `heure` `HH:MM` si renseignée.
- `lieu` = `lieu_affiche(tournoi, langue)` (« En ligne » / « Online » ; texte « Lieu à confirmer » tel quel ; nom et
  ville même si le lieu de l'annuaire n'est pas publié) ; vide : aucune ligne.
- Seulement avec `inscrire` : `participation` (entier en texte, `0` = gratuit), `categorie` (clé : le lot 2 n'écrit
  « ouvert à tous » que pour `open`), `age` (`age_minimum`), `places` = somme, seulement si **toutes** les épreuves ont
  un nombre de places.
- `plateforme` demandée : `None`.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - JSON entier ouvert puis clos ; `t` et `i` rendent exactement le même corps, dans les deux états.
  - `suivre` et lien `t` : clôture il y a une minute, ouverture demain, complet, en cours ; dans une minute : `inscrire`.
    Après clôture ni `participation`, ni `categorie`, ni `age`, ni `places`.
  - Place retenue périmée qui rouvre un tournoi complet : `inscrire` à la lecture suivante.
  - Brouillon, annulé, terminé → 404 par `t` et par `i`.
  - Deux épreuves (joueurs, teams de 5) : deux lignes `jeu` ordonnées ; une sans limite : pas de `places`.
  - Nom de 120 caractères avec `ɖ` et `ɔ` intact ; sans heure ; un seul jour puis deux ; en ligne (fr, en) ; texte libre
    « Lieu à confirmer » ; lieu non publié : ni adresse ni `slug`.
  - Anglais complet → `en` ; `presentation_fr` sans anglais → `fr`, `titre` et `lieu` français.
  - Aucun pseudo, nom ni nom de team d'un inscrit dans le corps.
  - Requêtes : même nombre avec 1 puis 3 épreuves.
  - `transaction=True`, `lire_pendant` (`jeux.tests.test_lecture_coherente`) : une épreuve ajoutée pendant la lecture
    reste hors de la réponse.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/inscriptions apps/api/apps/affiches"` ; cocher ; commit
  `feat(affiches): sert les données de l'affiche d'un tournoi`.

---

### Tâche 5 : refus identiques et étanchéité

**Fichiers :** créer `affiches/tests/test_etancheite.py` ; corriger au besoin les modules des tâches 1 à 4.

**Interfaces :** consomme la route et les cinq préfixes ; ne produit rien de nouveau.

- [ ] **Étape 1** : écrire le test paramétré, le voir passer ou échouer : référence = réponse d'un code inconnu ;
  comparer statut, corps **octet pour octet** et en-têtes `Content-Type`, `Cache-Control`, `Vary`, pour : préfixe inconnu,
  `j`, code mal formé, code d'un lien supprimé (cible effacée), brouillon (`t`, `i`), annulé, terminé, lieu dépublié,
  communauté dépubliée, groupe non contrôlé, plateforme inconnue, `plateforme` sur `e`, `l`, `t`, contenu sans code, en
  `fr` et en `en`. Vérifier que le test échoue si un module rend un autre corps (le constater une fois, sans le commiter).
- [ ] **Étape 2** : corriger les écarts.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/affiches` ; cocher ; commit
  `test(affiches): prouve que tous les contenus cachés répondent de la même façon`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

Critères du § 7 couverts côté données : nom de 120 caractères, sans lieu, en ligne, plusieurs jeux, `ɖ` et `ɔ` ;
inscriptions ouvertes puis closes (aucun cache ici) ; seuls les liens contrôlés, lien retiré 404 ; 100 % du code modifié.
Le rendu, le QR, le PDF et le cache de 5 minutes sont aux lots 2 et 3.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/affiches` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` (aucune migration).
- [ ] e2e : sans objet (aucune interface) ; la suite complète est laissée à la CI de la PR.
- [ ] Périmètre : `make devteam-perimetre LOT=1-api-affiche PLAN=docs/superpowers/plans/affiches/1-api-affiche.md BASE=origin/feature/affiches` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
