# Spec 2a : Accueil et actualités

Statut : à valider par le porteur.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), qui fait foi pour l'architecture, et
s'appuie sur les [Fondations](2026-12-23-1-fondations.md). Fiche du kit : [L1](../../kit/lots/L1-accueil-actualites.md).
Les choix marqués **[décidé]** viennent du porteur ; les autres sont des propositions à corriger à la relecture.

## 1. But

Livrer les premières vraies pages du site : un visiteur comprend en quelques secondes ce qu'est la fédération et ce qui
s'y passe, puis lit et partage ses actualités.

**Réussi si** : l'accueil donne l'image d'une fédération active, un article se lit et se partage bien sur un téléphone
en 3G, et un article publié en vedette arrive dans le carrousel sans autre intervention.

**Échec même si tout fonctionne** : un accueil beau mais lent ; des animations qui gênent la lecture ; une mise en forme
d'article qui varie d'un rédacteur à l'autre ; des boutons morts.

## 2. Périmètre

**Dedans** : accueil complet, liste des actualités, article, lien court `/a/…`, API de lecture, images adaptées à
l'écran, mécanisme des contenus traduits, données de démonstration.

**Dehors**

| Sujet | Où |
|---|---|
| Écrans de saisie des articles, éditeur visuel, aperçu d'un brouillon | 6a |
| Pages des tournois, jeux, communautés, associations, partenaires | 2b, 3a, 3c, 4a |
| Chiffres clés calculés | 3b, 3c, 4a, 4b |
| Page 404 complète | 2c |
| Recherche globale (ici, seulement dans les actualités) | 7a |
| Commentaires, abonnement, notifications (« Me prévenir »), flux RSS | hors v1 |
| Plan du site et consignes aux moteurs de recherche | 8 |

## 3. Approches étudiées

### Contenu du carrousel

| Approche | Compromis | Choix |
|---|---|---|
| Images rédigées à part dans l'administration | Liberté totale, mais un contenu de plus à tenir à jour | Écartée |
| Composition automatique (direct, inscriptions, dernière actualité) | Rien à gérer, aucun contrôle | Écartée |
| **Les articles mis en vedette** | Une seule case à cocher ; pas d'annonce sans article | **Retenue [décidé]** |

### Corps d'un article

| Approche | Compromis | Choix |
|---|---|---|
| Texte libre (HTML) | Familier, mais mises en forme parasites à nettoyer sans cesse | Écartée |
| Markdown | Rapide à construire ; tableaux et légendes pénibles à écrire | Écartée |
| **Blocs, saisis dans un éditeur visuel** où l'on voit le résultat final | Mise en page toujours conforme ; éditeur plus long à construire | **Retenue [décidé]** |

L'éditeur visuel est livré par la spec 6a. Cette spec fixe le **format enregistré** (§ 5) : l'éditeur devra produire ce
format et rien d'autre. D'ici là, les articles viennent des données de démonstration.

## 4. Quand les sources se contredisent

L'ordre de priorité du § 3 des Fondations s'applique, après ce tableau.

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Images du carrousel | La maquette mêle fédération, direct, inscriptions, sélection, institution | Articles en vedette **[décidé]** ; les étiquettes « En direct » et « Inscriptions ouvertes » en disparaissent |
| Titres des actualités | Geist en minuscules sur les pages 5.28 et 5.29 | Rajdhani en capitales, comme décidé aux Fondations, intertitres d'article compris |
| Catégorie | « Compétitions » sur l'accueil, « Compétition » ailleurs | « Compétition » |
| Effet glitch du titre | Vert et rouge dans la maquette ; ces couleurs sont réservées aux statuts | Effet conservé, en nuances de gris |
| Mouvement automatique | Aucun bouton d'arrêt dessiné ; WCAG 2.2.2 en exige un | Bouton pause ajouté au carrousel et aux jeux |
| « sur les six jeux officiels » | Nombre écrit en dur ; les jeux sont des données | « sur tous les jeux officiels » |
| Partage de l'article | Le bouton QR ouvre une petite bulle | Il ouvre le panneau Partager des Fondations |

## 5. Actualités : données et règles

### Article

| Champ | Règle |
|---|---|
| Catégorie | Compétition, Institution, Sélection nationale ou Communauté ; liste fixe, traduite par le site |
| Titre, chapô, corps | Un champ par langue ; français obligatoire. Titre : 120 caractères ; chapô : 300 |
| Photo | Facultative ; description, légende et crédit (description et légende dans les deux langues) |
| Signature | Texte, « Service communication FBSE » par défaut |
| État | Brouillon, publié ou retiré |
| Date de publication | Date et heure ; dans le futur, l'article reste invisible jusque-là |
| En vedette | Case à cocher |
| Tournoi lié | Facultatif |
| Adresse | `/actualites/<slug>`, le même slug dans les deux langues ; tiré du titre français, unique, figé à la première publication |
| Temps de lecture | Calculé : 200 mots par minute, arrondi au-dessus, 1 minute au moins |

**Visible** = publié et date de publication atteinte. Toute réponse publique de l'API ne contient que des articles
visibles. Un article retiré reste en base.

**Traduction.** Règle des Fondations (§ 6) : l'article s'affiche en anglais seulement si titre, chapô et corps sont
traduits, ainsi que la description et la légende de la photo quand elles existent ; sinon il est entièrement en français,
avec la mention prévue (`c-lang-notice`). Dans les cartes et le carrousel,
pas de mention : seulement `lang="fr"` sur le texte. Le mécanisme est commun et sert à tous les contenus de cette spec
et des suivantes. Autres contenus traduits ici : nom et lieu d'un tournoi. Les noms de jeux, communautés, associations et
partenaires sont des noms propres : un seul champ.

### Corps : une suite de blocs

| Bloc | Contenu |
|---|---|
| Paragraphe | Texte enrichi |
| Intertitre | Niveau 2 ou 3, texte simple |
| Citation | Texte enrichi, auteur facultatif |
| Liste | À puces ou numérotée ; éléments en texte enrichi, un seul niveau |
| Tableau | Une ligne d'en-têtes, des lignes de même longueur, alignement par colonne (gauche ou droite) ; texte simple |
| Image | Image, description, légende et crédit facultatifs |

- **Texte enrichi** : gras, italique et lien, rien d'autre. Ni couleur, ni taille, ni alignement, ni HTML.
- **Liens** : page interne ou adresse `https://`, `http://` ou `mailto:`. Tout autre schéma est refusé.
- Enregistré en JSON structuré. Le service Django qui enregistre un article **valide tout** : type inconnu, champ en trop, bloc vide, tableau
  irrégulier ou lien interdit sont refusés avec un message qui désigne le bloc. Bornes : 200 blocs, 5 000 caractères
  par texte, tableau de 8 colonnes et 100 lignes.
- Le site affiche les blocs avec ses composants, jamais du HTML venu de la base.

### Règles d'affichage

- **Ordre** : date de publication, la plus récente d'abord.
- **Carrousel** : les cinq articles en vedette visibles les plus récents. Un sixième fait sortir le plus ancien ; sa case
  reste cochée.
- **Section Actualités de l'accueil** : les six articles visibles les plus récents **qui ne sont pas dans le carrousel**.
- **Grande image de la liste** : l'article en vedette le plus récent, sur la première page sans filtre ni recherche. Il
  n'est alors répété dans aucune page de la liste sans filtre. Avec un filtre ou une recherche, la grande image disparaît et tous les
  résultats sont dans la grille.
- **Articles liés** : trois, d'abord de la même catégorie, puis les plus récents ; jamais l'article lui-même.

### Lien court

Préfixe `a`. Un code est tiré au sort à la **première publication** ; un code choisi (`sel-tk`) peut s'y ajouter. Brouillon ou
date future : 404. Retiré : 410. Quand un article a plusieurs codes, le site montre **le plus récent** ; les autres
fonctionnent toujours. L'app déclare son préfixe comme prévu par les Fondations. Textes du panneau :
« Partager l'article » et « Scannez pour lire l'article ».

## 6. Accueil

Conforme aux écrans 1a et 1b, sections dans l'ordre de la maquette. Le titre principal de la page (`h1`) est toujours
« Fédération Béninoise des Sports Électroniques », caché visuellement quand le carrousel montre des articles.

| Section | Contenu | Vide |
|---|---|---|
| Carrousel | Voir ci-dessous | Présentation de la fédération |
| Actualités | Six cartes, « Toutes les actualités » | Masquée |
| Chiffres clés | Joueurs, teams, tournois, matchs, lieux | Un chiffre absent ou nul est masqué ; tous absents : section masquée |
| Compétitions à venir | Six au plus : en cours d'abord, puis par date de début. Étiquette « En cours » ou « À venir » ; brouillons, terminées et annulées exclues | Masquée |
| Jeux officiels | Jeux actifs, dans l'ordre choisi | Masquée |
| Pourquoi nous rejoindre | Six avantages, texte du site | Toujours là |
| Communautés | Quatre, les plus nombreuses d'abord | Masquée |
| Associations affiliées | Six, par ordre alphabétique ; logo, sinon sigle | Masquée |
| Partenaires | Tous, dans l'ordre choisi ; logo, sinon nom | Masquée |

**Liens.** Règle des Fondations : une carte ou un bouton dont la page n'existe pas encore est affiché **sans lien**
(carte) ou **masqué** (bouton, « Tout voir »). Le registre de navigation décide : quand la spec 3a livrera les jeux, leurs
cartes deviendront cliquables sans retoucher l'accueil. Pages dont
dépend chaque bouton : « Nous rejoindre » → inscription ; « En savoir plus » → fédération ; « Voir les compétitions » →
tournois ; « Explorer la base » → joueurs ; « Affilier mon association » et « Devenir partenaire » → contact. « Voir
toutes » (associations) est ajouté par la spec 3c, qui fixe son adresse. Le lien d'un partenaire mène à son site, dès maintenant.

### Carrousel (`c-hero-carousel`)

- **Une image** : photo, catégorie et date, titre, chapô, « Lire l'article » et « Toutes les actualités ». Onglet : numéro et
  catégorie. Titre et chapô longs coupés proprement (trois lignes chacun).
- **Sans photo** : fond anthracite. **Un seul article** : ni onglets, ni flèches, ni compteur, ni défilement.
- **Aucun article** : présentation de la fédération, avec le texte et la première photo de la maquette ; ses boutons
  suivent la règle des liens.
- **Mouvement** : 6,5 s par image, balayage diagonal, zoom lent. Pause au survol, au focus, quand l'onglet du navigateur
  est caché, et par le bouton pause, qui tient jusqu'à ce qu'on relance.
- **Au doigt** : balayage horizontal. **Au clavier** : onglets, flèches et pause atteignables ; une image cachée n'est ni
  lue ni atteignable. Changement annoncé seulement s'il vient du visiteur.
- **Sans JavaScript** : le premier article est affiché avec ses liens ; les autres restent accessibles par la liste.

### Chiffres clés (`c-stat-tile`)

La valeur finale est dans la page dès le départ ; le navigateur l'anime une fois, à l'entrée dans l'écran. Valeurs saisies
dans les données de démonstration, jusqu'à leur calcul par les specs qui livrent joueurs, lieux, tournois et matchs.

### Jeux (`c-games-coverflow`)

- Jeu actif au centre, panneaux latéraux en perspective, fond flouté du jeu actif, 3,8 s par jeu en boucle, même pause que
  le carrousel. Inclinaison et reflet au survol, seulement avec une souris.
- Un clic sur un panneau latéral le met au centre ; sur le panneau actif, il mènera à la page du jeu (3a).
- **Moins de trois jeux** : panneaux côte à côte, sans boucle ni défilement.
- **Sans image** : code du jeu sur fond neutre, sans fond flouté.
- **Sans JavaScript ou en mouvement réduit** : tous les jeux restent visibles, dans une rangée à faire défiler.

### Autres composants

`c-news-card` (photo 16/10, catégorie, titre ; variante avec date et chapô pour la liste ; variante en ligne pour la
liste mobile), `c-join-benefits`, `c-community-card`, `c-logo-row`. Les compétitions utilisent `c-card` avec photo, qui
doit accepter l'absence de lien. Les grilles deviennent des rangées à défilement horizontal en mobile là où la maquette
le montre (compétitions, communautés, logos).

## 7. Liste des actualités

Adresse `/actualites`, écrans 29a et 29b : fil d'Ariane, titre, grande image, filtres, recherche, grille, pagination.

- **Filtres** : « Toutes » et les quatre catégories, un seul à la fois. Ce sont des liens (`?categorie=competition`) :
  partageables, utilisables sans JavaScript, et sans rechargement complet avec.
- **Recherche** (`?q=`) : dans le titre et le chapô de la langue servie, sans tenir compte des accents ni de la casse ; tous les mots
  doivent s'y trouver. 100 caractères au plus. Un formulaire simple, combinable avec un filtre. Champ absent du mobile
  dans la maquette : il y est ajouté sous les filtres.
- **Six articles par page.** Paramètre inconnu ou page hors bornes : ramené à une valeur valable, jamais d'erreur.
- **Aucun résultat** : `c-empty-state`, qui propose d'effacer filtre et recherche.
- Un filtre ou une recherche n'est pas indexé par les moteurs.

## 8. Article

Écrans 30a et 30b. Colonne de lecture de 680 px.

- **Partage à gauche, collant, à partir de 1280 px** : cinq canaux et le bouton du panneau Partager. En dessous : barre
  en bas de l'écran, « Partager sur WhatsApp » et « ⋯ », qui ouvre le panneau. Elle ne cache jamais la fin du contenu.
- **Tableau** : dans son cadre, avec défilement horizontal si besoin.
- **Tournoi lié** : code du premier jeu, nom, date, lieu ; « Voir » apparaîtra avec la spec 4a. Masqué si le tournoi est un
  brouillon ou annulé.
- **Aperçu de partage** : titre, chapô et photo de l'article dans WhatsApp, Facebook et X, par une image JPEG de
  1200 × 630 ; sans photo, une image au sigle FBSE. C'est le principal canal de diffusion : à vérifier dans les balises.
- **Introuvable** : slug inconnu, brouillon ou date future, réponse 404, sans révéler qu'un article existe.
  **Retiré** : la page « Ce contenu n'existe plus », réponse 410.
- **Ces deux pages s'affichent aussi sans JavaScript**, avec l'habillage. Aujourd'hui, Next.js rend alors une page vide (voir
  [README](README.md)). Proposition : le proxy de Next demande l'état de l'article à l'API avant le rendu. La solution
  retenue sert à toutes les fiches des specs 2b à 4c : c'est le **premier travail** de la mission, prouvé par un test.

## 9. Images

Mécanisme commun, réutilisé par toutes les specs suivantes.

- Une image envoyée est vérifiée (JPEG, PNG ou WebP réel, 10 Mo et 40 mégapixels au plus), débarrassée de ses métadonnées,
  dont la position GPS, puis déclinée en WebP de 480, 768, 1200 et 1920 px, sans jamais l'agrandir.
- Les déclinaisons vont dans le stockage public, sous un nom unique : une image remplacée change d'adresse. L'original
  reste privé.
- L'API donne adresses, dimensions et description ; le site compose `srcset`, réserve la place et diffère le chargement
  sous la ligne de flottaison.
- Vérification et déclinaisons sont faites par un service Django, sans route d'envoi : la spec 6a l'appellera.
- **Budget** : à l'ouverture de l'accueil en 375 px, seule la première photo du carrousel est chargée, 120 Ko au plus. Les autres
  arrivent juste avant d'être montrées.

## 10. API et domaines

Aucune route d'écriture : elles arrivent en 6a, avec les permissions. Sous `/api/v1/`, langue en paramètre comme pour les liens.

| Route | Rôle |
|---|---|
| `accueil` | Tout l'accueil en un appel |
| `actualites` | Liste : catégorie, recherche, page ; grande image et total compris |
| `actualites/{slug}` | Article, articles liés, tournoi lié, lien court ; 404 ou 410 |

- **Enregistrer, publier et retirer** un article passent par des services Django : les données de démonstration les emploient, la spec
  6a les appellera.
- **Modèles minimaux** `Jeu`, `Tournoi`, `Communaute`, `Association`, `Partenaire` et `ChiffreCle`, chacun dans l'app de son
  domaine, limités aux champs affichés ici. Les specs suivantes les enrichissent par migration.
- Un tournoi a **un ou plusieurs jeux**, dans un ordre choisi ; là où un seul code est montré, c'est celui du premier.
- Statuts d'un tournoi : ceux du [modèle de données](../../kit/03-donnees.md). « Inscriptions ouvertes » s'affiche
  « À venir » sur l'accueil. Lieu en texte, jusqu'à la spec 3c.

**API injoignable.** Accueil : présentation de la fédération et « Pourquoi nous rejoindre », avec un message court, réponse 200.
Liste et article : `c-error-state` avec « Réessayer », réponse **503**, pour qu'une panne ne fasse pas sortir les articles des
moteurs de recherche. L'habillage reste toujours là, même sans JavaScript.

**Mesure du poids.** `make poids` mesure aujourd'hui le site sans API : il ne verrait que ces pages de secours. Il doit mesurer
les trois pages **avec l'API et les données de démonstration**, et contrôler aussi le budget d'images du § 9. Les plafonds
existants ne changent pas.

## 11. Données de démonstration

Chargées par `make demo`, relançables, tirées des maquettes (noms fictifs) : au moins 20 articles, dont six en vedette, un brouillon,
un daté dans le futur, un retiré, un sans photo, un non traduit, et l'article complet de l'écran 30a avec tous les
blocs ; six jeux sans image, six tournois affichables plus un brouillon et un terminé, quatre communautés, six
associations, six partenaires, cinq chiffres.

Photos : les cinq images libres de `design/img/`. **Aucun visuel de jeu.** Textes anglais rédigés par les agents, relus par le
porteur avant la spec 8.

## 12. Critères d'acceptation

**Accueil**
- [ ] Conforme aux captures à 375 et 1920 px, § 4 compris ; aucun débordement à 768, 1024 et 1440 px, en français et en
      anglais ; contenu limité à 1440 px.
- [ ] Cocher « En vedette » sur un article publié le fait entrer dans le carrousel ; un sixième fait sortir le plus ancien.
- [ ] Aucun article du carrousel n'est répété dans la section Actualités.
- [ ] Zéro, un et cinq articles en vedette ; zéro, deux et six jeux ; chaque section vide : comportement du § 6.
- [ ] Carrousel et jeux utilisables au clavier et au doigt, avec pause ; aucun mouvement automatique en mouvement réduit.
- [ ] Aucun lien vers une page absente ; un lien apparaît quand le registre déclare sa page disponible.

**Actualités**
- [ ] Filtre, recherche et pagination se combinent, avec et sans JavaScript ; « selection » trouve « sélection ».
- [ ] Chaque type de bloc s'affiche conformément à l'écran 30a ; contenu interdit refusé à l'enregistrement, bloc désigné.
- [ ] Un brouillon, un article futur ou retiré n'apparaît nulle part : accueil, liste, recherche, articles liés, lien court.
- [ ] 404 et 410 corrects, avec leur contenu visible sans JavaScript.
- [ ] `/a/<code>` ouvre l'article ; un article non traduit s'affiche en français sous `/en`, avec la mention.
- [ ] Les balises de partage contiennent titre, chapô et image JPEG accessible.

**Ensemble**
- [ ] Une photo contenant une position GPS n'en a plus dans ses déclinaisons ; un faux JPEG est refusé.
- [ ] `make poids` mesure les vraies pages, pas celles de secours ; il échoue si le budget d'images est dépassé, et il est vert pour l'accueil (type accueil), la liste et l'article (type
      standard).
- [ ] Aucune erreur d'accessibilité automatique (WCAG 2.1 A et AA) aux cinq largeurs.
- [ ] API arrêtée : les trois pages restent lisibles, avec les réponses 200 et 503 du § 10.
- [ ] Page provisoire et `c-etat-api` retirés ; « Actualités » dans l'en-tête ; chaque nouveau composant a sa fiche et sa démonstration.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 13. Laissé au constructeur

Découpage interne des composants et des apps, forme exacte du JSON des blocs (documentée avec l'app), technique de recherche sans accents,
technique du carrousel et du coverflow sans bibliothèque d'interface, bibliothèque de traitement d'images, moment où les
déclinaisons sont produites. L'éditeur visuel est choisi dans la spec 6a.

L'organisation en lots est ajoutée ici par devteam après validation.
