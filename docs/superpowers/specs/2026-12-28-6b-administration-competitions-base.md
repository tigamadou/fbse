# Spec 6b : Administration, compétitions et base

Statut : validée par le porteur le 2026-12-28.

Complète la [6a](2026-12-28-6a-administration-socle-contenus.md), dont elle reprend l'accès, les rôles, les gabarits et le journal, et les specs [3b](2026-12-25-3b-joueurs-teams.md) à [5b](2026-12-28-5b-inscription.md). Fiche du kit :
[A](../../kit/lots/A-admin.md). **[décidé]** : choix du porteur. **[à confirmer]** : proposition qui change le produit. Le reste est proposé.

**Obligatoire avant toute mise en ligne** : avant elle, personne ne peut lire un signalement (2b).

## 1. But

Tenir un tournoi du brouillon au podium depuis un téléphone, tenir la base à jour, et ne laisser aucune demande sans réponse.

**Réussi si** : un arbitre saisit un score en trois gestes ; un tournoi de 128 joueurs se lance en quinze minutes ; chaque signalement est lu par la bonne personne et elle seule.

**Échec même si tout fonctionne** : un score saisi sur le mauvais match ; un mineur sans accord pointé présent ; un lien de groupe publié sans avoir été ouvert.

## 2. Périmètre

**Dedans** : tournois, inscriptions, accueil, tirages, scores, circuits, relevés ; joueurs, teams, associations, communautés, lieux ; « À traiter » ; tableau de bord ; écran du journal.

**Dehors** : fonctionnement sans réseau (la saisie en attente est seulement gardée et renvoyée) ; scores déclarés par les joueurs **[décidé]** ; accès d'organisateurs extérieurs **[décidé]** ; import en masse, sauf les joueurs d'un tournoi (§ 5).

## 3. Approches étudiées

| Saisie sur le terrain | Compromis | Choix |
|---|---|---|
| **Écrans du panel pensés pour le téléphone** | Un seul outil, rien à installer ; demande du réseau | **Proposée** |
| Application mobile, ou mode hors ligne complet | Marche sans réseau ; conflits entre arbitres, travail bien plus long | Écartée |

| Tirage | Compromis | Choix |
|---|---|---|
| **Aperçu, ajustement à la main, puis validation** | Garde la décision humaine ; une étape de plus | **Proposée** |
| Entièrement automatique | Rapide ; aucune correction possible | Écartée |

## 4. Quand les sources se contredisent

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| « Tournois actifs », « Joueurs référencés » | Comptent-ils les non affichables ? | Oui dans le panel, qui montre la réalité ; non sur le site |
| « Urgent » | En rouge | Icône et mot ; jamais la couleur seule |
| Pastilles du menu | Total ou part de chacun | Seulement ce que la personne a le droit de traiter |
| « L'accord d'un responsable de lieu » | Une écriture rejouée republie (tigamadou/fbse#355) | Acte explicite (§ 7) |

## 5. Compétitions

### Tournois

- Créer, dupliquer un tournoi précédent, prévisualiser, publier. Champs de la 4a ; phases et formats de la 4b avec un réglage conseillé selon le nombre d'inscrits.
- **Avant de publier**, une liste dit ce qui manque. **Changer date, heure ou lieu** montre combien de personnes seront prévenues (5b). **Annuler** demande un motif.
- Changer les jeux, le nombre de titulaires ou la catégorie est refusé dès la première inscription.

### Inscriptions et accueil

- **Accueil**, écran pour téléphone : grande recherche par pseudo, nom ou team ; un geste pour pointer. Compteur présents / inscrits.
- **Alertes visibles avant de pointer** : « Pas d'accord : ne peut pas jouer » (le bouton est absent) ; « E-mail non confirmé » (confirmer après avoir vu une pièce d'identité) ; team incomplète.
- **Ajouter sur place** : un joueur connu, ou un nouveau profil sans compte (pseudo, jeu, nom si majeur, identifiant de jeu). **La base ne distingue pas « mineur » et « âge inconnu »** : dans les deux cas, impossible d'inscrire, de pointer ou d'aligner. Deux
  issues : « Majeur, pièce vérifiée », acte explicite inscrit au journal, ou un compte avec l'accord du responsable (5b). La règle vaut aussi pour un joueur déjà connu.
- **Doublons** : la création propose les profils proches (pseudo, identifiant de jeu).
- **Coller une liste** de pseudos, un par ligne : aperçu avec connus, nouveaux, ambigus et **âge à vérifier** ; ces derniers ne sont inscrits qu'une fois vérifiés, un par un.
- **QR de réclamation** : créé depuis la fiche d'un joueur ou l'accueil, plein écran (33c), annulable.

### Tirage, scores

- **Clore l'accueil** propose de retirer les absents. Têtes de série à la main ou d'après le dernier relevé national. Aperçu du tableau, échange de deux places, validation. Refaire un tirage est possible tant qu'aucun match n'a commencé.
- **Saisie** : liste des matchs prêts, filtre par poste ; grands boutons + et −, vainqueur annoncé avant d'enregistrer ; détail des manches facultatif ; « En direct » ; forfait et disqualification à part, avec confirmation. **Annuler** pendant 10 secondes.
- **Réseau coupé** : le score est gardé sur le téléphone avec « Non envoyé », puis renvoyé ; si quelqu'un a saisi entre-temps, la personne choisit. Un même envoi reçu deux fois compte une fois.
- **Horaires et postes** : par match ou en série (« un match toutes les 20 minutes sur 4 postes ») ; date de chaque journée d'un championnat.
- **Détail** : personnages par manche ; capture du résultat, avec « Publier » à cocher, refusé si un camp est non affichable.
- **Égalité non départagée** : l'écran la signale, propose le tirage au sort et l'enregistre.
- **Correction** : règles de la 4b ; la liste des matchs qui seraient effacés est montrée avant.
- **Terminer** : contrôle, aperçu du classement final et des points, publication.

### Circuits et classements

Champs de la 4c ; ordonner les étapes, aperçu du cumul. Relevé : voir le prochain avant lundi, le lancer plus tôt avec un motif, relancer un échec.

## 6. Joueurs et teams

- **Joueur** : profil, jeux, teams, compte lié ou non, masquer, fusionner deux profils (aperçu, définitif, règles de la 5a), noter une date de naissance vérifiée.
- **Mineur** : l'écran dit ce qui est public et pourquoi ; e-mail du responsable et accord visibles seulement avec la permission ; relancer le responsable. **Personne ne peut accepter à la place du responsable.**
- **Compte** : suspendre (déconnecte, bloque les inscriptions, laisse les résultats), renvoyer un e-mail, traiter une demande de suppression. Jamais voir ni choisir un mot de passe, ni se connecter à la place de quelqu'un.
- **Team** : fiche, passages, capitaine ; règles de la 3b.
- **Chiffres** saisis « joueurs » et « teams » : plus proposés, tout est calculé.

## 7. Associations, communautés, lieux

- **Lieu, accord du responsable** : bouton « Le responsable a donné son accord aujourd'hui », avec la façon (e-mail, écrit, téléphone). Modifier un contact retire l'accord et le dit avant d'enregistrer. Enregistrer deux fois la même fiche ne republie rien.
- **Lien d'une communauté** : « Ouvrir », puis « Le lien mène au bon groupe » ; le second bouton n'est actif qu'après le premier. Changer l'adresse retire le lien du site. **Contrôle à refaire après six mois** : signalé, jamais retiré tout seul.
- **Villes** : la saisie propose les villes déjà connues du département ; un outil fusionne deux graphies partout (tigamadou/fbse#302).
- **Association** : affilier, ne plus affilier, avec ses teams touchées affichées avant.

## 8. À traiter

Une file unique, triée par ancienneté, urgences d'abord ; filtres par type et par personne.

| Type | Actions | Urgent |
|---|---|---|
| **Signalement** | Lire, prendre en charge, noter, clore avec une décision | Toujours |
| **Réclamation de profil** | Comparer les preuves et la fiche, accepter, refuser avec un motif (« preuve insuffisante » permet une nouvelle demande) | Plus de 5 jours |
| **Affiliation, référencement** (messages de contact) | Créer l'association, la communauté ou le lieu à partir du message, clore | Plus de 10 jours |
| **Lien à contrôler** | § 7 | Lien signalé |
| **Autres messages** | Attribuer, noter, marquer répondu ; la réponse part de la boîte e-mail de la fédération | Plus de 5 jours |
| **Tâche en échec** | Relevé, e-mails refusés : voir la raison, relancer. Jamais le texte d'un e-mail, qui peut contenir un lien secret ; le destinataire est masqué | Toujours |

- **Preuves** : lues par une route de l'API qui vérifie le droit à chaque fois ; aucune adresse directe du stockage.
- Une demande a un état (nouvelle, en cours, close), une personne, des notes internes. Deux personnes ne la prennent pas en même temps.
- **Signalements** : la commission de discipline seule, y compris pour savoir combien il y en a. Chaque lecture est inscrite dans une partie du journal **que seule la commission voit**, export compris. Si le signalement vise un lien, la commission peut créer une tâche « Lien à contrôler » sans en dire plus.
- **Durées** : 12 et 24 mois (2b). Un signalement **encore ouvert** à 24 mois n'est pas effacé : la commission est prévenue un mois avant, puis chaque mois ; clos, il est effacé 24 mois après sa réception, ou 30 jours après la clôture si ce délai est passé.
- E-mail quotidien à 8 h aux personnes qui ont des demandes en attente, sans contenu ; aussitôt pour un signalement.

## 9. Tableau de bord et journal

- **Tableau de bord** (écran A1) : périodes 7 j, 30 j, 90 j, 12 mois ; cinq chiffres avec évolution sur la période précédente ; courbe des inscriptions avec son tableau de données ; « À traiter » ; compétitions ; joueurs par jeu ; activité récente. Chacun ne
  voit que ce que son rôle permet. Une période sans comparaison n'affiche pas de pourcentage. **Aucune mesure de visite** : le site n'en fait pas.
- **Recherche dans l'administration** : joueurs, teams, tournois, contenus, demandes ; raccourci clavier.
- **Journal** : filtres par personne, type, objet et dates ; avant et après ; export CSV pour le super administrateur.

## 10. API

Sous `/api/v1/admin/…`, règles de la 6a. Les scores portent un identifiant d'envoi unique et la version du match. Les listes de l'accueil restent rapides avec 256 inscrits : pointage enregistré en moins d'une seconde sur le serveur.

## 11. Textes légaux

Confidentialité, nouvelle version provisoire : profils créés par la fédération lors d'un tournoi, vérification d'une pièce d'identité **sans la copier**, notes internes, durée d'un signalement ouvert. Protection des mineurs : personne à la fédération ne peut donner l'accord à la
place du responsable.

## 12. Données de démonstration

Un tournoi à chaque étape (brouillon, accueil en cours, tirage à faire, scores en cours, prêt à terminer) ; une demande de chaque type, à chaque état ; un signalement de 23 mois ; un lien contrôlé il y a sept mois ; un relevé en échec.

## 13. Critères d'acceptation

**Terrain**
- [ ] À 375 px, d'une main : pointer 20 personnes, faire le tirage, saisir tous les scores d'un tableau de 16, corriger, terminer. Le site public suit.
- [ ] Réseau coupé pendant une saisie, deux arbitres sur un match, double envoi : aucun score perdu ni doublé.
- [ ] Aucun écran ni route ne permet de pointer, d'aligner ou d'inscrire un mineur sans accord, ni de donner l'accord à sa place.
- [ ] Un profil créé sur place n'est public nulle part tant que l'âge n'est pas vérifié.

**Base et demandes**
- [ ] Rejouer une écriture d'un lieu ou d'un lien ne republie rien (tigamadou/fbse#355, à clore) ; fusionner deux villes met à jour lieux, teams, communautés, associations (tigamadou/fbse#302, à clore).
- [ ] Un signalement est invisible, compte compris, pour quiconque n'est pas de la commission : écran, API, recherche, tableau de bord, journal, e-mails.
- [ ] Réclamation acceptée, refusée, concurrente, fusion bloquée ; purge à 12 et 24 mois, signalement ouvert gardé.
- [ ] Tous les contenus des specs 3b à 5b se créent et se modifient sans `make demo`.

**Ensemble**
- [ ] Tableau de bord conforme à la capture à 1440 px ; graphiques accessibles (titre, description, tableau) ; chiffres vérifiés par un calcul indépendant.
- [ ] Tous les écrans utilisables de 375 à 1920 px, au clavier ; WCAG 2.1 AA ; `ci-ok` vert, poids des pages publiques inchangé ; 100 % du code modifié couvert.

## 14. À confirmer par le porteur

Délais qui rendent une demande urgente ; contrôle d'identité à l'accueil ; décisions possibles pour clore un signalement, à fixer par la commission.

## 15. Laissé au constructeur

Détail visuel des écrans non dessinés, mécanisme de renvoi des scores, tracé des graphiques. Mission très large : si le découpage dépasse une quinzaine de lots, la planification peut proposer au porteur une 6b (compétitions) et une 6c (base et demandes).

## 16. Organisation du travail

Plus de vingt lots seraient nécessaires en une fois. Comme le § 15 le prévoit, le travail se fait en **deux missions successives** : **6b**, `administration-competitions`, puis **6c**, `administration-base`. Chacune part de `develop`
après la fusion de la précédente (la 6b après la 6a), et est confrontée au code réel avant son lancement. La mise en ligne attend les deux.

Conventions de la 6a (§ 17) : `api:` = `apps/api/apps/` ; écrans sous `src/app/(admin)/admin/<entrée>/`, composants sous `src/composants/admin/<Nom>/`, lecture sous `src/api/admin/`, tests sous `e2e/tests/admin/`.
Une route du panel vit dans le dossier `admin/` de l'app de son domaine.

### Mission 6b : compétitions (quinze lots)

Branche `feature/administration-competitions`, plans dans [administration-competitions/](../plans/administration-competitions/README.md).

```
1 → 3 (1) → 4 (3) → 5 (4, 15) → 6 (5)        1 → 15 (1) → 2 (1, 15)        7 et 14 : sans attente
8 (2, 3, 14), 9 (2, 4, 7), 10 (2, 5, 7), 13 (2, 4, 5, 14), 11 (2, 6, 14) → 12 (tous)
```

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-services-tournoi` | | api | Ce qui manque aux services : dupliquer, contrôle avant publication, pointage, majorité vérifiée, profil créé sur place, liste collée, clore l'accueil | `api:{tournois,inscriptions,joueurs}/**` |
| `15-services-matchs` | 1 | api | Aperçu du tirage, horaires en série, envoi unique d'un score, préparation de la fin, calcul d'un relevé, retrait d'un nom | `api:{matchs,circuits,classements}/**`, liste dans le plan |
| `2-demonstration` | 1, 15 | complet | Tournois du § 12 ; tournois réservés aux tests, hors de `make demo` (commande `donnees_essais`) | `api:{tournois,inscriptions,matchs,circuits,classements,joueurs}/demo*.py`, leurs tests, `api:chiffres/tests/test_chargement.py`, `e2e/tests/*.spec.ts` dont les comptes changent (liste dans le plan) |
| `3-api-tournois` | 1 | complet | Tournois, phases, conséquences d'un changement | `api:tournois/admin/**`, fichiers générés |
| `4-api-accueil` | 3 | complet | Inscrits, pointage, ajout, QR de réclamation | `api:inscriptions/admin/**`, `api:reclamations/admin/qr*.py`, fichiers générés |
| `5-api-matchs` | 4, 15 | complet | Tirage, matchs, scores, corrections, fin | `api:matchs/admin/**`, fichiers générés |
| `6-api-circuits` | 5 | complet | Circuits, étapes, relevés | `api:{circuits,classements}/admin/**`, fichiers générés |
| `7-composants-terrain` | | complet | `CheckInList`, `ScorePad`, file d'envoi `Outbox` (score et pointage gardés et renvoyés) | Nouveaux composants, `src/api/admin/envois*.ts`, `src/i18n/dictionnaires/admin-competitions.*`, `src/styles/**` |
| `14-composants-preparation` | | complet | `DrawPreview`, `StageOrder`, `ImpactNotice`, `TournamentNav` | Nouveaux composants, `src/i18n/dictionnaires/admin-competitions-preparation.*` |
| `8-ecrans-tournois` | 2, 3, 14 | complet | Liste, fiche, publier, annuler, dupliquer | `src/app/(admin)/admin/tournois/*`, `…/tournois/{nouveau,[id]}/*`, `src/api/admin/tournois*.ts`, `e2e/tests/admin/tournois.spec.ts` |
| `9-ecran-accueil` | 2, 4, 7 | complet | Accueil au téléphone, ajout, liste collée, QR plein écran | `…/tournois/[id]/accueil/**`, `src/api/admin/accueil*.ts`, `e2e/tests/admin/accueil.spec.ts` |
| `10-ecrans-matchs` | 2, 5, 7 | complet | Saisie, horaires, correction | `…/tournois/[id]/matchs/**`, `src/app/(admin)/admin/matchs/**`, `src/api/admin/matchs*.ts`, `e2e/tests/admin/scores.spec.ts` |
| `13-ecrans-tirage` | 2, 4, 5, 14 | complet | Clore l'accueil, tirage, départage, fin | `…/tournois/[id]/{tirage,fin}/**`, `src/api/admin/tirage*.ts`, `e2e/tests/admin/{tirage,fin}.spec.ts` |
| `11-ecrans-circuits` | 2, 6, 14 | complet | Circuits, relevés | `src/app/(admin)/admin/{circuits,classements}/**`, `src/api/admin/circuits*.ts`, `e2e/tests/admin/{circuits,classements}.spec.ts` |
| `12-ouverture` | tous | complet | Menu, critères « Terrain », tournoi entier au téléphone | `src/app/(admin)/**`, `src/composants/admin/**`, `src/api/admin/**`, `e2e/tests/**`, `/docs/administration.md`, `docs/superpowers/specs/README.md` |

### Mission 6c : base et demandes (seize lots)

Branche `feature/administration-base`, plans dans [administration-base/](../plans/administration-base/README.md).

```
1 → 2 et 15 (1) → 3 (2, 15)        1 → 4 (1) → 5 (4, 15) → 16 (2, 5) → 6 (16)        7, 10 et 12 : sans attente
8 (3, 5, 7, 16), 14 (3, 7, 16), 9 (3, 4, 7, 16), 13 (3, 6, 7, 12) → 11 (tous)
```

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-demandes` | | api | App `demandes` : file du § 8, prise en charge, notes, décisions, durées des signalements, e-mail du matin, tâches en échec | `api:demandes/**`, `api:{contact,reclamations,courriel}/**` |
| `2-services-base` | 1 | api | Accord d'un lieu et contrôle d'un lien en actes explicites (tigamadou/fbse#355), contrôle à six mois, villes (tigamadou/fbse#302), date d'ajout d'une team | `api:{lieux,communautes,associations,teams,villes}/**`, liste dans le plan |
| `15-services-personnes` | 1 | api | Fusion de joueurs, date vérifiée, suspension | `api:{joueurs,comptes,accords}/**`, `api:reclamations/{fusion,services}.py`, liste dans le plan |
| `3-demonstration` | 2, 15 | complet | Demandes, journal et liens du § 12 ; données réservées aux tests (`essais.py`) | `api:{demandes,contact,reclamations,lieux,communautes,associations,administration}/demo*.py`, leurs tests, `api:chiffres/tests/test_chargement.py`, `e2e/tests/{lieux,lieu,communautes,communaute,associations,association}.spec.ts` |
| `4-api-demandes` | 1 | complet | File, signalements, réclamations, preuves | `api:demandes/admin/**`, `api:reclamations/admin/**`, fichiers générés |
| `5-api-base` | 4, 15 | complet | Joueurs, comptes, mineurs | `api:{joueurs,comptes,accords}/admin/**`, fichiers générés |
| `16-api-structures` | 2, 5 | complet | Teams, associations, communautés, lieux, villes | `api:{teams,associations,communautes,lieux,villes}/admin/**`, fichiers générés |
| `6-api-pilotage` | 16 | complet | Tableau de bord, recherche, journal et son export | `api:pilotage/**`, `api:administration/admin/**`, fichiers générés |
| `7-composants-pilotage` | | complet | `TaskQueue`, `MergePreview`, `EvidenceViewer`, `CommandSearch`, `ApercuPublic`, `ChampVille` | Nouveaux composants, `src/i18n/dictionnaires/admin-base.*` |
| `12-composants-chiffres` | | complet | `AreaChart` et `BarList` avec tableau de données, `ActivityFeed`, tuiles de chiffres, période | Nouveaux composants, `src/i18n/dictionnaires/admin-pilotage.*`, `src/styles/**` |
| `8-ecrans-base` | 3, 5, 7, 16 | complet | Joueurs, teams | `src/app/(admin)/admin/{joueurs,teams}/**`, `src/api/admin/base-personnes*.ts`, `e2e/tests/admin/{joueurs,teams}.spec.ts` |
| `14-ecrans-structures` | 3, 7, 16 | complet | Associations, communautés, lieux, villes | `src/app/(admin)/admin/{associations,communautes,lieux,villes}/**`, `src/api/admin/base-structures*.ts`, leurs e2e |
| `9-ecrans-pilotage` | 3, 4, 7, 16 | complet | À traiter | `src/app/(admin)/admin/a-traiter/**`, `src/api/admin/demandes*.ts`, `e2e/tests/admin/a-traiter.spec.ts` |
| `13-ecrans-tableau-journal` | 3, 6, 7, 12 | complet | Tableau de bord, recherche, journal | `src/app/(admin)/admin/journal/**`, `src/app/(admin)/admin/page*`, `src/api/admin/pilotage*.ts`, leurs e2e |
| `10-textes-legaux` | | complet | Versions du § 11 | `api:legal/contenus/**`, `api:legal/demo.py`, `e2e/tests/legal.spec.ts` |
| `11-ouverture` | tous | complet | Menu et pastilles, critères « Base et demandes » et « Ensemble », secret des signalements partout | Comme le lot 12 de la 6b |

### Contrats entre lots

```python
# 6b-1 : tournois.services : dupliquer(tournoi, par) ; manques(tournoi) -> list[Manque] ; consequences(tournoi, donnees) -> Consequences (personnes prévenues, champs refusés)
# 6b-1 : inscriptions.services : pointer(inscription, present: bool) ; verifier_majorite(joueur, par) ; creer_sur_place(donnees, par) -> Joueur ; proches(pseudo, identifiant) -> list[Joueur] ;
#        analyser_liste(texte, epreuve) -> list[LigneAnalysee] (connu, nouveau, ambigu, age-a-verifier) ; clore_accueil(epreuve, retirer_absents: bool)
# 6b-1 : matchs.services : apercu_tirage(epreuve, ordre) -> Apercu ; echanger(apercu, a, b) ; tirer d'après l'aperçu validé ; planifier_serie(phase, debut, minutes, postes) ;
#        saisir(…, envoi: UUID) : même envoi reçu deux fois, même réponse ; annuler_saisie(match, envoi) pendant dix secondes ; preparer_fin(tournoi) -> Fin (manques, classement, points)
# Un joueur « mineur ou d'âge inconnu, sans accord » est refusé par les services, jamais seulement par l'écran : pointer, aligner et inscrire passent par une même garde, joueurs.garde.peut_jouer
# 6c-1 : demandes.models.Demande(type, objet, etat (nouvelle, en-cours, close), personne, urgente_le, decision) ; Note ; les signalements ne sont ni comptés, ni listés, ni cherchés hors
#        demandes.lecture.signalements(utilisateur), qui exige administration.droits.commission
# 6c-1 : demandes.sources : chaque app déclare ses demandes dans un module `demandes.py` découvert ; la file ne duplique rien
# 6c-2 : lieux.services.donner_accord(lieu, facon, par), modifier un contact retire l'accord ; communautes.services.ouvrir_lien, controler_lien(lien, par) ; villes.services.fusionner(de, vers)
# 6c-6 : pilotage.lecture : chiffres(periode, droits) ; courbe(periode) ; chercher(terme, utilisateur)
```

Les types des réponses reprennent `ListeAdmin`, `FicheAdmin`, le 409 et le 422 de la 6a. S'y ajoutent, côté écran :

```ts
// 6b-5 : GET /admin/tournois/{id}/matchs?etat=&poste= ; POST /admin/matchs/{id}/score { a, b, forfait, manches, version, envoi, effacer_suites, motif } ;
//        409 { genre: 'concurrente'; actuel: MatchPanel } | { genre: 'suites'; matchs: MatchPanel[] }
// 6b-7 : Outbox : envoyer(envoi: Envoi) ; etat : 'envoye' | 'non-envoye' | 'conflit' ; garde sur l'appareil, renvoi au retour du réseau, vidé après confirmation à la déconnexion du panel
```

### Table de contrôle

| Mission | Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|---|
| 6b | 1 | 3 à 6 | Services ; dossiers `admin/` | Successifs ; un dossier par lot |
| 6b | 3 à 6 | tous | Fichiers générés | Un seul actif à la fois |
| 6b | 8 | 9, 10 | `tournois/[id]/` | Le 8 a les fichiers directs, 9, 10 et 13 leurs sous-dossiers ; le menu de la fiche vient du 14 |
| 6b | 7, 14 | 8 à 11, 13 | Composants, `Outbox` | Successifs ; figés ensuite |
| 6b | 4 | 6c | `api:reclamations/admin/` | Le 4 de la 6b n'écrit que `qr*.py` |
| 6c | 1 | 2, 4, 15 | `demandes`, `reclamations`, `contact` | Successifs |
| 6c | 15 | 4 | `api:reclamations/` | Le 15 a `fusion.py` et `services.py`, le 4 `admin/` |
| 6c | 4, 5, 16, 6 | tous | Fichiers générés | Un seul actif à la fois |
| 6c | 8, 14 | 9, 13 | Écrans | Un dossier chacun ; `(admin)/admin/page*` au 13 |

### Arbitrages

Rendus au découpage, le 2026-12-28 :

- **Joueur créé sur place** : `mineur=True` jusqu'à la vérification ; donc non affiché, non inscrit, non pointé.
- **« Majeur, pièce vérifiée »** : au journal avec l'auteur et l'heure ; aucune copie, aucun numéro de pièce.
- **Dix secondes pour annuler** : côté serveur aussi ; au-delà, c'est une correction.
- **Graphiques** : tracés en SVG par nos composants, sans bibliothèque.
- **Pastille du menu** : la commission voit les signalements dans la sienne ; pour les autres, rien ne change quand il en arrive un.

Rendus à la relecture croisée des plans de la 6b (détail dans « Arbitrages reçus » de chaque plan, qui prime sur les contrats ci-dessus) :

- **Scissions** : services des matchs (15), composants de préparation (14), écrans du tirage et de la fin (13).
- **Pointage hors réseau** : l'appareil garde un identifiant, la présence et l'instant du geste, jamais un nom ; le geste le plus récent gagne.
- **Double envoi** : reconnu avant tout contrôle, même après une correction.
- **Avis aux inscrits** : le serveur refuse de les envoyer sans confirmation du nombre de personnes prévenues.
- **Tournoi publié avec des inscrits** : ne repasse pas en brouillon ; il s'annule. **Tournoi terminé** : se rouvre avec un motif.
- **Inscription faite par erreur sur place** : retirée avant le tirage. **Team incomplète** : recomposée par son capitaine ; aucun ajout de team sur place.
- **Accord retiré après le tirage** : le joueur reste au tableau, l'arbitre le disqualifie. *À confirmer par le porteur.*
- **Étape de circuit jouée** : ni retirée ni remplacée ; motif demandé si le cumul d'un circuit publié change. *À confirmer par le porteur.*
- **Démonstration** : `make demo` gagne trois tournois ; les tournois d'essai ne sont chargés que pour les tests.

Rendus à la relecture croisée des plans de la 6c (même règle) :

- **Scissions** : services des personnes (15), API des structures (16), graphiques et chiffres (12), écrans des structures (14), tableau de bord et journal (13).
- **Secret des signalements** : identifiants tirés au hasard, 404 identique, aucun compte ni filtre qui les trahisse. L'export du journal ne les contient jamais.
- **Commission vide** : les super administrateurs reçoivent un rappel quotidien, signalement ou non ; l'avis d'un signalement ne va qu'aux membres. Remplace la règle de la 6a.
- **Membre visé par un signalement** : écarté, il ne le voit plus ; l'avis de réception lui est déjà parvenu. *À confirmer par le porteur.*
- **Signalement ouvert** : jamais effacé. **Réclamation traitée** : effacée après 12 mois. *À confirmer par le porteur.*
- **Profil créé à l'accueil, jamais réclamé** : durée de conservation *à fixer par le porteur*.
- **Preuve** : servie par l'API sous session, droit relu à chaque lecture ; jamais d'adresse directe.
- **Joueur suspendu** : profil masqué, ligne gardée dans les tableaux et classements, nom masqué. *À confirmer par le porteur.*
- **Villes** : écran `/admin/villes`, droit « Joueurs, teams, communautés, associations » seul. Pas de fusion de teams.
- **Association qui n'affilie plus** : dépubliée, ses teams restent rattachées. *À confirmer par le porteur.*
