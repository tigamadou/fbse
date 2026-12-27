# Spec 3c : Lieux, communautés et associations

Statut : validée par le porteur le 2026-12-27.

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

- Même section, « Leur profil peut apparaître dans les moteurs de recherche. », qui se lirait alors comme incluant les mineurs, devient (accord du porteur
  du 2026-12-27) :

  > Le profil d'un joueur majeur peut apparaître dans les moteurs de recherche.

  En anglais : « The profile of an adult player may appear in search engines. »

- Fin de la même section, une phrase s'ajoute :

  > Le responsable d'un lieu, ou une personne visible sur une photo, peut demander un retrait par le même formulaire.

- « Cookies et mesure d'audience », le second paragraphe devient :

  > Les boutons de partage, les liens pour rejoindre une communauté et tous les liens vers d'autres sites (WhatsApp, Facebook, X, Telegram, Google Maps,
  > OpenStreetMap…) ne transmettent rien tant que vous ne les ouvrez pas. Ensuite, les règles de ces services s'appliquent. Dans un groupe, votre numéro ou votre profil peut être visible des autres membres.

**Engagements de la fédération, que le site ne peut pas garantir** : publier le contact d'un responsable avec son accord, et le retirer à sa demande ; ouvrir
chaque lien avant de le dater ; ne pas publier de photo où un mineur est reconnaissable ; ne pas référencer un groupe qui met des mineurs en danger ; traiter les liens signalés.

## 13. Données de démonstration

- **Lieux** : les dix de la maquette et assez de lieux fictifs pour dépasser une page de 12 ; Cyber Akpakpa complet. Contacts inventés, e-mails en `.example`, et aucun contact ni homologation pour les lieux qui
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

Mission devteam `lieux-communautes`, branche `feature/lieux-communautes`, partie de `develop`. Plans :
[docs/superpowers/plans/lieux-communautes/](../plans/lieux-communautes/README.md). Quatorze lots.

```
1-liens-externes ─┬─ 3-communautes-modeles ─┐
2-lieux-modeles ──┘                         ├─ 6-base-api ─┬─ 11-pages-lieux (et 8) ───────────┐
4-associations-modeles ─────────────────────┤              ├─ 12-pages-communautes (et 7, 9) ──┼─ 14-ouverture
1 ── 5-contact · 7-partage ─────────────────┘              └─ 13-pages-associations ───────────┤
8-lieux-composants · 9-communautes-composants · 10-confidentialite ───────────┘
```

Les lots 1, 2, 4, 8, 9 et 10 démarrent ensemble.

### Lots

Chemins relatifs à `apps/web/` sauf mention `api:` (`apps/api/apps/`). Tout lot possède aussi, pour chacun de ses **nouveaux** composants `c-x` : son dossier
`src/composants/<X>/`, sa démonstration `src/app/[langue]/(demo)/demo/composants/c-x/`, son test `e2e/tests/demo/c-x.spec.ts` et sa fiche
`docs/composants/c-x.md` (racine du dépôt).

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-liens-externes` | | complet | Formes d'adresses admises, contrat des services, lecture et redirection à trois parties | `api:liens/**`, `apps/api/openapi.yaml`, `src/api/schema.d.ts`, `e2e/tests/liens.spec.ts` |
| `2-lieux-modeles` | | api | App `lieux` : modèle, photos, service, lien `l`, les lieux de démonstration | `api:lieux/**` |
| `3-communautes-modeles` | 1, 2 | api | Communauté enrichie, liens de jonction, lien `k`, lecture ; tournois rattachés et leur lecture ; accueil et jeux adaptés sans changer leur réponse | `api:communautes/**`, `api:tournois/**`, `api:accueil/**`, `api:jeux/**`, `api:chiffres/tests/**` |
| `4-associations-modeles` | | api | Association enrichie, service, lecture ; club d'une team selon la publication | `api:associations/**`, `api:teams/**` |
| `5-contact` | 1 | complet | Objet « référencement », page préremplie d'un signalement | `api:contact/**`, `apps/api/openapi.yaml`, `src/api/{schema.d,contact,contact.test}.ts`, `src/composants/ContactForm/**`, `src/app/[langue]/(site)/contact/**`, `src/i18n/dictionnaires/contact.*`, `e2e/tests/contact.spec.ts`, `docs/composants/c-contact-form.md` |
| `6-base-api` | 3, 4, 5, 7 | complet | Routes et états des trois sujets, lecture des lieux, démonstration enrichie des communautés, chiffre « lieux », champs ajoutés ailleurs, clé `associations`, registre des fiches, fichiers générés | `api:{lieux,communautes,associations,tournois,teams,accueil,jeux,chiffres,federation}/**`, `apps/api/openapi.yaml`, `src/api/{schema.d,accueil,contenus,fiche-jeu,fiche-team,presentation}*.ts`, `src/fiches/**`, `src/config/**`, `src/composants/CommunityCard/**` et sa démonstration, `src/i18n/dictionnaires/{accueil,federation,habillage,cartes}.*`, `src/composants/TeamHeader/TeamHeader.test.tsx`, démonstration `c-team-header/page.tsx` (`slug` des clubs), `src/proxy.test.ts`, `docs/composants/c-community-card.md`, `src/app/[langue]/(site)/{page.test,page-sections}.tsx`, `src/app/[langue]/(site)/federation/**`, tests des pages `jeux/[slug]` et `teams/[slug]` (jeux d'essai seulement), `e2e/tests/{accueil,federation,jeu}.spec.ts` |
| `7-partage` | 1 | complet | Choix de la plateforme dans le panneau, plein écran et fichiers QR à trois parties, textes `l` et `k` | `src/composants/{SharePanel,ShareCard}/**`, leurs démonstrations, tests `e2e/tests/demo/` et fiches, `src/api/liens*.ts`, `src/app/qr/**`, `src/app/[langue]/(nu)/qr/**`, `src/i18n/dictionnaires/partage.*`, `src/proxy*.ts`, `e2e/tests/{partage,qr}.spec.ts` |
| `8-lieux-composants` | | complet | `c-venue-directory`, `c-venue-header`, `c-venue-gallery`, `c-venue-specs`, `c-venue-contact` ; types et textes | `src/api/lieux*.ts`, `src/i18n/dictionnaires/lieux.*`, `src/styles/**` |
| `9-communautes-composants` | | complet | `c-community-directory` (carte, icône QR et sa modale), `c-community-header`, `c-join-links` ; types et textes | `src/api/communautes*.ts`, `src/i18n/dictionnaires/communautes.*` |
| `10-confidentialite` | | complet | Version 0.4 du § 12 | `api:legal/**`, `e2e/tests/legal.spec.ts` |
| `11-pages-lieux` | 6, 8 | complet | Annuaire et fiche d'un lieu | `src/app/[langue]/(site)/lieux/**`, fichiers et composants du lot 8 sauf `src/styles/**`, `e2e/tests/{lieux,lieu}.spec.ts`, `poids/{lieux,lieu}.json` |
| `12-pages-communautes` | 6, 7, 9 | complet | Annuaire et fiche d'une communauté | `src/app/[langue]/(site)/communautes/**`, fichiers et composants du lot 9, `e2e/tests/{communautes,communaute}.spec.ts`, `poids/{communautes,communaute}.json` |
| `13-pages-associations` | 6 | complet | `c-association-directory`, `c-association-header`, `c-club-teams`, annuaire et fiche ; club d'une team cliquable | `src/app/[langue]/(site)/associations/**`, `src/api/associations*.ts`, `src/i18n/dictionnaires/{associations,fiche-team}.*`, `src/composants/TeamHeader/**`, sa démonstration, son test `e2e/tests/demo/` et sa fiche, `e2e/tests/{associations,association}.spec.ts`, `poids/{associations,association}.json` |
| `14-ouverture` | 1 à 13 | complet | Pages ouvertes au registre et au menu, liens de l'accueil, des jeux et des teams, parcours d'ensemble | `src/config/**`, `src/fiches/**`, `src/proxy.test.ts`, `src/composants/{SiteHeader,SiteFooter,Introuvable,LogoRow,CommunityCard,CommunityList}/**`, `src/i18n/dictionnaires/{habillage,erreurs,accueil,fiche-jeu}.*`, `src/app/[langue]/(site)/{page,page.test,page-sections}.tsx`, `src/app/[langue]/(site)/page.scss`, `src/app/[langue]/(site)/{jeux,teams,lieux,communautes,associations}/**`, `src/styles/**`, composants des lots 8, 9 et 13, `e2e/outils/adresses.json`, `e2e/tests/*.spec.ts`, `docs/superpowers/specs/README.md` |

### Contrats entre lots

Noms et signatures fixés : un lot ne les change pas sans arbitrage.

```python
# 1 : apps/liens/externes.py
class Service(models.TextChoices): ...   # wa WhatsApp, dc Discord, tg Telegram, fb Facebook, tt TikTok, ig Instagram
class AdresseRefusee(ValueError): ...
def normaliser(service: str, adresse: str) -> str: ...      # adresse reconstruite selon le § 6 ; sinon AdresseRefusee
# 1 : apps/liens/contrat.py ; facultatif dans le liens.py d'une app, absent : aucun service
def joindre(cible: str, service: str) -> str | None: ...    # adresse enregistrée du lien publié ; None sinon. liens la normalise encore avant de rediriger
# 1 : le fournisseur de démonstration « d » a un joindre, en local seulement : les lots 1 et 7 s'en servent pour leurs tests

# 2 : apps/lieux/models.py : Lieu, PhotoDeLieu (related_name « photos », ordonnée) ; Lieu.Equipement :
#     pc, consoles, ecrans-144, sticks-arcade, videoprojecteur, scene, diffusion, climatisation, secours-electrique
# 2 : apps/lieux/lecture.py    def publies() -> QuerySet[Lieu]
# 2 : apps/lieux/services.py   def enregistrer_lieu(donnees: DonneesLieu, lieu: Lieu | None = None) -> Lieu   # photos et lien « l » compris
# 3 : apps/communautes/models.py : Communaute (jeux ordonnés comme Team.jeux, lieu_habituel) ; LienDeJonction(communaute, service, adresse,
#     precision_fr, precision_en, controle_le: date | None, ordre), related_name « liens »
# 3 : apps/communautes/lecture.py  def publiees() ; def liens_publies()  # Prefetch : contrôlés, dans l'ordre, to_attr « liens_controles »
# 3 : apps/communautes/services.py def enregistrer_communaute(donnees: DonneesCommunaute, communaute=None) -> Communaute   # liens et lien « k » compris
# 3 : apps/tournois/models.py : Tournoi.lieu_accueil et Tournoi.communaute, FK facultatives, PROTECT, related_name « tournois »
# 3 : apps/tournois/lecture.py : ORGANISES, ANNONCES (repris par accueil et jeux) ;
#     Rattaches(nombre, a_venir, passes) ; def rattaches(tournois: QuerySet[Tournoi]) -> Rattaches ; def nombre_organises() -> Count
# 4 : apps/associations/lecture.py def publiees() ; def lire_annuaire(...) ; def lire_fiche(slug) -> ... | None
# 4 : apps/associations/services.py def enregistrer_association(donnees: DonneesAssociation, association=None) -> Association
```

```ts
// 1 : GET /api/v1/liens/{prefixe}/{code}/{service}?langue=   service : deux lettres, casse ignorée
//     LienCourt & { service: { cle: string; nom: string } } ; adresse_courte à trois parties ; surtitre : nom du service ; page : celle de la fiche
// 6 : JeuCite, TeamCitee, DepartementCite, ImageServie, TournoiAnnonce, TournoiPasse : types existants
type Page = { base: number; total: number; page: number; par_page: number };          // sens de la 3b
type Rattaches = { nombre: number; a_venir: TournoiAnnonce[]; passes: TournoiPasse[] };
type LienCree = { prefixe: string; code: string };

// 6 : GET /api/v1/lieux?q=&departement=&ville=&capacite=&equipement=&tri=&page=&langue=      (capacite : 50 | 100 | 300 | 1000 ; tri : nom, sinon tournois)
type AnnuaireLieux = Page & { departements: number; lieux: LigneLieu[];               // departements : couverts, sans filtre
  filtres: { departements: DepartementCite[]; villes: string[]; equipements: string[] } };
type LigneLieu = { slug: string; nom: string; ville: string; departement: DepartementCite; capacite: number | null; postes: number | null;
  tournois: number; photo: PhotoDeLieu | null };
type PhotoDeLieu = { image: ImageServie; description: string; langue: Langue };
// 6 : GET /api/v1/lieux/{slug}?langue=   textes absents : chaîne vide ; langue : celle servie pour tous les textes
type FicheLieu = Omit<LigneLieu, 'tournois' | 'photo'> & { adresse: string; latitude: number | null; longitude: number | null; homologue: boolean;
  detail_postes: string; equipements: string[]; precision_equipements: string; connexion: string; accessibilite: string; horaires: string;
  langue: Langue; photos: PhotoDeLieu[]; responsable: { nom: string; telephone: string; courriel: string } | null; accueille_tournois: boolean;
  tournois: Rattaches; lien: LienCree };

// 6 : GET /api/v1/communautes?q=&jeu=&ville=&departement=&type=&tri=&page=           (tri : nom, sinon membres)
type AnnuaireCommunautes = Page & { membres: number; departements: number; communautes: LigneCommunaute[];   // membres, departements : sans filtre
  filtres: { jeux: JeuCite[]; villes: string[]; departements: DepartementCite[] } };
type TypeCommunaute = 'joueurs' | 'feminine' | 'scolaire';
type LigneCommunaute = { slug: string; nom: string; sigle: string; jeux: JeuCite[]; ville: string | null; departement: DepartementCite | null;
  type: TypeCommunaute; membres: number; plateformes: { service: string; nom: string }[]; lien: LienCree };   // plateformes : liens publiés, dans l'ordre
// 6 : GET /api/v1/communautes/{slug}?langue=
type FicheCommunaute = Omit<LigneCommunaute, 'plateformes'> & { image: ImageServie | null; presentation: string; langue: Langue;
  creation: number | null; lieu: { slug: string; nom: string } | null;
  liens: { service: string; nom: string; precision: string; controle: string }[];     // controle : AAAA-MM-JJ ; jamais l'adresse du groupe
  tournois: Rattaches; similaires: LigneCommunaute[] };

// 6 : GET /api/v1/associations?q=&departement=&ville=&jeu=&page=   et   /associations/{slug}?langue=
type AnnuaireAssociations = Page & { departements: number; associations: LigneAssociation[];
  filtres: { departements: DepartementCite[]; villes: string[]; jeux: JeuCite[] } };
type LigneAssociation = { slug: string; nom: string; sigle: string; logo: ImageServie | null; ville: string; departement: DepartementCite; teams: number };
type FicheAssociation = Omit<LigneAssociation, 'teams'> & { presentation: string; langue: Langue; telephone: string; courriel: string; site: string;
  teams: (TeamCitee & { logo: ImageServie | null; ville: string; membres: number; jeux: JeuCite[] })[] };

// 6 : ajoutés ailleurs. FicheTeam.club : { slug, nom, sigle } | null
//     Accueil.communautes[] : jeu devient jeux: string[] (noms courts), ville: string | null, plateformes : noms des liens publiés
// 6 : ClePage « associations » (disponible: false), rubrique « base », dernière du pied ; six entrées dans src/fiches/registre.ts

// 7
export async function lireLienService(prefixe: string, code: string, service: string, langue: Langue): Promise<LectureLien>;
export function SharePanel(p: { lien: LienCourt; langue: Langue; declencheur?: 'bouton' | 'compact';
  services?: { service: string; nom: string }[] }): ReactNode;                         // absent ou vide : panneau actuel, inchangé
// 7 : /qr/{prefixe}/{code}/{service} et /qr/{prefixe}/{code}/{service}.{svg,png}

// 8 ; Liste et Adresse : types de la 3b (src/api/annuaires.ts). Les en-têtes portent le h1 ; aucun titre de bloc ailleurs : il est à la page
export function VenueDirectory(p: { langue: Langue; lieux: LigneLieu[]; adresse: Adresse }): ReactNode;
export function VenueHeader(p: { lieu: FicheLieu; langue: Langue; partage: ReactNode }): ReactNode;           // « Itinéraire » compris
export function VenueGallery(p: { photos: PhotoDeLieu[]; langue: Langue }): ReactNode;
export function VenueSpecs(p: { lieu: FicheLieu; langue: Langue }): ReactNode;
export function aDesCaracteristiques(lieu: FicheLieu): boolean;                       // faux : la page n'écrit pas le titre du bloc
export function VenueContact(p: { responsable: NonNullable<FicheLieu['responsable']>; langue: Langue }): ReactNode;
// 9 ; partage : le SharePanel posé par la page, null sans lien lu
export function CommunityDirectory(p: { langue: Langue; communautes: LigneCommunaute[]; adresse: Adresse;
  niveau?: 2 | 3 }): ReactNode;                                                          // titres des cartes ; 3 dans les similaires
export function CommunityHeader(p: { communaute: FicheCommunaute; langue: Langue; adresseLieu: Adresse; rejoindre: ReactNode }): ReactNode;
export function JoinLinks(p: { communaute: FicheCommunaute; langue: Langue; partage: ReactNode; signaler?: string }): ReactNode;
// 13 ; TeamHeader gagne adresseClub?: Adresse
export function AssociationDirectory(p: { langue: Langue; associations: LigneAssociation[]; adresse: Adresse }): ReactNode;
export function AssociationHeader(p: { association: FicheAssociation; langue: Langue }): ReactNode;
export function ClubTeams(p: { teams: FicheAssociation['teams']; langue: Langue; adresse: Adresse }): ReactNode;
// 11, 12, 13 : lireAnnuaire… et lireFiche… dans src/api/{lieux,communautes,associations}.ts, mêmes états qu'en 3b
```

Paramètres d'adresse du site : ceux de l'API. Tant que le lot 14 n'a pas ouvert les pages, `adresseDisponible` rend `undefined` : les lots 11 à 13
construisent leurs propres adresses avec `localiser`, et ne montrent aucun lien vers les pages des autres.

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 5, 6 | Fichiers générés | Un seul lot actif à la fois : 1, puis 5, puis 6 ; aucun autre ne régénère |
| 1 | 3, 7 | `normaliser`, `joindre`, route à trois parties | Successifs |
| 2 | 3, 6 | `Lieu`, `publies`, service, démonstration | Successifs ; le 6 ajoute la lecture de l'annuaire et de la fiche |
| 3 | 4 | `accueil/**` au 3, `teams/**` au 4 | Aucun fichier commun ; le filtre « publiée » des associations de l'accueil et une association de démonstration non publiée viennent au 6 |
| 3 | 6 | `accueil`, `jeux`, `communautes`, `tournois` | Successifs ; le 3 garde les cinq communautés et la forme des réponses, le 6 enrichit et change la forme |
| 6 | 8, 9 | Types des lieux et des communautés | Écrits à la main d'après ce contrat ; les 11 et 12 prouvent qu'ils correspondent au schéma |
| 6 | 13, 14 | `TeamHeader.test`, `CommunityCard`, `page-sections`, `src/config`, `src/fiches`, `habillage.*` | Successifs |
| 7 | 6 | `src/proxy.test.ts` | Successifs : le 6 y remplace `/lieux`, qui devient une fiche, par `/tournois` |
| 7 | 9 | `SharePanel` | Le 9 le reçoit par `partage` ; sa modale montre `/qr/k/<code>/<service>.svg`, chargé à l'ouverture |
| 7 | 12 | `SharePanel.services` | Successifs |
| 8 | 9 | `src/styles/**` | Au 8 seul ; un token manquant ailleurs se signale |
| 8, 9 | 11, 12 | Composants, types, textes | Successifs ; retouchés seulement pour un défaut vu sur les vraies pages |
| 11, 12, 13 | 14 | Pages, `e2e/tests` | Successifs ; le 14 y ajoute les liens entre pages |
| 5 | 9, 12 | `/contact?objet=…&page=…` | Adresse fixée aux § 6 et 10 |
| 10 | 14 | Documents légaux | Aucun fichier commun |

### Arbitrages

Rendus à la relecture croisée des plans, le 2026-12-27 :

- **Dates effacées** : quand l'adresse d'un lien change, la date reçue dans la même écriture est ignorée ; le contrôle est une seconde écriture. Pour un
  lieu, une date d'accord différente de l'ancienne vaut nouvel accord. La 6b suit ces deux règles.
- **Responsable** : `null` sans accord daté, ou si ses trois champs sont vides.
- **Filtres** : départements, les douze ; équipements, les neuf ; jeux, les actifs ; villes, celles des éléments publiés.
- **Tri** : l'API n'a que `tri` ; la page passe `sens` au seul composant des filtres.
- **En-tête filtré** : il devient « n résultats », comme en 3b. **Zéro** : places, postes, tournois, membres et teams à zéro ne s'affichent pas.
- **Bouton « Partager »** : même libellé partout, sans « · QR ».
- **`/k/tkc/wa`** : la redirection et le QR se prouvent au lot 12, puis au parcours du lot 14.
- **Types** `Page`, `Rattaches` et `LienCree` : redéclarés par les lots 8, 9 et 13, qui ne partagent aucun fichier.
- **Base vide et panne** : prouvées en test unitaire ; la panne aussi à la main, API du lot arrêtée. **Pagination** des communautés et des lieux : aussi
  dans le navigateur ; celle des six associations, en test de page.
- **Lot 6 non scindé** : ses deux moitiés se suivraient, à cause des fichiers générés.
- **Tests navigateur en CI** (arbitrage du lead dev, #381, à soumettre au porteur) : répartis en douze jobs ; le délai de 20 minutes par job est inchangé.

Rendus au découpage :


- **Tests navigateur complets** : laissés à la CI de chaque PR ; en local, chaque lot joue les fichiers qu'il touche. Aucun test ne suit une redirection
  externe : il lit `Location`.
- **Pages avant ouverture** : accessibles par leur adresse sur la branche de la mission, sans aucun lien vers elles ; le lot 14 ouvre les trois ensemble.
