# Confidentialité et Protection des mineurs 0.11 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier, en français et en anglais, les versions provisoires 0.11 de la politique de confidentialité et de
la page Protection des mineurs, avec les ajouts du § 11.

**Architecture** : versions immuables. `contenus/{fr,en}-0.11.md` contiennent la confidentialité (copie de la 0.10, plan
`administration/17-textes-legaux`) puis les mineurs (copie de la 0.9, plan `inscription/10-textes-legaux`), avec les
seuls changements ci-dessous, repérés par **clé d'article**. `demo.EDITIONS` gagne une édition. Ni modèle, ni migration,
ni service, ni route. CGU et mentions légales ne changent pas.

**Stack** : Django, pytest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 5, § 6, § 8, § 11, § 16 ; elle
fait autorité). Mission `administration-base`, lot 10 sur 16. Critères du § 13 couverts : la part texte de « aucun écran
ni route ne permet de donner l'accord à sa place » et de « purge à 12 et 24 mois, signalement ouvert gardé », et
« `ci-ok` vert, poids des pages publiques inchangé, 100 % du code modifié couvert ».

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-10-textes-legaux` · **Base** : `feature/administration-base` · **Profil** :
  complet
- **Dépendances** (à fusionner avant) : aucune.
- Commandes `make` dans le worktree du lot. Un commit d'une ligne par tâche (Conventional Commits en français, sans
  trailer ni mention d'IA) ; jamais sur `develop`, `main` ou `feature/administration-base`, ni `--force` ni
  `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Accueil, demandes et signalements · `feature/administration-base-10-textes-legaux`
- [ ] **Tâche 2** Durées de conservation
- [ ] **Tâche 3** Protection des mineurs
- [ ] **Tâche 4** Édition au chargement et `legal.spec.ts`
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Réclamation traitée : effacée 12 mois après la décision, avec ses notes. Un signalement ouvert n'est jamais effacé. Durée d'un profil créé à l'accueil et jamais réclamé : à fixer par le porteur ; rien n'est purgé d'ici là.
- Tant que le porteur n'a pas confirmé les durées, le texte garde « [à compléter] ». Une phrase dit que la date et la façon de l'accord d'un responsable de lieu sont gardées.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `apps/api/apps/legal/contenus/**`
- `apps/api/apps/legal/demo.py`
- `apps/api/apps/legal/tests/test_demo.py`
- `apps/api/apps/legal/tests/test_redaction.py`
- `apps/api/apps/legal/tests/test_textes_0_11.py` [nouveau]
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/plans/administration-base/10-textes-legaux.md` (ce plan : Avancement)

## Fichiers en lecture seule

- Le reste de `apps/api/apps/legal/**`, les autres apps, `apps/web/src/**`, les autres tests de `apps/web/e2e/`,
  `docs/superpowers/specs/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test d'abord, vu en échec. Ni mock de la base ni de l'ORM ; données par services ou fabriques ; code de production
  jamais modifié pour un test ; 100 % du code modifié ; ni `retry` ni attente fixe ; `mypy` strict.
- Les fichiers existants de `contenus/` ne changent **pas d'un octet** ; aucune donnée réelle, aucun exemple de
  signalement.
- **Textes mot pour mot** ; FR et EN de même structure (articles, blocs, points, liens, gras, « à compléter »).
- **Aucune durée ni aucun fait en plus** ; inconnu = « [à compléter : …] » / « [to be completed: …] ».
- Aucun lien nouveau. Lecteur `redaction.py` : aucune ligne coupée ne commence par un nombre suivi d'un point ou d'une
  parenthèse.

## À vérifier au lancement

Un écart : **s'arrêter et le signaler**. Ce qui n'est pas encore codé dans la 6c se compare aux plans ; le lot 11
revérifie.

- 6a : `{fr,en}-0.10.md` (confidentialité seule) ; `EDITIONS` finit par la 0.10 ; `charger()` ajoute un brouillon de
  `mentions-legales` ; 21 lignes `Version`, dont 20 publiées ; 0.11 libre (sinon numéro suivant, partout)
- 5b : `{fr,en}-0.9.md` ; second document = Protection des mineurs ; clés `messages-de-tournoi`, `les-tournois`
- 6b : `joueurs.services` ou `inscriptions.services` : `creer_sur_place` (nom refusé sans majorité vérifiée),
  `verifier_majorite` (ni date, ni copie, ni numéro) ; `joueurs.garde.peut_jouer`
- 6b : routes `joueurs/{id}/majorite` et `inscriptions/{id}/confirmation` `{piece_verifiee}` : au journal avec auteur et
  heure, sans autre donnée ; aucun fichier accepté
- 6b : un profil non vérifié est absent de l'annuaire, de la recherche, des chiffres et du lien court
- 6c-1 : `demandes.models.Demande(type, objet, etat, personne, decision)`, `Note` ; **notes et décision d'un message
  supprimées avec lui** ; notes d'une réclamation supprimées avec elle (effacement du compte du demandeur)
- 6c-1 : `demandes.lecture.signalements` exige `administration.droits.commission` ; chaque lecture inscrite au journal,
  `reserve=True` ; aucun e-mail ne porte le contenu
- 6c-1 : purge d'un signalement : encore ouvert à 24 mois, gardé ; avis un mois avant puis mensuel ; clos, supprimé à
  24 mois de la réception, ou 30 jours après la clôture si les 24 mois sont passés
- 6c-1 : e-mail quotidien aux personnes qui ont des demandes en attente, immédiat à la commission pour un signalement
- 6c-1 / 6c-4 : la commission peut créer une tâche « Lien à contrôler » sans reprendre le signalement
- 6c-4 : preuves d'une réclamation lues par une route qui vérifie le droit à chaque fois ; aucune adresse directe
- 6c-5 : date de naissance vérifiée notée sous le droit `mineurs` ; relance du responsable par la fédération ; **aucune
  route n'enregistre un accord à sa place**

## Points de revue

1. **Signalements** : commission seule ; rien n'est promis sur l'accès technique de l'hébergeur.
2. « 24 mois après sa réception » ne subsiste nulle part sans la réserve du signalement ouvert.
3. **Pièce d'identité** : ni image, ni numéro, ni date ; distincte de la date de naissance vérifiée notée par ailleurs.
4. **Mineurs** : aucune phrase ne laisse un administrateur accorder, inscrire ou pointer sans accord.
5. Relire les deux documents en entier : contradiction avec la 0.10 (journal, rôles) ou la 0.9 des mineurs.
6. 0.11 suit 0.10 (entiers) ; anciennes versions intactes ; base neuve, base en 0.10, double chargement.
7. Contrôle visuel des quatre adresses à 375, 768, 1024, 1440 et 1920 px : sommaire plus long.

---

### Tâche 1 : Accueil, demandes et signalements

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.11.md`, `en-0.11.md`
- Test : `apps/api/apps/legal/tests/test_textes_0_11.py`, `test_redaction.py`

**Interfaces :**
- Consomme : `lire(source: str) -> list[Texte]` ; le document de `fr-0.10.md` / `en-0.10.md`.
- Produit : pour l'instant la seule confidentialité, mêmes titre et introduction. En-tête : « Textes légaux provisoires,
  version 0.11 (spec 6b, § 11) », « **non relus par un juriste** » ; en anglais « Provisional legal texts, version 0.11
  (spec 6b, § 11) — English translation », « For information only. The French version prevails. ».

`accueil-des-tournois` juste après `messages-de-tournoi` :

```markdown
### Accueil d'un tournoi et vérification de l'âge (`accueil-des-tournois`)

À l'accueil d'un tournoi, la fédération note la présence des inscrits. Elle peut aussi créer un profil de joueur sans compte : pseudo, jeu, identifiant de jeu s'il est donné, et prénom et nom seulement pour un joueur reconnu majeur. Tant que l'âge n'est pas vérifié, ce profil n'est affiché nulle part et ne peut être ni inscrit ni pointé présent.

Pour reconnaître qu'un joueur est majeur, ou pour confirmer son adresse e-mail sur place, une personne de l'accueil regarde une pièce d'identité. **La pièce n'est pas copiée** : ni image ni numéro ne sont gardés, et la date de naissance n'est pas relevée à cette occasion. Le site enregistre seulement que la vérification a eu lieu, par qui et quand.

La fédération peut par ailleurs noter une date de naissance qu'elle a vérifiée. Cette date n'est jamais publiée.
```

```markdown
### Tournament check-in and age verification (`accueil-des-tournois`)

At tournament check-in, the federation records which registered players are present. It can also create a player profile without an account: username, game, game identifier if given, and first and last name only for a player recognised as an adult. Until age has been verified, this profile is not shown anywhere and cannot be registered or checked in.

To recognise that a player is an adult, or to confirm their email address on site, a person at check-in looks at an identity document. **The document is not copied**: no image or number is kept, and the date of birth is not taken down on that occasion. The site only records that the check took place, by whom and when.

The federation may also record a date of birth that it has verified. This date is never published.
```

`traitement-des-demandes` puis `signalements`, juste avant `destinataires` (après `journal-des-administrateurs`) :

```markdown
### Le suivi de vos demandes (`traitement-des-demandes`)

Les messages envoyés par le formulaire et les réclamations de profil sont suivis dans le panel d'administration. Pour chaque demande sont enregistrés son état (nouvelle, en cours ou close), la personne qui s'en occupe, des notes internes et, selon les cas, la décision et son motif. Les notes internes ne s'affichent ni sur le site public ni dans « Mon compte ».

Un message d'affiliation ou de référencement peut servir à créer la fiche d'une association, d'une communauté ou d'un lieu. La réponse à un message part de la boîte e-mail de la fédération.

La capture d'écran et les autres preuves d'une réclamation sont lues par les seules personnes qui examinent les réclamations ; leur droit est vérifié à chaque lecture.

Les personnes qui ont des demandes en attente reçoivent chaque jour un e-mail qui n'en reprend pas le contenu.

### Les signalements (`signalements`)

Dans le panel d'administration, un signalement n'est visible que des membres de la commission de discipline, désignés un par un. Les autres administrateurs, super administrateur compris, ne le voient pas et ne savent pas combien il y en a.

La commission le prend en charge, y ajoute des notes internes et le clôt avec une décision. Ses membres sont avertis par e-mail dès son arrivée, sans son contenu. Chaque lecture est inscrite dans une partie du journal que seule la commission voit. Si un signalement vise un lien, la commission peut demander le contrôle de ce lien sans en dire plus.

Un signalement encore ouvert n'est pas effacé à la fin de sa durée de conservation : la commission est prévenue un mois avant, puis chaque mois.
```

```markdown
### Handling of your requests (`traitement-des-demandes`)

Messages sent through the form and profile claims are followed up in the administration panel. For each request we record its status (new, in progress or closed), the person handling it, internal notes and, where applicable, the decision and its reason. Internal notes are not shown on the public site or in “My account”.

An affiliation or listing message may be used to create the entry for an association, a community or a venue. The reply to a message is sent from the federation's mailbox.

The screenshot and other evidence for a claim are read only by the people who review claims; their permission is checked every time it is read.

People with pending requests receive an email each day that does not include their content.

### Reports (`signalements`)

In the administration panel, a report is only visible to the members of the disciplinary commission, appointed one by one. Other administrators, including the super administrator, do not see it and do not know how many there are.

The commission takes charge of it, adds internal notes and closes it with a decision. Its members are alerted by email as soon as it arrives, without its content. Every time it is read, this is recorded in a part of the log that only the commission can see. If a report concerns a link, the commission can ask for that link to be checked without saying more.

A report that is still open is not erased at the end of its retention period: the commission is warned one month before, then every month.
```

- [ ] **Étape 1** : tests :
  - `test_cles_confidentialite[fr|en]` : clés de la 0.10 avec les trois nouvelles aux places dites ;
  - `test_articles_inchanges[fr|en]` : introduction et tout article autre que les trois nouveaux et
    `duree-de-conservation` égaux à la 0.10 ;
  - `test_piece_non_copiee[fr|en]` : « La pièce n'est pas copiée » / « The document is not copied » ;
  - `test_signalements_commission_seule[fr|en]` : « commission de discipline » et « super administrateur compris » /
    « disciplinary commission » et « including the super administrator » ;
  - `"fr-0.11"`, `"en-0.11"` dans `test_redaction.test_aucun_mot_perdu`.
- [ ] **Étape 2** : `make test-cible T=apps/api/apps/legal` : `FileNotFoundError` attendu.
- [ ] **Étape 3** : écrire, vert ; commit
  `feat(legal): rédige l'accueil, les demandes et les signalements de la confidentialité 0.11`.

---

### Tâche 2 : Durées de conservation

**Fichiers :**
- Modifier : `contenus/fr-0.11.md`, `en-0.11.md`
- Test : `test_textes_0_11.py`

**Interfaces :**
- Consomme : les fichiers de la tâche 1 ; `duree-de-conservation` de la 0.10.
- Produit : la confidentialité 0.11 complète.

Dans la dernière liste de `duree-de-conservation` (ou celle qui porte le point cité), le point « Signalement : supprimé
24 mois après sa réception. » / son équivalent anglais est **remplacé à la même place** :

```markdown
- Signalement : supprimé 24 mois après sa réception. S'il est encore ouvert à cette date, il est gardé jusqu'à sa clôture, puis supprimé 30 jours après.
```

```markdown
- Report: deleted 24 months after it is received. If it is still open at that date, it is kept until it is closed, then deleted 30 days later.
```

Et trois points ajoutés à la fin de la dernière liste :

```markdown
- Notes internes et décision sur un message : supprimées avec le message.
- Réclamation de profil et notes internes qui s'y rapportent : [à compléter : durée de conservation] ; les réclamations que vous avez envoyées sont effacées avec votre compte.
- Profil créé à l'accueil sans compte : [à compléter : durée de conservation].
```

```markdown
- Internal notes and decision on a message: deleted along with the message.
- Profile claim and the internal notes about it: [to be completed: retention period]; the claims you sent are erased with your account.
- Profile created at check-in without an account: [to be completed: retention period].
```

- [ ] **Étape 1** : test : `test_durees[fr|en]` : par rapport à la 0.10, un seul point remplacé (contient « 24 mois » et
  « 30 jours » / « 24 months » et « 30 days »), trois ajoutés à la fin, tous les autres égaux et dans l'ordre.
- [ ] **Étape 2** : voir l'échec, écrire, vert ; commit
  `feat(legal): précise les durées des signalements et des demandes dans la confidentialité 0.11`.

---

### Tâche 3 : Protection des mineurs

**Fichiers :**
- Modifier : `contenus/fr-0.11.md`, `en-0.11.md` (second document ajouté)
- Test : `test_textes_0_11.py`

**Interfaces :**
- Consomme : le second document de `fr-0.9.md` / `en-0.9.md`.
- Produit : `lire()` rend deux documents, confidentialité puis mineurs.

Seul changement : un article juste après `les-tournois`.

```markdown
### Ce que la fédération ne peut pas faire (`le-role-de-la-federation`)

**Personne à la fédération ne peut donner l'accord à la place du responsable légal.** La fédération peut lui renvoyer sa demande.

Le jour d'un tournoi, un mineur sans accord n'est ni inscrit, ni pointé présent, ni aligné. Un joueur dont l'âge n'est pas connu est traité de la même façon, jusqu'à la vérification d'une pièce d'identité, qui n'est pas copiée, ou jusqu'à ce qu'il ait un compte avec l'accord de son responsable légal.
```

```markdown
### What the federation cannot do (`le-role-de-la-federation`)

**No one at the federation can give consent in place of the legal guardian.** The federation can send them the request again.

On the day of a tournament, a minor without consent is not registered, checked in or fielded. A player whose age is not known is treated the same way, until an identity document, which is not copied, has been checked, or until they have an account with the consent of their legal guardian.
```

- [ ] **Étape 1** : test : `test_mineurs[fr|en]` : clés de la 0.9 avec `le-role-de-la-federation` après `les-tournois` ;
  introduction et autres articles égaux à la 0.9 ; « Personne à la fédération ne peut donner l'accord » / « No one at
  the federation can give consent ».
- [ ] **Étape 2** : voir l'échec, écrire, vert ; commit
  `feat(legal): rédige la protection des mineurs 0.11 sur le rôle de la fédération`.

---

### Tâche 4 : édition au chargement et `legal.spec.ts`

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : les fichiers des tâches 1 à 3 ; `Edition(numero, mis_a_jour_le, suffixe, documents)`.
- Produit : après `demo.charger()`, 22 versions publiées et le brouillon de la 6a ; dernières : mentions 0.1, CGU 0.3,
  confidentialité **0.11**, mineurs **0.11**.

- [ ] **Étape 1** : `test_demo.py` : `"-0.11"` dans `test_anglais_fidele_a_la_structure` ; `PASSEES` gagne la 0.10 ;
  `ATTENDUES`, `DERNIERES` comme ci-dessus (la ligne du brouillon reste) ; `test_charger` lit `-0.11` pour les deux
  documents ; `test_charger_sur_une_base_existante` gagne « base en 0.10 » ; `test_charger_deux_fois` : 23 ;
  `test_texte_modifie_apres_publication` gagne la 0.11 des deux documents.
- [ ] **Étape 2** : `legal.spec.ts` : `VERSIONS.confidentialite` et `VERSIONS['protection-des-mineurs']` =
  `['0.11', '2026-12-28']`, les deux autres inchangés.
- [ ] **Étape 3** : voir les échecs (`make test-cible T=apps/api/apps/legal` ; avec le jeton e2e, `make e2e-fixtures`,
  `make e2e ARGS="tests/legal.spec.ts"`).
- [ ] **Étape 4** : ajouter à la fin de `EDITIONS`
  `Edition("0.11", date(2026, 12, 28), "-0.11", (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value))` ;
  compléter le docstring.
- [ ] **Étape 5** : tout vert ; second `make e2e-fixtures` sans refus ; commit
  `feat(legal): publie la version 0.11 au chargement`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés (les deux pages grossissent : un dépassement se signale).
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/legal.spec.ts"` ; captures
  `legal-{confidentialite,protection-des-mineurs}-{fr,en}-{375,768,1024,1440,1920}.png` relues.
- [ ] Périmètre :
  `make devteam-perimetre LOT=10-textes-legaux PLAN=docs/superpowers/plans/administration-base/10-textes-legaux.md BASE=origin/feature/administration-base` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler. À
  recopier dans la PR, **à relire par le porteur** (puis un juriste) : la vérification d'une pièce sans copie ; la durée
  des signalements ouverts, sans limite tant qu'ils ne sont pas clos ; les deux durées « à compléter » (réclamation et
  notes, profil créé à l'accueil) ; le texte muet sur la date et la façon de l'accord d'un responsable de lieu ; la
  traduction anglaise.
