# CGU 0.3, Confidentialité et Protection des mineurs 0.9 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier, en français et en anglais, les versions provisoires des CGU (0.3), de la politique de
confidentialité (0.9) et de la page Protection des mineurs (0.9) qui décrivent l'inscription aux tournois, l'accord du
responsable légal et les messages de tournoi.

**Architecture** : versions immuables. `contenus/{fr,en}-0.9.md` (confidentialité puis mineurs) et `{fr,en}-cgu-0.3.md`
copient ceux de la 5a (`-0.8`, `-cgu-0.2`) avec les seuls changements ci-dessous, repérés par **clé d'article**.
`demo.EDITIONS` gagne deux éditions. Ni modèle, ni migration, ni service, ni route.

**Stack** : Django, pytest, Playwright. **Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 5 à § 8, § 10,
§ 15). Mission `inscription`, lot 10 sur 11. Critères du § 12 : français et anglais, `make poids`, `ci-ok`, couverture.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-10-textes-legaux` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Commandes `make` dans le worktree du lot. Un commit d'une ligne par tâche (Conventional Commits en français, sans
  trailer ni mention d'IA) ; jamais sur `develop`, `main` ou `feature/inscription`, ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** CGU 0.3 · `feature/inscription-10-textes-legaux`
- [ ] **Tâche 2** Confidentialité 0.9
- [ ] **Tâche 3** Protection des mineurs 0.9
- [ ] **Tâche 4** Éditions au chargement et `legal.spec.ts`
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Durées et faits confirmés : avis gardés 12 mois ; demande sans suite supprimée 30 jours après le tournoi ; lien d'annulation du responsable livré (lot 4), donc promis ; rappel et résultats coupés par un seul réglage.

## Fichiers du lot (exclusifs)

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/plans/inscription/10-textes-legaux.md` (ce plan : Avancement)

## Fichiers en lecture seule

- Toutes les autres apps de `apps/api/apps/`, `apps/web/src/**`, les autres tests de `apps/web/e2e/`, `docs/superpowers/specs/**`.

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test d'abord, vu en échec. Ni mock de la base ni de l'ORM ; données par services ou fabriques ; code de production
  jamais modifié pour un test ; 100 % du code modifié ; ni `retry` ni attente fixe ; `mypy` strict.
- Les fichiers existants de `contenus/` ne changent **pas d'un octet** ; aucune donnée réelle.
- **Textes mot pour mot** ; FR et EN de même structure (articles, blocs, points, liens, gras).
- **Aucune durée, âge, droit ou loi en plus** ; inconnu = « [à compléter : …] » / « [to be completed: …] ».
- Liens permis : `/contact`, `/confidentialite`, `/protection-des-mineurs`, `/cgu`.
- Lecteur `redaction.py` : aucune ligne coupée ne commence par un nombre suivi d'un point ou d'une parenthèse.

## À vérifier au lancement

Un écart : **s'arrêter et le signaler**, ne pas publier une phrase fausse.

- 5a : `{fr,en}-0.8.md`, `{fr,en}-cgu-0.2.md` ; `EDITIONS` finit par CGU 0.2 puis 0.8 ; 16 versions
- 5a : clés d'article citées ci-dessous ; paragraphe « seulement compté » (0.5) toujours dans `personnes-presentees`
- 5a : aucune autre phrase de la 0.8 ou de la CGU 0.2 rendue fausse par la 5b
- 5a : 0.9 et CGU 0.3 libres (sinon numéro suivant, partout)
- 5a : l'effacement d'un compte efface ses lignes `courriel.EnvoiCourriel`, responsable compris
- Lot 1 : place tenue 24 heures ou jusqu'au début ; mineur dans l'ordre des accords, caduc à la clôture ; retrait d'accord et effacement annulent les inscriptions à venir
- Lot 1 : **suppression des demandes sans suite 30 jours après le tournoi** (§ 10 ; absente du contrat du § 15)
- Lot 2 : e-mails du § 8 ; les quatre premiers copiés au responsable, rappel désactivé ou non ; `avis.Avis` effacés avec le compte
- Lots 6 et 11 : rappel et résultats désactivables dans « Mon compte »

## Points de revue

1. « Il est seulement compté » (0.5) ne subsiste ni en FR ni en EN.
2. Mineurs : aucune place sans accord, demande hors de tout nombre public ; jamais qui, combien ni pourquoi.
3. Pas de sur-promesse : ni confirmation sur place (6b), ni lien d'annulation propre au responsable (aucun lot ne le
   nomme), ni SMS, ni liste d'attente, ni sanction.
4. Versions précédentes intactes ; base neuve, base en 0.8, double chargement. La CGU 0.3 redemande l'acceptation.
5. Contrôle visuel des six adresses à 375, 768, 1024, 1440 et 1920 px : sommaire plus long.

---

### Tâche 1 : CGU 0.3

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-cgu-0.3.md`, `en-cgu-0.3.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py`, `test_redaction.py`

**Interfaces :**
- Consomme : `lire`, `textes`, `corps`, `CHIFFRES`, `test_liens_permis` (5a), `forme` de `test_demo.py`.
- Produit : un document « Conditions générales d'utilisation » / « Terms of use » par fichier. En-tête : « Textes légaux
  provisoires, CGU version 0.3 (spec 5b, § 10) », « **non relus par un juriste** » ; en anglais « Provisional legal texts,
  terms of use version 0.3 (spec 5b, § 10) — English translation », « For information only. The French version prevails. ».

Changements depuis la 0.2 :

1. `objet` : paragraphe ajouté en dernier.
   - FR : `Le site permet aussi de s'inscrire aux tournois.`
   - EN : `The site also lets you register for tournaments.`
2. Article nouveau, juste après `reclamation-de-profil`.

```markdown
### Inscription aux tournois (`inscription-aux-tournois`)

Vous vous inscrivez en ligne ou par le QR code d'un tournoi, tant que les inscriptions sont ouvertes et qu'il reste des places. Il faut avoir l'âge demandé, correspondre à la catégorie, accepter le règlement du tournoi et ne pas être déjà inscrit à ce jeu.

- **Vous inscrire, c'est vous engager à venir ou à vous désinscrire.** La désinscription est possible jusqu'à la clôture ; ensuite, contactez l'organisateur.
- Il faut une adresse e-mail confirmée. Un majeur qui crée son compte par le QR code a sa place tenue **24 heures**, ou jusqu'au début du tournoi ; sans confirmation, elle est rendue.
- Un joueur mineur n'obtient aucune place sans l'accord de son responsable légal : voir [Protection des mineurs](/protection-des-mineurs).
- Pour la catégorie Féminin, vous certifiez remplir la condition.

Une team est inscrite par son capitaine pour le jeu ou par un manager, qui choisit les titulaires et les remplaçants parmi ses membres. La composition peut changer jusqu'à la clôture. Un joueur aligné qui a un compte est prévenu et peut se retirer. Une team incomplète à la clôture est signalée à la fédération ; elle n'est pas retirée d'office.

L'effacement de votre compte annule vos inscriptions à venir.
```

```markdown
### Tournament registration (`inscription-aux-tournois`)

You register online or with a tournament's QR code, as long as registration is open and places remain. You must be of the required age, fit the category, accept the tournament rules and not already be registered for that game.

- **By registering, you commit to attending or to cancelling your registration.** You can cancel until registration closes; after that, contact the organiser.
- A confirmed email address is required. An adult who creates their account through the QR code has their place held for **24 hours**, or until the tournament starts; without confirmation, it is released.
- A minor player gets no place without the consent of their legal guardian: see [Protection of minors](/protection-des-mineurs).
- For the Women's category, you certify that you meet the condition.

A team is registered by its captain for the game or by a manager, who chooses the starters and substitutes among its members. The line-up can change until registration closes. A fielded player who has an account is notified and can withdraw. A team that is incomplete when registration closes is reported to the federation; it is not removed automatically.

Deleting your account cancels your upcoming registrations.
```

- [ ] **Étape 1** : `test_cgu_0_3[fr|en]` : clés égales à celles de la 0.2 avec `inscription-aux-tournois` après
  `reclamation-de-profil` ; tous les autres articles égaux à la 0.2, `objet` à un paragraphe près ;
  `CHIFFRES["cgu-0.3"]` : `inscription-aux-tournois` contient « 24 heures » / « 24 hours » ;
  `test_cgu_0_3_anglais_fidele` (`forme` égale article par article) ; `test_liens_permis` sur les deux fichiers.
- [ ] **Étape 2** : `"fr-cgu-0.3"`, `"en-cgu-0.3"` dans `test_redaction.test_aucun_mot_perdu`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal` : `FileNotFoundError` attendu.
- [ ] **Étape 4** : écrire les fichiers, vert ; commit `feat(legal): rédige les CGU 0.3 avec l'inscription aux tournois`.

---

### Tâche 2 : Politique de confidentialité 0.9

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.9.md`, `en-0.9.md`
- Test : `test_contenus.py`, `test_redaction.py`, `test_demo.py`

**Interfaces :**
- Consomme : le premier document de `fr-0.8.md` / `en-0.8.md`.
- Produit : les deux fichiers, pour l'instant avec la seule confidentialité. En-tête : « Textes légaux provisoires,
  version 0.9 (spec 5b, § 10) », « **non relus par un juriste** », confidentialité et Protection des mineurs.

Changements depuis la 0.8 :

1. `personnes-presentees` : le paragraphe « Dans un tournoi, un joueur mineur … il n'apparaît pas. » (0.5) est
   **remplacé**, à la même place, par :
   - FR : `Un joueur mineur n'obtient aucune place dans un tournoi sans l'accord de son responsable légal, et sa demande n'entre dans aucun nombre public. Si cet accord est retiré, ses inscriptions à venir sont annulées ; là où il a déjà joué, il n'est pas nommé.`
   - EN : `A minor player gets no place in a tournament without the consent of their legal guardian, and their request is not included in any public number. If that consent is withdrawn, their upcoming registrations are cancelled; where they have already played, they are not named.`
2. Deux articles nouveaux, dans cet ordre, juste après `reclamation-de-profil`.

```markdown
### Inscription aux tournois (`inscription-aux-tournois`)

Quand vous vous inscrivez à un tournoi, nous enregistrons le tournoi et le jeu, vous ou votre team, les joueurs alignés, l'état de l'inscription, sa date et son origine (compte ou QR code). Par le QR code, votre compte et votre demande sont créés en même temps, avec les données du compte.

La participation est publique, sous les règles de cette page. Une place en attente de confirmation de l'adresse e-mail est comptée parmi les places prises, sans que le joueur soit nommé. La demande d'un mineur en attente d'accord n'est ni comptée ni affichée.

Pour la catégorie Féminin, rien de plus que l'inscription n'est enregistré.

### Messages de tournoi (`messages-de-tournoi`)

Les messages sur vos tournois sont envoyés par e-mail, et par ce seul moyen :

- la confirmation de l'inscription, avec un fichier d'agenda, ou l'annonce qu'aucune place n'a pu être obtenue après l'accord ;
- un rappel la veille à **18 h**, heure du Bénin, sauf pour une inscription du jour même ;
- un changement de date, d'heure ou de lieu, ou l'annulation du tournoi ; les corrections faites en **15 minutes** sont regroupées ;
- la publication des résultats.

Vous pouvez désactiver le rappel et les résultats dans « Mon compte » ; les autres messages sont nécessaires à votre inscription.
```

```markdown
### Tournament registration (`inscription-aux-tournois`)

When you register for a tournament, we record the tournament and game, you or your team, the fielded players, the registration status, its date and where it came from (account or QR code). Through the QR code, your account and your request are created at the same time, with the account data.

Participation is public, under the rules on this page. A place awaiting confirmation of the email address is counted among the places taken, without the player being named. A minor's request awaiting consent is neither counted nor shown.

For the Women's category, nothing more than the registration is recorded.

### Tournament messages (`messages-de-tournoi`)

Messages about your tournaments are sent by email, and by no other means:

- the registration confirmation, with a calendar file, or notice that no place could be obtained after consent was given;
- a reminder the day before at **6 pm**, Benin time, except for a same-day registration;
- a change of date, time or venue, or the cancellation of the tournament; corrections made within **15 minutes** are grouped;
- the publication of the results.

You can turn off the reminder and the results in “My account”; the other messages are needed for your registration.
```

3. `destinataires` : paragraphe ajouté en dernier.
   - FR : `Pour un joueur mineur, le responsable légal reçoit la copie de la confirmation, de l'annonce qu'aucune place n'a pu être obtenue, du rappel et des changements ou de l'annulation. Une team incomplète à la clôture est signalée par e-mail à la fédération.`
   - EN : `For a minor player, the legal guardian receives a copy of the confirmation, the notice that no place could be obtained, the reminder, and changes or cancellation. A team that is incomplete when registration closes is reported to the federation by email.`
4. `duree-de-conservation` : quatre points ajoutés à la fin de la dernière liste.

```markdown
- Place en attente de confirmation de l'adresse e-mail : tenue 24 heures, ou jusqu'au début du tournoi, puis rendue.
- Inscriptions aux tournois : gardées comme historique sportif ; après l'effacement du compte, le joueur n'est plus nommé.
- Demande restée sans suite (sans accord, sans place ou sans confirmation à temps) : supprimée 30 jours après le tournoi.
- Suivi des messages de tournoi (destinataire et dates) : [à compléter : durée] ; la trace des e-mails envoyés est effacée avec le compte.
```

```markdown
- Place awaiting confirmation of the email address: held for 24 hours, or until the tournament starts, then released.
- Tournament registrations: kept as sporting history; once the account is deleted, the player is no longer named.
- Request that led nowhere (no consent, no place or no confirmation in time): deleted 30 days after the tournament.
- Tracking of tournament messages (recipient and dates): [to be completed: duration]; the record of sent emails is deleted along with the account.
```

- [ ] **Étape 1** : `test_confidentialite_0_9[fr|en]` : clés de la 0.8 avec `inscription-aux-tournois` et
  `messages-de-tournoi` après `reclamation-de-profil` ; articles non cités égaux à la 0.8 ; les blocs et points de la 0.8
  restent, sauf le paragraphe remplacé ; « seulement compté » / « only counted » absent de tout le document ;
  `CHIFFRES["0.9"]` : `messages-de-tournoi` (« 18 h », « 15 minutes » ; « 6 pm », « 15 minutes »),
  `duree-de-conservation` (« 24 heures », « 30 jours » ; « 24 hours », « 30 days »).
- [ ] **Étape 2** : `"fr-0.9"`, `"en-0.9"` dans `test_aucun_mot_perdu` ; `"-0.9"` dans
  `test_demo.test_anglais_fidele_a_la_structure`.
- [ ] **Étape 3** : voir l'échec, écrire les fichiers, vert ; commit
  `feat(legal): rédige la confidentialité 0.9 avec l'inscription aux tournois`.

---

### Tâche 3 : Protection des mineurs 0.9

**Fichiers :**
- Modifier : `contenus/fr-0.9.md`, `en-0.9.md` (second document ajouté)
- Test : `test_contenus.py`

**Interfaces :**
- Consomme : le second document de la 0.8.
- Produit : `lire()` rend deux documents, confidentialité puis mineurs.

Seul changement : un article nouveau juste après `accord-du-responsable`.

```markdown
### Les tournois (`les-tournois`)

**Sans l'accord de son responsable légal, un mineur n'a aucune place dans un tournoi**, et une team ne peut pas l'aligner. Sa demande d'inscription, en ligne ou par le QR code, est enregistrée sans réserver de place et n'entre dans aucun nombre public.

- L'accord donné, la demande devient une inscription s'il reste une place, dans l'ordre des accords ; sinon le mineur et le responsable sont prévenus. La demande tombe à la clôture des inscriptions.
- Avec un accord déjà donné, l'inscription est immédiate et le responsable est prévenu par e-mail.
- Le responsable reçoit la copie de la confirmation, du rappel et des changements ou de l'annulation.
- Dans une team, un mineur n'est aligné que s'il a un compte et l'accord. Un joueur sans compte n'est aligné que si la fédération l'a noté majeur. Le site ne dit pas qui ne peut pas être aligné, ni pourquoi.

Pour s'opposer à une inscription, le responsable peut retirer son accord avec son lien personnel, ce qui annule les inscriptions à venir, ou écrire par le [formulaire de contact](/contact).
```

```markdown
### Tournaments (`les-tournois`)

**Without the consent of their legal guardian, a minor has no place in a tournament**, and a team cannot field them. Their registration request, online or through the QR code, is recorded without reserving a place and is not included in any public number.

- Once consent is given, the request becomes a registration if a place remains, in the order in which consent was given; otherwise the minor and the guardian are notified. The request lapses when registration closes.
- With consent already given, the registration is immediate and the guardian is notified by email.
- The guardian receives a copy of the confirmation, the reminder, and changes or cancellation.
- In a team, a minor is only fielded if they have an account and consent. A player without an account is only fielded if the federation has recorded them as an adult. The site does not say who cannot be fielded, or why.

To object to a registration, the guardian can withdraw consent with their personal link, which cancels upcoming registrations, or write through the [contact form](/contact).
```

- [ ] **Étape 1** : `test_mineurs_0_9[fr|en]` : clés de la 0.8 avec `les-tournois` après `accord-du-responsable` ; tous
  les autres articles et l'introduction égaux à la 0.8 ; l'anglais fidèle est couvert par `-0.9`.
- [ ] **Étape 2** : voir l'échec, écrire, vert ; commit
  `feat(legal): rédige la protection des mineurs 0.9 avec les tournois`.

---

### Tâche 4 : éditions au chargement et `legal.spec.ts`

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : les fichiers des tâches 1 à 3 ; `Edition(numero, mis_a_jour_le, suffixe, documents)`.
- Produit : après `demo.charger()`, dix-neuf versions publiées ; dernières : mentions 0.1, CGU 0.3, confidentialité 0.9,
  mineurs 0.9.

- [ ] **Étape 1** : `test_demo.py` : `PASSEES` gagne CGU 0.2 et la 0.8 ; `ATTENDUES`, `DERNIERES` comme ci-dessus ;
  `test_charger` lit `-cgu-0.3` et `-0.9` ; `test_charger_sur_une_base_existante` gagne « base en 0.8 » ;
  `test_charger_deux_fois` : 19 ; `test_texte_modifie_apres_publication` gagne CGU 0.3 et la 0.9 des deux documents.
- [ ] **Étape 2** : `legal.spec.ts` : `VERSIONS.cgu = ['0.3', '2026-12-28']`, confidentialité et mineurs
  `['0.9', '2026-12-28']`. Aucun autre test ne porte de numéro de version.
- [ ] **Étape 3** : voir les échecs (`make test-cible T=apps/api/apps/legal` ; avec le jeton e2e, `make e2e-fixtures`,
  `make e2e ARGS="tests/legal.spec.ts"`).
- [ ] **Étape 4** : ajouter à la fin de `EDITIONS`
  `Edition("0.3", date(2026, 12, 28), "-cgu-0.3", (Version.Cle.CGU.value,))` puis
  `Edition("0.9", date(2026, 12, 28), "-0.9", (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value))` ;
  compléter le docstring.
- [ ] **Étape 5** : tout vert ; second `make e2e-fixtures` sans refus ; commit
  `feat(legal): publie les CGU 0.3 et la version 0.9 au chargement`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make format`, `make lint`, `make typecheck`, `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/inscription`, `make check-generated`, `make migrations-check`, `make poids` (plafonds inchangés).
- [ ] Jeton e2e : `make e2e-fixtures`, `make e2e ARGS="tests/legal.spec.ts"` ; captures
  `legal-{cgu,confidentialite,protection-des-mineurs}-{fr,en}-{375,768,1024,1440,1920}.png` relues.
- [ ] `make devteam-perimetre LOT=10-textes-legaux PLAN=docs/superpowers/plans/inscription/10-textes-legaux.md BASE=origin/feature/inscription` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler. À
  recopier dans la PR, **à relire par le porteur** (puis un juriste) : l'engagement de venir ou de se désinscrire, sans
  sanction prévue ; les durées (24 heures, 30 jours) ; la durée « à compléter » du suivi des messages ; l'historique
  sportif gardé sans limite ; les messages nécessaires non désactivables ; la traduction anglaise.
