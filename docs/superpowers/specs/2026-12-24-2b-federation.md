# Spec 2b : Fédération

Statut : à valider par le porteur.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), qui fait foi pour l'architecture, et
s'appuie sur les [Fondations](2026-12-23-1-fondations.md) et la [spec 2a](2026-12-23-2a-accueil-actualites.md). Fiche du
kit : [L4](../../kit/lots/L4-federation.md). Les choix marqués **[décidé]** viennent du porteur ; les autres sont des
propositions à corriger à la relecture.

## 1. But

Montrer que la fédération est réelle, organisée et joignable. Un joueur, un parent, un journaliste ou un partenaire
trouve qui dirige, quels textes s'appliquent, qui représente le Bénin, et sait comment écrire.

**Réussi si** : un texte officiel se trouve et se télécharge en moins d'une minute sur un téléphone ; la méthode de
sélection d'une équipe nationale se lit sans chercher ; un message envoyé n'est jamais perdu et son auteur le sait.

**Échec même si tout fonctionne** : le contenu d'un signalement lisible par qui ne devrait pas ; un mineur identifiable
sans accord ; des informations institutionnelles inventées qui passent pour vraies ; des pages introuvables depuis le
site.

## 2. Périmètre

**Dedans** : sept pages (présentation, bureau et organisation, textes officiels, équipes nationales, fiche d'une
sélection, partenaires, contact), lien court `/s/…`, API de lecture, réception des messages de contact, tâches
périodiques, données de démonstration.

**Dehors**

| Sujet | Où |
|---|---|
| Écrans de saisie de ces contenus, réglage des destinataires | 6a |
| Lecture et traitement des messages et signalements, file « À traiter » | 6b |
| Page « Politique de confidentialité » et autres pages légales | 2c |
| Profils des joueurs, rang et nombre de sélections calculés | 3b, 4c |
| Carte interactive (OpenStreetMap) | 3c |
| Accord parental | 5a |
| Pièce jointe dans le formulaire, suivi d'une demande par son auteur | hors v1 |

## 3. Approches étudiées

### Destination des messages de contact

| Approche | Compromis | Choix |
|---|---|---|
| E-mail seul | Simple, rien n'est gardé ; un message perdu l'est pour de bon et les signalements circulent par e-mail | Écartée |
| **Enregistrement et e-mail** | Rien ne se perd, 6b pourra tout afficher ; impose une durée de conservation | **Retenue [décidé]** |

### Contenus modifiables dans l'administration

| Approche | Compromis | Choix |
|---|---|---|
| Tout dans le code | Un développeur pour changer un membre du bureau | Écartée |
| Tout en base | Plus d'écrans en 6a, mise en page à protéger des textes trop longs | Écartée |
| **Les listes en base, les textes de fond dans le code** | Les textes de fond demandent une intervention dans le code | **Retenue [décidé]** |

**En base** : bureau, commissions, ligues, dates clés, documents, sélections, échéances, palmarès, partenaires,
questions fréquentes, coordonnées. **Dans les dictionnaires du site** : mission, citation du président, affiliation,
tutelle, introductions des pages.

## 4. Quand les sources se contredisent

L'ordre de priorité du § 3 des Fondations s'applique, après ce tableau.

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Titres | Geist en minuscules sur ces pages | Rajdhani en capitales, comme décidé aux Fondations |
| Accès aux pages | Sélections et partenaires n'ont de lien ni dans l'en-tête ni dans le pied de page ; sur ordinateur, la présentation n'en a aucun | La présentation porte à toutes les largeurs la liste de liens dessinée en mobile (écran 22b), complétée : bureau, textes, affiliation et tutelle (ancre de la page), équipes nationales, partenaires, contact |
| Contenu mobile | Les écrans mobiles omettent des sections : commissions, staff, calendrier, palmarès, filtre par catégorie, descriptions des partenaires, QR du contact, affiliation, implantation | Tout le contenu est affiché à toutes les largeurs, sous les sections dessinées ; seule la carte du Bénin est réservée aux grands écrans |
| Chiffre « lieux » | « lieux homologués » ici, « lieux partenaires » sur l'accueil, même valeur | « lieux partenaires » ; l'homologation arrive avec la spec 3c |
| Citation du président | Deux textes, un par largeur | Celui de l'écran 22a partout |
| Bureau | « 9 membres élus » mais six dessinés | Le nombre est celui des membres enregistrés |
| « sur les six titres officiels » | Nombre écrit en dur | « sur tous les titres officiels » |
| Dates | « 14.03.2025 » ici, « 14 mars 2025 » ailleurs | Formats communs des Fondations |
| Filtres des équipes nationales | Boutons | Des liens, comme les catégories d'actualités |
| Équipe de cinq joueurs | « 5 joueurs » dans la liste, « 4 joueurs · 1 remplaçant » sur la fiche | Les deux sont justes : total dans la liste, détail sur la fiche |
| Bouton WhatsApp | Aucun numéro donné | Masqué tant qu'aucun numéro n'est enregistré |
| Carte du siège | Emplacement vide | Pas d'image ; lien « Voir sur la carte » vers OpenStreetMap, jusqu'à la spec 3c |
| Politique de confidentialité | Lien vers une page de la spec 2c | Texte sans lien tant que le registre ne la déclare pas disponible |

## 5. Présentation (`/federation`)

Écrans 22a et 22b. Sections : en-tête au sigle (une seule fois), mission et citation, histoire et dates clés
(`c-timeline`), chiffres, affiliation internationale, tutelle, implantation, liens vers les autres pages.

- **Dates clés** : date au mois près, titre, texte. Dans l'ordre du temps ; la dernière porte la pastille pleine.
- **Chiffres** : joueurs, teams, tournois, lieux viennent des chiffres clés de la spec 2a. S'y ajoute « départements » :
  nombre de départements dotés d'une ligue, active ou en création, sur douze. Un chiffre absent ou nul est masqué.
- **Implantation** : liste des douze départements avec leur état, et carte du Bénin en tracé SVG servie avec la page, ligues
  actives en anthracite. La phrase d'introduction compte les ligues actives. La carte double la liste : elle est
  décorative pour les lecteurs d'écran. Sur mobile, la liste seule.
- **Contours** : tirés d'une source libre compatible avec un dépôt public, simplifiés, source et licence citées dans
  `design/img/CREDITS.md` ou à côté du fichier, et sur la page si la licence l'exige.
- **Logos** d'affiliation et armoiries : aucun fichier fourni ; le nom est écrit à la place.

## 6. Bureau et organisation (`/federation/bureau`)

Écrans 23a et 23b : organigramme (`c-org-chart`), membres (`c-member-card`), commissions, ligues.

| Contenu | Champs |
|---|---|
| Membre | Nom, fonction et présentation (français, anglais), photo facultative, ordre |
| Commission | Nom, rôle court, description (français, anglais), présidence, nombre de membres, ordre |
| Ligue | Département (liste fixe des douze), état (active, en création), nom du responsable, rôle (président ou correspondant) |

- **Mandat** : « 2025–2029 », enregistré avec les coordonnées de la fédération (§ 10).
- **Organigramme** : assemblée générale, bureau, puis les commissions et les ligues ; c'est une liste imbriquée pour les
  lecteurs d'écran, avec des traits décoratifs.
- Sans photo : fond neutre. Une section vide est masquée, l'organigramme n'affiche que ce qui existe.

## 7. Textes officiels (`/federation/textes`)

Écrans 24a et 24b (`c-document-list`).

| Champ | Règle |
|---|---|
| Famille | Statuts, Règlement intérieur, Règlement sportif et annexes, Règlement disciplinaire, Politiques, Assemblées générales ; liste fixe |
| Titre | Français obligatoire, anglais facultatif |
| Version | Facultative ; masquée si vide |
| Date d'adoption | Obligatoire |
| Fichier | PDF ou XLSX, 20 Mo au plus ; contenu réel vérifié, macros refusées |
| Langue du fichier | Français par défaut ; indiquée sous `/en` |
| Publié | Un document non publié n'apparaît nulle part |

- **Une seule version en ligne** par texte. Remplacer un fichier crée une nouvelle adresse ; l'ancienne ne répond plus.
- **Affichage** : groupé par famille dans l'ordre ci-dessus, puis par ordre choisi et date récente. Le compteur
  d'une famille ne change pas avec la recherche ; le total en tête suit filtre et recherche.
- **Filtre** `?famille=` et **recherche** `?q=` dans le titre : mêmes règles qu'en 2a (liens, sans accents ni casse, 100
  caractères, sans JavaScript, valeur inconnue ignorée). Aucun résultat : `c-empty-state`.
- **Téléchargement** : lien direct vers le stockage public, qui **force le téléchargement** sous un nom lisible
  (`fbse-statuts-v2-0.pdf`). Un PDF ouvert dans l'onglet risque d'être bloqué par la protection du proxy sur `/media/`
  (`docker/Caddyfile`), qui n'est pas affaiblie : à prouver tôt par un test navigateur. Format et taille sont écrits dans
  le lien pour les lecteurs d'écran.
- Pas de pagination : quelques dizaines de textes au plus.

## 8. Équipes nationales

### Données

| Contenu | Champs |
|---|---|
| Sélection | Jeu, catégorie (Open, Féminin, Jeunes), saison, photo facultative, méthode, état (brouillon, publiée, retirée), slug, code court |
| Effectif | Joueur, titulaire ou remplaçant, capitaine, nombre de sélections, rang national, ordre |
| Staff | Nom, rôle (français, anglais), ordre |
| Méthode | Phrase d'accroche et une à cinq étapes (titre, texte), en français et en anglais |
| Échéance | Nom, lieu (français, anglais), date de début, précision (jour ou mois), type (compétition ou préparation), sélections concernées |
| Résultat | Rang, nom de la compétition, date au mois près, sélection, joueur facultatif |

- Une seule sélection par jeu et catégorie ; la saison est un champ, l'adresse reste donc stable :
  `/selections/tekken-8-open`. Slug figé à la première publication.
- **Joueur** : modèle minimal (pseudo, slug, photo facultative) dans une app `joueurs`, que la spec 3b enrichira. **Le nom
  civil n'y figure pas.**
- Rang et nombre de sélections sont saisis, jusqu'à leur calcul par la spec 4c. Vides : masqués.
- **Mineurs** : jusqu'à ce que la spec 5a gère l'accord du responsable légal, un joueur est traité comme mineur s'il est
  marqué ainsi (marqueur interne du modèle `Joueur`, sans date de naissance, jamais publié) ou s'il figure dans une
  sélection Jeunes. Alors :
  - la fiche ne montre que **son pseudo et titulaire ou remplaçant** : ni photo, ni rang, ni nombre de sélections, ni
    capitanat ;
  - un résultat est attribué à la sélection, jamais au joueur ;
  - la photo d'équipe de sa sélection est retenue ;
  - c'est l'API qui retient ces informations, même enregistrées ; le site ne les reçoit pas.

### Liste (`/selections`)

Écrans 25a et 25b : bandeau au sigle, filtres par jeu (jeux actifs) et par catégorie, cartes (`c-selection-card`),
palmarès international, prochaines compétitions.

- Filtres `?jeu=` (code du jeu) et `?categorie=`, combinables, en liens. Ils n'agissent que sur les cartes. Aucun résultat : texte de la
  maquette.
- Ordre des cartes : ordre des jeux, puis Open, Féminin, Jeunes. Prochaine échéance : la première compétition à venir ;
  absente, la ligne disparaît.
- Palmarès : les huit résultats les plus récents. Prochaines compétitions : les six premières à venir, sans les
  préparations. Une échéance au mois près reste à venir jusqu'à la fin du mois.
- Les trois premiers rangs portent un liseré métal et leur chiffre, jamais la couleur seule.

### Fiche (`/selections/<slug>`)

Écrans 26a et 26b : photo, titre, saison, effectif, prochaine échéance, partage, staff, calendrier, palmarès, méthode
(`c-method-block`, encadrée et bien visible).

- Calendrier : échéances à venir, préparations comprises. Palmarès : tous les résultats de la sélection.
- **Joueurs sans lien** jusqu'à la spec 3b ; le registre décide, comme pour les cartes de l'accueil.
- **Lien court** : préfixe `s`, code choisi (`tk8`) ou tiré au sort à la première publication. Panneau : « Partager la
  sélection » ; QR : « Scannez pour voir la sélection ». Aperçu de partage comme pour un article.
- Brouillon : 404. Retirée après publication : 410. Mécanisme des fiches de la spec 2a.

## 9. Partenaires (`/partenaires`)

Écrans 27a et 27b (`c-partner-grid`). Le modèle de la spec 2a gagne un **niveau** (Tutelle et institutions, Fédérations
internationales, Partenaires officiels, Partenaires locaux) et une **description courte** (français, anglais).

- Groupés par niveau dans cet ordre, puis par ordre choisi ; un niveau vide est masqué.
- Logo en niveaux de gris, en couleur au survol et au focus ; sans logo, le nom. « Site officiel » seulement si un lien existe.
- Les partenaires déjà enregistrés passent au niveau « Partenaires officiels ». L'accueil les montre toujours tous, dans
  l'ordre choisi : rien n'y change.
- « Devenir partenaire » mène à `/contact?objet=partenariat`.

## 10. Contact (`/contact`)

Écrans 28a et 28b : formulaire, coordonnées, QR, questions fréquentes (`c-accordion`).

**Coordonnées** : un seul enregistrement (siège, e-mail, téléphone, WhatsApp facultatif, horaires, position du siège,
mandat). Un champ vide masque sa ligne ou son bouton. Les réseaux sociaux restent ceux du pied de page.
**Questions** : question et réponse en français et en anglais, ordre, publiée ou non ; texte simple. Les réponses
de démonstration ne promettent aucune fonction absente du site.
**QR** : celui de la page `/contact` elle-même, avec téléchargement, sans lien court.

### Formulaire

| Champ | Règle |
|---|---|
| Objet | Question générale, Presse, Partenariat, Affiliation d'une association, Organisation d'un tournoi, Signalement. Préremplissable par `?objet=` |
| Média | Objet Presse seulement ; obligatoire, 120 caractères |
| Page ou profil concerné | Objet Signalement seulement ; facultatif, 300 caractères, texte jamais transformé en lien |
| Nom, e-mail | Obligatoires ; 120 et 254 caractères |
| Message | 20 à 2 000 caractères, compteur |
| Accord | Case obligatoire ; sa date est enregistrée |

- **Affiliation** est ajoutée à la maquette : le bouton « Affilier mon association » de l'accueil y mène avec cet objet.
- **Signalement** : mention de la commission de discipline et du caractère confidentiel, et numéro d'appel 138 si un mineur est
  en danger. Ce numéro vient de la maquette : **le porteur le vérifie avant la mise en ligne**.
- **Champs conditionnels sans JavaScript** : les deux champs sont affichés avec l'objet qui les concerne écrit dans leur
  libellé ; un champ hors objet est ignoré par le serveur.
- Validation côté serveur Django, seule à faire foi ; le formulaire Next relaie, garde la saisie et affiche les
  erreurs par champ (`c-form`).
- **Succès** : référence, adresse saisie, délai de cinq jours ouvrés.
- **Panne pendant l'envoi** : la saisie est conservée et un message invite à réessayer ou à écrire à une **adresse de
  secours**, inscrite dans la configuration du site puisque la base est injoignable. Jamais de succès sans enregistrement.
  Le proxy de Next lit aujourd'hui l'état d'une page avant toute requête : il doit laisser passer l'envoi du formulaire,
  sinon la saisie serait remplacée par la page 503.

### Après l'envoi

1. Le message est enregistré avec une **référence** non devinable, `FBSE-2612-K7M3PQ` : année, mois, six caractères sans
   ambiguïté. Un numéro qui se suit révélerait le nombre de demandes.
2. **E-mail à la fédération**, à l'adresse de l'objet, sinon à l'adresse par défaut. Il contient le message et permet de
   répondre directement à l'auteur. **Pour un signalement, il ne contient que la référence et la date** : ni nom, ni
   adresse, ni contenu.
3. **Accusé de réception** à l'auteur : référence et délai. Il ne recopie pas le message et, pour un signalement, n'emploie
   pas le mot : sa boîte peut être partagée.

- **Destinataires** : une table objet → adresse, chargée par les données de démonstration, puis réglée en 6a.
- **Avant 6b**, le contenu d'un signalement n'est lisible sur aucun écran. Rien n'étant en ligne avant la spec 8,
  c'est sans conséquence ; **6b est donc obligatoire avant la mise en ligne**.
- **Conservation** : suppression automatique 12 mois après la réception, 24 mois pour un signalement ; 6b dira quoi faire
  d'un signalement encore ouvert à cette date. Les lignes correspondantes du journal
  des e-mails, qui contiennent l'adresse de l'auteur, sont supprimées en même temps.
- **Abus** : cinq envois par heure et par adresse IP, trois par heure et par adresse e-mail ; au-delà, un message clair (429).
  L'adresse IP sert au compteur en cache, jamais enregistrée en base. Un champ piège invisible : rempli, le visiteur voit un succès et rien
  n'est enregistré ni envoyé. Ni CAPTCHA, ni service externe.
- L'adresse IP du visiteur est transmise par Next à l'API d'une façon qu'un visiteur ne peut pas falsifier.

## 11. API, tâches et pannes

Sous `/api/v1/`, avec les conventions de la spec 2a (langue, traduction par contenu entier, images).

| Route | Rôle |
|---|---|
| `federation` | Dates clés, chiffres, ligues |
| `federation/bureau` | Membres, commissions, ligues, mandat |
| `federation/textes` | Documents : famille, recherche, compteurs |
| `selections`, `selections/{slug}` | Liste avec filtres, palmarès et échéances ; fiche |
| `partenaires` | Partenaires par niveau |
| `contact` | Coordonnées et questions |
| `contact/messages` (POST) | **Première route d'écriture publique** ; réponse : la référence seule |

- Une entrée dans le registre des fiches et une route `etats/…` pour chaque page qui dépend de l'API. **API
  injoignable** : 503 et `c-error-state`, sauf la présentation, qui répond 200 avec ses textes et sans ses listes.
- Enregistrements par des services Django, que les données de démonstration emploient et que 6a appellera. Aucune route d'écriture
  autre que les messages.
- **Mention « Available in French only »** : une par page si l'un de ses contenus n'est pas traduit ; le texte concerné porte
  `lang="fr"`.
- **Tâches périodiques** : le projet n'en a pas encore. Celery Beat tourne avec le worker : purge quotidienne des messages, et
  **reprise, toutes les cinq minutes, des e-mails restés en attente** parce que la file était injoignable. La conception
  l'attendait au plus tard au plan 5 ; elle devient utile dès ce premier formulaire réel.
- **Échec d'envoi** : aujourd'hui, un e-mail est abandonné après cinq essais, soit environ huit minutes. Pour les e-mails du
  contact, la tâche périodique reprend aussi les échecs, une fois par heure pendant trois jours ; ensuite, une erreur est
  journalisée. Le message, lui, reste enregistré.
- **Doublons** : aucun en fonctionnement normal, la reprise ignorant un e-mail dont un essai est déjà programmé. Si le worker
  est coupé juste après un envoi, un doublon est possible : il est préféré à une perte.
- **E-mails** : `envoyer_courriel` accepte une adresse de réponse.

## 12. Données de démonstration

Par `make demo`, relançables, tirées des maquettes : six membres (« Prénom Nom », sans photo), trois commissions,
douze ligues, six dates clés, quatorze documents, six sélections (plus un brouillon et une retirée), échéances et palmarès,
quatorze partenaires (les six de la spec 2a compris), cinq questions, coordonnées, destinataires.

- Dates des échéances calculées par rapport au jour du chargement, pour que les pages ne se vident pas.
- **Documents** : petits fichiers fabriqués, qui portent « Document de démonstration » en toutes lettres. Aucun texte
  officiel inventé.
- **Partenaires fictifs** : noms suivis de « (démo) », comme en 2a, sans logo réel. Les organismes de la maquette ne sont pas
  repris : dépôt public, aucune donnée réelle.
- Textes anglais rédigés par les agents, relus par le porteur avant la spec 8.

## 13. Critères d'acceptation

**Pages**
- [ ] Conformes aux captures à 375 et 1440 px, § 4 compris ; aucun débordement à 768, 1024 et 1920 px, en français et en
      anglais.
- [ ] Les sept pages s'atteignent depuis la présentation ; en-tête, pied de page et boutons de l'accueil y mènent sans
      retouche de l'accueil, hors l'objet ajouté à ses deux liens vers le contact.
- [ ] Chaque section vide est masquée ; aucun lien vers une page absente.
- [ ] Textes : filtre et recherche se combinent, avec et sans JavaScript ; « reglement » trouve « Règlement ».
- [ ] Un faux PDF et un classeur à macros sont refusés ; un document non publié n'apparaît nulle part.
- [ ] Sélections : filtres combinés et état vide ; `/s/tk8` ouvre la fiche ; 404 et 410 lisibles sans JavaScript.
- [ ] Pour un joueur traité comme mineur, l'API ne publie que le pseudo et titulaire ou remplaçant ; aucune photo d'équipe,
      aucun résultat à son nom.

**Contact**
- [ ] Un envoi valide enregistre le message et envoie deux e-mails (vérifiés dans Mailpit), avec et sans JavaScript.
- [ ] L'e-mail d'un signalement ne contient ni nom, ni adresse, ni contenu ; son accusé n'emploie pas le mot.
- [ ] Champ obligatoire vide, trop long, objet inconnu : erreur sur le champ, saisie conservée.
- [ ] Limite d'envois et champ piège vérifiés ; API arrêtée : saisie conservée, aucun faux succès.
- [ ] La purge supprime à 12 et 24 mois, journal compris, et rien avant ; un e-mail en attente est repris sans
      doublon, un échec du contact est repris pendant trois jours.

**Ensemble**
- [ ] API arrêtée : 200 pour la présentation, 503 pour les autres.
- [ ] `make poids` vert pour les sept pages (type standard), plafonds inchangés.
- [ ] Aucune erreur d'accessibilité automatique (WCAG 2.1 A et AA) aux cinq largeurs ; chaque nouveau composant a sa fiche et
      sa démonstration.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 14. À confirmer par le porteur avant la mise en ligne

Repris des maquettes, sans preuve : fondation en 2024, agrément et tutelle du ministère, affiliations internationales,
citation du président, dates clés, coordonnées, délai de réponse de cinq jours, numéro 138.

## 15. Laissé au constructeur

Découpage des apps et des composants, source des contours des départements (licence compatible), fabrication des PDF de
démonstration, détection des macros, transmission de l'adresse IP, réglage interne de Celery Beat.

**Accords à demander au lancement de la mission** : ajouter Beat à la commande du worker dans `compose.apps.yml`, et
télécharger les contours des départements.

## 16. Organisation du travail

Ajoutée au découpage de la mission `federation`, branche `feature/federation`.
