# Spec 3b : Joueurs et teams

Statut : validée par le porteur le 25 décembre 2026.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), qui fait foi pour l'architecture, et
s'appuie sur les [Fondations](2026-12-23-1-fondations.md), la [2a](2026-12-23-2a-accueil-actualites.md), la
[2b](2026-12-24-2b-federation.md), la [2c](2026-12-24-2c-pages-legales-404.md) et la [3a](2026-12-25-3a-jeux.md). Fiche du
kit : [L3](../../kit/lots/L3-base.md), parties « Joueurs », « Profil Joueur » et « Teams ». Les choix marqués **[décidé]**
viennent du porteur ; les autres sont des propositions à corriger à la relecture.

## 1. But

Tenir la mémoire de l'esport béninois : qui joue, à quoi, dans quelle team et depuis quand.

**Réussi si** : on retrouve un joueur ou une team sur son téléphone en moins d'une minute ; un QR mène à la bonne page ; la page
d'une team raconte tous ses passages ; les specs 4a à 5a ajoutent leurs blocs sans refaire les pages.

**Échec même si tout fonctionne** : un mineur, ou un joueur d'âge inconnu, trouvable par ces pages ou par leur API ; un nom civil
publié ; un palmarès ou un classement inventé ; toute la base téléchargeable en un clic ; un lien mort.

## 2. Périmètre

**Dedans** : annuaire et profil des joueurs, annuaire et page des teams, passages en team, liens courts et QR, API de lecture,
blocs « joueurs » et « teams » des pages des jeux, chiffres calculés, liens des effectifs des sélections, textes légaux.

**Dehors**

| Sujet | Où |
|---|---|
| Écrans de saisie des joueurs, teams et passages | 6b |
| Accord du responsable légal, réclamation d'un profil, statut « réclamé », date de naissance | 5a |
| Communautés d'un joueur ; page d'une association | 3c |
| Tournois joués | 4a |
| Matchs, victoires, podiums, palmarès, prochains matchs, résultats | 4b |
| Classements | 4c |
| Recherche globale · affiche de recrutement | 7a · 7b |

## 3. Approches étudiées

| Approche des annuaires | Compromis | Choix |
|---|---|---|
| **1. Par le serveur** | Chaque recherche a son adresse, marche sans JavaScript, poids constant ; un aller-retour par filtre ou tri | **Retenue [décidé]** |
| 2. Dans le navigateur | Filtres instantanés ; toute la base envoyée à chacun, page de plus en plus lourde, vide sans JavaScript | Écartée |

Une page = un seul appel à l'API, et un bloc sans données est masqué, comme en 3a.

## 4. Quand les sources se contredisent

L'ordre de priorité du § 3 des Fondations s'applique, après ce tableau.

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Nom civil | « Rodrigue Ahouansou », « Rechercher un pseudo, un nom… » | Pseudo seul ; le nom civil n'est ni enregistré ni cherché |
| Exports | « Exporter CSV », « Exporter » | Retirés |
| Suite d'une liste | « Charger plus », « Charger 24 teams de plus » | Pages numérotées (`c-pagination`) à toutes les largeurs |
| « 8 joueurs » | L'effectif compte un manager | « 8 membres » |
| Contenu mobile | Gamertags, communautés, index A à Z absents | Tout le contenu à toutes les largeurs |
| « Actuel » en vert | Le vert est réservé aux statuts | Conservé : c'en est un, et le mot le dit |
| « Joueurs actifs » d'un jeu | Aucune donnée d'activité avant la 4a | « Joueurs » |
| Titres | Geist | Rajdhani ; pseudos et noms de teams sans capitales forcées |

## 5. Qui est affichable

**[décidé]** Un joueur mineur, ou dont l'âge n'est pas connu, n'a **rien de public** jusqu'à l'accord du responsable légal (5a).

- Un joueur est **affichable** s'il n'est pas traité comme mineur par la `RegleMineurs` de la 2b, qui reste le seul endroit qui en décide, et
  s'il n'est pas **masqué**. « Masqué » est un nouveau marqueur interne : il sert une demande de retrait, sans dire pourquoi.
- **Non affichable** : ni annuaire, ni profil, ni QR, ni lettre de l'index, ni nombre. Profil, état et lien court répondent 404, exactement comme pour
  un joueur qui n'existe pas. Redevenu affichable, il retrouve la même adresse et le même code.
- **Dans une team**, il est seulement compté dans l'effectif actuel : « 8 membres, dont 2 non affichés ». Ni son rôle, ni son jeu, ni ses dates. Dans
  l'historique, une seule phrase dit combien de personnes n'y figurent pas, membres actuels compris.
- **C'est l'API qui retient ces données** : le site ne les reçoit jamais.
- **Pages des sélections** : un joueur masqué y est traité comme un mineur l'est depuis la 2b : pseudo et titulaire ou remplaçant seulement, photo
  d'équipe retenue, résultat attribué à la sélection. Retirer aussi son pseudo se fait à la main.
- **Liens depuis une sélection** : les pseudos mènent aux profils seulement si **tous** les joueurs de l'effectif sont affichables ; sinon aucun n'a de
  lien. Un seul pseudo sans lien désignerait le mineur.
- **Limites acceptées** : un pseudo lu sur une sélection et absent de l'annuaire laisse deviner un joueur non affichable, sans dire lequel des cas
  s'applique ; une adresse en `-2` laisse deviner qu'un homonyme est enregistré.

## 6. Données

### Joueur

Le modèle garde pseudo, adresse, photo et marqueur « mineur » (vrai par défaut).

| Champ ajouté | Règle |
|---|---|
| Masqué | Faux par défaut, jamais publié |
| Département | Un des douze ; facultatif |
| Jeux | Liste ordonnée ; peut être vide |
| Gamertags | Liste ordonnée, six au plus : plateforme (30 caractères) et identifiant (40) ; textes libres, sans lien |
| Dans la base depuis | Date, celle de la création par défaut ; affichée au mois près |

L'adresse est figée à la création (déjà le cas) et ne suit pas un changement de pseudo.

### Team

| Champ | Règle |
|---|---|
| Nom | 60 caractères |
| Tag | 2 à 5 lettres ou chiffres sans accent, en capitales ; unique |
| Adresse | Tirée du nom, figée à la création |
| Ville · département | 60 caractères · un des douze ; obligatoires |
| Jeux | Liste ordonnée ; peut être vide |
| Création | Au mois près ; facultative |
| Association affiliée | Facultative |
| Logo | Image facultative ; sinon le tag sur fond sombre |

Une team créée est publique. Elle ne se supprime pas si elle a un passage.

### Passage

Un joueur, une team, un rôle, une entrée et une sortie au mois près ; sans sortie, il est actuel.

- **Rôle** : joueur (jeu obligatoire), manager ou entraîneur (jeu facultatif). « Capitaine » s'ajoute au rôle de joueur.
- Sortie jamais avant l'entrée ; aucune date dans le futur. Deux passages au même rôle et au même jeu dans la même team ne se chevauchent pas ; un
  retour crée un nouveau passage. Le mois de sortie peut être celui du retour.
- **Plusieurs teams à la fois** sont permises : une par jeu est courant. L'annuaire et le profil les montrent toutes, la plus récente d'abord.
- **Membre** : une personne ayant au moins un passage actuel ; deux rôles comptent pour un membre et donnent une seule carte, qui les cite tous
  deux et porte l'entrée la plus ancienne.

- **Capitaine** : un seul passage actuel de capitaine par team et par jeu.
- **Jeux** : la liste d'une team est saisie, et c'est elle qui dit à quoi la team joue, partout sur le site. Un passage actuel dont le jeu n'y est pas
  est refusé ; un jeu retiré de la liste ne touche pas aux passages terminés. Le jeu d'un passage s'ajoute à la liste du joueur s'il y manque.

Jeux désactivés : leur nom reste sur les profils, teams et passages, comme en 3a ; ils quittent les filtres. Écritures par des services Django
seulement, que la démonstration emploie et que 6b appellera.

## 7. Annuaires

Communs aux deux : fil d'Ariane, titre, total, recherche, filtres, bascule Tableau / Cartes, `c-filter-chips`, pagination.

- **Recherche** sans accents ni casse, sur une partie du mot, 100 caractères au plus. **Tout** (recherche, filtres, tri, vue, page) est dans
  l'adresse ; une valeur inconnue est ignorée.
- **Filtres** : listes déroulantes dans un formulaire GET ; sans JavaScript, un bouton « Appliquer ». Sous 1024 px, elles sont dans un volet
  « Filtres » qui s'ouvre aussi sans JavaScript. Ils se cumulent.
- **Sous 768 px** : une seule présentation, la liste de la maquette ; pas de bascule. Le tri reste possible.
- **Aucun résultat** : « Aucun joueur trouvé pour « … » » et un lien pour tout effacer. **Base vide** : `c-empty-state` sans filtre.
- **Panne** : `c-error-state` ; l'adresse garde les filtres.

| | Joueurs (`/joueurs`, 15a et 15b) | Teams (`/teams`, 16a et 16b) |
|---|---|---|
| Recherche | Pseudo | Nom ou tag |
| Filtres | Jeu, département, team actuelle | Jeu, ville, département, affiliée ou non à un club |
| Colonnes | Pseudo et photo, département, team, jeux | Tag, nom, jeux, ville, membres, création |
| Tri | Pseudo, dans les deux sens | Nom (par défaut), ancienneté ; sans date de création : à la fin |
| Vue par défaut | Tableau | Cartes |
| Par page | 20 | 12 |

- **Index A à Z** des joueurs : première lettre du pseudo sans accent, « # » pour le reste. Il filtre toute la base, se cumule avec les filtres,
  et une lettre sans résultat n'est pas un lien. Colonne à droite sur grand écran, rangée qui défile en dessous.
- **Filtre « team »** : les teams ayant au moins un membre actuel affichable. **Filtre « ville »** : les villes présentes, une fois chacune.
- **Le nombre de membres** d'une team compte aussi les non affichés.

## 8. Profil d'un joueur (`/joueurs/<adresse>`)

Écrans 3a, 3b et 3c.

| Bloc | Contenu | Masqué si |
|---|---|---|
| En-tête | Bandeau neutre, photo ou initiales, pseudo, département, teams actuelles, « Dans la base depuis », jeux, « Partager » | Jamais ; chaque donnée absente disparaît avec son séparateur |
| Teams | Tableau des passages : team, rôle, entrée, sortie ; actuels d'abord, puis du plus récent au plus ancien | Aucun passage |
| Gamertags | Plateforme et identifiant | Aucun |
| Partager ce profil | QR, lien court, « Afficher en plein écran » | Jamais |

- **Pas d'onglets ni de bande de chiffres** : « Teams » serait seul, et tous les chiffres viennent des specs 4a à 4c. Le bloc porte donc un titre.
- **Bandeau « non réclamé »** : absent jusqu'à la 5a, faute de pouvoir réclamer.
- Texte du panneau : « Partager ce profil », car le visiteur n'est pas toujours le joueur ; plein écran : « Profil joueur · Littoral », pseudo, « Scannez
  pour voir ce profil ».

## 9. Page d'une team (`/teams/<adresse>`)

Écrans 17a et 17b.

| Bloc | Contenu | Masqué si |
|---|---|---|
| En-tête | Logo ou tag, nom, tag, jeux, ville et département, club affilié (sans lien jusqu'à la 3c), création, « Partager » | Jamais |
| Effectif actuel | Nombre de membres ; cartes : photo ou initiales, pseudo, jeu ou rôle, capitaine, « Depuis … » ; dans l'ordre d'arrivée, managers et entraîneurs à la fin | Aucun membre |
| Historique des passages | Tous les passages publiables : joueur, rôle, entrée, sortie ; actuels d'abord, puis du plus récent au plus ancien ; sans pagination | Aucun passage |

Tous les membres sont non affichables : l'effectif se réduit à son nombre, sans carte, et l'historique à sa phrase.

## 10. Liens courts, partage, moteurs de recherche

- Préfixes `j` (joueur) et `e` (team). Code souhaité : l'adresse du joueur, ou le tag de la team en minuscules ; trop long, invalide ou pris, il est tiré
  au sort. Créé avec la fiche. L'adresse du joueur a déjà un code : on en change seulement en ajoutant un lien.
- Aperçu de partage : l'image par défaut du site, jamais la photo d'un joueur.
- Profils, teams et annuaires sont indexables ; un annuaire filtré ou cherché ne l'est pas.

## 11. Ce qui change ailleurs

| Page | Changement |
|---|---|
| Registre | « Joueurs » et « Teams » ouverts : en-tête, pied de page, accueil et raccourcis de la page 404 suivent |
| Liste des jeux | Nombre de joueurs sur la carte ; masqué à zéro |
| Page d'un jeu | Chiffres « joueurs » et « teams » ; bloc « Teams actives » : quatre au plus parmi celles qui ont un membre actuel, les plus nombreuses d'abord, avec tag, nom, ville et nombre total de membres ; « Voir tout » mène à l'annuaire filtré, et disparaît pour un jeu désactivé |
| Accueil et Fédération | Chiffres « joueurs » et « teams » calculés, masqués à zéro ; les autres ne changent pas |
| Sélections | Liens vers les profils et joueurs masqués, selon le § 5 |

**Définitions communes** : « joueurs » compte les joueurs affichables (pour un jeu, ceux qui l'ont dans leur liste). « Teams » compte toutes les teams ;
pour un jeu, celles qui l'ont dans leur liste, comme le filtre de l'annuaire. **Aucun nombre de membres par jeu n'est publié** : comparé aux cartes de
l'effectif, il révélerait le jeu d'un membre non affiché.

## 12. API

| Route | Rôle |
|---|---|
| `GET /api/v1/joueurs` | Une page de l'annuaire, total, lettres disponibles, choix des filtres |
| `GET /api/v1/joueurs/{slug}` | Tout le profil |
| `GET /api/v1/teams` | Une page de l'annuaire, total, choix des filtres |
| `GET /api/v1/teams/{slug}` | Toute la page |
| `GET /api/v1/etats/joueurs`, `…/teams` | 204, après une lecture de la base |
| `GET /api/v1/etats/joueurs/{slug}`, `…/teams/{slug}` | 204 ou 404 |

Conventions des specs 2a et 3a : pannes en 503, nombre de requêtes constant, aucune route d'écriture. Le nombre d'éléments par page est fixé par
l'API : un appelant ne peut pas demander toute la base d'un coup. Les réponses des jeux, de l'accueil, de la fédération et des sélections gagnent
les champs du § 11.

## 13. Textes légaux

Nouvelle version **0.2**, provisoire, de deux documents, en français et en anglais. La 0.1 n'est pas modifiée ; les deux autres documents non plus.

**Politique de confidentialité**, « Personnes présentées sur le site » : un point s'ajoute à la liste, et le dernier paragraphe est remplacé.

> - pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur photo, leur département, leurs jeux, leurs identifiants de jeu et leurs
>   passages en team ;
>
> Les joueurs sont présentés sous leur pseudo, pas sous leur nom civil. Leur profil peut apparaître dans les moteurs de recherche. Un joueur peut demander
> la correction ou le retrait de son profil par le [formulaire de contact](/contact). Une photo retirée peut rester accessible à qui en a gardé
> l'adresse ; la demande peut aussi porter sur sa suppression. Des règles plus strictes s'appliquent aux mineurs : voir la page
> [Protection des mineurs](/protection-des-mineurs).

**Protection des mineurs** : l'introduction commence par « Des joueurs présentés ou comptés sur ce site peuvent avoir moins de 18 ans. » Un paragraphe
s'ajoute à la fin de « Ce que le site publie » :

> Un joueur mineur n'a pas de profil public et n'apparaît pas dans l'annuaire des joueurs. Sur la page de sa team, il est compté dans l'effectif sans être
> nommé.

**Engagements de la fédération, que le site ne peut pas garantir** : ne déclarer un joueur majeur qu'après vérification ; ne saisir une photo ou des
identifiants de jeu qu'avec l'accord du joueur ; traiter les demandes de retrait, suppression du fichier d'une photo comprise.

## 14. Données de démonstration

- Les vingt joueurs et douze teams des maquettes, ajoutés aux vingt-cinq joueurs existants sans doublon ; « Nonvidé », manager. Les données d'une maquette qui en
  contredisent une autre suivent la page de détail. Aucun nom civil, aucun chiffre de résultat.
- Les quatre mineurs existants le restent : « Dossou_FC » n'apparaît donc pas, et Cotonou Titans montre « 8 membres, dont 1 non affiché ». Les joueurs
  ajoutés sont majeurs, sauf un, fictif, laissé d'âge inconnu.
- Pour les cas limites, au nom fictif : une treizième team sans membre, un joueur masqué, un joueur dans deux teams, un joueur parti puis revenu.
- **Effectifs** : seul celui de Cotonou Titans suit la maquette ; les autres teams se partagent les joueurs existants, sans en inventer pour atteindre leur
  taille.
- **Club affilié** : une association déjà en démonstration, à la place d'« AS Dragons de l'Ouémé », dont l'ajout changerait l'accueil.
- Les chiffres « joueurs » et « teams » de l'accueil et de la Fédération montrent désormais ceux de la démonstration, et non plus 4 812 et 386.

## 15. Critères d'acceptation

**Protection**
- [ ] Mineur, d'âge inconnu, inscrit dans une sélection Jeunes ou masqué : son pseudo, son adresse, sa photo et ses dates n'apparaissent dans **aucune** réponse
      des routes de cette spec, des jeux, de l'accueil et de la Fédération ; profil, état et `/j/…` répondent 404 comme pour un inconnu.
- [ ] Il ne change ni un total de joueurs, ni une lettre de l'index, ni un choix de filtre ; il compte dans l'effectif de sa team, et rien n'y révèle son jeu ni son rôle.
- [ ] Une sélection qui compte un joueur non affichable n'a aucun lien vers un profil.
- [ ] Rendu affichable, il retrouve son adresse et son code ; de nouveau retiré, il disparaît à la requête suivante.

**Annuaires**
- [ ] Recherche, chaque filtre, tri, vue, index et pagination : seuls, cumulés, par simple adresse et sans JavaScript.
- [ ] « seNA » trouve « Sèna » ; caractères spéciaux et valeurs inconnues ne provoquent aucune erreur.
- [ ] Aucun résultat, base vide et panne ont chacun leur message.

**Fiches**
- [ ] Chaque bloc vide, seul et avec les autres : aucun trou, aucun titre orphelin.
- [ ] Départ et retour, deux teams, deux rôles, manager, capitaine : montrés selon le § 6 ; dates refusées si incohérentes.
- [ ] `/j/kpakpato`, `/e/ctn` et leurs QR mènent aux pages ; plein écran conforme à 3c. API arrêtée : 503 pour les pages, 502 pour le lien court (arbitrage
      de la 3a).

**Ensemble**
- [ ] Conforme aux captures à 375 et 1440 px pour ce qui est livré, § 4 compris ; aucun débordement à 768, 1024 et 1920 px, pseudos et noms longs, en
      français et en anglais.
- [ ] Les changements du § 11 sont visibles, et ces pages sont inchangées par ailleurs ; aucun lien mort.
- [ ] Les deux documents légaux sont en 0.2, dans les deux langues.
- [ ] `make poids` vert pour les quatre pages (type standard), plafonds inchangés.
- [ ] Aucune erreur d'accessibilité automatique (WCAG 2.1 A et AA) aux cinq largeurs ; chaque nouveau composant a sa fiche et sa démonstration.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 16. À fournir ou confirmer par le porteur avant la mise en ligne

Joueurs, teams et passages réels ; façon de vérifier la majorité ; accord des joueurs pour photo et identifiants ; relecture juridique des textes du § 13,
dont la base légale de la publication ; traduction anglaise ; formalités auprès de l'APDP.

## 17. Laissé au constructeur

Découpage des composants (`c-directory`, `c-profile-header`, `c-history-table` du kit sont des suggestions), réemploi de `c-card`, `c-table` et
`c-search-box`, place de la `RegleMineurs` dans le code, noms des paramètres d'adresse, forme exacte des réponses de l'API.

## 18. Organisation du travail

Mission devteam `joueurs-teams`, branche `feature/joueurs-teams`, partie de `develop`. Plans :
[docs/superpowers/plans/joueurs-teams/](../plans/joueurs-teams/README.md). Sept lots.

```
1-base-modeles ── 2-base-api ──┬─ 6-jeux-selections ─┐
3-annuaires ───────────────────┼─────────────────────┼─ 7-ouverture-base
4-fiches ──────────────────────┘                     │
5-textes-legaux ─────────────────────────────────────┘
```

Le lot 6 attend le 2 ; le lot 7 attend tous les autres. Les lots 1, 3, 4 et 5 démarrent ensemble.

### Lots

Chemins relatifs à `apps/web/` sauf mention `api:` (`apps/api/apps/`). Tout lot possède aussi, pour chacun de ses composants `c-x` : son
dossier `src/composants/<X>/`, sa démonstration `src/app/[langue]/(demo)/demo/composants/c-x/`, son test
`e2e/tests/demo/c-x.spec.ts` et sa fiche `docs/composants/c-x.md` (racine du dépôt).

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-base-modeles` | | api | Joueur enrichi, app `teams` (team, passage), services, règle d'affichage, liens courts `j` et `e`, démonstration des joueurs, teams et passages | `api:joueurs/**`, `api:teams/**`, `api:selections/**` |
| `2-base-api` | 1 | complet | Routes des joueurs et des teams, états ; champs ajoutés aux jeux et sélections ; chiffres calculés ; fichiers générés | `api:joueurs/**`, `api:teams/**`, `api:{jeux,selections,accueil,federation,chiffres}/**`, `apps/api/openapi.yaml`, `src/api/schema.d.ts`, `src/api/{jeux,fiche-jeu,selections,accueil,presentation}*.ts` et tests des pages qui s'en servent (jeux d'essai seulement) ; pour la même raison, `src/composants/{GameCard/GameCard,GameHeader/GameHeader}.test.tsx` et les démonstrations `c-game-card` et `c-game-header` ; `e2e/tests/{accueil,federation}.spec.ts` |
| `3-annuaires` | | complet | `c-directory-filters`, `c-alphabet-index`, `c-view-switch`, `c-player-directory`, `c-team-directory` ; carte team de `c-card` ; types et textes des annuaires | `src/api/annuaires*.ts`, `src/i18n/dictionnaires/{annuaires,cartes}.*`, `src/composants/{Card,Table}/**` et leur démonstration |
| `4-fiches` | | complet | `c-profile-header`, `c-team-header`, `c-roster`, `c-history-table`, `c-gamertags`, `c-share-card` ; types et textes des fiches ; textes de partage `j` et `e` | `src/api/{fiche-joueur,fiche-team}*.ts`, `src/i18n/dictionnaires/{fiche-joueur,fiche-team,partage}.*`, `src/composants/SharePanel/textes.test.ts`, `src/styles/**`, `src/app/[langue]/(nu)/qr/[prefixe]/[code]/qr-plein-ecran.scss` |
| `5-textes-legaux` | | complet | Version 0.2 des deux documents du § 13 | `api:legal/**`, `e2e/tests/legal.spec.ts` |
| `6-jeux-selections` | 2 | complet | Joueurs et teams sur la liste et la page des jeux (`c-team-list`, nouveau), liens des effectifs des sélections | `src/app/[langue]/(site)/{jeux,selections}/**`, `src/composants/GameCard/**`, `src/api/{jeux,fiche-jeu,selections}*.ts`, `src/i18n/dictionnaires/{jeux,fiche-jeu,fiche-selection}.*`, `e2e/tests/{jeux,jeu,selection,selections}.spec.ts` |
| `7-ouverture-base` | 1 à 6 | complet | Les quatre pages, lecture de l'API, registre des fiches, ouverture, poids | `src/app/[langue]/(site)/{joueurs,teams}/**`, `src/app/[langue]/(site)/page.test.tsx`, `src/api/{annuaires,fiche-joueur,fiche-team}*.ts`, `src/i18n/dictionnaires/{annuaires,fiche-joueur,fiche-team,cartes}.*`, `src/fiches/**`, `src/config/**`, `src/proxy.test.ts`, composants des lots 3, 4 et 6, `src/composants/{SiteHeader,SiteFooter,Introuvable}/**`, `src/styles/**` (token manquant), `e2e/outils/adresses.json`, `e2e/tests/{joueurs,joueur,teams,team,accueil,navigation,habillage,fiches,liens,partage,qr,erreurs,jeu,selection}.spec.ts`, `poids/{joueurs,joueur,teams,team}.json`, `docs/superpowers/specs/README.md` |

### Contrats entre lots

Noms et signatures fixés : un lot ne les change pas sans arbitrage.

```python
# 1 : apps/selections/mineurs.py ; RegleMineurs reste le seul endroit qui décide, et retient aussi un joueur masqué
# 1 : apps/joueurs/lecture.py
def affichables() -> QuerySet[Joueur]: ...                       # employé par toute lecture publique
# 1 : apps/joueurs/services.py ; Joueur.jeux est ordonné ; Joueur.depuis est une date
def enregistrer_joueur(donnees: DonneesJoueur, joueur: Joueur | None = None) -> Joueur: ...   # crée aussi le lien « j »
# 1 : apps/teams/models.py : Team (jeux ordonnés, association facultative) ; Passage(team, joueur, role, jeu?, capitaine, entree, sortie?)
#     entree et sortie : premier jour du mois ; Passage.Role : "joueur", "manager", "entraineur" ; related_name "passages" des deux côtés
# 1 : apps/teams/services.py
def enregistrer_team(donnees: DonneesTeam, team: Team | None = None) -> Team: ...             # crée aussi le lien « e »
def enregistrer_passage(donnees: DonneesPassage, passage: Passage | None = None) -> Passage: ...
def supprimer_passage(passage: Passage) -> None: ...             # une erreur de saisie ; un départ pose une sortie
```

```ts
type JeuCite = { slug: string; nom: string; code: string };      // nom : nom court
type TeamCitee = { slug: string; nom: string; tag: string };
type DepartementCite = { cle: string; nom: string };             // cle : celle de l'app federation
type Mois = string;                                              // AAAA-MM

// 2 : GET /api/v1/joueurs?q=&jeu=&departement=&team=&lettre=&sens=&page=   (jeu, team : slug ; lettre : A à Z ou « # »)
type AnnuaireJoueurs = { base: number; total: number; page: number; par_page: number; joueurs: LigneJoueur[]; lettres: string[];
  filtres: { jeux: JeuCite[]; departements: DepartementCite[]; teams: TeamCitee[] } };
type LigneJoueur = { slug: string; pseudo: string; image: ImageServie | null; departement: DepartementCite | null;
  teams: TeamCitee[]; jeux: JeuCite[] };
// 2 : GET /api/v1/teams?q=&jeu=&ville=&departement=&club=&tri=&sens=&page=   (club : affilie | non-affilie ; tri : nom | anciennete ; sens : asc | desc, asc = plus anciennes d'abord)
type AnnuaireTeams = { base: number; total: number; page: number; par_page: number; teams: LigneTeam[];
  filtres: { jeux: JeuCite[]; villes: string[]; departements: DepartementCite[] } };
type LigneTeam = TeamCitee & { logo: ImageServie | null; ville: string; departement: DepartementCite; jeux: JeuCite[];
  membres: number; creation: Mois | null };
// base : sans recherche ni filtre ; total : avec ; page : ramenée dans les bornes ; lettres : selon les autres critères ;
// filtres : toujours ceux de toute la base ; valeur inconnue ou absente de filtres : ignorée

// 2 : GET /api/v1/joueurs/{slug} et /api/v1/teams/{slug} ; 404 { detail }
type RoleTenu = { role: 'joueur' | 'manager' | 'entraineur'; capitaine: boolean; jeu: JeuCite | null };
type Periode = { entree: Mois; sortie: Mois | null };
type FicheJoueur = { slug: string; pseudo: string; image: ImageServie | null; departement: DepartementCite | null; jeux: JeuCite[];
  depuis: Mois; teams: TeamCitee[]; gamertags: { plateforme: string; identifiant: string }[];
  passages: (RoleTenu & Periode & { team: TeamCitee })[]; lien: { prefixe: string; code: string } };
type FicheTeam = TeamCitee & { logo: ImageServie | null; ville: string; departement: DepartementCite; jeux: JeuCite[];
  creation: Mois | null; club: { nom: string; sigle: string } | null;
  membres: number; non_affiches: number;                         // personnes de l'effectif actuel, puis celles retenues
  effectif: { joueur: JoueurCite; roles: RoleTenu[]; depuis: Mois }[];
  passages: (RoleTenu & Periode & { joueur: JoueurCite })[]; absents_historique: number;   // personnes, jamais des passages
  lien: { prefixe: string; code: string } };
type JoueurCite = { slug: string; pseudo: string; image: ImageServie | null };
// 2 : états /api/v1/etats/{joueurs,teams} (204) et /api/v1/etats/{joueurs,teams}/{slug} (204 ou 404), sans corps
// 2 : champs ajoutés ailleurs ; consommés par 6
//   JeuResume.joueurs: number ; FicheJeu.chiffres.{joueurs,teams}: number
//   FicheJeu.teams: (TeamCitee & { logo: ImageServie | null; ville: string; membres: number })[]
//   Selection.effectif[].joueur: string | null    // slug du profil ; null pour TOUS dès qu'un seul joueur est retenu

// 3 et 4 : composants serveur, sauf nécessité ; adresse(slug) rend une adresse déjà localisée, undefined quand la page n'est pas ouverte : aucun lien
type Adresse = (slug: string) => string | undefined;
type Liste = { langue: Langue; chemin: string; parametres: Parametres };       // comme c-table et c-filter-chips
// 3
export function DirectoryFilters(p: Liste & { recherche: { valeur: string; libelle: string };
  filtres: { parametre: string; libelle: string; tous: string; valeur: string; choix: { valeur: string; libelle: string }[] }[];
  tris?: { valeur: string; libelle: string }[] }): ReactNode;   // valeur : « colonne:sens », la première est le défaut
export function AlphabetIndex(p: Liste & { lettres: string[]; courante: string }): ReactNode;
export function ViewSwitch(p: Liste & { vue: Vue; defaut: Vue }): ReactNode;   // type Vue = 'tableau' | 'cartes' ; paramètre « vue »
export function PlayerDirectory(p: Liste & { joueurs: LigneJoueur[]; vue: Vue; tri: Tri; adresse: Adresse }): ReactNode;
export function TeamDirectory(p: Liste & { teams: LigneTeam[]; vue: Vue; tri: Tri; adresse: Adresse }): ReactNode;
// 4 ; les en-têtes portent le h1 ; lien null : aucun partage
export function ProfileHeader(p: { joueur: FicheJoueur; langue: Langue; lien: LienCourt | null; adresseTeam: Adresse }): ReactNode;
export function TeamHeader(p: { team: FicheTeam; langue: Langue; lien: LienCourt | null }): ReactNode;
export function Roster(p: { team: FicheTeam; langue: Langue; adresse: Adresse }): ReactNode;   // sans carte si aucun membre affichable
export function HistoryTable(p: { langue: Langue; adresse: Adresse; absents?: number } &
  ({ de: 'joueur'; passages: FicheJoueur['passages'] } | { de: 'team'; passages: FicheTeam['passages'] })): ReactNode;
export function Gamertags(p: { gamertags: FicheJoueur['gamertags']; langue: Langue }): ReactNode;
export function ShareCard(p: { lien: LienCourt; langue: Langue }): ReactNode;   // QR, lien, plein écran
// 6
export function TeamList(p: { teams: FicheJeu['teams']; langue: Langue; adresse: Adresse }): ReactNode;
// 7
export async function lireAnnuaireJoueurs(criteres: CriteresJoueurs): Promise<{ etat: 'ok'; annuaire: AnnuaireJoueurs } | { etat: 'indisponible' }>;
export async function lireAnnuaireTeams(criteres: CriteresTeams): Promise<{ etat: 'ok'; annuaire: AnnuaireTeams } | { etat: 'indisponible' }>;
export async function lireFicheJoueur(slug: string): Promise<{ etat: 'ok'; joueur: FicheJoueur } | { etat: 'introuvable' | 'indisponible' }>;
export async function lireFicheTeam(slug: string): Promise<{ etat: 'ok'; team: FicheTeam } | { etat: 'introuvable' | 'indisponible' }>;
```

Paramètres d'adresse du site : `q`, `jeu`, `departement`, `team`, `ville`, `club`, `lettre`, `tri`, `sens`, `vue`, `page`. Titres des blocs et mise en
page : au lot 7, avec les textes des dictionnaires des lots 3 et 4.

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 2 | Modèles, services, `affichables`, démonstration ; dossiers `joueurs`, `teams`, `selections` | Successifs |
| 2 | 6, 7 | Forme JSON, états, fichiers générés | Le 2 seul régénère ; fusionné avant |
| 2 | 6 | `src/api/{jeux,fiche-jeu,selections}*.ts`, tests des pages, test et démonstration de `GameCard` | Successifs ; le 2 n'y adapte que les types et jeux d'essai |
| 2 | 3, 4 | Types des annuaires et des fiches | Écrits à la main d'après ce contrat ; le 7 prouve qu'ils correspondent au schéma |
| 3 | 4 | `JeuCite`, `TeamCitee`, `DepartementCite` | Chacun les déclare dans ses fichiers : la structure est la même |
| 3 | 4, 6 | `Card`, `Table`, `cartes.*` | Au 3 seul, qui n'en casse pas les emplois existants |
| 4 | 3, 6 | `src/styles/**` | Au 4 seul ; un token manquant ailleurs se signale |
| 2, 6 | 7 | `accueil.spec.ts`, `jeu.spec.ts`, `selection.spec.ts` | Successifs ; le 7 y ajoute les liens ouverts |
| 3, 4, 6 | 7 | Composants, types, dictionnaires | Successifs ; le 7 ne retouche un composant que pour un défaut vu sur les vraies pages |
| 5 | 7 | Documents légaux | Aucun fichier commun |

### Arbitrages

- **Fiche introuvable** : 404 seulement, jamais 410 : un 410 dirait qu'un joueur a existé. Le fournisseur de liens répond « non publié », jamais
  « supprimé », pour un joueur retenu ou absent.
- **Tests navigateur complets** : laissés à la CI de chaque PR ; en local, chaque lot joue les fichiers qu'il touche.
- **Sur-titre du plein écran** (lot 1, `liens.py`) : « Profil joueur · Littoral », sans « · » si le département manque ; « Team » pour une team.
- **Casse** : le titre du plein écran n'est plus mis en capitales, pour aucun préfixe (lot 4) : un pseudo garde sa casse.
- **Choix des filtres** : tous les jeux actifs et les douze départements, même sans résultat : ils ne disent rien d'un joueur retenu. Les teams proposées ont
  un membre affichable.
- **Anciennes valeurs saisies** « joueurs » et « teams » : ignorées à la lecture, laissées en base ; 6b ne les proposera pas à la saisie.
- **Écarts aux maquettes** : dates « janv. 2026 » ; « Trier par » aussi au-dessus du tableau des joueurs ; nombre de joueurs visible sur la carte d'un jeu en
  mobile ; quand une team a un logo, son tag passe dans la ligne de détail.
- **Jeux et sélections** restent un seul lot (une tâche isolée), comme joueurs et teams au lot 7 (registre, menu et parcours communs).
- **Textes légaux** : aucune phrase existante n'est fausse. Pour la relecture juridique : dire le traitement d'un joueur masqué sur les sélections, la durée de
  conservation, et l'annuaire dans l'objet des CGU.
- **Index alphabétique** (arbitrage du lead dev sur #283, à soumettre au porteur) : sur deux colonnes à partir de `lg`, pour garder des cibles de 44 px ;
  écart à la maquette 15a.
- **Tests navigateur en CI** (arbitrage du lead dev, #308, à soumettre au porteur) : répartis en sept jobs ; le délai de 20 minutes par job est inchangé.
