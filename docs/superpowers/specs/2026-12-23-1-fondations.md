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
- Les fichiers Rajdhani « ext » (13 Ko chacun) ne se chargent que si un titre contient une lettre comme `ŋ` ou `ā` ;
  ils ne comptent pas dans le plafond. `ɖ`, `ɔ`, `ɛ`, leurs capitales et leurs tons, absents de Geist et de Rajdhani,
  viennent de `NotoSans-ext.woff2` (3 Ko), chargé de la même façon.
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

## 13. Organisation du travail

Mission devteam `fondations`, branche `feature/fondations`, partie de `develop`. Plans :
[docs/superpowers/plans/fondations/](../plans/fondations/README.md). Onze lots, au plus sept actifs ensemble.

```
1-socle ─┬─ 2-habillage ────────────────────────┬─ 11-poids
         ├─ 3-cartes ───────────────┐           │
         ├─ 4-listes ───────────────┼─ 10-planche
         ├─ 5-formulaires ──────────┼───────────┤
         ├─ 6-interactions ─┐       │           │
         ├─ 7-liens ────────┼─ 9-partage ───────┘
         └─ 8-qr ───────────┴───────┘ (8 aussi vers 10)
```

### Lots

Chemins relatifs à `apps/web/` sauf mention. Tout lot possède aussi, pour chacun de ses composants `c-x` : son dossier
`src/composants/<X>/`, sa démonstration `src/app/[langue]/(demo)/demo/composants/c-x/`, son test
`e2e/tests/demo/c-x.spec.ts` et sa fiche `docs/composants/c-x.md` (racine du dépôt).

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-socle` | | complet | Tokens et graisses, langues et adresses, formats, registre de navigation, configuration du site, modèle de démonstration, `c-button` | `src/styles/**`, `public/fonts/**`, `src/proxy.ts`, `src/i18n/*.ts`, `src/i18n/dictionnaires/{commun,demo}.*`, `src/config/**`, `src/app/**` existant et `[langue]/layout.tsx`, `src/composants/Demo/**`, `next.config.ts`, `e2e/outils/**`, `e2e/tests/{accueil,langues}.spec.ts`, `compose.apps.yml`, `Makefile`, `make/standard.mk` (cible `e2e`) |
| `2-habillage` | 1 | web | `c-site-header`, menu mobile, `c-site-footer`, lien d'évitement, `c-lang-switch`, `c-breadcrumb`, `c-lang-notice`, page 404, page d'erreur | `src/app/[langue]/(site)/{layout,not-found,error}.tsx`, `src/app/[langue]/(site)/[...reste]/**`, `src/i18n/dictionnaires/{habillage,erreurs}.*`, `e2e/tests/{habillage,erreurs}.spec.ts` |
| `3-cartes` | 1 | web | `c-status`, `c-label`, `c-card`, `c-match-row`, `c-podium` | `src/i18n/dictionnaires/cartes.*` |
| `4-listes` | 1 | web | `c-filter-chips`, `c-table`, `c-pagination`, `c-skeleton`, `c-empty-state`, `c-error-state` | `src/i18n/dictionnaires/listes.*` |
| `5-formulaires` | 1 | web | `c-field`, `c-form` | `src/i18n/dictionnaires/formulaires.*` |
| `6-interactions` | 1 | web | `c-tabs`, `c-dialog` | `src/i18n/dictionnaires/interactions.*` |
| `7-liens` | 1 | complet | App Django `liens`, API, redirections, page « Ce contenu n'existe plus », lien `/d/otk3` | `apps/api/apps/liens/**`, `apps/api/config/settings.py`, `apps/api/tests/**`, `docker/Caddyfile`, `apps/api/openapi.yaml`, `src/api/schema.d.ts`, `src/api/liens*.ts`, `src/app/[langue]/(site)/lien-supprime/**`, `src/i18n/dictionnaires/liens.*`, `e2e/tests/liens.spec.ts` |
| `8-qr` | 1 | web | Générateur SVG et PNG, `c-qr`, sigle en tracé, favicon | `package.json`, `package-lock.json`, `e2e/package.json`, `e2e/package-lock.json`, `src/qr/**`, `src/app/icon.*`, `src/i18n/dictionnaires/qr.*` |
| `9-partage` | 6, 7, 8 | complet | `c-share-panel`, téléchargements `/qr/….svg` et `.png`, page QR plein écran | `src/app/qr/**`, `src/app/[langue]/(nu)/**`, `src/i18n/dictionnaires/partage.*`, `e2e/tests/{partage,qr}.spec.ts` |
| `10-planche` | 3, 4, 8 | web | `/demo/composants/planche`, comparée à la capture | `src/app/[langue]/(demo)/demo/composants/planche/**`, `src/i18n/dictionnaires/planche.*`, `e2e/tests/demo/planche.spec.ts` |
| `11-poids` | 2, 5, 9 | complet | `make poids`, plafonds, passage en CI | `poids/**`, `src/app/[langue]/(demo)/demo/mesure/**`, `e2e/tests/demo/mesure.spec.ts`, `make/standard.mk`, `.github/workflows/ci.yml`, `CLAUDE.md`, `.claude/devteam.projet.md`, `scripts/poids*`, `scripts/tests/poids*` |

Les lots en profil `web` lancent leurs propres tests navigateur (`make e2e ARGS="tests/…"`). La suite entière, API
comprise, tourne dans la CI de chaque PR.

### Contrats entre lots

Noms et signatures fixés : un lot ne les change pas sans arbitrage. Chemins relatifs à `apps/web/src/`.

**Produits par `1-socle`**

```ts
// i18n/langues.ts
export const LANGUES = ['fr', 'en'] as const;
export type Langue = (typeof LANGUES)[number];
export const LANGUE_DEFAUT: Langue;                                  // 'fr'
export function estLangue(valeur: string): valeur is Langue;
export function localiser(langue: Langue, chemin: string): string;   // ('en', '/contact?a=1') → '/en/contact?a=1'
export function decomposer(chemin: string): { langue: Langue; chemin: string };  // '/contact' et '/fr/contact' → fr, '/contact'

// i18n/dictionnaire.ts ; un domaine = dictionnaires/<domaine>.fr.ts et <domaine>.en.ts, export default
export type Traduction<T>;                                           // mêmes clés, clé absente = erreur de type
export function choisir<T>(langue: Langue, textes: { fr: T; en: Traduction<T> }): Traduction<T>;

// i18n/formats.ts ; fuseau Africa/Porto-Novo
export function formaterDate(date: Date, langue: Langue): string;
export function formaterHeure(date: Date, langue: Langue): string;
export function formaterNombre(nombre: number, langue: Langue): string;

// i18n/metadonnees.ts : titre, description, canonique, hreflang
export function metadonnees(o: { langue: Langue; chemin: string; titre: string; description?: string; indexer?: boolean }): Metadata;

// config/navigation.ts ; registre complet des pages du § 4, tout indisponible au départ
export type ClePage; export type Rubrique;
export type Page = { cle: ClePage; chemin: string; rubrique: Rubrique | null; disponible: boolean };
export const PAGES: Record<ClePage, Page>;
export const NAVIGATION: ClePage[]; export const PIED: { rubrique: Rubrique; pages: ClePage[] }[];

// config/site.ts ; lit SITE_URL et FBSE_ENV, à chaque requête
export function adresseSite(): string;                               // sans barre finale
export function estProduction(): boolean;                            // vrai si FBSE_ENV est absente
export const SITE: { reseaux: { cle: string; nom: string; sigle: string; adresse: string | null }[] };

// composants/Button/Button.tsx ; un lien si href, un bouton sinon
export function Button(p: { variante?: 'principal' | 'secondaire' | 'tertiaire'; taille?: 40 | 44 | 48;
  pleineLargeur?: boolean; icone?: ReactNode; enCours?: boolean; href?: string; children: ReactNode } & …): ReactNode;

// composants/Demo/ : PageDemo({ titre, langue, children }), Exemple({ titre, sombre?, children })
// e2e/outils/demo.ts : verifierDemo(page, info, 'c-x') → FR et EN : 200, axe, aucun débordement, capture
```

- **Adresses** : `src/proxy.ts` réécrit `/x` vers `/fr/x` et redirige `/fr/x` vers `/x`. Un chemin qui finit par une
  extension de fichier (`.svg`, `.png`, `.woff2`…) n'est jamais réécrit.
- **Groupes de routes** sous `app/[langue]/` : `(site)` avec en-tête et pied de page, `(nu)` sans, `(demo)` sans.
  `[langue]/layout.tsx` ne contient que `<html lang>` et `<body>`. Le socle déplace la page provisoire dans `(site)/`.
- **Piège connu** : après réécriture, `usePathname` peut rendre `/fr/x` sur le serveur et `/x` dans le navigateur. Tout
  composant client passe par `decomposer`, qui donne le même résultat pour les deux.
- **Démonstrations** : la liste lit les dossiers de `demo/composants/` ; aucune liste à modifier. La porte de production
  est au même endroit pour toutes les pages `/demo/…`.
- **`<main>`** : posé par chaque page (ou par `PageDemo`), jamais par une mise en page.
- **`Button` avec `href`** : un `<a>` simple, jamais `next/link` ; il transmet les attributs natifs (`onClick`, `download`,
  `disabled`, `aria-*`).
- **Composant `c-x-y`** : dossier `XY/`, fichiers `XY.tsx`, `XY.test.tsx` et `x-y.scss`.
- **Compose** : `web` reçoit `FBSE_ENV: local` et `SITE_URL: http://localhost:${AGENT_PORT:-3400}` ; `api` et `worker`
  reçoivent `SITE_URL`.
- **Tokens** : tous ceux du § 5 sont ajoutés par le socle. Un lot à qui il en manque un s'arrête et le signale.

**Produits par les autres lots**

```ts
// 6-interactions : composants/Dialog/Dialog.tsx, composant client, <dialog> natif
export function Dialog(p: { ouvert: boolean; onFermer: () => void; titre: string; sousTitre?: ReactNode;
  libelleFermer: string; children: ReactNode }): ReactNode;

// 7-liens : api/liens.ts, côté serveur
// adresse_courte : complète, http(s):// compris ; langue : celle réellement servie
export type LienCourt = { prefixe: string; code: string; adresse_courte: string; page: string; titre: string; surtitre: string;
  langue: Langue };
export type LectureLien = { etat: 'ok'; lien: LienCourt } | { etat: 'introuvable' | 'supprime' | 'indisponible' };
export function lireLien(prefixe: string, code: string, langue: Langue): Promise<LectureLien>;

// 8-qr : qr/generer.ts et composants/Qr/Qr.tsx, côté serveur
export function qrSvg(adresse: string): string;                      // SVG complet, zone de silence et sigle compris
export function qrPng(adresse: string, taille: number): Promise<Buffer>;
export function Qr(p: { adresse: string; taille: number; nom: string }): ReactNode;  // nom : texte de role="img"

// 9-partage : composants/SharePanel/SharePanel.tsx, côté serveur, rend le bouton et le panneau
export function SharePanel(p: { lien: LienCourt; langue: Langue }): ReactNode;
```

- **API** (`7-liens`) : `GET /api/v1/liens/{prefixe}/{code}?langue=fr|en` → 200, 404 ou 410 ;
  `GET /api/v1/liens/{prefixe}/{code}/aller` → 302, 404 ou 410. `page` est un chemin interne sans langue.
- **Python** (`7-liens`) : chaque app déclare son préfixe dans son `liens.py`, découvert par
  `config.decouverte.modules_des_apps("liens")`. L'app `liens` déclare elle-même `d`.
- **Proxy** (`7-liens`) : `/<lettre>/<code>` part vers l'API. Réponse 404 : la requête d'origine est passée à Next.js,
  qui n'a pas cette route et rend la page 404 du site. Réponse 410 : page `/lien-supprime`, statut 410.
- **Le lot 7 ne dépend pas du lot 2** : ses tests vérifient les statuts et le texte de sa page, pas l'habillage.

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | tous | Contrats du socle | Fixés ci-dessus ; le socle est fusionné avant |
| 1 | 2 | `src/app/[langue]/` | Le lot 2 n'ajoute que des fichiers ; `[langue]/layout.tsx` reste au socle |
| 1 | 7 | `SITE_URL` | Le socle modifie compose, le lot 7 lit la variable dans `settings.py` |
| 1 | 8 | `package.json` | Le socle ne le modifie pas ; seul le lot 8 ajoute des dépendances |
| 2 | 7 | Page 404 | Sans fichier commun ; statut seul vérifié par le lot 7 |
| 2 | 11 | En-tête et pied de page | Lecture seule |
| 3, 4, 8 | 10 | Composants montrés | Lecture seule |
| 5, 9 | 11 | Page de mesure | Lecture seule |
| 6 | 9 | `Dialog` | Signature fixée |
| 7 | 9 | `lireLien`, `LienCourt`, `/d/otk3` | Signature fixée |
| 8 | 9 | `qrSvg`, `qrPng`, `Qr` | Signature fixée |
| 1 | 11 | `make/standard.mk` | Jamais actifs ensemble : le socle est fusionné bien avant. `ci.yml` : lot 11 seul |
| 2 | 7 | FR / EN sur un lien supprimé | L'adresse du navigateur diffère de celle rendue : traité et testé dans `c-lang-switch` |
| 5 | 11 | `FormulaireDemo({ langue, textes })` | Signature fixée par le plan 5 |
| 3, 4 | 10 | Signatures des composants | Fixées par les plans 3 et 4 ; le plan 10 est aligné |

### Arbitrages

- Des composants proches mais indépendants partagent un lot (3, 4, 6) : un lot chacun donnerait dix-huit PR minuscules
  pour une mission voulue petite.
- La page mesurée par `make poids` est une page à part, `/demo/mesure`, qui réunit formulaire et panneau Partager.
- La liste fermée des pages ayant un QR sans code (`/qr/contact`) est livrée avec sa première page, en 2b : ici elle
  serait vide et sans test possible.

Relecture croisée des onze plans, 23 décembre 2026 :

- **Noms de joueurs et de teams** : en Rajdhani, mais sans capitales forcées, car la casse d'un pseudo en fait partie. Les
  titres de tournoi, de section et les boutons restent en capitales.
- **Rajdhani 600** reste permis (onglets) ; seul Geist 600 disparaît.
- **Tri de la planche** : les lignes sont vraiment triées, la capture ne l'est pas.
- **Zone tactile** : 44 px partout où la planche dessine 40 px (pagination, états vide et d'erreur).
- **404 sans habillage** pour `/demo/…` en production : personne n'y mène, seul le statut compte.
- **QR plein écran d'un code inconnu ou supprimé** : renvoi vers le lien court, qui donne le bon statut, en français (§ 7).
- **API arrêtée** : un lien court répond 502 sans habillage, car le statut dépend de l'API. La page de secours est à prévoir
  dans la spec 8, avec la mise en production.
- **Entrée `i`** des textes de partage : posée dès le lot 9, car les captures la montrent ; la spec 5b la reprend.
- **Page provisoire** : reste en français sous `/en` jusqu'à la spec 2a, qui la remplace.
- **404 sans JavaScript** : la 404 du site reste rendue par le serveur, contenu compris, sans JavaScript (§ 10) ; le lot 2
  peut pour cela modifier `next.config.ts` et `src/proxy.ts` du socle et ajouter `app/global-not-found.tsx`.
- **Porte des démonstrations** : son contrôle sur un site démarré en production est confié au lot 11 (#14).
- **Zones tactiles de l'habillage** : 44 × 44 px partout (§ 5), y compris les liens du pied à partir de `nav`, que la
  capture dessine à 24 px ; le pied de page y est plus haut.

**Laissé au constructeur** : bibliothèques de QR et de conversion PNG, découpage interne des composants, technique du menu
sans JavaScript, propriétés non fixées ci-dessus, outil de mesure du poids.
