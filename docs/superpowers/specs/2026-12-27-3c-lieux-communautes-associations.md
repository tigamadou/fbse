# Spec 3c : Lieux, communautés et associations

Statut : à valider par le porteur.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), qui fait foi pour l'architecture, et s'appuie sur les
[Fondations](2026-12-23-1-fondations.md) (liens courts, partage), la [2b](2026-12-24-2b-federation.md) (contact), la
[3a](2026-12-25-3a-jeux.md) et la [3b](2026-12-25-3b-joueurs-teams.md) (annuaires, page d'une team). Fiche du kit :
[L3](../../kit/lots/L3-base.md), parties « Lieux » et « Communautés ». Les choix marqués **[décidé]** viennent du porteur ; les autres sont
des propositions à corriger à la relecture.

## 1. But

Répondre à trois questions : où jouer près de chez moi, quel groupe rejoindre, quel club fait vivre l'esport dans ma ville.

**Réussi si** : on trouve sur son téléphone, en moins d'une minute, un lieu et la façon de s'y rendre, ou un groupe et le bouton pour y entrer ; une
affiche imprimée mène toujours au bon groupe, même si celui-ci change de lien ; la 4a ouvre les pages des tournois sans refaire ces fiches.

**Échec même si tout fonctionne** : un lien de groupe non contrôlé publié ; un lien court qui envoie ailleurs que sur les services prévus ; un
membre ou un responsable de communauté nommé ; un chiffre inventé ; un lien mort.

## 2. Périmètre

**Dedans** : annuaire et fiche des lieux, des communautés et des associations ; liens de jonction contrôlés, leurs liens courts et leurs QR ;
rattachement des tournois à un lieu et à une communauté ; API de lecture ; changements de l'accueil, des jeux et des teams ; confidentialité 0.4.

**Dehors**

| Sujet | Où |
|---|---|
| Carte interactive | Abandonnée **[décidé]** |
| Écrans de saisie, contrôle des liens par la fédération | 6b |
| Pages des tournois, « Voir tout » des tournois, guide d'organisation | 4a |
| Recherche globale · affiches A5 | 7a · 7b |
| Membres d'une communauté, communautés d'un joueur | Abandonnés **[décidé]** |
| Lien court et QR d'une association | Aucun préfixe n'est prévu ; à ajouter si une affiche en a besoin |

## 3. Approches étudiées

| Annuaire des lieux | Compromis | Choix |
|---|---|---|
| Carte et liste synchronisées (maquette) | Se repérer d'un coup d'œil ; fond de carte externe, lourd en 3G, inutilisable sans JavaScript | Écartée **[décidé]** |
| **Liste filtrée, « Itinéraire » vers l'application de cartes** | Léger, marche partout ; pas de vue d'ensemble du pays | **Retenue [décidé]** |

| Page d'une association | Compromis | Choix |
|---|---|---|
| A. Une liste seulement | Très court ; le club d'une team ne mène à rien | Écartée |
| **B. Une liste et une fiche** | Une page de plus, reprise de celle d'une team | **Retenue [décidé]** |

Annuaires faits par le serveur, une page = un seul appel à l'API, bloc sans données masqué : comme en 3b.

## 4. Quand les sources se contredisent

L'ordre de priorité du § 3 des Fondations s'applique, après ce tableau.

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Carte, coordonnées GPS affichées | Dessinées sur les écrans 18 et 19 | Retirées **[décidé]** ; les coordonnées servent seulement à « Itinéraire » |
| Responsable d'une communauté | « Gildas Dossa » | Jamais affiché ni enregistré **[décidé]** |
| « Membres référencés » | Liste de pseudos | Retirée **[décidé]** |
| Bande de la fiche communauté | Responsable, création, membres, lieu habituel | Les quatre chiffres du § 6 **[décidé]** ; le lieu habituel passe dans l'en-tête |
| Plateformes | Quatre en base, six dans les maquettes | Six : WhatsApp, Discord, Telegram, Facebook, TikTok, Instagram |
| « Rejoindre » | Sans plateforme au large, « Rejoindre · WhatsApp » en mobile | La plateforme est nommée à toutes les largeurs |
| Filtre « Postes » | Présent dans la maquette | Retiré : les filtres sont département, ville, capacité, équipement **[décidé]** |
| Photos | « + 8 photos » sans suite dessinée | Montre les autres sur la page, sans JavaScript aussi |
| « Guide d'organisation » | Aucune page | « Déclarer un tournoi », vers le formulaire de contact |
| Type et statut d'une association | Dans le tableau de données du kit | Non repris : rien ne les affiche ; une association publiée est affiliée |

## 5. Lieux

### Données

| Champ | Règle |
|---|---|
| Nom · adresse du site | 80 caractères ; adresse du site figée à la création |
| Publié | Oui par défaut ; non : la fiche, son état et son lien court répondent 404 |
| Adresse postale | 160 caractères, telle quelle dans les deux langues |
| Ville · département | 60 caractères · un des douze ; obligatoires |
| Coordonnées | Latitude et longitude, ensemble ou aucune, au Bénin |
| Homologué | Non par défaut ; montre « Lieu homologué FBSE » |
| Capacité · postes | Nombres, facultatifs ; un détail des postes en texte (« 16 PS5, 8 PC ») |
| Équipements | À cocher : PC, consoles, écrans 144 Hz, sticks arcade, vidéoprojecteur, scène, diffusion en direct, climatisation, secours électrique ; plus une précision en texte |
| Connexion · accessibilité · horaires | Textes facultatifs, 160 caractères |
| Photos | Liste ordonnée, douze au plus, chacune avec sa description |
| Responsable | Nom, téléphone, e-mail, **visibles [décidé]** ; chacun facultatif. **Publiés seulement avec la date de l'accord du responsable** ; changer l'un des trois efface cette date |
| Accueille des tournois | Oui par défaut ; commande le bloc « Organiser ici » |

Les textes et descriptions de photo existent en français et en anglais ; l'anglais absent suit la règle des Fondations (français servi, `lang="fr"`).

### Annuaire (`/lieux`)

- Titre, « 10 lieux · 7 départements », puis une grille de cartes : photo, nom, « ville · département », places, postes, nombre de tournois. En
  mobile, la liste de l'écran 18b. Une donnée absente disparaît avec son séparateur ; sans photo, un aplat neutre.
- **Filtres** : département, ville, capacité (au moins 50, 100, 300, 1 000), équipement (un à la fois). Un lieu sans capacité connue sort de ce filtre.
- **Tri** : tournois accueillis (défaut), nom.

### Fiche (`/lieux/<adresse>`)

| Bloc | Contenu | Masqué si |
|---|---|---|
| Photos | Une grande et trois petites, puis « + N photos » ; en mobile, une rangée qui défile | Aucune photo |
| En-tête | Homologation, nom, adresse, ville et département, « Itinéraire », « Partager » | Jamais |
| Caractéristiques | Les lignes remplies seulement, et le nombre de tournois accueillis | Aucune |
| Tournois en cours et à venir · Tournois passés | § 8 | Chacun s'il est vide |
| Responsable | Nom, téléphone et e-mail cliquables | Rien de rempli, ou accord absent |
| Organiser ici | Une phrase, « Déclarer un tournoi » (`/contact?objet=tournoi`) | Le lieu n'accueille pas de tournois |
| Partager ce lieu | QR, lien court, plein écran | Jamais |

**« Itinéraire »** ouvre Google Maps, par l'adresse web qui lance l'application sur téléphone et le site sur ordinateur. Destination : les
coordonnées, sinon « nom, adresse, ville, Bénin ». Le lien s'ouvre dans un nouvel onglet et ne charge rien avant le clic.

## 6. Communautés

### Données

Le modèle garde nom, sigle, adresse du site et image.

| Champ ajouté ou changé | Règle |
|---|---|
| Publiée | Comme pour un lieu |
| Jeux | Liste ordonnée, au moins un ; remplace le jeu unique. À partir de trois, les cartes disent « Multi-jeux » ; la fiche les nomme tous |
| Ville · département | Les deux, ou aucun : la communauté est alors « Nationale » |
| Type | Joueurs, féminine, ou scolaire et universitaire |
| Présentation | 600 caractères, français et anglais |
| Membres déclarés | Annoncés par la communauté ; zéro : non affiché |
| Année de création | Annoncée ; facultative, jamais future |
| Lieu habituel | Un lieu de l'annuaire, facultatif ; lien vers sa fiche s'il est publié, sinon rien |
| Liens de jonction | Liste ordonnée, un au plus par plateforme ; remplace la liste des plateformes |

**Un lien de jonction** : plateforme, adresse, précision facultative (« Validation par un admin », 80 caractères, français et anglais), date du dernier
contrôle.

- **Sans date de contrôle, il n'est publié nulle part** : ni sur les pages, ni dans l'API, ni par son lien court. Changer l'adresse efface la date.
- L'adresse est en `https` et suit une des formes ci-dessous ; tout le reste est refusé, à l'écriture **et** au moment de rediriger. Contrôler le seul
  domaine ne suffit pas : certaines pages de ces services renvoient ailleurs ou ouvrent une discussion avec un numéro personnel.

| Plateforme | Code court | Formes admises |
|---|---|---|
| WhatsApp | `wa` | `chat.whatsapp.com/<code>`, `whatsapp.com/channel/<code>` |
| Discord | `dc` | `discord.gg/<code>`, `discord.com/invite/<code>` |
| Telegram | `tg` | `t.me/<nom>`, `t.me/+<code>` (jamais un numéro), `t.me/joinchat/<code>` |
| Facebook | `fb` | `facebook.com/groups/<nom>`, `facebook.com/<page>` |
| TikTok | `tt` | `tiktok.com/@<nom>` |
| Instagram | `ig` | `instagram.com/<nom>` |

- `www.` est accepté en plus. Port, identifiants, barre inverse, espace, caractère de contrôle ou domaine non ASCII : refusés. Les paramètres sont retirés, et la
  redirection emploie l'adresse reconstruite à partir des morceaux validés, jamais le texte saisi. Les noms réservés des services (`share`, `proxy`, `l.php`…)
  sont refusés.
- **Limite acceptée** : un nom Telegram, Facebook, TikTok ou Instagram peut être un compte personnel ; seul le contrôle humain le voit.
- **Un contrôle n'expire pas** : une affiche imprimée doit continuer de marcher. Sa date est affichée, et 6b signalera les liens non revus depuis six mois. Limite
  acceptée : un groupe peut changer de mains entre deux contrôles. La fédération retire un lien en effaçant la date.

**Les quatre chiffres [décidé]** : membres déclarés ; tournois organisés, calculés (§ 8) ; plateformes actives, le nombre de liens publiés ; année de
création. Un chiffre nul ou absent disparaît. Les membres portent la mention « annoncés par la communauté ».

### Annuaire (`/communautes`)

- Titre, **[décidé]** « 12 communautés · 3 240 membres déclarés · 7 départements » (ceux des communautés non nationales), phrase d'introduction,
  « Référencer ma communauté » vers `/contact?objet=referencement` (§ 10).
- **Carte** : pastille du sigle, nom, « jeu · ville », plateformes, membres, « Rejoindre · WhatsApp » et une icône QR. Le bouton mène au premier lien
  publié. Sans lien publié : « Voir la fiche » à la place des deux.
- **L'icône QR** ouvre en modale le code du même lien, son adresse et « Voir la fiche » ; sans JavaScript, elle mène à la page plein écran. Les codes ne
  sont pas tous envoyés avec la page.
- **Filtres** : jeu, ville, département, type. Filtrer par ville ou département écarte les nationales. **Tri** : membres (défaut), nom.

### Fiche (`/communautes/<adresse>`)

| Bloc | Contenu | Masqué si |
|---|---|---|
| En-tête | Image ou sigle, nom, jeux, ville et département ou « Nationale », type, lieu habituel, présentation, les quatre chiffres | Jamais |
| Rejoindre la communauté | Un bouton par lien, le premier en sombre ; « Liens vérifiés par la FBSE · dernier contrôle le … » (la date la plus ancienne) ; « Partager · QR », « Signaler un lien » | Sans lien publié : reste « Partager · QR » |
| Tournois en cours et à venir · Tournois passés | § 8 | Chacun s'il est vide |
| Communautés similaires | Trois au plus : même jeu d'abord, puis même département ; les plus grandes d'abord | Aucune |

- En mobile, « Rejoindre » vient juste après le nom, comme sur l'écran 21b.
- Sous les boutons, une phrase : « Ces groupes sont gérés par la communauté, pas par la FBSE. Votre numéro ou votre profil peut y être visible. »
- **« Signaler un lien »** : `/contact?objet=signalement&page=/communautes/<adresse>`, champ « Page ou profil concerné » prérempli et modifiable.
- **Partager** (écran 21c) : le panneau existant gagne un choix « Fiche, WhatsApp, Discord… » ; QR, adresse, copie, canaux, téléchargement et plein écran
  suivent ce choix. Sans JavaScript, « Partager » mène au plein écran de la fiche. Les autres pages gardent le panneau actuel.

## 7. Associations

Le modèle garde nom, sigle, adresse du site, ville et logo. S'ajoutent : publiée (comme un lieu ; non : l'association n'est plus affiliée), département
(obligatoire), présentation (600 caractères, français et anglais), téléphone, e-mail et site web, facultatifs. **Le contact est celui de l'association,
sans nom de personne.**

- **Annuaire (`/associations`)** : titre, « 6 associations · 5 départements », « Affilier mon association » vers `/contact?objet=affiliation`. Carte :
  logo ou sigle, nom, « ville · département », nombre de teams. Filtres : département, ville, jeu (ceux de ses teams). Tri : nom.
- **Fiche (`/associations/<adresse>`)** : en-tête repris de la page d'une team (logo ou sigle, nom, sigle, ville et département, présentation,
  contact) ; bloc « Teams du club » : cartes des teams avec leurs jeux et leur nombre de membres, masqué s'il est vide.
- Les règles de la 3b sur les joueurs non affichables ne changent pas : aucun joueur n'apparaît ici, seulement des nombres de membres.
- Association non publiée : la page de ses teams ne cite plus de club, et le filtre « affiliée » de `/teams` les compte comme non affiliées.

## 8. Tournois rattachés

- Un tournoi peut être rattaché à **un lieu** et à **une communauté organisatrice**, tous deux facultatifs. Le texte « lieu » du tournoi reste, et reste seul affiché
  ailleurs ; la 4a décidera de son sort.
- **Le nombre** de tournois accueillis ou organisés compte les statuts « en cours » et « terminé », comme pour les jeux.
- **En cours et à venir** : les tournois annoncés, trois au plus, même règle que sur la page d'un jeu. **Passés** : les six derniers terminés. Un tournoi n'est donc
  jamais dans les deux listes. Brouillons et annulés n'apparaissent nulle part.
- Sans lien jusqu'à la 4a, comme sur les pages des jeux.

## 9. Règles communes

- **Annuaires** : ceux de la 3b (recherche sur le nom ou le sigle sans accents ni casse, tout dans l'adresse, filtres dans un volet sous 1024 px, pagination par
  12, états vide, sans résultat et en panne). Ni bascule Tableau / Cartes, ni index alphabétique. Les villes proposées sont celles présentes, une fois
  chacune.
- **Écritures** par des services Django, employés par la démonstration et appelés plus tard par 6b. Ils bornent les textes, refusent les balises, et
  retirent les espaces de bord et les espaces doubles des villes. Deux graphies d'une ville restent possibles (issue tigamadou/fbse#302, en 6b).
- **Contacts et sites web** : mêmes contrôles de forme que ceux des partenaires et de la fédération ; seulement `http(s)` pour un site.
- **Pas de suppression** : un élément se dépublie ; la base refuse de supprimer ce qui est cité ailleurs.
- **Existant** : la migration garde les lignes en base et leur jeu, déduit le département des villes de la démonstration, et s'arrête avec un message clair pour une
  autre ville. Le service crée le lien court qui manque. Les anciennes plateformes n'ont pas d'adresse : elles ne deviennent pas des liens, la démonstration les
  recrée. Aucune donnée réelle n'existe.
- **Moteurs de recherche** : fiches et annuaires indexables, sauf un annuaire filtré ou cherché. Aperçu de partage : la première photo d'un lieu ; l'image du
  site pour les autres.

### Liens courts

- `l` (lieu) : code choisi à la création (`akp` pour Cyber Akpakpa) ; `k` (communauté) : le sigle en minuscules. Absent, invalide ou pris : tiré au sort. Créés avec
  la fiche.
- **`/k/<code>/<plateforme>`** redirige (302, sans cache) vers l'adresse du lien publié. C'est la seule redirection qui sort du site. Communauté non publiée, lien
  absent ou non contrôlé, plateforme inconnue : 404. Les boutons « Rejoindre » et les QR emploient ce lien, jamais l'adresse du groupe : une affiche reste
  bonne quand le groupe change. Boutons en `nofollow`, redirection fermée aux moteurs de recherche.
- `/qr/k/<code>/<plateforme>` et ses fichiers SVG et PNG existent comme pour la fiche.

## 10. Ce qui change ailleurs

| Page | Changement |
|---|---|
| Registre | « Lieux », « Communautés » et « Associations » (nouvelle) ouverts. En-tête : « Communautés » ; pied de page : les trois, « Associations » en dernier. Sur la page 404, « Communautés » devient le deuxième raccourci, et « Équipes nationales » en sort |
| Accueil | Cartes des communautés et logos des associations cliquables ; « Annuaire des communautés » et « Toutes les associations » ; chiffre « lieux » calculé, au lieu de « lieux partenaires » |
| Fédération | Même changement du chiffre « lieux » |
| Page d'un jeu | Communautés cliquables ; « Voir tout » mène à l'annuaire filtré, et disparaît pour un jeu désactivé |
| Page d'une team | Le club mène à sa fiche |
| Contact | Nouvel objet « Référencer une communauté ou un lieu » (`referencement`) ; champ de la page concernée prérempli par `page`, seulement pour un signalement et avec un chemin du site (300 caractères au plus), ignoré sinon |

« Lieux », « communautés » et « associations » ne comptent partout que les éléments publiés.

## 11. API

| Route | Rôle |
|---|---|
| `GET /api/v1/lieux`, `/communautes`, `/associations` | Une page de l'annuaire, totaux, choix des filtres |
| `GET /api/v1/lieux/{slug}`, `/communautes/{slug}`, `/associations/{slug}` | Toute la fiche |
| `GET /api/v1/etats/…` pour chacune des six | 204 ou 404 ; lit la base |
| `GET /api/v1/liens/k/{code}/{plateforme}` | Comme la lecture d'un lien court, pour le partage |
| `GET /api/v1/liens/k/{code}/{plateforme}/aller` | La redirection du § 9 ; route réservée par les Fondations |

Conventions de la 3b : 503 en panne, nombre de requêtes constant, taille de page fixée par l'API, aucune écriture. Les coordonnées d'un responsable ne
sortent que par la fiche de son lieu : ni annuaire, ni description pour les moteurs, ni aperçu de partage. Limite acceptée : une fiche publique peut être recopiée
par un robot. L'adresse d'un groupe n'est dans aucune réponse : seul le lien court la connaît.

## 12. Texte légal

Version **0.4** de la politique de confidentialité, provisoire, en français et en anglais. Les autres documents et les versions déjà publiées ne changent pas.

- « Personnes présentées sur le site », deux points s'ajoutent :

  > - pour les lieux de l'annuaire, le nom, le téléphone et l'adresse e-mail de leur responsable, avec son accord ;
  > - des photos de ces lieux, où des personnes peuvent apparaître ;

- Même section, « Leurs coordonnées personnelles ne sont pas publiées. », qui pouvait se lire comme limité aux joueurs majeurs, devient :

  > Les coordonnées personnelles d'un joueur, majeur ou mineur, ne sont jamais publiées à ce titre.

- Fin de la même section, une phrase s'ajoute :

  > Le responsable d'un lieu, ou une personne visible sur une photo, peut demander un retrait par le même formulaire.

- « Cookies et mesure d'audience », le second paragraphe devient :

  > Les boutons de partage, les liens pour rejoindre une communauté et tous les liens vers d'autres sites (WhatsApp, Facebook, X, Telegram, Google Maps,
  > OpenStreetMap…) ne transmettent rien tant que vous ne les ouvrez pas. Ensuite, les règles de ces services s'appliquent. Dans un groupe, votre numéro ou votre profil peut être visible des autres membres.

**Engagements de la fédération, que le site ne peut pas garantir** : publier le contact d'un responsable avec son accord, et le retirer à sa demande ; ouvrir
chaque lien avant de le dater ; ne pas publier de photo où un mineur est reconnaissable ; ne pas référencer un groupe qui met des mineurs en danger ; traiter les liens signalés.

## 13. Données de démonstration

- **Lieux** : les dix de la maquette ; Cyber Akpakpa complet. Contacts inventés, e-mails en `.example`, et aucun contact ni homologation pour les lieux qui
  existent vraiment (Institut Français, Centre Songhaï, Palais…).
- **Communautés** : les cinq actuelles et celles de la maquette, sans doublon. L'accueil montre donc désormais les quatre plus grandes de cet ensemble. Les adresses de
  groupes sont visiblement fausses.
- **Associations** : les six actuelles, complétées ; une a deux teams, une n'en a aucune.
- **Tournois** : les existants, rattachés d'après leur texte de lieu ; les « Tekken Cotonou Monthly » à Tekken Cotonou. Les nombres sont ceux de la
  démonstration, pas ceux des maquettes (un seul tournoi accueilli à Cyber Akpakpa, et non 23).
- **Cas limites**, fictifs : un lieu sans photo, capacité ni contact ; une communauté nationale, une sans lien contrôlé, une à trois jeux ; un élément non publié
  de chaque sorte ; noms très longs.

## 14. Critères d'acceptation

**Liens et protection**
- [ ] Un lien sans date de contrôle est absent de toute réponse et de toute page, et son lien court répond 404 ; daté, il apparaît à la requête suivante.
- [ ] Autre domaine, `http`, sous-domaine trompeur (`t.me.exemple.com`), numéro (`t.me/+229…`), page qui renvoie ailleurs (`facebook.com/l.php`), port ou identifiants :
      refusés à l'écriture, et 404 si la base en contient.
- [ ] `/k/tkc/wa` et son QR redirigent vers le groupe ; l'adresse change, le même QR suit.
- [ ] Aucun nom de responsable ni membre de communauté dans l'API. Le contact d'un responsable de lieu n'est que dans la fiche de ce lieu, et
      seulement avec un accord daté.
- [ ] Un élément non publié est absent des listes, totaux, filtres, chiffres et pages liées ; fiche, état et lien court répondent 404.

**Annuaires**
- [ ] Recherche, chaque filtre, tri et pagination : seuls, cumulés, par simple adresse et sans JavaScript ; valeurs inconnues ignorées.
- [ ] Totaux de l'en-tête des communautés exacts ; aucun résultat, base vide et panne ont chacun leur message.

**Fiches**
- [ ] Chaque bloc vide, seul et avec les autres : aucun trou, aucun titre orphelin.
- [ ] « Itinéraire » a la bonne destination avec et sans coordonnées ; toutes les photos sont accessibles sans JavaScript et au clavier.
- [ ] Le panneau Partager d'une communauté change QR, adresse et téléchargement selon le choix ; celui des autres pages est inchangé.
- [ ] Brouillons et annulés n'apparaissent dans aucun nombre ni liste ; « Signaler un lien » préremplit la page, et un `page` externe est ignoré.

**Ensemble**
- [ ] Conforme aux captures à 375 et 1440 px pour ce qui est livré, § 4 compris ; aucun débordement à 768, 1024 et 1920 px, en français et en anglais.
- [ ] Les changements du § 10 sont visibles, et ces pages inchangées par ailleurs ; aucun lien mort. La confidentialité est en 0.4 dans les deux langues.
- [ ] `make poids` vert pour les six pages (type standard), plafonds inchangés.
- [ ] Aucune erreur d'accessibilité automatique (WCAG 2.1 A et AA) aux cinq largeurs ; chaque nouveau composant a sa fiche et sa démonstration.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 15. À fournir ou confirmer par le porteur avant la mise en ligne

Lieux, communautés et associations réels, avec photos dont les droits sont acquis ; accord des responsables de lieux ; critères de l'homologation ; qui contrôle les liens et
à quel rythme ; la transmission des liens signalés, que seule la commission de discipline lit ; relecture juridique du § 12 et traduction anglaise.

## 16. Laissé au constructeur

Découpage des composants (`c-join-links` du kit est une suggestion), réemploi de `c-tournament-list`, `c-team-directory`, `c-team-header`, `c-share-card` et
`c-community-card`, noms des champs et des paramètres d'adresse, forme exacte des réponses, extension du contrat des liens courts.

## 17. Organisation du travail

Mission devteam `lieux-communautes`, branche `feature/lieux-communautes`, partie de `develop`. Lots, contrats et table de contrôle : ajoutés ici après la validation.
