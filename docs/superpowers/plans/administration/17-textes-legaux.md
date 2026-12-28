# Confidentialité 0.10 : administrateurs et journal — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier, en français et en anglais, la version provisoire 0.10 de la politique de confidentialité, qui
décrit les administrateurs qui accèdent aux données, le journal de leurs actions et sa durée, et les cookies du panel et
de l'accès pilote.

**Architecture** : versions immuables. `contenus/fr-0.10.md` et `en-0.10.md` (confidentialité seule) copient la
confidentialité de la 0.9 (plan `inscription/10-textes-legaux`) avec les seuls changements ci-dessous, repérés par
**clé d'article**. `demo.EDITIONS` gagne une édition. Ni modèle, ni migration, ni service, ni route. CGU (0.3),
Protection des mineurs (0.9) et mentions légales ne changent pas : le § 12 ne vise que la confidentialité, et une CGU
republiée redemanderait l'acceptation à tous.

**Stack** : Django, pytest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 5, § 6, § 10, § 12, § 17).
Mission `administration`, lot 17 sur 18. Critères du § 14 couverts : la part « `make poids` et `ci-ok` verts, 100 % du
code modifié couvert ». Aucun critère ne porte sur le texte.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-17-textes-legaux` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Commandes `make` dans le worktree du lot. Un commit d'une ligne par tâche (Conventional Commits en français, sans
  trailer ni mention d'IA) ; jamais sur `develop`, `main` ou `feature/administration`, ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Administrateurs et journal · `feature/administration-17-textes-legaux`
- [ ] **Tâche 2** Destinataires, durées et cookies
- [ ] **Tâche 3** Édition au chargement et `legal.spec.ts`
- [ ] **Tâche 4** Vérification du lot

> Reprise : (vide)

## Arbitrage requis avant le lancement

- `demo.py` et `tests/test_demo.py` de `legal` reviennent au lot 4 (`api:legal/demo*.py`), mais sans eux la version n'est
  jamais chargée. Proposition : les céder au lot 17 jusqu'à sa fusion, et faire attendre le 17 par le lot 4. Ajouter
  alors sous « Fichiers du lot », **sur la base**, les puces `apps/api/apps/legal/demo.py` et
  `apps/api/apps/legal/tests/test_demo.py`. Sans ces puces, la tâche 3 ne commence pas.
- La spec donne `api:legal/redaction/**`, qui n'existe pas (`redaction.py` est le lecteur) ; les textes sont dans
  `contenus/`, repris ci-dessous. **Ne pas créer de paquet `redaction/`** : il masquerait `redaction.py`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Les textes sont dans `legal/contenus/`. Ce lot reçoit `legal/demo.py` et `legal/tests/test_demo.py`, que le lot 4 reprend ensuite. Aucune migration.
- Durées : invitation valable 7 jours, puis effacée. Accès pilote : cookie de 30 jours au plus, ou jusqu'à la révocation. Plus rien n'est « à compléter » pour ces deux points.
- Versions légales : celles du dépôt restent en 0.x, celles du panel commencent à 1.0. Une migration du dépôt n'écrit rien si une version égale ou supérieure existe.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet, ce lot n'en crée aucun.

- `apps/api/apps/legal/contenus/**` (les textes ; à retirer du périmètre du lot 3)
- `apps/api/apps/legal/tests/test_confidentialite_0_10.py` [nouveau]
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/plans/administration/17-textes-legaux.md` (ce plan : Avancement)
- `apps/api/apps/legal/demo.py`
- `apps/api/apps/legal/tests/test_demo.py`

## Fichiers en lecture seule

- Le reste de `apps/api/apps/legal/**` (lots 3 et 4, actifs en même temps : modèle, services, lecteur, autres tests),
  les autres apps, `apps/web/src/**`, les autres tests de `apps/web/e2e/`, `docs/superpowers/specs/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test d'abord, vu en échec. Ni mock de la base ni de l'ORM ; données par services ou fabriques ; code de production
  jamais modifié pour un test ; 100 % du code modifié ; ni `retry` ni attente fixe ; `mypy` strict.
- Les fichiers existants de `contenus/` ne changent **pas d'un octet** ; aucune donnée réelle.
- **Textes mot pour mot** ; FR et EN de même structure (articles, blocs, points, gras, « à compléter »).
- **Aucune durée ni aucun fait en plus** ; inconnu = « [à compléter : …] » / « [to be completed: …] ».
- Aucun lien nouveau. Lecteur `redaction.py` : aucune ligne coupée ne commence par un nombre suivi d'un point ou d'une
  parenthèse.

## À vérifier au lancement

Un écart : **s'arrêter et le signaler**, ne pas publier une phrase fausse.

- 5b : `fr-0.9.md`, `en-0.9.md` ; `EDITIONS` finit par CGU 0.3 puis 0.9 ; 19 versions ; 0.10 libre (sinon numéro suivant)
- 5b : clés `destinataires`, `duree-de-conservation`, `cookies`, `messages-de-tournoi` présentes dans la 0.9
- Lot 1 : six chiffres, 10 minutes, usage unique, à chaque connexion au panel ; invitation 7 jours
- Lot 1 : session du panel 12 heures, fermée après 2 heures sans activité ; par cookie
- Lot 1 : tableau des permissions du § 6 ; cases modifiables sauf super administrateur ; `commission` nominative
- Lot 1 : `journal.inscrire` ; `CHAMPS_SECRETS`, `CHAMPS_MINEURS` remplacés par « modifié » ; libellé de l'objet inscrit
  **sans** pseudo ni e-mail d'un mineur ; contenu d'un signalement jamais inscrit
- Lot 1 : connexions, échecs et droits inscrits ; purge à 24 mois réellement planifiée ; aucune autre suppression ni
  anonymisation (effacement d'un compte compris) ; ni adresse IP ni navigateur gardés (sinon le texte doit le dire)
- Lot 1 : durée de conservation d'une invitation non acceptée (si elle existe, elle remplace « à compléter »)
- Lots 2 et 16 : l'accès pilote dépose un cookie ; sa durée (si fixée, elle remplace « à compléter ») ; lien révocable
- Lot 2 : quels messages peuvent être coupés par la fédération ; si la publication des résultats en fait partie, la
  phrase de `messages-de-tournoi` devient trompeuse
- Lot 3 : après sa fusion, `DonneesVersion`, `publier_texte` et `demo.charger()` fonctionnent toujours ; sa migration de
  structure se règle à l'intégration

## Points de revue

1. **Mineurs** : le journal ne garde aucune donnée d'un mineur ; l'organisateur ne voit ni date de naissance ni e-mail
   du responsable. Chaque phrase doit être vraie dans le code des lots 1 et 2.
2. **Signalements** : lus par la seule commission ; le super administrateur ne les a pas d'office.
3. **Sur-promesse** : ni IP, ni chiffrement, ni consultation du journal par la personne concernée, ni effacement anticipé.
4. **Contradiction avec la suppression d'un compte** : les valeurs du journal restent 24 mois ; le texte le dit.
5. **Numéro** : 0.10 suit 0.9 (entiers, pas texte) ; base neuve, base en 0.9, double chargement. Aucun numéro de version
   hors de `legal.spec.ts` côté navigateur ; le changement de confidentialité est annoncé aux comptes (5a).
6. Contrôle visuel des deux adresses à 375, 768, 1024, 1440 et 1920 px : sommaire plus long.

---

### Tâche 1 : Administrateurs et journal

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.10.md`, `en-0.10.md`
- Test : `apps/api/apps/legal/tests/test_confidentialite_0_10.py`

**Interfaces :**
- Consomme : `lire(source: str) -> list[Texte]` ; le premier document de `fr-0.9.md` / `en-0.9.md` ;
  `forme` de `tests/test_demo.py` (importée, non modifiée).
- Produit : un seul document par fichier, « Politique de confidentialité » / « Privacy policy », mêmes titres et
  introduction que la 0.9. En-tête : « Textes légaux provisoires, confidentialité version 0.10 (spec 6a, § 12) »,
  « **non relus par un juriste** » ; en anglais « Provisional legal texts, privacy policy version 0.10 (spec 6a, § 12) —
  English translation », « For information only. The French version prevails. ».

Deux articles nouveaux, dans cet ordre, juste **avant** `destinataires`.

```markdown
### Les administrateurs du site (`administrateurs`)

Des personnes de la fédération administrent le site. Elles utilisent leur compte, avec un rôle en plus, reçu par invitation. À chaque connexion au panel d'administration, un code envoyé par e-mail leur est demandé. Pour elles sont enregistrés, en plus de leur compte, leur rôle et, le cas échéant, leur désignation à la commission de discipline.

Chaque rôle donne accès à certaines données. Par défaut :

- le super administrateur accède à tout le panel, mais il ne lit les signalements que s'il est désigné à la commission de discipline ;
- le modérateur : joueurs, teams, communautés, associations, réclamations de profil, date de naissance et accord d'un mineur, e-mail d'un compte, messages de contact hors signalements, résultats et accueil des tournois ;
- l'organisateur : tournois, circuits, tirages, inscriptions, lieux, résultats et accueil des joueurs ; d'un mineur, il voit seulement si l'accord est reçu, jamais sa date de naissance ni l'e-mail de son responsable légal ;
- le rédacteur : actualités, médias, partenaires, sélections et pages de la fédération.

La fédération peut modifier ce que permet un rôle, sauf celui du super administrateur. Les signalements sont réservés aux membres de la commission de discipline, désignés un par un.

### Journal des actions des administrateurs (`journal-des-administrateurs`)

Chaque modification faite dans le panel d'administration est inscrite dans un journal : qui, quand, quelle action, sur quel élément, et les champs changés avec leur valeur avant et après. Les connexions au panel, leurs échecs et les changements de droits y figurent aussi.

Le journal ne contient jamais de mot de passe, de jeton, de contenu d'un signalement ni de donnée d'un mineur : pour ces champs, il indique seulement qu'ils ont été modifiés.

Il sert à savoir qui a changé quoi. Il ne se modifie ni ne s'efface depuis le panel et il est gardé **24 mois**, même après la suppression d'un compte. L'accès au journal complet est réservé au super administrateur ; ce qui concerne les signalements n'est visible que de la commission de discipline.
```

```markdown
### Site administrators (`administrateurs`)

People from the federation administer the site. They use their account, with an additional role received by invitation. Each time they sign in to the administration panel, they are asked for a code sent by email. For them we record, in addition to their account, their role and, where applicable, their appointment to the disciplinary commission.

Each role gives access to certain data. By default:

- the super administrator has access to the whole panel, but only reads reports if appointed to the disciplinary commission;
- the moderator: players, teams, communities, associations, profile claims, date of birth and consent of a minor, account email address, contact messages other than reports, tournament results and check-in;
- the organiser: tournaments, circuits, draws, registrations, venues, results and player check-in; for a minor, they only see whether consent has been received, never the date of birth or the legal guardian's email address;
- the editor: news, media, partners, national teams and federation pages.

The federation can change what a role allows, except for the super administrator role. Reports are reserved for the members of the disciplinary commission, appointed one by one.

### Log of administrators' actions (`journal-des-administrateurs`)

Every change made in the administration panel is recorded in a log: who, when, what action, on which item, and the changed fields with their values before and after. Sign-ins to the panel, failed attempts and changes of permissions are also recorded.

The log never contains a password, a token, the content of a report or any data about a minor: for those fields, it only states that they were changed.

It is used to know who changed what. It cannot be edited or erased from the panel and it is kept for **24 months**, even after an account is deleted. Access to the full log is reserved for the super administrator; entries about reports are only visible to the disciplinary commission.
```

- [ ] **Étape 1** : test :
  - `test_cles[fr|en]` : un seul document ; clés de la 0.9 avec `administrateurs` et `journal-des-administrateurs` juste
    avant `destinataires` ;
  - `test_articles_inchanges[fr|en]` : tout article autre que les deux nouveaux, `destinataires`,
    `duree-de-conservation` et `cookies` est égal à celui de la 0.9, introduction comprise ;
  - `test_journal[fr|en]` : contient « 24 mois » / « 24 months » ; `test_anglais_fidele` : `forme` égale article par
    article et même nombre de « à compléter » / « to be completed », « à compléter » absent de l'anglais.
- [ ] **Étape 2** : `make test-cible T=apps/api/apps/legal/tests/test_confidentialite_0_10.py` :
  `FileNotFoundError` attendu.
- [ ] **Étape 3** : écrire les deux fichiers, vert ; commit
  `feat(legal): rédige les administrateurs et leur journal dans la confidentialité 0.10`.

---

### Tâche 2 : Destinataires, durées et cookies

**Fichiers :**
- Modifier : `contenus/fr-0.10.md`, `en-0.10.md`
- Test : `test_confidentialite_0_10.py`

**Interfaces :**
- Consomme : les fichiers de la tâche 1.
- Produit : la 0.10 complète ; les blocs et points de la 0.9 restent tous, dans l'ordre.

1. `destinataires` : paragraphe ajouté en dernier (le nom du service d'envoi reste le « à compléter » existant).
   - FR : `Les administrateurs du site accèdent aux données selon leur rôle. Leurs invitations et leurs codes de connexion sont envoyés par le service d'envoi des e-mails.`
   - EN : `Site administrators access data according to their role. Their invitations and sign-in codes are sent through the email delivery service.`
2. `duree-de-conservation` : trois points ajoutés à la fin de la dernière liste.

```markdown
- Journal des actions des administrateurs : 24 mois.
- Invitation d'un administrateur : lien valable 7 jours ; invitation non acceptée : [à compléter : durée de conservation].
- Code de connexion au panel : valable 10 minutes, une seule fois.
```

```markdown
- Log of administrators' actions: 24 months.
- Administrator invitation: link valid for 7 days; unaccepted invitation: [to be completed: retention period].
- Panel sign-in code: valid for 10 minutes, once only.
```

3. `cookies` : deux paragraphes ajoutés en dernier.

```markdown
**Administrateurs** : la connexion au panel d'administration repose sur un cookie nécessaire. Elle dure au plus 12 heures et se ferme après 2 heures sans activité.

**Accès pilote** : pendant une maintenance, la fédération peut remettre un lien qui permet à des personnes choisies d'utiliser tout le site. L'ouvrir dépose un cookie nécessaire à cet accès, gardé [à compléter : durée]. La fédération peut révoquer ce lien.
```

```markdown
**Administrators**: signing in to the administration panel relies on a necessary cookie. It lasts no more than 12 hours and ends after 2 hours of inactivity.

**Pilot access**: during maintenance, the federation can give out a link that lets chosen people use the whole site. Opening it sets a cookie needed for this access, kept for [to be completed: duration]. The federation can revoke this link.
```

- [ ] **Étape 1** : test : `test_ajouts[fr|en]` : les blocs de la 0.9 de `destinataires` et `cookies` sont le début de
  ceux de la 0.10 (un et deux blocs en plus) ; `duree-de-conservation` égale à la 0.9 à trois points près, à la fin de
  la dernière liste ; fragments « 24 mois », « 7 jours », « 10 minutes » ; « 12 heures », « 2 heures » (et
  « 24 months », « 7 days », « 10 minutes », « 12 hours », « 2 hours »).
- [ ] **Étape 2** : voir l'échec, écrire, vert ; commit
  `feat(legal): complète les destinataires, les durées et les cookies de la confidentialité 0.10`.

---

### Tâche 3 : Édition au chargement et `legal.spec.ts`

Préalable : l'arbitrage sur `demo.py` est rendu et les puces ajoutées.

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : les fichiers des tâches 1 et 2 ; `Edition(numero, mis_a_jour_le, suffixe, documents)`.
- Produit : après `demo.charger()`, vingt versions publiées ; dernières : mentions 0.1, CGU 0.3, confidentialité
  **0.10**, mineurs 0.9.

- [ ] **Étape 1** : `test_demo.py` : `PASSEES` gagne l'édition 0.9 ; `ATTENDUES` et `DERNIERES` comme ci-dessus ;
  `test_charger` lit `-0.10` pour la confidentialité et `-0.9` pour les mineurs ; `test_charger_sur_une_base_existante`
  gagne « base en 0.9 » ; `test_charger_deux_fois` : 20 ; `test_texte_modifie_apres_publication` gagne la 0.10.
  `test_anglais_fidele_a_la_structure` n'est pas étendu : la tâche 1 le couvre.
- [ ] **Étape 2** : `legal.spec.ts` : `VERSIONS.confidentialite = ['0.10', '2026-12-28']`, les trois autres inchangés.
- [ ] **Étape 3** : voir les échecs (`make test-cible T=apps/api/apps/legal` ; avec le jeton e2e,
  `make e2e-fixtures`, `make e2e ARGS="tests/legal.spec.ts"`).
- [ ] **Étape 4** : ajouter à la fin de `EDITIONS`
  `Edition("0.10", date(2026, 12, 28), "-0.10", (Version.Cle.CONFIDENTIALITE.value,))` ; compléter le docstring.
- [ ] **Étape 5** : tout vert ; second `make e2e-fixtures` sans refus ; commit
  `feat(legal): publie la confidentialité 0.10 au chargement`.

---

### Tâche 4 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés (la page grossit : un dépassement se signale).
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/legal.spec.ts"` ; captures
  `legal-confidentialite-{fr,en}-{375,768,1024,1440,1920}.png` relues.
- [ ] Périmètre :
  `make devteam-perimetre LOT=17-textes-legaux PLAN=docs/superpowers/plans/administration/17-textes-legaux.md BASE=origin/feature/administration` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler. À
  recopier dans la PR, **à relire par le porteur** (puis un juriste) : la description des accès par rôle (les écrans des
  modérateurs et des organisateurs arrivent en 6b) ; le journal gardé après la suppression d'un compte ; les deux durées
  « à compléter » (invitation non acceptée, cookie pilote) ; le service d'envoi à nommer en mission 8 ; un âge relevé dans
  les paramètres demandera une nouvelle version ; la traduction anglaise.
