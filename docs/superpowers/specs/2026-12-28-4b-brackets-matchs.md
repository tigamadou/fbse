# Spec 4b : Brackets, matchs et résultats

Statut : validée par le porteur le 2026-12-28.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md) et la [4a](2026-12-28-4a-tournois.md), dont elle reprend les règles de visibilité (§ 6). Fiche du kit :
[L2](../../kit/lots/L2-competitions.md), parties « Bracket », « Match » et « Fil des résultats ». **[décidé]** : choix du porteur. **[à confirmer]** :
proposition qui change le produit. Le reste est proposé.

## 1. But

Suivre un tournoi du tirage au podium, sur un téléphone en 3G comme sur le vidéoprojecteur de la salle.

**Réussi si** : le bon joueur avance au bon endroit après chaque score ; un spectateur trouve le prochain match de son favori en quelques secondes ; un résultat
publié ne change plus sans trace.

**Échec même si tout fonctionne** : un vainqueur envoyé au mauvais match ; un classement final contestable ; un vainqueur lisible seulement par sa couleur ; un
mineur sans accord nommé.

## 2. Périmètre

**Dedans** : phases, génération des matchs, scores et avancement, classement final, bracket, mode affichage, fiche match, fil des résultats, blocs de palmarès et de matchs.

**Dehors**

| Sujet | Où |
|---|---|
| Points, classements nationaux et circuits | 4c |
| Écrans de tirage, de saisie et de correction | 6b ; ici, les services et leurs règles |
| Score déclaré par les joueurs | Hors v1 **[décidé]** : l'organisateur ou l'arbitre saisit seul |
| Système suisse, battle royale | Hors v1 : aucun jeu officiel n'en a besoin **[décidé]** |
| Diffusion vidéo | Hors v1 |

## 3. Approches étudiées

| Suivre le direct | Compromis | Choix |
|---|---|---|
| **La page redemande les nouveautés toutes les 30 secondes** | Simple, supporte une coupure de réseau, léger si rien n'a changé ; jusqu'à 30 secondes de retard | **Proposée** |
| Connexion permanente (WebSocket) | Instantané ; un service de plus à faire tourner, fragile en 3G | Écartée |
| Recharger à la main | Rien à faire ; inutilisable sur un vidéoprojecteur | Écartée, reste le comportement sans JavaScript |

| Calcul des tableaux | Compromis | Choix |
|---|---|---|
| **Moteur maison, sans base de données, testé seul** | Règles exactes de la fédération, vérifiables ligne à ligne ; à écrire | **Proposée** |
| Service externe (start.gg, Challonge) | Rien à écrire ; dépendance, données envoyées à un tiers | Écartée |

## 4. Quand les sources se contredisent

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Nom de l'arbitre | « C. Houngbo » sur le bracket et la fiche | Jamais publié : il n'apporte rien au public |
| Lien court `b/otk3` et `t/otk3` | Même code, deux préfixes | Même code pour les deux |
| Zoom, déplacement, mini-carte | Sans équivalent sans JavaScript | Sans JavaScript : la vue tour par tour, à toutes les largeurs |
| « Calendrier » en onglet du tournoi | Même mot que le calendrier général | L'onglet s'appelle « Matchs » |
| Personnages joués | Propres aux jeux de combat | Texte facultatif par manche, colonne absente si vide |
| Capture du résultat | Affichée en grand | Facultative ; publiée seulement si la personne qui saisit le demande |

## 5. Phases et règles sportives

Un tournoi a, **par jeu**, une à trois phases qui se suivent. Chaque phase a son format, son nombre de manches (« BO3 », « BO5 ») et, pour les poules, son
nombre de qualifiés. **Enchaînements permis, et eux seuls** : élimination ; championnat ; poules puis élimination ; championnat puis élimination ; poules, poules, puis élimination.

| Format | Règles |
|---|---|
| **Poules** | De 2 à 32 poules de 3 à 8 ; chacun joue tous les autres une fois |
| **Championnat** | Une seule poule, 20 participants au plus, aller simple ou aller-retour, organisée en journées datées ; c'est une ligue |
| **Élimination simple** | Match pour la troisième place en option, à partir de quatre participants |
| **Élimination double** | Tableaux gagnants et perdants ; en grande finale, si le finaliste des perdants gagne, un second match décide |

Jusqu'à 256 participants. BO1, BO3, BO5 ou BO7 ; **BO2 en championnat seulement** (2–0, 1–1 ou 0–2) ; la finale et la grande finale peuvent avoir un nombre différent.

### Tirage

- **Têtes de série** : celles de l'inscription ; les autres sont placés au sort. Le tirage est enregistré avec sa date et peut être refait tant qu'aucun match n'a commencé.
- **Placement** : 1 et 2 ne peuvent se rencontrer qu'en finale du tableau gagnant, 1 à 4 qu'en demi-finale, et ainsi de suite.
- **Exemptions (« bye »)** : si le nombre n'est pas une puissance de deux, elles vont aux mieux classés. Un bye n'est pas un match : ni victoire, ni match joué.
- **Poules** : répartition en serpent. Les qualifiés entrent dans le tableau selon leur rang de poule ; deux joueurs d'une même poule ne se retrouvent pas au premier tour
  quand c'est possible.

### Score et avancement

- Un score est un nombre de manches gagnées par camp. Le vainqueur doit atteindre exactement le nombre requis ; tout autre score est refusé. Un match n'est jamais nul,
  **sauf** à 1–1 en BO2. Un championnat compte 3 points la victoire, 1 le nul, 0 la défaite.
- Le détail des manches (score, personnages) est facultatif ; saisi, il doit donner le même total.
- **Forfait** : noté « forfait », sans détail de manches. En poule et en championnat, il compte pour le départage comme la plus large victoire possible (2–0 en BO3), pour ne pas pénaliser le vainqueur.
- **Double forfait** : en poule et en championnat, une défaite pour les deux. En élimination, les deux sont éliminés du tournoi, même depuis le tableau des gagnants ; les adversaires suivants sont exemptés ; en
  finale ou en grande finale, ils partagent la place 1–2 et il n'y a pas de vainqueur.
- **Disqualification** : les matchs restants sont perdus par forfait ; en poule, tous ses matchs sont annulés s'il en a joué moins de la moitié, sinon ils restent.
- Le vainqueur, et le perdant en élimination double, avancent aussitôt dans la même écriture que le score.

### Départage en poule et en championnat

Dans l'ordre : points ou victoires ; résultats entre les ex æquo seulement ; différence de manches ; manches gagnées ; tirage au sort par l'organisateur, enregistré et signalé. La
page affiche cet ordre. À confirmer par la commission sportive avant la mise en ligne.

### Classement final

- **Élimination** : par tour de sortie, places partagées : 1, 2, 3, 4, 5–6, 7–8, 9–12, 13–16… en double ; 1, 2, 3–4 (ou 3 et 4 avec petite finale), 5–8… en simple.
- **Championnat** : le tableau final. **Poules puis tableau** : les éliminés en poule viennent après, rangés par leur rang de poule, places partagées. **Règle générale** : les éliminés d'une phase viennent toujours après tous ceux de la phase suivante.
- Il est calculé quand le dernier match finit et **publié** quand le tournoi passe à « terminé ». Un tournoi ne se termine pas avec un match non joué.

### Correction

- Corriger un score dont le match suivant n'a pas commencé : tout se recalcule.
- S'il a commencé : refusé, sauf demande explicite d'effacer les matchs qui en dépendent, dont la liste est montrée d'abord.
- Après la fin du tournoi : permis avec un motif ; « Résultat corrigé le … » apparaît sur le tournoi. La 4c recalcule les points.
- Deux personnes qui saisissent le même match : la seconde est prévenue et ne remplace rien sans le voir.

## 6. Données

| Donnée | Champs |
|---|---|
| Phase | Tournoi, jeu, ordre, format, manches, réglages du format, état |
| Match | Phase, numéro lisible (« M28 »), **unique dans tout le tournoi**, jeux et phases confondus, attribué au tirage ; tour, camp A et camp B (inscription, ou « vainqueur de M12 »), horaire et poste facultatifs, état, vainqueur, forfait |
| Manche | Ordre, score de chaque camp, personnages (40 caractères), vainqueur |
| Classement final | Tournoi, jeu, inscription, place de, place à |

États d'un match : à venir, en direct, terminé, annulé. **« En direct »** est posé à la main par la personne qui saisit ; il passe seul à « terminé » avec le score. Le statut
affiché d'un tournoi en cours devient « En direct » tant qu'un de ses matchs l'est.

## 7. Qui est montré

- Un camp non affichable s'écrit **« Joueur non affiché »**, sans tête de série, sans lien, sans département ; sa team l'est aussi si le match oppose des joueurs. L'API n'envoie ni pseudo ni
  identifiant, seulement ce texte. Ses scores restent : sans eux, l'adversaire perdrait son historique.
- Il ne figure dans aucune recherche, aucun historique de confrontations. Au podium, sa place reste, avec la même mention.
- Une capture de résultat n'est jamais publiée si un des camps est non affichable.
- **Limite acceptée** : une personne présente dans la salle peut deviner de qui il s'agit.

## 8. Pages

### Onglets du tournoi

- **Bracket** (`/tournois/<adresse>/bracket`) : écrans 5a et 5b. À partir de 1024 px avec JavaScript : tableau à déplacer et zoomer, « Ajuster », mini-carte, panneau de
  détail au clic. Sinon : tour par tour, avec un sélecteur Gagnants, Perdants, Grande finale. Poules et championnat : un tableau par poule et ses matchs. Sélecteur de phase, et de jeu s'il y en a plusieurs.
- Au clavier, on passe de match en match ; un lecteur d'écran entend « M12, quart de finale, Kpakpato 2, Ayaba 1, vainqueur Kpakpato ».
- **Mode affichage** (`…/bracket/affichage`) : écran 5c, sans barre d'outils, lisible à dix mètres, met en avant le match en direct ; se met à jour seul ; QR vers `/b/<code>`. Non indexé.
- **Matchs** : par journée ou par horaire ; les matchs en direct d'abord. Recherche par pseudo ou team.
- **Résultats** : classement final, puis les matchs du dernier tour. Avant la fin : absent.

### Fiche match (`/tournois/<adresse>/matchs/<numero>`)

Écrans 6a et 6b : face-à-face, « Vainqueur » écrit, phase, date, poste, manches, matchs précédent et suivant, retour au bracket. **Historique des confrontations** : les cinq
derniers matchs entre ces deux joueurs (ou teams) au même jeu, forfaits exclus, et le total. Pas de QR. Pas indexée : ce sont des milliers de pages pauvres.

### Fil des résultats (`/resultats`)

Écrans 11a et 11b : tournois terminés, par jour, du plus récent au plus ancien ; podium en trois lignes, places partagées écrites « 3e–4e ». Filtres : jeu, département, label,
période. Pagination par 20.

## 9. Ce qui change ailleurs

| Page | Changement |
|---|---|
| Page d'un tournoi | « Voir le bracket » en cours, « Voir les résultats » terminé ; podium en présentation |
| Page d'un jeu, d'un lieu, d'une communauté | Vainqueur des tournois passés |
| Profil d'un joueur | Onglets Palmarès, Tournois, Matchs, Teams, chacun à son adresse ; bande : tournois, podiums, matchs, part de victoires (à partir de dix matchs) |
| Annuaires des teams et des tournois | Titres, podiums et tri par palmarès (16a) ; format des phases (« Poules → Double élim. ») |
| Page d'une team | Palmarès, prochains matchs, derniers résultats ; seulement les tournois où elle est inscrite comme team |
| Chiffres clés | « Matchs » calculé : terminés, hors byes et forfaits |
| Pied de page | « Résultats » ouvert |

## 10. API

| Route | Rôle |
|---|---|
| `GET /api/v1/tournois/{slug}/bracket?jeu=&phase=` | Matchs d'une phase et sa structure |
| `GET /api/v1/tournois/{slug}/matchs` · `/matchs/{numero}` · `/resultats` | Listes et fiche |
| `GET /api/v1/resultats` | Fil |
| `GET /api/v1/joueurs/{slug}/matchs` · `/palmares`, idem pour les teams | Blocs paginés |
| `GET /api/v1/etats/…` | Une par page |

Le bracket porte une empreinte (`ETag`) : si rien n'a changé, la réponse est vide (304). La mise à jour s'arrête quand l'onglet est caché ou que le tournoi est fini, et ralentit après un
échec. L'API garde cette réponse en cache quelques secondes : cent téléphones dans une salle ne font pas cent calculs. **Tout changement de visibilité d'un joueur**
(masquage, puis en 5a accord, retrait, 18 ans) **vide ce cache et change l'empreinte**.

## 11. Texte légal

Politique de confidentialité, nouvelle version provisoire : « Personnes présentées sur le site » gagne « les résultats de leurs matchs et leur palmarès ». Page Protection des mineurs :

> Dans un tableau de tournoi, un joueur mineur dont le responsable légal n'a pas donné son accord apparaît comme « Joueur non affiché ».

## 12. Données de démonstration

L'étape 2 du circuit Tekken complète et terminée (Kpakpato 3 – 2 Zangbéto en grande finale, manches de la maquette) ; l'étape 3 en cours avec un match en direct ; le tableau à 13 joueurs de
la maquette ; un championnat à dix journées (six participants, aller-retour) avec des nuls en BO2 ; un tournoi de teams ; une élimination simple avec petite finale ; un forfait, une disqualification, un résultat corrigé, un mineur sur un podium.

## 13. Critères d'acceptation

**Moteur**
- [ ] Pour chaque nombre de participants de 2 à 256, en simple et en double : chaque participant a une place finale, le nombre de matchs est exact, chaque vainqueur va au bon match, les
      têtes de série ne se croisent pas trop tôt, les byes vont aux mieux classés.
- [ ] Chaque enchaînement permis donne une place finale à tous ; les autres sont refusés. Forfait et double forfait à chaque tour, finales comprises.
- [ ] Second match de grande finale seulement quand il le faut. Départages : un cas par règle, et l'égalité à trois.
- [ ] Score impossible, tournoi terminé trop tôt, correction après le match suivant : refusés avec un message clair. Deux saisies simultanées : rien n'est perdu en silence.

**Pages**
- [ ] Vainqueur lisible en noir et blanc ; rouge réservé au direct. Bracket complet utilisable au clavier, au lecteur d'écran et sans JavaScript.
- [ ] Un score saisi apparaît seul en moins de 35 secondes sur le bracket et le mode affichage ; coupure de réseau : l'affichage reste et reprend.
- [ ] Un camp non affichable : ni pseudo ni identifiant dans aucune réponse, y compris confrontations, podiums, profil de l'adversaire et données structurées.
- [ ] Les blocs du § 9 sont exacts, sans trou quand ils sont vides.

**Ensemble**
- [ ] Conforme aux captures à 375 et 1440 px, § 4 compris, mode affichage à 1920 × 1080 ; aucun débordement ailleurs ; français et anglais.
- [ ] `make poids` vert, type standard, tableau de 128 compris ; WCAG 2.1 AA ; `ci-ok` vert ; 100 % du code modifié couvert.

## 14. À confirmer par le porteur avant la mise en ligne

Départages, règle de disqualification et points du championnat, par la commission sportive ; règlement sportif publié qui les reprend.

## 15. Laissé au constructeur

Algorithme de tirage, bibliothèque de déplacement et de zoom ou code maison, durée du cache.
