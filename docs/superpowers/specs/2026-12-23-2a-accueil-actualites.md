# Spec 2a : Accueil et actualités

Statut : validée par le porteur le 23 décembre 2026.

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
| Adresse | `/actualites/<slug>`, le même slug dans les deux langues ; tiré du titre français, unique, figé à la première publication (retrait avant parution : § 14) |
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
date future : 404. Retiré après avoir été visible : 410 (retiré avant : 404, § 14). Quand un article a plusieurs codes, le
site montre **le plus récent** ; les autres fonctionnent toujours. L'app déclare son préfixe comme prévu par les
Fondations. Textes propres au
préfixe : titre du panneau « Partager l'article » ; phrase d'invitation du QR plein écran « Scannez pour lire l'article ».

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
  **Retiré** après avoir été visible : la page « Ce contenu n'existe plus », réponse 410.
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
- **Carrousel** : sa case est plus haute que large sous 768 px, et la photo, recadrée, y est plus large que l'écran. Les
  images annoncent donc `sizes="(max-width: 767px) 400px, 100vw"` : 480 px à densité 1, 1200 px au plus sur les écrans
  denses jusqu'à la densité 3 ; au-delà, la déclinaison de 1920 px peut être prise (environ 144 Ko pour la photo de
  présentation), comme avec `100vw` auparavant.
- Vérification et déclinaisons sont faites par un service Django, sans route d'envoi : la spec 6a l'appellera.
- **Budget** : à l'ouverture de l'accueil en 375 px, seule la première photo du carrousel est chargée, 120 Ko d'images au
  plus aux densités 1, 2 et 3. La photo d'une carte d'actualité ou de tournoi est demandée quand elle entre dans l'écran ;
  sans JavaScript, le navigateur la charge selon ses propres règles et le budget ne s'applique pas. Limite connue de ce
  chargement : si JavaScript est activé mais n'est pas reçu, tarde ou échoue, et à l'impression, les photos non approchées
  restent des cases vides ; titres, liens et statuts restent lisibles. Au-delà de la densité 3, la photo de présentation
  peut dépasser ce budget (environ 144 Ko).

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
- [ ] À l'ouverture en 375 px, les images reçues tiennent en 120 Ko aux densités 1, 2 et 3 ; la photo d'une carte
      d'actualité ou de tournoi n'est demandée qu'à son entrée dans l'écran, et reste visible sans JavaScript.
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
- [ ] `make poids` mesure les vraies pages, pas celles de secours ; il échoue si le budget d'images est dépassé à la
      densité 1, la seule qu'il mesure (les densités 2 et 3 du § 9 sont contrôlées par le test navigateur
      `apps/web/e2e/tests/accueil.spec.ts`), et il est vert pour l'accueil (type accueil), la liste et l'article (type
      standard).
- [ ] Aucune erreur d'accessibilité automatique (WCAG 2.1 A et AA) aux cinq largeurs.
- [ ] API arrêtée : les trois pages restent lisibles, avec les réponses 200 et 503 du § 10.
- [ ] Page provisoire et `c-etat-api` retirés ; « Actualités » dans l'en-tête ; chaque nouveau composant a sa fiche et sa démonstration.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 13. Laissé au constructeur

Découpage interne des composants et des apps, forme exacte du JSON des blocs (documentée avec l'app), technique de recherche sans accents,
technique du carrousel et du coverflow sans bibliothèque d'interface, bibliothèque de traitement d'images, moment où les
déclinaisons sont produites. L'éditeur visuel est choisi dans la spec 6a.

## 14. Organisation du travail

Mission devteam `accueil-actualites`, branche `feature/accueil-actualites`, partie de `develop`. Plans :
[docs/superpowers/plans/accueil-actualites/](../plans/accueil-actualites/README.md). Quatorze lots.

```
1-socle-api ── 5-domaines ── 6-actualites ─┬─ 7-accueil-api ─────────────┐
                                           │                             │
3-fiches, 4-poids ─────────────────────────┼─ 12-liste ── 13-article ────┼─ 14-accueil
                                           │                 │           │
2-socle-web ─┬─ 8-cartes ──────────────────┘                 │           │
             ├─ 11-corps ────────────────────────────────────┘           │
             └─ 9-carrousel, 10-jeux ────────────────────────────────────┘
```

### Lots

Chemins relatifs à `apps/web/` sauf mention. Tout lot possède aussi, pour chacun de ses composants `c-x` : son dossier
`src/composants/<X>/`, sa démonstration `src/app/[langue]/(demo)/demo/composants/c-x/`, son test
`e2e/tests/demo/c-x.spec.ts` et sa fiche `docs/composants/c-x.md` (racine du dépôt).

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-socle-api` | | api | Contenus traduits, app `images`, recherche sans accents activée, photos de démonstration | `apps/api/apps/images/**`, `apps/api/apps/noyau/**`, `apps/api/config/settings.py`, `apps/api/pyproject.toml`, `apps/api/uv.lock` |
| `2-socle-web` | | web | Tokens de la mission, types JSON, `c-photo`, `c-bouton-pause`, défilement automatique commun, adresses selon le registre | `src/styles/**`, `src/api/images.ts`, `src/api/contenus*.ts`, `src/config/disponibilite*.ts`, `src/defilement/**`, `src/i18n/dictionnaires/{defilement,categories}.*`, `public/demo/**` |
| `3-fiches` | | complet | 404, 410 et 503 d'une fiche rendus par le serveur, prouvés sur `/demo/fiche/<code>` | `src/proxy.ts`, `src/proxy.test.ts`, `src/fiches/**`, `src/app/global-not-found*`, `next.config.ts`, `src/app/[langue]/(site)/lien-supprime/**`, `src/app/[langue]/(site)/indisponible/**`, `src/app/[langue]/(demo)/demo/fiche/**`, `src/i18n/dictionnaires/{erreurs,liens}.*`, `e2e/tests/{fiches,erreurs}.spec.ts`, `src/app/[langue]/(site)/erreurs.test.tsx`, `src/app/[langue]/(demo)/demo/erreur/page.test.tsx`, `docs/superpowers/specs/README.md` |
| `4-poids` | | complet | `make poids` avec API et données de démonstration, budget d'images | `scripts/poids*`, `scripts/tests/poids*`, `make/standard.mk`, `.github/workflows/ci.yml`, `CLAUDE.md`, `.claude/devteam.projet.md` |
| `5-domaines` | 1 | api | Modèles minimaux et données de démonstration des jeux, tournois, communautés, associations, partenaires et chiffres clés | `apps/api/apps/{jeux,tournois,communautes,associations,partenaires,chiffres}/**` |
| `6-actualites` | 5 | api | App `actualites` : modèle, blocs, services, liste, article, état, lien court, démonstration | `apps/api/apps/actualites/**`, `apps/api/openapi.yaml`, `src/api/schema.d.ts` |
| `7-accueil-api` | 6 | api | Route `accueil` | `apps/api/apps/accueil/**`, `apps/api/openapi.yaml`, `src/api/schema.d.ts` |
| `8-cartes` | 2 | web | `c-news-card`, `c-community-card`, `c-stat-tile`, `c-join-benefits`, `c-logo-row`, `c-card` sans lien | `src/i18n/dictionnaires/{accueil-cartes,cartes}.*` |
| `9-carrousel` | 2 | web | `c-hero-carousel` | `src/i18n/dictionnaires/carrousel.*`, `public/accueil/presentation-*.webp` |
| `10-jeux` | 2 | web | `c-games-coverflow` | `src/i18n/dictionnaires/coverflow.*` |
| `11-corps` | 2 | web | `c-article-body` : affichage des blocs | `src/i18n/dictionnaires/corps.*` |
| `12-liste` | 3, 4, 6, 8 | complet | Page `/actualites`, `c-category-filter`, `c-search-box`, « Actualités » déclarée disponible | `src/app/[langue]/(site)/actualites/*`, `src/api/actualites*.ts`, `src/config/navigation*.ts`, `src/i18n/dictionnaires/actualites.*`, `e2e/outils/adresses.json`, `e2e/tests/{actualites,navigation,habillage}.spec.ts`, `src/composants/SiteHeader/{SiteHeader.test.tsx,navigation.test.ts}`, `poids/actualites.json` |
| `13-article` | 11, 12 | complet | Page article, partage collant et barre mobile, aperçu de partage | `src/app/[langue]/(site)/actualites/[slug]/**`, `src/app/[langue]/(site)/actualites/lien-article*.ts`, `next.config.ts`, `src/composants/SharePanel/**`, `src/i18n/metadonnees*.ts`, `src/i18n/dictionnaires/{article,partage}.*`, `public/partage/**`, `docs/composants/c-share-panel.md`, `e2e/tests/{article,partage}.spec.ts`, `poids/article.json` |
| `14-accueil` | 7, 9, 10, 13 | complet | Page d'accueil ; retrait de la page provisoire et de `c-etat-api` | `src/app/[langue]/(site)/page*`, `src/api/accueil*.ts`, `src/api/client*.ts`, `src/composants/EtatApi/**`, `docs/composants/c-etat-api.md`, `src/i18n/dictionnaires/accueil.*`, `e2e/tests/{accueil,langues}.spec.ts`, `poids/accueil.json` |

Le lot 13 attend le 12 : il réutilise sa lecture de l'API (`src/api/actualites.ts`). Le lot 14 attend le 13 : l'accueil mène aux
articles, qui doivent exister.

### Contrats entre lots

Noms et signatures fixés : un lot ne les change pas sans arbitrage.

**API** (`apps/api/`)

```python
# 1 : apps/noyau/traduction.py ; champs suffixés _fr et _en
Langue = Literal["fr", "en"]
def lire_langue(request: Request) -> Langue: ...                     # ?langue=, français à défaut ; valeur inconnue : 400
def langue_servie(objet: object, champs: Sequence[str], langue: Langue) -> Langue: ...
    # « en » seulement si chaque champ rempli en français l'est aussi en anglais
def traduit(objet: object, champ: str, servie: Langue) -> str: ...
PARAMETRE_LANGUE: OpenApiParameter                                   # à reprendre dans extend_schema (lots 6 et 7)

# 1 : apps/images ; modèle Image (original privé, déclinaisons publiques), sans description : elle appartient à l'usage
def enregistrer_image(contenu: bytes) -> Image: ...                  # services.py ; ImageRefusee si le contenu ne convient pas
class ImageSerializer: ...                                           # serializers.py ; composant OpenAPI « Image »
def photo_demo(numero: int) -> Image: ...                            # demo.py ; 1 à 5, une seule image par numéro ; prépare le bucket

# 5 : modèles, chacun dans son app
Jeu(nom, code, slug, actif, ordre, image?)
Tournoi(nom_fr, nom_en, slug, jeux ordonnés, debut, fin, lieu_fr, lieu_en, statut, officiel, image?)
    # statut : brouillon, a-venir, inscriptions-ouvertes, en-cours, termine, annule ; Tournoi.premier_jeu -> Jeu | None
Communaute(nom, sigle, slug, jeu, ville, membres, plateformes, image?)
Association(nom, sigle, slug, ville, image?)
Partenaire(nom, lien, ordre, image?)
ChiffreCle(cle, valeur)                                              # joueurs, teams, tournois, matchs, lieux

# 6 : apps/actualites
Article.objects.visibles() -> QuerySet[Article]                      # publiés, date atteinte, récents d'abord
def enregistrer_article(donnees: DonneesArticle, article: Article | None = None) -> Article: ...
def publier(article: Article, le: datetime | None = None, code: str | None = None) -> Article: ...
def retirer(article: Article) -> Article: ...
class ArticleResumeSerializer: ...                                   # réutilisé par le lot 7 : context={"langue": langue demandée}
```

**Réponses JSON.** Toutes acceptent `?langue=fr|en`.

```ts
type Image = { adresse: string; largeur: number; hauteur: number; partage: string;       // partage : JPEG 1200 × 630
  declinaisons: { largeur: number; adresse: string }[] };
type Categorie = 'competition' | 'institution' | 'selection' | 'communaute';
type ArticleResume = { slug: string; categorie: Categorie; titre: string; chapo: string; langue: 'fr' | 'en';
  publie_le: string; minutes: number; image: Image | null };

// GET /api/v1/actualites?categorie=&q=&page=   ; valeurs inconnues ramenées à une valeur valable
type Liste = { vedette: ArticleResume | null; articles: ArticleResume[]; page: number; par_page: number; total: number };
// total et page ne comptent pas la vedette

// GET /api/v1/actualites/{slug}   ; 404 ou 410 sinon
type Article = ArticleResume & { description_photo: string; legende: string; credit: string; signature: string; corps: Bloc[];
  tournoi: { slug: string; nom: string; code: string; debut: string; lieu: string; langue: 'fr' | 'en' } | null;
  lies: ArticleResume[]; lien: { prefixe: string; code: string } };

type Segment = { texte: string; gras?: boolean; italique?: boolean; lien?: string };
type Bloc =
  | { type: 'paragraphe'; texte: Segment[] }
  | { type: 'intertitre'; niveau: 2 | 3; texte: string }
  | { type: 'citation'; texte: Segment[]; auteur: string }
  | { type: 'liste'; numerotee: boolean; elements: Segment[][] }
  | { type: 'tableau'; colonnes: { titre: string; alignement: 'gauche' | 'droite' }[]; lignes: string[][] }
  | { type: 'image'; image: Image; description: string; legende: string; credit: string };

// GET /api/v1/etats/actualites → 204 ; GET /api/v1/etats/actualites/{slug} → 204, 404 ou 410, sans corps

// GET /api/v1/accueil
type Accueil = { carrousel: ArticleResume[]; actualites: ArticleResume[]; chiffres: { cle: string; valeur: number }[];
  tournois: { slug: string; nom: string; code: string; statut: 'en-cours' | 'a-venir'; langue: 'fr' | 'en'; image: Image | null }[];
  jeux: { slug: string; nom: string; code: string; image: Image | null }[];
  communautes: { slug: string; nom: string; sigle: string; jeu: string; ville: string; membres: number;
    plateformes: string[]; image: Image | null }[];
  associations: { slug: string; nom: string; sigle: string; image: Image | null }[];
  partenaires: { nom: string; lien: string; image: Image | null }[] };
```

**Site** (`apps/web/src/`). Les lots 8 à 11 définissent leurs propriétés avec ces formes, sans attendre l'API.

```ts
// 2 : api/images.ts
export type ImageServie = Image;                                     // forme ci-dessus
// 2 : composants/Photo/Photo.tsx ; srcset, dimensions réservées, différée sauf si prioritaire
export function Photo(p: { image: ImageServie; description?: string; sizes: string; prioritaire?: boolean }): ReactNode;
// 2 : config/disponibilite.ts ; undefined tant que la page n'est pas disponible
export function adresseDisponible(cle: ClePage, langue: Langue, slug?: string): string | undefined;
// 2 : i18n/dictionnaires/categories.{fr,en}.ts : Record<Categorie, string>, seule source des noms de catégories
// 2 : demo/composants/c-photo/images.ts : imageDemo(1 à 5) ; defilement/substitut.ts : installerSubstitutMatchMedia
// 2 : defilement/useDefilement.ts, client ; pause au survol (souris), au focus visible, onglet caché, mouvement réduit, bouton
// enPause : pause du bouton seule ; automatique : défilement possible (page hydratée, mouvement permis) ; anime : il court
export function useDefilement(o: { nombre: number; duree: number }): { courant: number; aller(n: number): void;
  suivant(): void; precedent(): void; enPause: boolean; basculerPause(): void; parVisiteur: boolean;
  automatique: boolean; anime: boolean;
  zone: { onPointerEnter(e: PointerEvent): void; onPointerLeave(e: PointerEvent): void;
    onFocus(e: FocusEvent): void; onBlur(e: FocusEvent): void } };
// 2 : defilement/BoutonPause.tsx
export function BoutonPause(p: { enPause: boolean; onBascule(): void; libelles: { pause: string; reprendre: string } }): ReactNode;

// 3 : fiches/registre.ts ; déclare déjà /actualites et /actualites/<slug>. Le proxy lit l'état avant tout rendu :
// 404 → page introuvable, 410 → « Ce contenu n'existe plus », API injoignable → page indisponible, statut 503.
// Les pages n'ont donc à traiter que le contenu présent.

// 8 ; les composants reçoivent href absent quand la page n'existe pas : ils s'affichent alors sans lien
export function NewsCard(p: { article: ArticleResume; langue: Langue; href?: string; variante?: 'accueil' | 'liste' | 'ligne' | 'liee';
  niveau?: 2 | 3; sizes: string; aLApproche?: boolean }): ReactNode;
export function CommunityCard(p: { communaute: Accueil['communautes'][number]; langue: Langue; href?: string }): ReactNode;
export function StatTile(p: { valeur: number; libelle: string; langue: Langue }): ReactNode;
export function JoinBenefits(p: { langue: Langue; rejoindre?: string; enSavoirPlus?: string }): ReactNode;
export function LogoRow(p: { logos: { nom: string; repli: string; image: ImageServie | null; href?: string }[];
  libelle?: string }): ReactNode;
// libelle : aria-label de la liste ; elle défile en mobile, c'est un arrêt clavier, qui sans lui n'a pas de nom
// NewsCard « ligne » : en ligne sous 768 px, comme « liste » au-dessus
// Card : href devient facultatif ; langueTitre?: Langue marque le seul titre ; carte de tournoi : aLApproche?: boolean,
// sans effet sans avecPhoto

// 9 et 10
export function HeroCarousel(p: { articles: ArticleResume[]; langue: Langue; adresses: { articles: string[]; toutes?: string };
  presentation: { voirCompetitions?: string; explorerBase?: string } }): ReactNode;
export function GamesCoverflow(p: { jeux: Accueil['jeux']; langue: Langue; adresses: (string | undefined)[] }): ReactNode;
// HeroCarousel rend toujours le h1 de la page ; adresses.articles vide : pas de bouton « Lire ». GamesCoverflow rend sa section entière
// 11 ; langue est celle de la page, pour que les liens internes gardent /en
export function ArticleBody(p: { blocs: Bloc[]; langue: Langue }): ReactNode;
// 12 : api/actualites.ts ; types Liste et Article ci-dessus
export function lireListe(c: { categorie?: Categorie; q?: string; page?: number }, langue: Langue):
  Promise<{ etat: 'ok'; liste: Liste } | { etat: 'indisponible' }>;
export function lireArticle(slug: string, langue: Langue):
  Promise<{ etat: 'ok'; article: Article } | { etat: 'introuvable' | 'supprime' | 'indisponible' }>;
```

- **Types** : `ArticleResume`, `Categorie`, `Bloc`, `Segment` et `Accueil` sont écrits par le lot 2 dans `src/api/images.ts` et
  `src/api/contenus.ts`, à la main, à partir des formes ci-dessus. Les lots 12 à 14 vérifient par un test de type que le schéma généré
  leur correspond.
- **Présentation de la fédération** : textes dans le dictionnaire `carrousel` ; sa photo est un fichier du site,
  `public/accueil/presentation-*.webp`, produit par le lot 9.
- **`c-photo` et démonstrations web** : les démonstrations sans API emploient des images de `public/demo/`, posées par le lot 2.
- **Poids** : chaque page ajoute son fichier dans `poids/`, avec un budget facultatif `"images": <Ko>`, lu par le lot 4. L'accueil :
  120 Ko.

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 5, 6, 7 | `traduction`, `images` | Signatures fixées ; fusionné avant |
| 1 | 6 | Recherche sans accents | L'extension et le réglage sont livrés par le lot 1 |
| 2 | 8 à 14 | Tokens, `Photo`, types, `adresseDisponible` | Fixés ; un token manquant se signale |
| 2 | 9, 10 | `useDefilement`, `BoutonPause` | Signatures fixées |
| 2 | 9 | `public/` | Dossiers distincts : `demo/` et `accueil/` |
| 3 | 6 | `/api/v1/etats/actualites` | Forme fixée ; le lot 3 se prouve avec les liens de démonstration `d` |
| 3 | 12, 13 | Statuts 404, 410 et 503 | Lecture seule |
| 4 | 12, 13, 14 | Fichiers `poids/*.json` | Forme fixée ; le lot 4 ne modifie aucun de ces fichiers |
| 5 | 6, 7 | Modèles | Fusionné avant |
| 6 | 7 | `openapi.yaml`, `schema.d.ts` | Jamais actifs ensemble |
| 6 | 12, 13 | Formes JSON | Fixées |
| 8 | 12, 13, 14 | `NewsCard`, cartes | Signatures fixées |
| 12 | 13 | `src/api/actualites.ts`, dossier `actualites/` | Successifs ; le lot 13 reprend `lien-article*.ts` et `page.test.tsx`, le reste de la racine reste au 12 |
| 3 | 13 | `next.config.ts` | Successifs ; le 13 n'y touche que si les balises de partage l'exigent |
| 12, 13 | 14 | Registre de navigation, fiche d'article | Fusionnés avant : aucun lien mort depuis l'accueil |

### Arbitrages

- Les photos de démonstration sont **copiées** dans l'app `images` : monter `design/` dans le conteneur demanderait de modifier
  Compose.
- **Lots `web` et tests navigateur** : leurs démonstrations n'ont pas besoin de l'API ; ils gardent le profil `web`, comme aux
  Fondations.
- **Aucune scission** : les planificateurs des lots 1, 2, 5 et 8 l'ont examinée et la déconseillent (tâches qui se suivent).
- **Écran tactile** : après un toucher sur « Reprendre », le focus reste sur le bouton. Seuls la souris et le focus visible
  suspendent donc le défilement.
- **Panne après le contrôle du proxy** : la page montre `c-error-state` en 200, sans indexation. Lever une erreur donnerait une
  page vide sans JavaScript. Liste et article seulement ; l'accueil en panne reste indexable, avec son titre et son `h1`
  (§ 10).
- **Retrait entre le proxy et le rendu** : un article retiré dans cet intervalle répond 404, même quand 410 serait attendu,
  et le HTML servi n'a ni titre ni `h1`. Cas de course accepté : la requête suivante reçoit du proxy la bonne réponse.
- **Budget d'images** : les 120 Ko du § 9 couvrent **toutes** les images reçues à l'ouverture. Le navigateur charge d'avance les
  photos différées proches de l'écran : elles comptent. Les photos suivantes du carrousel, elles, ne sont pas demandées.
- **Liens d'un article** : l'API refuse à l'enregistrement et le site refuse à l'affichage ; les deux contrôles sont voulus.
- **Parcours des liens** (`habillage.spec.ts`) : statut de toutes les adresses, mais une seule page ouverte par modèle d'adresse.
  Une adresse liée comme téléchargement (`download`) est contrôlée par son statut, sans être ouverte. La page QR plein écran
  (`/qr/…`, écran 2e) n'a ni en-tête ni pied : un seul lien y est exigé, trois partout ailleurs.
  Un parcours par langue ; chaque langue n'ouvre que les pages de la sienne : une page liée seulement depuis l'autre langue
  a son statut contrôlé, mais ses propres liens ne sont pas lus.
- **Retrait avant parution** : un article retiré sans avoir jamais été visible perd sa date de publication et répond
  404, non 410. Sans date de publication, son adresse suit de nouveau le titre à l'enregistrement suivant.
- **Reprogrammation** : un article déjà visible ne peut plus être reprogrammé à une date future.
- `/api/v1/etats/…` est une route à part, sans corps : un appel léger avant chaque page, et aucun slug ne peut entrer en
  conflit avec elle.
