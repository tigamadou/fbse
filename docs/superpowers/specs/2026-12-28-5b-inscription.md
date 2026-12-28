# Spec 5b : Inscription aux tournois

Statut : validée par le porteur le 2026-12-28.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), la [4a](2026-12-28-4a-tournois.md) (données d'une inscription) et la [5a](2026-12-28-5a-comptes.md) (comptes, accord parental). Fiche du kit :
[L5](../../kit/lots/L5-compte-inscription.md), partie « Inscription QR ». **[décidé]** : choix du porteur. **[à confirmer]** : proposition qui change le produit. Le reste est proposé.

## 1. But

S'inscrire à un tournoi en moins d'une minute, chez soi ou debout dans une salle avec une mauvaise connexion.

**Réussi si** : on scanne, on remplit, on est inscrit ; l'organisateur sait à tout moment qui vient ; un parent sait à quoi son enfant s'inscrit.

**Échec même si tout fonctionne** : une place promise deux fois ; un mineur inscrit sans accord ; une page qui ne s'ouvre pas en 3G devant l'accueil.

## 2. Périmètre

**Dedans** : inscription d'un joueur et d'une team, désinscription, page ouverte par le QR, statut « Inscriptions ouvertes », lien court `i`, e-mails de tournoi.

**Dehors** : pointage et validation à l'accueil, inscription saisie par la fédération (6b) ; paiement en ligne ; liste d'attente ; SMS et WhatsApp **[décidé]** ; affiches (7b).

## 3. Approches étudiées

| Page du QR | Compromis | Choix |
|---|---|---|
| **Formulaire du serveur, sans JavaScript, 30 Ko** (plafond déjà fixé) | S'ouvre partout ; pas de vérification du pseudo pendant la frappe | **Retenue** |
| Même formulaire, enrichi | Plus confortable ; 170 Ko de plus en 3G | Écartée |

| Mineur sans accord | Compromis | Choix |
|---|---|---|
| Place gardée en attendant | Personne ne perd sa place ; places bloquées par des accords qui n'arrivent pas | Écartée |
| **Aucune place avant l'accord** | Simple et strict ; la place peut partir pendant l'attente | **Retenue [décidé]** |

## 4. Quand les sources se contredisent

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Mineur, écran 4d | « Réservé · en attente » | « Demande enregistrée, sans place réservée » **[décidé]** |
| Vérification du pseudo, bloc mineur qui apparaît | Interactifs sur la maquette, page sans JavaScript | Le serveur renvoie le formulaire rempli, avec l'erreur ou le bloc en plus |
| Rendu de la page | « Next.js affiche » | Exception prévue par la conception d'ensemble (§ 3) : gabarit rendu par Django |
| Nom d'un majeur | Absent | Demandé, comme en 5a |
| Département « pré-rempli » | D'où ? | Celui du lieu du tournoi ; reste modifiable |

## 5. Quand peut-on s'inscrire

- Statut « inscriptions ouvertes », avant la clôture, places restantes. « Inscriptions ouvertes » s'affiche alors partout ; clôture passée ou complet : « Inscriptions closes » ou « Complet ».
- Conditions vérifiées par le serveur : e-mail confirmé (sauf § 7), âge minimum du tournoi, catégorie, accord pour un mineur, pas déjà inscrit à ce jeu.
- **Catégorie Jeunes** : moins de 18 ans le premier jour du tournoi. **Vétérans** : 35 ans ce jour-là. **Féminin** : le joueur certifie remplir la condition ; rien n'est enregistré de plus que l'inscription.
- Deux tournois le même jour : permis, avec un avertissement.

**Deux états s'ajoutent à ceux de la 4a** :

| État | Prend une place | Compté dans « 96 / 128 » et « Complet » | Dans la liste publique |
|---|---|---|---|
| En attente d'e-mail (majeur, § 7) | Oui, 24 heures | Oui | Non |
| En attente d'accord (mineur) | **Non** | Non | Non |

## 6. Avec un compte

- **« S'inscrire »** sur la page du tournoi mène à `/tournois/<adresse>/inscription` : résumé, choix du jeu s'il y en a plusieurs, règlement à accepter, confirmation. Non connecté : connexion puis retour au même endroit.
- **Se désinscrire** jusqu'à la clôture, depuis le tournoi ou « Mon compte » ; ensuite, « Contacter l'organisateur ».
- **Mineur** : avec accord, l'inscription est immédiate et le responsable est prévenu, avec un lien pour l'annuler. **Sans accord : une demande sans place.** L'accord donné, elle devient une inscription s'il reste une place, dans l'ordre des accords ;
  sinon le mineur et le responsable sont prévenus. La demande tombe à la clôture.

### Une team

- Le **capitaine du jeu** ou un **manager** actuel inscrit la team : il choisit titulaires et remplaçants parmi les membres actuels, dans les nombres fixés par le tournoi.
- Un aligné sans compte est permis s'il est marqué majeur par la fédération. **Un âge inconnu vaut mineur**, comme dans la base. Un mineur doit avoir un compte et l'accord ; sinon il n'est pas proposé, avec la phrase « Certains membres ne peuvent pas être alignés », sans nom ni raison.
- Chaque aligné qui a un compte est prévenu et peut se retirer. S'il manque alors un titulaire, le capitaine est prévenu ; à la clôture, une team incomplète est signalée à l'organisateur, pas retirée d'office.
- La composition se change jusqu'à la clôture.

## 7. Par le QR (`/i/<code>`)

Écrans 4a à 4d. Le code est celui du tournoi (`otk3`). Page autonome **rendue par Django**, servie directement à cette adresse sans la redirection des autres liens courts : sigle, tournoi, formulaire ; ni en-tête, ni police, ni image, ni
JavaScript. Couleurs et tailles viennent des mêmes tokens. La page de l'accord (5a) est rendue de la même façon.

- **Déjà connecté** : le formulaire est remplacé par « S'inscrire en tant que Ayaba229 ». Sinon « Déjà un compte ? Se connecter » revient ici.
- **Nouveau** : prénom, nom, pseudo, e-mail, mot de passe, département, date de naissance, CGU. L'envoi crée le compte **et** la demande d'inscription. Une erreur garde toute la saisie, sauf le mot de passe.
- **Majeur** : la place est tenue **24 heures**, ou jusqu'au début du tournoi, en attendant la confirmation de l'e-mail. L'organisateur peut confirmer sur place après avoir vérifié l'identité (6b) ; l'e-mail reste à confirmer pour se connecter de nouveau. Sinon la place est rendue.
- **Mineur** : le serveur redemande la page avec le bloc « responsable légal ». Aucune place avant l'accord. À l'accueil, le responsable peut l'accepter aussitôt depuis son téléphone : la page de l'accord respecte le même plafond de 30 Ko.
- **Tournoi de teams** : le QR mène à la page du tournoi, avec « Le capitaine inscrit la team ».
- **Inscriptions fermées** : le QR imprimé marche toujours et montre l'état du tournoi, puis le lien vers sa page. Annulé ou terminé : de même.
- **Double envoi** (réseau lent) : une seule inscription, même page de confirmation.
- Sans réseau, rien n'est promis : le texte de la maquette « Pas de réseau ? » devient « Pas d'e-mail ? Présentez votre pseudo à l'accueil. »

Le bouton « Partager » d'un tournoi ouvert emploie le lien `i` et « Scannez pour vous inscrire » ; sinon le lien `t`.

## 8. E-mails

| Message | Quand |
|---|---|
| Inscription confirmée, avec l'agenda en pièce jointe | Aussitôt |
| Place non obtenue après l'accord | À l'accord |
| Rappel | La veille à 18 h, heure du Bénin ; pas pour une inscription du jour même |
| Date, heure ou lieu modifiés ; tournoi annulé | Aussitôt, avec un délai de 15 minutes qui regroupe les corrections |
| Résultats publiés | À la fin du tournoi |

Le rappel et les résultats se désactivent dans « Mon compte » ; les autres non. Le responsable légal reçoit la copie des messages 1 à 4 d'un mineur. 256 messages partent par la file sans bloquer les autres.

## 9. API

`POST` et `DELETE /api/v1/tournois/{slug}/inscription`, `PUT …/composition` ; la page `/i/<code>` est rendue et lue par Django, sans route d'API. Les limites d'abus sont celles de la 5a ; l'écran du QR y est pensé pour une salle derrière une seule adresse IP.

## 10. Textes légaux

Confidentialité : l'inscription, l'accord du responsable, les messages de tournoi, et la durée (l'historique sportif est gardé, une demande sans suite est supprimée 30 jours après le tournoi). CGU : s'engager à venir ou à se
désinscrire. La page des mineurs dit qu'aucune place n'est donnée sans accord.

## 11. Données de démonstration

Étape 4 du circuit Tekken ouverte avec 40 inscrits ; un tournoi complet, un à une place, un clos, un de teams ouvert avec deux compositions dont une incomplète ; un mineur en attente et un accepté.

## 12. Critères d'acceptation

- [ ] Page du QR : 30 Ko au plus, 0 JavaScript, 0 police ; utilisable en 3G lente simulée, au clavier et au lecteur d'écran.
- [ ] Vingt demandes simultanées pour une place : une inscrite, dix-neuf « Complet ».
- [ ] Un mineur sans accord n'est jamais compté parmi les inscrits, par aucun chemin : compte, QR, team, saisie. L'accord donné, il est inscrit s'il reste une place.
- [ ] Place tenue 24 heures puis rendue ; confirmation avant, après et sur place.
- [ ] Chaque frontière d'âge et de clôture, à l'heure du Bénin ; deux envois identiques donnent une inscription.
- [ ] Un non-capitaine ne peut ni inscrire ni modifier une team ; un membre non alignable n'est ni nommé ni expliqué.
- [ ] Chaque e-mail du § 8 est reçu une fois, dans la bonne langue ; un tournoi déplacé deux fois en dix minutes donne un seul message.
- [ ] Conforme aux captures à 375 et 1440 px, § 4 compris ; français et anglais ; `make poids` vert ; WCAG 2.1 AA ; `ci-ok` vert ; 100 % du code modifié couvert.

## 13. Décidé et à confirmer

**[décidé]** le 2026-12-28 : place gardée 24 heures ; un mineur sans accord ne joue pas, même sur place. Reste à confirmer : relecture juridique du § 10.

## 14. Laissé au constructeur

Partage des tokens avec le gabarit Django, mécanisme de réservation, regroupement des messages.

## 15. Organisation du travail

Mission devteam `inscription`, branche `feature/inscription`, partie de `develop` **après la fusion de la 5a**. Plans : [docs/superpowers/plans/inscription/](../plans/inscription/README.md).
Onze lots, confrontés au code réel des 4a à 5a avant le lancement.

```
1 → 2 → 3 → 4 (1, 3)      1 → 5 → 6 (2, 3, 5)
7 → 8 (3, 5, 7) → 9       10 seul       11 après tous
```

Les lots 1, 7 et 10 démarrent ensemble.

### Lots

Conventions de la 5a (§ 16).

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-inscriptions` | | api | États `attente-courriel` et `attente-accord`, conditions, réservation, péremption, inscription d'un joueur et d'une team, réponse aux signaux de compte et d'accord ; préfixe `i` | `api:inscriptions/**`, `api:tournois/**` |
| `2-courriels-tournoi` | 1 | api | Messages du § 8, regroupement, rappels, agenda joint | `api:avis/**`, `api:courriel/**` |
| `3-demonstration` | 2 | complet | Données du § 11 | `api:{inscriptions,tournois,comptes,accords,teams}/demo*.py`, leurs tests, `api:chiffres/tests/test_chargement.py`, `e2e/tests/{tournois,tournoi,calendrier,accueil,compte}.spec.ts` |
| `4-page-qr` | 1, 3 | complet | `/i/<code>` rendue par Django : formulaire, bloc mineur, confirmation, états fermés | `api:inscriptions/{pages,formulaires}.py`, `api:inscriptions/templates/**` et leurs tests, `api:inscriptions/urls.py`, `api:liens/**`, `/docker/Caddyfile`, `/tests/**` du proxy, `e2e/tests/inscription-qr.spec.ts`, `poids/inscription-qr.json` |
| `5-api-inscription` | 1 | complet | Inscription, retrait, composition ; mes tournois | `api:inscriptions/{serializers,views,routes}.py`, `api:inscriptions/tests/test_api*.py`, fichiers générés |
| `6-api-ouverture` | 2, 3, 5 | complet | « Inscriptions ouvertes », « Complet », places ; lien à partager ; préférences de messages | `api:tournois/{annuaire,calendrier,fiche,serializers,views}.py` et leurs tests, `api:comptes/{serializers,views}.py` et `api:comptes/tests/test_api*.py`, fichiers générés, `src/api/{tournois,calendrier,fiche-tournoi,compte}*.ts`, `src/fiches/**`, `src/proxy.test.ts` |
| `7-inscription-composants` | | complet | `c-registration-summary`, `c-lineup-picker`, `c-registration-list` ; types et textes | `src/api/inscription*.ts`, `src/i18n/dictionnaires/inscription.*`, `src/styles/**` |
| `8-page-inscription` | 3, 5, 7 | complet | `/tournois/[slug]/inscription`, un joueur ; retour après connexion ; retrait | `src/app/[langue]/(site)/tournois/[slug]/inscription/**`, `src/api/inscription*.ts`, `src/i18n/dictionnaires/inscription.*`, `e2e/tests/inscription.spec.ts`, `poids/inscription.json` |
| `9-inscription-team` | 8 | complet | Même page, une team ; composition, retrait d'un aligné | Fichiers du lot 8, composants du lot 7, `e2e/tests/inscription-team.spec.ts` |
| `10-textes-legaux` | | complet | Versions du § 10 | `api:legal/**`, `e2e/tests/legal.spec.ts` |
| `11-ouverture` | 1 à 10 | complet | Boutons sur la page d'un tournoi, statuts partout, partage `i`, « Mon compte » (tournois, messages), registre, parcours | Comme le lot 16 de la 4b, plus les composants du lot 7 |

### Contrats entre lots

```python
# 1 : apps/inscriptions/services.py, en plus de la 4a ; InscriptionRefusee(ValueError) porte un code :
#     ferme, complet, deja-inscrit, age, categorie, courriel, accord, non-capitaine, composition, tiree
def demander(joueur: Joueur, epreuve: TournoiJeu, *, certifie: bool = False, source: str, cle_envoi: str | None = None) -> Inscription: ...   # rend l'état obtenu ; source : compte, qr
def se_retirer(inscription: Inscription, par: Utilisateur) -> None: ...
def inscrire_team(team: Team, epreuve: TournoiJeu, par: Utilisateur, titulaires: Sequence[Joueur], remplacants: Sequence[Joueur]) -> Inscription: ...
def changer_composition(inscription, par, titulaires, remplacants) -> Inscription: ...
def alignables(team: Team, epreuve: TournoiJeu) -> tuple[list[Joueur], bool]: ...                    # le booléen : des membres ne peuvent pas l'être
def confirmer_sur_place(inscription: Inscription, par: Utilisateur) -> Inscription: ...              # écran en 6b
def perimer(maintenant: datetime | None = None) -> int: ...                                          # chaque minute, et à chaque lecture de places
#   Inscription : + etats attente-courriel, attente-accord ; + reservee_jusqu_a, demandee_le, accord_le, cle_envoi (unique)
#   Toute prise de place passe par le verrou du tournoi de la 4a (§ 17) ; signaux compte_confirme, accord_change, compte_supprime (5a) écoutés ici
#   signaux émis : inscription_changee(inscription, avant), tournoi_deplace, tournoi_annule, resultats_publies
# 2 : apps/avis : Avis(destinataire, genre, objet, prevu_le, envoye_le ; unique par destinataire, genre et objet) ; planifier, annuler, envoyer_echus
# 4 : la page lit et écrit par les services de 1 et de comptes ; formulaires.traiter(donnees) -> Resultat ; aucune règle dans la vue
```

```ts
type EtatInscription = 'inscrit' | 'attente-courriel' | 'attente-accord' | 'retire';
// 5 : GET /api/v1/tournois/{slug}/inscription?jeu=      200 toujours
type MonInscription = { epreuves: { jeu: JeuCite; ouverte: boolean; places: { prises: number; total: number } | null; etat: EtatInscription | null; empeche: CodeRefus | null;
  teams: { slug: string; nom: string; tag: string; inscrite: boolean }[]; retirable: boolean; accord_attendu: boolean; alignement: { team: TeamCitee; retrait_possible: boolean } | null }[]; certification: 'feminin' | null; meme_jour: { slug: string; nom: string }[] };
// 5 : POST, DELETE /api/v1/tournois/{slug}/inscription { jeu, certifie, reglement, cle }      201 { etat } ; 409 { code: CodeRefus }
// 5 : GET /api/v1/tournois/{slug}/composition?jeu=&team= ; PUT { jeu, team, titulaires: string[], remplacants: string[] }
type Composition = { titulaires: number; remplacants: number; membres: { slug: string; pseudo: string; image: ImageServie | null }[]; choisis: { titulaires: string[]; remplacants: string[] };
  non_alignables: boolean; inscrite: boolean; modifiable: boolean; version: number };                                                                         // jamais combien, ni qui, ni pourquoi
// 5 : GET /api/v1/compte/tournois?page=      { a_venir, passes, total_passes, page, par_page }
// 6 : StatutTournoi gagne 'ouvert' et 'complet' ; FicheTournoi.lien : prefixe 'i' si les inscriptions sont ouvertes ; inscription: { ouverte: boolean; motif: 'close' | 'complet' | null }
```

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 2 à 6 | `inscriptions`, `tournois` | Successifs |
| 4 | 5 | `api:inscriptions/urls.py` | Actifs ensemble : `urls.py` au 4, qui y inclut `routes.py`, au 5 ; le lot 1 crée les deux fichiers, vides et reliés |
| 4 | 3 | `api:inscriptions/**` | Sans fichier commun : démonstrations au 3 |
| 5, 6 | tous | Fichiers générés, `src/fiches/**` | Un seul actif à la fois |
| 7 | 8, 9 | Composants, types | Successifs |
| 8 | 9 | Page d'inscription | Successifs |
| 1 | 6 | `api:tournois/**` | Successifs |

### Arbitrages

Rendus au découpage, le 2026-12-28 :

- **Place à confirmer** : comptée comme prise ; périmée par une tâche chaque minute **et** à la lecture, pour qu'une place rendue se voie même si la tâche est arrêtée.
- **Demande d'un mineur** : jamais dans un nombre public, y compris pour lui dire son rang d'attente.
- **`/i/<code>`** : seul préfixe dont la page est servie sans redirection ; le format des codes et la réponse 404 restent ceux des autres liens.
- **Deux envois identiques** : reconnus par `cle_envoi`, posée dans le formulaire par le serveur.
- **Team incomplète à la clôture** : signalée par e-mail à l'adresse de la fédération, en attendant l'écran de la 6b.

Rendus à la relecture croisée des plans (détail dans « Arbitrages reçus » de chaque plan, qui prime sur les contrats ci-dessus) :

- **Responsable légal** : le lien d'annulation de l'e-mail ouvre `/accord/inscription/<jeton>`, rendue par Django (lot 4). Elle ne vaut que pour une inscription individuelle.
- **Retrait d'un accord** : le mineur quitte aussi les compositions de team des tournois non commencés.
- **Composition** : elle porte une version ; un formulaire dépassé est refusé, pour ne pas remettre un joueur qui s'est retiré.
- **Adresse déjà connue, page QR** : une place est tenue de la même façon qu'elle existe ou non ; ni la page ni le compteur ne la trahissent.
- **Statuts** : `ouvert` et `complet` partout où un tournoi est cité, accueil, jeux, lieux et communautés compris. « Inscriptions closes » se lit sur la page du tournoi seulement.
- **Messages** : un seul réglage pour le rappel et les résultats (à confirmer par le porteur).
- **Place non confirmée en 24 heures** : perdue, sans reprise automatique (à confirmer par le porteur).
- **Démonstration** : aucun mineur sans accord dans un tournoi à venir.
- **Avis** : gardés 12 mois, effacés avec le compte.
