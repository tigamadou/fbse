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
- **Une team que l'épreuve ne montre pas** (4a, § 6 : `inscriptions.nombres.teams_montrees` en décide seul) est un camp non affichable, au même titre qu'un joueur : même
  mention, partout où un camp s'écrit (bracket, matchs, résultats, podium, palmarès, classements, confrontations, captures). La règle se juge épreuve par épreuve : la
  même team peut être nommée dans un tournoi et pas dans un autre.
- Il ne figure dans aucune recherche, aucun historique de confrontations. Au podium, sa place reste, avec la même mention.
- Une épreuve où une team n'est pas montrée est absente de sa page : ni palmarès, ni match, ni nombre.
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
(masquage, puis en 5a accord, retrait, 18 ans) **ou d'une team** (arrivée ou départ d'un membre) **vide ce cache et change l'empreinte**.

## 11. Texte légal

Politique de confidentialité, nouvelle version provisoire : « Personnes présentées sur le site » gagne « les résultats de leurs matchs et leur palmarès », et la
dernière phrase sur les tournois devient (décision du porteur, 2026-12-31) :

> Un joueur mineur sans l'accord de son responsable légal n'est jamais nommé : inscrit en son nom, il est compté, et apparaît comme « Joueur non affiché » dans les tableaux, les matchs et les classements, avec ses scores et sa place.

Page Protection des mineurs (décision du porteur, 2026-12-31 : aucun accord n'est encore enregistré) :

> Dans un tableau de tournoi, un joueur mineur apparaît comme « Joueur non affiché ».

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

## 16. Organisation du travail

Mission devteam `brackets-matchs`, branche `feature/brackets-matchs`, partie de `develop` **après la fusion de la 4a**. Plans :
[docs/superpowers/plans/brackets-matchs/](../plans/brackets-matchs/README.md). Seize lots. Les plans sont écrits avant le code de la 4a, d'après ses contrats
(4a, § 17) : **avant le lancement, ils sont confrontés au code réel**.

```
1-moteur ── 2-modeles-services ─┬─ 3-demonstration ───────────────────────────────┐
                                └─ 4-api-bracket ── 5-api-matchs ── 6-api-profils ┤ (6 attend aussi 3)
7-bracket-composants ── 8-bracket-interactif ── 12-page-bracket (3, 4, 8) ────────┤
9-match-composants ──────────── 13-pages-matchs (3, 5, 9, 10, 12) ────────────────┼─ 16-ouverture
10-resultats-composants ─────── 14-page-resultats (3, 5, 10) ─────────────────────┤
11-textes-legaux                15-profils (3, 6, 9) ─────────────────────────────┘
```

Les lots 1, 7 et 11 démarrent ensemble ; 9 et 10 attendent le 7 (tokens, noms de tours), 3 attend aussi le 11, 15 aussi le 7.

### Lots

Mêmes conventions que la 4a (§ 17) : chemins relatifs à `apps/web/` sauf `api:` (`apps/api/apps/`) ; tout lot possède ses nouveaux composants, leur démonstration, leur test
`e2e/tests/demo/` et leur fiche `docs/composants/`.

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-moteur` | | api | Tirage, placement, byes, avancement, départages, classement final : calcul pur, sans base | `api:matchs/__init__.py`, `api:matchs/moteur/**` |
| `2-modeles-services` | 1 | api | App `matchs` : modèles, services, verrous, préfixe `b`, garde-fous des inscriptions et de la fin d'un tournoi | `api:matchs/**`, `api:tournois/**`, `api:inscriptions/**` |
| `3-demonstration` | 2, 11 | complet | Données du § 12 | `api:{matchs,tournois,inscriptions,joueurs,teams}/demo*.py` et leurs `tests/test_demo*.py`, `api:{accueil,lieux,communautes,jeux}/tests/test_demo.py`, `api:chiffres/tests/test_chargement.py`, `e2e/tests/{accueil,jeu,joueurs,joueur,teams,team,lieu,communaute,tournois,tournoi,calendrier,parcours-4a}.spec.ts` |
| `4-api-bracket` | 2 | complet | Bracket, empreinte, cache, statut « en direct », onglets et phases d'un tournoi, états | `api:matchs/{bracket,cache,noms,apps,signals,serializers,views,urls}.py` et leurs tests, `api:selections/{signaux,services}.py` et `tests/test_services.py`, `api:tournois/{annuaire,calendrier,fiche,serializers,views,urls}.py` et `api:tournois/tests/test_api*.py`, `test_schema.py`, `apps/api/openapi.yaml`, `src/api/schema.d.ts`, `src/api/{tournois,calendrier,fiche-tournoi}*.ts`, `src/fiches/**`, `src/proxy.test.ts` |
| `5-api-matchs` | 4 | complet | Matchs, fiche match, résultats d'un tournoi, fil des résultats, états | `api:matchs/{matchs,fiche,confrontations,resultats,serializers,views,urls}.py` et leurs tests, fichiers générés, `src/fiches/**`, `src/proxy.test.ts` |
| `6-api-profils` | 3, 5 | complet | Palmarès et matchs d'un joueur et d'une team, tris, vainqueur des tournois passés, chiffre « matchs » | `api:matchs/{palmares,serializers}.py` et leurs tests, `api:{joueurs,teams,chiffres,jeux,lieux,communautes}/**`, `api:{accueil,federation}/tests/**`, fichiers générés, `src/fiches/**`, `src/proxy.test.ts`, `src/api/{annuaires,fiche-joueur,fiche-team,jeux,lieux,communautes}.test.ts`, `e2e/tests/{accueil,federation}.spec.ts` |
| `7-bracket-composants` | | complet | `c-bracket-match`, `c-bracket-rounds` (tour par tour), `c-group-table`, `c-phase-switch` ; types et textes ; tokens | `src/api/bracket*.ts`, `src/i18n/dictionnaires/bracket.*`, `src/styles/**` |
| `8-bracket-interactif` | 7 | complet | `c-bracket-canvas` (déplacer, zoomer, mini-carte, panneau, clavier), `c-bracket-display` (mode affichage), rafraîchissement | Fichiers et composants du lot 7 |
| `9-match-composants` | 7 | complet | `c-match-header`, `c-game-scores`, `c-head-to-head`, `c-match-list` ; types et textes | `src/api/matchs*.ts`, `src/i18n/dictionnaires/match.*`, `src/composants/MatchRow/**`, sa démonstration, son test et sa fiche |
| `10-resultats-composants` | 7 | complet | `c-result-feed`, `c-final-standings` ; places partagées et absentes dans `c-podium` ; types et textes | `src/api/resultats*.ts`, `src/i18n/dictionnaires/resultats.*`, `src/composants/{Podium,Palmares}/**`, leurs démonstrations, tests et fiches |
| `11-textes-legaux` | | complet | Nouvelles versions du § 11 (confidentialité, mineurs) | `api:legal/**`, `e2e/tests/{legal,parcours-3c}.spec.ts` |
| `12-page-bracket` | 3, 4, 8 | complet | `/bracket`, `/bracket/affichage`, onglets du tournoi | `src/app/[langue]/(site)/tournois/[slug]/*`, `…/[slug]/bracket/**`, `src/app/[langue]/(nu)/tournois/**`, fichiers et composants des lots 7 et 8 sauf `src/styles/**`, `src/i18n/dictionnaires/{fiche-tournoi,partage}.*`, `e2e/tests/bracket.spec.ts`, `poids/{bracket,affichage}.json` |
| `13-pages-matchs` | 3, 5, 9, 10, 12 | complet | Onglets Matchs et Résultats, fiche match, podium en présentation | `src/app/[langue]/(site)/tournois/[slug]/*`, `…/[slug]/{matchs,resultats}/**`, fichiers et composants du lot 9, `src/api/fiche-tournoi*.ts`, `src/i18n/dictionnaires/fiche-tournoi.*`, `e2e/tests/{matchs,match,tournoi}.spec.ts`, `poids/{matchs,match,resultats-tournoi}.json` |
| `14-page-resultats` | 3, 5, 10 | complet | `/resultats` | `src/app/[langue]/(site)/resultats/**`, `src/api/resultats*.ts`, `src/i18n/dictionnaires/resultats.*`, `src/composants/ResultFeed/**`, `e2e/tests/resultats.spec.ts`, `poids/resultats.json` |
| `15-profils` | 3, 6, 7, 9 | complet | Onglets et bande du joueur, blocs de la team, titres et tri par palmarès | `src/app/[langue]/(site)/{joueurs,teams}/**`, `src/api/{annuaires,fiche-joueur,fiche-team,tournois-joues,palmares}*.ts`, `src/composants/{PlayerDirectory,TeamDirectory,ProfileHeader,TeamHeader,PlayedTournaments}/**`, leurs démonstrations, tests et fiches, `src/i18n/dictionnaires/{annuaires,fiche-joueur,fiche-team}.*`, `e2e/tests/{joueurs,joueur,teams,team}.spec.ts`, `poids/{joueurs,teams}*.json`, `poids/{joueur,team}*.json` |
| `16-ouverture` | 1 à 15 | complet | Registre et pied de page, boutons « Voir le bracket » et « Voir les résultats », vainqueurs sur jeu, lieu et communauté, format des phases dans l'annuaire, parcours d'ensemble | `src/config/**`, `src/fiches/**`, `src/proxy.test.ts`, `src/composants/{SiteHeader,SiteFooter,Introuvable,TournamentList,TournamentDirectory,TournamentHeader,Card}/**`, `src/i18n/dictionnaires/*`, `src/api/**` sauf `schema.d.ts`, `src/app/[langue]/(site)/**`, `src/app/[langue]/(nu)/tournois/**`, `src/styles/**`, composants des lots 7 à 10, `e2e/outils/{adresses.json,prechauffage.ts}`, `e2e/tests/*.spec.ts`, `docs/superpowers/specs/README.md` |

### Contrats entre lots

```python
# 1 : apps/matchs/moteur/ ; n'importe ni Django ni aucune app. Un participant est un entier opaque, reçu dans l'ordre des têtes de série
@dataclass(frozen=True, kw_only=True)
class Reglage: format: str; manches: int; manches_finale: int | None = None; petite_finale: bool = False
               poules: int = 1; qualifies: int = 0; aller_retour: bool = False      # format : poules | championnat | simple | double
class Origine: genre: str; valeur: int | None         # participant | vainqueur | perdant (valeur : clé d'un match) | exempt
class MatchPrevu: cle: int; tableau: str; groupe: int | None; tour: int; position: int; journee: int | None; manches: int; a: Origine; b: Origine
                  conditionnel: bool                  # tableau : gagnants | perdants | grande-finale | petite-finale | poule ; conditionnel : second match de grande finale
class Issue: a: int; b: int; forfait: str = ""        # forfait : "" | a | b | double ; en élimination « double » élimine les deux
class Rang: participant: int; de: int; a: int; aleatoire: bool = False   # places partagées : de < a ; aleatoire : départagé par le sort
def verifier_enchainement(reglages: Sequence[Reglage], participants: int) -> None: ...            # ValueError affichable
def generer(participants: Sequence[int], reglage: Reglage, origines: Mapping[int, int] | None = None) -> list[MatchPrevu]: ...   # origines : poule de chaque qualifié
def resoudre(matchs: Sequence[MatchPrevu], issues: Mapping[int, Issue]) -> Resolution: ...        # camps connus, byes, matchs sans objet, phase finie
def dependants(matchs: Sequence[MatchPrevu], cle: int) -> list[int]: ...
def verifier_score(a: int, b: int, manches: int, format: str) -> None: ...                       # ValueError affichable
def table(matchs, issues, groupe: int, tirages: Mapping[int, int], exclus: Collection[int]) -> list[Ligne]: ...   # départages du § 5
def classer(phases: Sequence[PhaseJouee]) -> list[Rang]: ...

# 2 : apps/matchs/models.py
#   Phase(epreuve: FK TournoiJeu related_name « phases », ordre, format, manches, manches_finale, petite_finale, poules, qualifies, aller_retour, tiree_le)
#   Match(phase related_name « matchs », numero (unique par tournoi, contrôlé en base), cle, tableau, groupe, tour, position, journee, manches, conditionnel,
#     camp_a, camp_b: FK Inscription PROTECT null, origine_a, origine_b (genre, valeur), horaire, poste, etat (a-venir, en-direct, termine, annule, exempte),
#     score_a, score_b, vainqueur (a, b, vide), forfait, version, corrige_le, capture: FK Image null, capture_publique)
#   Manche(match, ordre, score_a, score_b, personnage_a, personnage_b, vainqueur) ; ClassementFinal(epreuve, inscription, de, a) ; TirageAuSort(phase, groupe, inscription, rang)
#   Tournoi : + en_direct: bool, corrige_le ; TournoiJeu : + tirage_le. Les écrit « matchs » ; « tournois » et « inscriptions » les lisent sans importer « matchs »
# 2 : apps/matchs/services.py ; SaisieRefusee(ValueError) ; SaisieConcurrente(SaisieRefusee) porte le match relu ; SuitesCommencees(SaisieRefusee) porte les matchs
def configurer(epreuve: TournoiJeu, phases: Sequence[DonneesPhase]) -> list[Phase]: ...
def tirer(epreuve: TournoiJeu, *, graine: int | None = None) -> None: ...                         # première phase ; les suivantes se tirent quand la précédente finit
def annuler_tirage(epreuve: TournoiJeu) -> None: ...
def planifier(match: Match, *, horaire: datetime | None, poste: str = "") -> Match: ...
def mettre_en_direct(match: Match, en_direct: bool = True) -> Match: ...
def saisir(match: Match, score: DonneesScore, *, version: int, effacer_suites: bool = False, motif: str = "") -> Match: ...
def suites(match: Match) -> list[Match]: ...                                                     # ce qu'effacer_suites effacerait
def disqualifier(inscription: Inscription) -> None: ...
def departager(phase: Phase, groupe: int, ordre: Sequence[Inscription]) -> None: ...
#   DonneesScore : a, b, forfait, manches (DonneesManche), capture, capture_publique
# 2 : inscrire, retirer, placer et modifier_alignement refusent une épreuve tirée ; « termine » est refusé par la base tant qu'un match n'est pas joué
# 2 : apps/matchs/lecture.py : joues() -> QuerySet[Match] (terminés, ni exemptés, ni forfait, ni annulés) ; phases(epreuve) ; classement(epreuve) -> [] avant « termine »

# 4 : apps/matchs/noms.py, seule règle du § 7 : camp(inscription | None, tournoi) -> CampServi ; tout sérialiseur de match passe par elle
# 4 : apps/matchs/cache.py : lire(cle, calcul) ; oublier() ; un changement d'un joueur, d'une inscription ou d'un match l'appelle
```

```ts
// Un camp. Non affichable : { genre: 'masque' } et rien d'autre. Inconnu : 'attente', avec sa provenance. Exempté : 'exempt'
type Camp = { genre: 'joueur' | 'team'; slug: string; nom: string; nom_civil: string | null; tag: string; image: ImageServie | null; tete: number | null;
    departement: DepartementCite | null; team: TeamCitee | null }
  | { genre: 'masque' } | { genre: 'exempt' } | { genre: 'attente'; issue: 'vainqueur' | 'perdant' | null; match: number | null };
type EtatMatch = 'a-venir' | 'en-direct' | 'termine' | 'annule' | 'exempte';
type Tableau = 'gagnants' | 'perdants' | 'grande-finale' | 'petite-finale' | 'poule';
type FormatPhase = 'poules' | 'championnat' | 'simple' | 'double';
type MatchServi = { numero: number; tableau: Tableau; groupe: number | null; tour: number; tours: number; journee: number | null; position: number; manches: number; format: FormatPhase;
  horaire: string | null; poste: string; etat: EtatMatch; a: Camp; b: Camp; score: [number, number] | null; vainqueur: 'a' | 'b' | null;
  forfait: '' | 'a' | 'b' | 'double'; corrige: boolean; suites: { vainqueur: number | null; perdant: number | null } };
type Manche = { ordre: number; score: [number, number] | null; personnages: [string, string]; vainqueur: 'a' | 'b' | null };

// 4 : FicheTournoi gagne phases: { jeu: string; ordre: number; format: FormatPhase }[], onglets: { bracket: boolean; matchs: boolean; resultats: boolean },
//     lien_bracket: { prefixe: 'b'; code: string } | null, corrige_le: string | null ; LigneTournoi gagne phases: FormatPhase[] ([] si plusieurs jeux) ;
//     StatutTournoi gagne 'en-direct'
// 4 : GET /api/v1/tournois/{slug}/bracket?jeu=&phase=&langue=      ETag, 304 ; jeu ou phase inconnus : la phase en cours, sinon la dernière
type Bracket = { tournoi: { slug: string; nom: string; langue: Langue; statut: StatutTournoi }; jeu: string; jeux: JeuCite[]; phase: number;
  phases: { ordre: number; format: FormatPhase; manches: number; finie: boolean }[]; participants: number; matchs: (MatchServi & { detail: Manche[] })[];
  groupes: { numero: number; qualifies: number; lignes: LigneGroupe[] }[] };
type LigneGroupe = { rang: number; camp: Camp; joues: number; gagnes: number; nuls: number; perdus: number; manches: [number, number]; points: number; aleatoire: boolean };

// 5 : GET /api/v1/tournois/{slug}/matchs?jeu=&q=&page=&langue=      par 50 ; en direct d'abord, puis par journée ou horaire
type MatchsTournoi = Page & { jeu: string; jeux: JeuCite[]; groupes: { phase: number; journee: number | null; jour: string | null; matchs: MatchServi[] }[] };
// 5 : GET /api/v1/tournois/{slug}/matchs/{numero}?langue=
type FicheMatch = MatchServi & { tournoi: { slug: string; nom: string; langue: Langue; debut: string }; jeu: JeuCite; format: FormatPhase; phase: number; detail: Manche[];
  capture: ImageServie | null; corrige_le: string | null; precedent: number | null; suivant: number | null; confrontations: Confrontations | null };
type Confrontations = { total: number; gagnes: [number, number]; depuis: number;                 // null : un camp masqué, inconnu ou exempté, ou aucun match
  derniers: { tournoi: { slug: string; nom: string; langue: Langue }; numero: number; jour: string; format: FormatPhase; tableau: Tableau; tour: number; tours: number;
    groupe: number | null; journee: number | null; score: [number, number] }[] };
// 5 : GET /api/v1/tournois/{slug}/resultats?jeu=&page=&langue=      404 avant la fin ; places par 50
type PlaceFinale = { de: number; a: number; camp: Camp };
type ResultatsTournoi = Page & { jeu: string; jeux: JeuCite[]; places: PlaceFinale[]; derniers: MatchServi[]; corrige_le: string | null };
// 5 : GET /api/v1/resultats?jeu=&departement=&label=&periode=&page=&langue=      une ligne par jeu d'un tournoi terminé, par 20
type FilResultats = Page & { lignes: { tournoi: LigneTournoi; jeu: JeuCite; participants: number; podium: PlaceFinale[] }[];
  filtres: { jeux: JeuCite[]; departements: DepartementCite[] } };

// 6 : GET /api/v1/{joueurs,teams}/{slug}/{matchs,palmares}?page=&langue=      par 20
type LignePalmares = { tournoi: { slug: string; nom: string; langue: Langue; fin: string }; jeu: JeuCite; de: number; a: number; participants: number; team: TeamCitee | null };
type LigneMatch = { tournoi: { slug: string; nom: string; langue: Langue }; jeu: JeuCite; jour: string; match: MatchServi; camp: 'a' | 'b' };
type PalmaresProfil = Page & { lignes: LignePalmares[] };  type MatchsProfil = Page & { lignes: LigneMatch[] };
// 6 : FicheJoueur gagne bilan: { titres: number; podiums: number; matchs: number; victoires: number | null } (victoires : part en %, null sous dix matchs) et
//     palmares: LignePalmares[] (dix) ; FicheTeam gagne aussi prochains et derniers: LigneMatch[] (cinq) ; LigneJoueur et LigneTeam gagnent titres, podiums ;
//     tri=palmares ; tournois passés d'un jeu, d'un lieu, d'une communauté : vainqueur: Camp | null (null : plusieurs jeux, ou pas de vainqueur)
// États : 4 : tournois/{slug}/bracket (sert aussi /bracket/affichage) ; 5 : …/matchs, …/matchs/{numero}, …/resultats, resultats ; 6 : {joueurs,teams}/{slug}/{matchs,palmares}

// 7
export function BracketMatch(p: { match: MatchServi; langue: Langue; adresse?: string; dense?: boolean }): ReactNode;
export function BracketRounds(p: { bracket: Bracket; langue: Langue; tableau: Tableau; tour: number; adresseTour: (tableau: Tableau, tour: number) => string;
  adresseMatch: (numero: number) => string }): ReactNode;
export function GroupTable(p: { groupe: Bracket['groupes'][number]; format: FormatPhase; langue: Langue; adresseCamp: (camp: Camp) => string | undefined }): ReactNode;
export function PhaseSwitch(p: { bracket: Bracket; langue: Langue; adresse: (jeu: string, phase: number) => string }): ReactNode;
export function nomTour(m: Pick<MatchServi, 'format' | 'tableau' | 'tour' | 'tours' | 'journee' | 'groupe'>, langue: Langue): string;   // src/api/bracket-tours.ts ; importé par 9 et 10 après fusion
export function phraseMatch(match: MatchServi, langue: Langue): string;                                                      // « M12, quart de finale, Kpakpato 2, … »
// 8 ; composants client ; « source » : adresse de l'API relue toutes les 30 s
export function BracketCanvas(p: { initial: Bracket | null; langue: Langue; source: string; base: string }): ReactNode;    // base : adresse du tournoi
export function BracketDisplay(p: { initial: Bracket; langue: Langue; source: string; qr: ReactNode; lien: string }): ReactNode;
export function useRafraichi<T>(initial: T, source: string, actif: boolean): { donnees: T; retard: boolean };
// 9 ; noms de tour reçus en texte : aucun import du lot 7
export function MatchHeader(p: { match: FicheMatch; tour: string; langue: Langue; adresseCamp: (camp: Camp) => string | undefined }): ReactNode;
export function GameScores(p: { match: FicheMatch; langue: Langue }): ReactNode;
export function HeadToHead(p: { match: FicheMatch; langue: Langue; adresseMatch: (slug: string, numero: number) => string | undefined }): ReactNode;
export function MatchList(p: { lignes: { match: MatchServi; tour: string; tournoi?: string; adresse?: string }[]; langue: Langue }): ReactNode;
// 10
export function FinalStandings(p: { places: PlaceFinale[]; langue: Langue; adresseCamp: (camp: Camp) => string | undefined }): ReactNode;
export function ResultFeed(p: { lignes: FilResultats['lignes']; langue: Langue; adresse: Adresse; adresseCamp: (camp: Camp) => string | undefined }): ReactNode;
```

Paramètres d'adresse du bracket : `jeu`, `phase`, `tableau`, `tour`. Chaque fichier de types (`bracket`, `matchs`, `resultats`) écrit `Camp` et `MatchServi` en toutes
lettres ; les lots 12 à 15 prouvent qu'ils correspondent au schéma.

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 2 | Moteur | Successifs |
| 2 | 3, 4, 5, 6 | Modèles, services, `lecture` | Successifs |
| 3 | 4, 5 | `api:{matchs,tournois,inscriptions}/**` | En même temps, sans fichier commun : démonstrations et leurs tests au 3, fichiers nommés aux 4 et 5 |
| 4, 5, 6 | tous | Fichiers générés, `src/fiches/**`, `src/proxy.test.ts` | Un seul actif à la fois |
| 4 | 7, 9, 10 | `src/api/` | Fichiers distincts |
| 7 | 8, 12 | Composants du bracket, tokens | Successifs |
| 9, 10 | 13, 14, 15 | Composants, types | Successifs ; 13 et 14 peuvent être actifs ensemble : `ResultFeed` au 14, `FinalStandings` figé, un défaut se signale |
| 9 | 13, 15 | `MatchList` | Au 13 ; le 15 le consomme, un défaut se signale |
| 12 | 13 | Fichiers directs de `tournois/[slug]/`, `fiche-tournoi` | Successifs |
| 3 | 13, 15 | `e2e/tests/{tournoi,joueurs,joueur,teams,team}.spec.ts` | Successifs |
| 11 | 3 | Base de démonstration chargée, version légale attendue | Successifs ; plus aucun numéro de version hors de `legal.spec.ts` |

### Arbitrages

Rendus au découpage, le 2026-12-28 :

- **Numéros** : toutes les places du tableau en ont un, byes compris, comme sur la maquette (M1 à M30 pour treize joueurs). Un bye n'est ni compté, ni joué, ni consultable.
- **Têtes de série** : publiées dans le bracket pour les camps affichés seulement.
- **Tournoi Jeunes** : ses camps sont tous « non affichés », règle de la 4a ; ses matchs et ses places n'entrent dans aucun profil ni aucune confrontation.
- **Team** : le nom de la team seul ; jamais ses alignés, ni leur nombre.
- **Statut** : « en direct » est un état du tournoi en cours, servi à la place de « en cours » ; le filtre « En cours » le comprend.
- **Fin d'un tournoi** : la base refuse « terminé » tant qu'un match reste à jouer. Un tournoi sans phase (repris d'avant la 4b) peut finir.
- **Après le tirage** : une inscription ne change plus ; un absent est disqualifié.
- **Correction après la fin** : le motif est gardé, jamais publié.
- **Cache** : trois secondes au plus pour un score ; aucun délai pour un changement de visibilité.
- **Déplacement et zoom** : code maison, sans dépendance.
- **Pages avant ouverture** : comme en 4a, aucun lien n'y mène avant le lot 16. Les onglets du tournoi suivent les données : ils paraissent dès le lot 12 sur la branche de la mission.

Rendus à la relecture croisée des seize plans, le même jour. Chaque plan les porte dans sa section « Arbitrages reçus » ; les contrats ci-dessus sont corrigés. Ceux qui changent un comportement :

- **Bracket** : la page rend la vue tour par tour ; le tableau interactif et ses données ne se chargent qu'à partir de 1024 px. Le poids en 3G ne dépend donc pas de la taille du tableau interactif.
- **Affichage en salle** : la lisibilité à dix mètres prime sur la capture 5c ; un tableau trop grand se montre en écrans qui se relaient.
- **Équipe** : le palmarès, les matchs et la part de victoires d'un joueur ne comptent que ses inscriptions en son nom (4a, § 6).
- **Capture d'un match** : gardée en privé ; sa copie publique disparaît dès qu'un camp n'est plus affichable.
- **Teams non montrées** (ajouté le 2026-12-30, décision du porteur en 4a) : camp `masque`, décidé par `teams_montrees` ; aucun plan ne réécrit la règle.
- **Disqualifié en poule** : dernier de sa poule, jamais qualifié. Double forfait : aucun rang vide. À confirmer par la commission sportive.
- **Titre et podium** : première place non partagée ; places 1 à 3.
- **Démonstration** : le tableau de 128 est celui de l'Étape 3 ; les numéros de match viennent du calcul, pas de la maquette.
- **Textes légaux** : version 0.6 ; la 4c prend la 0.7.
- **Capture** : `images.services.enregistrer_image(..., publier=False)` n'écrit rien en public ; `publier_declinaisons(image)` publie, et `envoyer_declinaisons(image, dossier)` écrit les fichiers sans toucher à l'image : après validation, le `dossier` est noté au registre `matchs.CopieASupprimer`, les fichiers partent sans autre verrou, puis la demande est rejugée avant que l'image ne désigne le dossier. Le registre garde toute copie publique à effacer ; `matchs.tasks.supprimer_les_copies` le rejoue toutes les 5 minutes.
