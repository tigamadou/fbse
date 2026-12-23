# Spec 1 : Fondations

Statut : validée par le porteur le 23 décembre 2026.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), qui fait foi pour l'architecture. Fiche du
kit : [L0](../../kit/lots/L0-fondations.md). Les choix marqués **[décidé]** viennent du porteur ; les autres sont
des propositions qu'il a validées avec la spec.

## 1. But

Livrer tout ce que les pages partagent, pour que chaque mission suivante assemble des pages au lieu de réinventer ses
bases : habillage du site, composants, langues, liens courts, QR et partage.

Cette mission est volontairement petite : c'est aussi le premier essai réel de la chaîne d'agents.

**Réussi si**, à la fin : une page de la spec 2a peut se construire sans créer de bouton, de champ, de carte ni de
modale, et un QR imprimé aujourd'hui fonctionnera encore dans cinq ans.

**Échec même si tout fonctionne** : des composants si généraux que personne ne sait les employer ; des écarts visibles
avec les captures ; un en-tête plein de liens morts.

## 2. Périmètre

**Dedans** : en-tête, menu mobile, pied de page, composants du § 5, français et anglais, liens courts, QR, panneau
Partager, QR plein écran, pages de démonstration, page 404 minimale, contrôle du poids des pages.

**Dehors**

| Sujet | Où |
|---|---|
| Accueil : la page provisoire reste, avec le nouvel habillage | 2a |
| Page 404 complète avec recherche et raccourcis | 2c |
| Filtres qui agissent sur des données, calendrier, cartes de pages précises | spec de la page |
| Connexion et création de compte (les boutons existent, masqués) | 5a |
| Recherche (le bouton existe, masqué) | 7a |
| Affiches A4 et A5 (le bouton existe, masqué) | 7b |
| Coordonnées et réseaux modifiables dans l'administration | 6a |
| Mode sombre : une pastille sur la planche, aucune page dessinée | hors v1 |
| Comptage des scans de QR | hors v1 |

## 3. Quand les sources se contredisent

La planche « Design System » est en version 0.1, plus ancienne que l'accueil et que le document
[02-design-system](../../kit/02-design-system.md). Ordre de priorité : ce tableau, puis `_tokens.scss`, puis
`02-design-system.md`, puis les captures des pages, puis la planche.

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| **Titres et boutons** | Rajdhani en capitales sur l'accueil et l'administration ; Geist en minuscules sur toutes les autres pages | **[décidé]** Rajdhani partout, comme le dit `02-design-system.md` : titres, boutons et onglets en capitales, chiffres mis en avant. Le texte courant, les libellés de champs et les tableaux restent en Geist |
| En-tête et pied de page | Rajdhani pour le sigle, Geist pour les liens et boutons, sur toutes les pages | Suivre la capture |
| Cartes | Compactes et sans photo sur la planche et dans les annuaires ; grande photo sur l'accueil | Deux variantes : compacte et avec photo |
| Rayon des cartes | 8 px sur la planche, 10 px dans les tokens | 10 px |
| Barre d'inscrits sur la carte tournoi | Dessinée sur la planche, interdite par `02-design-system.md` | Pas de barre : « 96 / 128 inscrits » en texte |
| Petits textes en `#8A8A8A` | Contraste de 3,45:1 sur blanc, sous le minimum de 4,5:1 | `$color-ink-3` (`#6A6A6A`) pour tout texte ; `$color-ink-4` pour les icônes décoratives et l'état désactivé |
| Bordure des champs en `#C8C8C8` | 1,7:1, sous le minimum de 3:1 pour un contour de champ | `#8A8A8A`, nouveau token |
| Bandeau « en direct » sous l'en-tête | Prévu dans les réglages de la maquette, absent du balisage et des captures | Pas de bandeau |
| Sigle réduit pour favicon et QR | Case vide sur la planche | Sigle « FBSE » de Rajdhani 700, converti en tracé |

**Écarts acceptés avec les captures** : ceux de ce tableau, police des titres et boutons comprise. « Conforme à la
capture » s'entend toujours sous cette réserve. L'en-tête et le pied de page gardent leurs boutons et liens en Geist.

Un agent qui trouve une autre contradiction la signale dans sa PR et applique l'ordre ci-dessus ; il n'invente pas.

## 4. Habillage du site

### En-tête (`c-site-header`)

- **À partir de 1280 px** : 72 px de haut ; sigle, sept liens, puis recherche, FR / EN, Connexion, Créer un compte. Le
  lien de la rubrique courante est en encre principale avec un trait de 2 px dessous et `aria-current`.
- **En dessous de 1280 px** : 56 px de haut ; sigle, recherche, bouton de menu. La ligne complète demande environ
  1 200 px ; elle ne tient donc pas à 1024 px, largeur que les maquettes ne montrent pas. Nouveau point de rupture `nav`.
- Il n'est pas collant : les maquettes ne le demandent pas.
- Un lien « Aller au contenu », visible au focus, précède tout le reste.

### Menu mobile (non dessiné par le kit)

Panneau plein écran blanc sous l'en-tête : les liens de navigation en lignes de 56 px séparées par un filet, puis
Connexion et Créer un compte sur toute la largeur, puis FR / EN.

- Bouton avec `aria-expanded` et `aria-controls` ; l'icône devient une croix.
- Ouvert : le focus reste dans l'en-tête et le panneau, la page derrière ne défile pas et devient inerte.
- Se ferme par le bouton, Échap, un lien suivi, ou le passage à 1280 px ; le focus revient au bouton.
- **Sans JavaScript**, le menu s'ouvre quand même et ses liens fonctionnent.

### Pied de page (`c-site-footer`)

Conforme aux captures : fond `#141414`, sigle et phrase de présentation, quatre colonnes de liens (deux par ligne en
mobile), mention de tutelle, année en cours, réseaux, FR / EN.

### Liens vers des pages pas encore livrées

**[décidé]** Masqués, jamais morts. Un registre unique décrit la navigation : libellé, adresse, rubrique, disponible ou
non. L'en-tête, le menu et le pied de page le lisent. Une rubrique ou une colonne sans lien disponible disparaît.

- Livrer une page = la déclarer disponible dans le registre. Dans chaque mission, **un seul lot** modifie ce fichier.
- Un test échoue si une adresse déclarée disponible ne répond pas 200, en français et en anglais.
- Recherche, Connexion et Créer un compte suivent la même règle.
- La page de démonstration affiche l'en-tête et le pied de page complets : c'est elle qu'on compare aux captures.

**Adresses de toute la plateforme**, fixées ici pour que les liens soient stables :

| Rubrique | Adresses |
|---|---|
| Compétitions | `/tournois`, `/calendrier`, `/circuits`, `/resultats`, `/classements` |
| Base | `/jeux`, `/joueurs`, `/teams`, `/lieux`, `/communautes` |
| La Fédération | `/federation`, `/federation/bureau`, `/federation/textes`, `/selections`, `/partenaires`, `/contact` |
| Actualités | `/actualites` |
| Légal | `/mentions-legales`, `/cgu`, `/confidentialite`, `/protection-des-mineurs` |
| Compte et recherche | `/connexion`, `/inscription`, `/compte`, `/recherche` |

Les adresses absentes de ce tableau sont fixées par la spec de leur page, car l'en-tête et le pied de page n'y mènent
pas : associations (3c), bracket et match (4b), administration (6a).

Une fiche ajoute son slug : `/tournois/open-national-tekken-8-etape-3`. « Compétitions » mène à `/tournois`.

### Coordonnées et réseaux

Un seul fichier de configuration du site contient ces valeurs jusqu'à la spec 6a. Les adresses des réseaux ne sont pas
fournies : tant qu'une adresse manque, son bouton est masqué.

## 5. Composants

Règles communes :

- Rendu serveur, sauf indication contraire. Aucun composant n'appelle l'API : il reçoit ses données en propriétés.
- Aucun texte en dur ; les libellés arrivent en propriétés dans un composant client, pour ne pas envoyer les
  dictionnaires au navigateur.
- Un élément qui mène ailleurs est un `<a>`, une action est un `<button>`.
- Zone tactile d'au moins 44 × 44 px. Focus : anneau de 2 px décalé de 2 px, blanc sur fond sombre.
- Un texte trop long passe à la ligne ou est coupé proprement ; il ne déborde jamais. Essai avec +30 % de longueur.
- Chaque composant a sa fiche dans `docs/composants/` et sa page de démonstration (§ 9).

| Composant | Contenu et variantes | Comportement attendu |
|---|---|---|
| `c-button` | Principal, secondaire, tertiaire ; 40, 44 et 48 px ; pleine largeur ; avec icône | Repos, survol, focus, désactivé, en cours d'envoi (inactif, libellé conservé, `aria-busy`) |
| `c-status` | À venir, Inscriptions ouvertes, En cours (vert), En direct (rouge), Terminé, Annulé ; version teintée et version blanche sur photo | Le statut se lit toujours en toutes lettres, jamais par la seule couleur |
| `c-label` | Officiel FBSE, Communautaire ; version encadrée et version dense | |
| `c-filter-chips` | Filtres actifs effaçables un par un, « Tout effacer » | Chaque puce est un lien vers la page sans ce filtre : fonctionne sans JavaScript |
| `c-breadcrumb` | Fil d'Ariane | `<nav>` nommée, page courante sans lien |
| `c-card` | Joueur, team, tournoi | Compacte (planche) pour les trois, avec photo pour le tournoi. Toute la carte est cliquable par un seul lien. Sans image : fond neutre avec initiales, tag ou code du jeu. Au survol : la bordure fonce, ou la photo zoome |
| `c-match-row` | Heure ou « Direct », deux camps, score | Vainqueur en gras, perdant en gris. Texte caché « Vainqueur : … » pour les lecteurs d'écran |
| `c-podium` | Un à trois rangs, ex æquo possibles | Ordre de lecture 1, 2, 3, quel que soit l'ordre visuel |
| `c-tabs` | Onglets avec compteur facultatif | Deux usages : liens (chaque onglet a son adresse) ou panneaux (flèches, Début, Fin ; sans JavaScript, tous les panneaux sont visibles à la suite). Défilement horizontal en mobile |
| `c-field` | Texte, email, téléphone, nombre, date, mot de passe, zone de texte avec compteur, liste, case, boutons radio, interrupteur, fichier | Libellé toujours visible ; aide ; obligatoire ou facultatif écrit ; erreur sous le champ, reliée par `aria-describedby`. Texte à 16 px : iOS ne zoome pas |
| `c-form` | Résumé des erreurs, message de succès | Après un envoi refusé, le focus va au résumé, dont chaque ligne mène à son champ. Les valeurs saisies sont conservées. Vérification côté serveur toujours |
| `c-table` | Colonnes triables, lignes alternées, nombres alignés à droite | Tri par liens avec `aria-sort`, fonctionne sans JavaScript. En mobile, défilement dans son cadre, accessible au clavier |
| `c-pagination` | Précédent, pages, suivant, total | Liens ; page courante marquée ; version courte en mobile |
| `c-skeleton` | Ligne, avatar, carte, ligne de tableau | Jamais de roue centrée. Sans animation si mouvement réduit |
| `c-empty-state`, `c-error-state` | Titre, explication, action | L'erreur propose « Réessayer » et conserve les filtres |
| `c-dialog` | Modale en desktop, feuille montante en mobile | Élément `<dialog>` natif : focus retenu, Échap, clic hors du cadre, focus rendu au bouton d'origine |
| `c-qr`, `c-share-panel` | Voir § 8 | |

La carte communauté, la barre de filtres complète, l'accordéon et les autres composants de page restent dans la spec
qui les emploie.

### Tokens à ajouter

Bordure de champ, voile et ombre de modale, rayon de la feuille mobile, survol du bouton principal (`#333333`), fonds
des statuts « À venir » et « Annulé », point de rupture `nav` à 1280 px. Tous viennent des maquettes ou du § 3. **Un
seul lot** modifie `_tokens.scss`, avant les autres.

## 6. Français et anglais

- Français sans préfixe, anglais sous `/en`, **mêmes chemins** : `/contact` et `/en/contact`. `/fr/…` redirige vers
  l'adresse sans préfixe.
- L'adresse seule décide de la langue : ni cookie, ni redirection selon le navigateur. Un lien partagé montre à tous la
  même page.
- FR / EN sont deux liens vers **la même page** dans l'autre langue, paramètres compris.
- `lang` correct sur `<html>`, adresses canoniques et `hreflang` sur chaque page.
- Dictionnaires découpés par domaine, un fichier par domaine et par langue. Une clé absente d'une langue fait échouer
  `make typecheck`.
- Dates, heures et nombres passent par des fonctions communes : fuseau `Africa/Porto-Novo`, « sam. 10 oct. 2026 »,
  « 10 h 00 », « 1 284 » en français, équivalents en anglais.
- Les traductions anglaises sont rédigées par les agents ; le porteur les relit avant la spec 8.

**Contenus saisis** : cette mission livre seulement le composant de mention, montré en démonstration, car elle n'a encore
aucun contenu traduit. Le mécanisme de l'API est livré par la spec 2a, puis réutilisé partout. Règle à suivre : un champ par langue (`titre_fr`, `titre_en`), français
obligatoire. L'API reçoit la langue demandée et renvoie un seul jeu de champs avec la langue réellement servie. La bascule
se fait **par contenu entier** : si un champ obligatoire n'est pas traduit, tout le contenu s'affiche en français, avec
`lang="fr"` et la mention « Available in French only ». Jamais deux langues mêlées dans un même article.

## 7. Liens courts

Un lien court est imprimé sur des affiches : **il ne doit jamais casser**.

- Forme : `fbse.bj/<préfixe>/<code>`. Préfixe : une lettre. Code : 2 à 16 caractères parmi `a-z`, `0-9` et `-`. Au-delà,
  le QR deviendrait trop dense. Majuscules acceptées à la lecture, car on les tape à la main.
- Une fois créé, un code n'est **ni modifié, ni supprimé, ni réattribué**, même si le contenu change de nom ou
  disparaît. Un contenu peut recevoir un nouveau code ; l'ancien continue de fonctionner.
- Un code généré évite les caractères confus (`0`/`o`, `1`/`l`/`i`). Un code choisi à la main est permis.
- Le lien redirige vers la page, de façon **temporaire** (302), car la page peut changer d'adresse. Il ne redirige que vers une
  adresse interne au site.
- Il mène à la version française ; le visiteur change de langue ensuite.
- **Liens vers une adresse externe** : les maquettes des communautés prévoient `fbse.bj/k/tkc/wa` pour ouvrir un groupe
  WhatsApp. Le QR contient donc notre lien, jamais celui du groupe : si le groupe change d'adresse, l'affiche reste
  bonne. Cette troisième partie de deux lettres est **réservée** ici (le proxy et le format l'acceptent, réponse 404) ;
  la spec 3c la livre, avec les seuls services autorisés.
- Inconnu ou contenu non publié : page 404 du site, statut 404. Contenu supprimé : « Ce contenu n'existe plus »,
  statut 410. Aucune des deux ne révèle le nom d'un contenu non publié. Django décide du statut ; la page
  affichée est celle de Next.js, avec l'habillage du site.

| Préfixe | Contenu | Spec | Préfixe | Contenu | Spec |
|---|---|---|---|---|---|
| `a` | Actualité | 2a | `j` | Joueur | 3b |
| `b` | Bracket | 4b | `k` | Communauté | 3c |
| `c` | Circuit | 4c | `l` | Lieu | 3c |
| `e` | Team | 3b | `r` | Récupération de profil | 5a |
| `g` | Jeu | 3a | `s` | Sélection | 2b |
| `i` | Inscription | 5b | `t` | Tournoi | 4a |

`r` donne accès à un profil : ses codes seront longs, imprévisibles et à durée limitée ; la spec 5a fixera ses propres
règles, qui remplacent alors celles ci-dessus. `d` est réservé aux démonstrations et refusé en production.

**Approches étudiées**

| Approche | Compromis | Choix |
|---|---|---|
| Un champ `code` dans chaque modèle | Simple, mais un code disparaît avec son contenu et les anciens codes se perdent | Écartée |
| **Une table centrale, chaque domaine déclare son préfixe et sa façon de trouver la page** | Une app de plus ; règles de permanence écrites et testées une seule fois | **Proposée** |
| Un service externe de liens courts | Rien à coder, mais les affiches dépendraient d'un tiers | Écartée |

Une app Django `liens` porte la table. Chaque app déclare son préfixe dans son propre fichier, découvert comme ses
routes : aucune liste centrale à modifier. Le proxy transmet les chemins `/<une lettre>/<code>` à une adresse de
l'API, sous `/api/v1/` comme toutes les autres : `config/urls.py` ne change pas.

**API** : `GET /api/v1/liens/{prefixe}/{code}` renvoie l'adresse courte, l'adresse de la page, le titre et un sur-titre,
dans la langue demandée, en français à défaut. 404 et 410 comme ci-dessus.

**Textes propres à chaque préfixe** (titre du panneau, phrase d'invitation) : dans les dictionnaires du site, une entrée
par préfixe, avec un texte général à défaut (« Partager », « Scannez pour ouvrir la page »). L'API ne les connaît pas. Chaque spec
ajoute l'entrée de son préfixe : « Partager le lien d'inscription » et « Scannez pour vous inscrire » pour `i`.

**Base des adresses** : une variable d'environnement. En local, l'adresse du site en cours, port de l'agent compris
(`http://localhost:3400`, ou 3410 à 3419) ; en production `https://fbse.bj`. L'affichage omet `http(s)://`.

## 8. QR et partage

### QR (`c-qr`)

- Vrai QR, généré côté serveur, en SVG. Contient l'adresse complète, `http(s)://` compris, que tous les
  lecteurs reconnaissent.
- `#141414` sur blanc, correction H, zone de silence de 4 modules, sigle sur pastille blanche au centre, au plus 20 % de
  la surface. Noir sur blanc même sur une section sombre.
- Toujours accompagné du lien court en clair. Au moins 120 px à l'écran.
- `role="img"` et un nom du type « QR code vers fbse.bj/t/otk3 ».
- Un seul générateur sert à l'écran, aux téléchargements et plus tard aux affiches.

### Panneau Partager (`c-share-panel`)

Conforme aux écrans 2c et 2d de `Tournoi.dc.html` : modale de 480 px en desktop, feuille en mobile. Dans l'ordre : titre et
nom du contenu, QR (240 ou 200 px), lien et bouton « Copier », WhatsApp, Facebook, X, Telegram, Email,
téléchargement du QR, plein écran. Le bouton d'affiche reste masqué jusqu'à la spec 7b.

- **Copier** : le bouton devient « Copié » pendant 2 secondes, annoncé aux lecteurs d'écran. Si le navigateur refuse,
  le lien est sélectionné, prêt à copier.
- Les canaux sont de simples liens : aucun script ni traceur d'un réseau social.
- **Téléchargements** : `/qr/<préfixe>/<code>.svg` et `.png` (1024 px), nommés `fbse-t-otk3.svg`.
- **Sans JavaScript**, le bouton « Partager » est un lien vers la page plein écran.

### QR plein écran

Page `/qr/<préfixe>/<code>`, conforme à l'écran 2e : sur-titre, nom, QR, phrase d'invitation, lien, sigle. En paysage et
sur grand écran, le QR occupe 60 % de la hauteur. Elle n'est pas indexée par les moteurs de recherche. « Fermer » revient
à la page du contenu.

Certaines pages sans code ont aussi un QR (`fbse.bj/contact`) : une liste fermée de pages est acceptée par `/qr/…`, vide
à la fin de cette mission.

## 9. Pages de démonstration

- `/demo/composants` liste les composants ; `/demo/composants/<nom>` en montre un, avec tous ses états et variantes, un
  texte long, un contenu absent et sa version anglaise.
- Une page par composant : deux lots n'ont pas à modifier le même fichier. La liste se construit toute seule.
- `/demo/composants/planche` rassemble les sections 05 à 09 de la planche Design System, à comparer à sa
  capture, sauf la barre de recherche et de filtres et l'export CSV, qui sont hors de cette mission.
- Lien court de démonstration `/d/otk3`, avec le nom fictif de la maquette.
- Absentes en production : 404. Non indexées partout ailleurs. « Production » se lit dans une variable d'environnement
  du service `web` (`FBSE_ENV`, comme pour l'API), pas dans le mode de compilation : le site compilé pour `make poids`
  garde ses démonstrations. En l'absence de la variable, elles sont fermées.

## 10. Erreurs et poids

### Erreurs

- **404 minimale** : habillage du site, message court, lien vers l'accueil, statut 404, dans la langue de l'adresse.
- **Erreur inattendue** : même habillage, « Réessayer », aucun détail technique à l'écran.
- **API injoignable** : l'habillage s'affiche quand même, car l'en-tête et le pied de page n'en dépendent pas.

### Poids

Mesuré sur le site compilé pour la production, au premier chargement en 375 px, taille transférée compressée.
Départ connu : une page presque vide envoie aujourd'hui 176 Ko de JavaScript, surtout Next.js et React.

| Type de page | JavaScript | Polices | Total hors images |
|---|---|---|---|
| Standard | 200 Ko | 175 Ko | 405 Ko |
| Accueil | 230 Ko | 175 Ko | 435 Ko |
| Inscription par QR (spec 5b) | 0 | 0 | 30 Ko |

- **Graisses permises** : Geist 400, 500 et 700 ; Rajdhani 600 et 700, soit 170 Ko. Geist 600, employé par quelques
  maquettes, devient 700. Ces fichiers sont limités dès le premier lot, pas à la fin.
- Les fichiers Rajdhani « ext » (13 Ko chacun) ne se chargent que si un titre contient une lettre comme `ɖ` ou `ɔ` ;
  ils ne comptent pas dans le plafond.
- Cette mission mesure la page provisoire et une page de démonstration avec formulaire et panneau Partager.
- Une nouvelle commande `make poids` mesure et échoue au-delà. Elle tourne dans la CI, sous `ci-ok`.
- Chaque page livrée ajoute sa ligne à la mesure, dans son propre fichier.
- Un dépassement se corrige. Relever un plafond demande l'accord du porteur.

## 11. Critères d'acceptation

**Habillage**
- [ ] En-tête et pied de page de démonstration conformes aux captures à 375, 1440 et 1920 px ; aucun débordement à 768,
      1024, 1279 et 1280 px, en français et en anglais.
- [ ] Sur le site réel, aucun lien ne mène à une page absente.
- [ ] Menu mobile entièrement utilisable au clavier, et utilisable sans JavaScript.

**Composants**
- [ ] Chaque composant du § 5 a sa page de démonstration, sa fiche et tous ses états ; la planche est conforme, § 3 compris.
- [ ] Aucune erreur d'accessibilité automatique (WCAG 2.1 A et AA) sur chaque page de démonstration, aux cinq largeurs.
- [ ] Formulaire de démonstration : envoi refusé, focus sur le résumé, saisie conservée, puis envoi accepté, avec et sans
      JavaScript.
- [ ] Aucune animation automatique quand le mouvement réduit est demandé.

**Langues**
- [ ] FR / EN conserve la page et ses paramètres ; `lang`, canonique et `hreflang` corrects.
- [ ] Une clé retirée d'un dictionnaire fait échouer `make typecheck`.
- [ ] La mention de contenu non traduit est montrée en démonstration, avec `lang="fr"` sur le contenu.

**Liens courts et QR**
- [ ] Un lecteur de QR indépendant décode les QR affichés à 120, 200 et 240 px et les fichiers SVG et PNG ; l'adresse
      lue est celle attendue, et son chemin ouvre la bonne page.
- [ ] Un code existant ne peut être ni modifié, ni supprimé, ni réattribué, y compris par deux demandes simultanées.
- [ ] Un ancien code mène toujours au contenu ; 302, 404 et 410 conformes au § 7 ; aucune redirection hors du site.
- [ ] Copier, canaux et téléchargements fonctionnent ; sans JavaScript, le partage passe par la page plein écran.

**Ensemble**
- [ ] `/demo/…` et `/d/…` répondent 404 en production.
- [ ] `make poids` passe et échoue quand un plafond est dépassé.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 12. Reste à confirmer par le porteur

**Avant les premières impressions, pas avant** : le domaine `fbse.bj` appartient-il à la fédération ? Tous les QR en
dépendent. Cela ne bloque pas cette mission.

## 13. Pour le découpage en lots

- D'abord, seul et petit : tokens et polices, structure des langues, registre de navigation, modèle de page de démonstration.
- Ensuite, en parallèle : habillage ; groupes de composants sans dépendance entre eux ; app `liens`. Le panneau Partager
  attend `c-dialog`, `c-qr` et `liens`.
- `make poids` et la planche viennent en dernier.
- Fichiers à attribuer à un seul lot : `_tokens.scss`, registre de navigation, `make/standard.mk`, `ci.yml`,
  `docker/Caddyfile`, `compose.apps.yml`, `apps/api/config/settings.py`, `apps/web/src/app/layout.tsx`, fichiers de
  dépendances et fichiers générés.

**Laissé au constructeur** : bibliothèques de QR et de conversion PNG, découpage interne des composants, technique du menu
sans JavaScript, forme exacte des propriétés, outil de mesure du poids.
