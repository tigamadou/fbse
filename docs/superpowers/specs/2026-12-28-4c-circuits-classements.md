# Spec 4c : Circuits et classements

Statut : validée par le porteur le 2026-12-28.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), la [4a](2026-12-28-4a-tournois.md) et la [4b](2026-12-28-4b-brackets-matchs.md). Fiche du kit :
[L2](../../kit/lots/L2-competitions.md), parties « Circuits » et « Classements nationaux ». **[décidé]** : choix du porteur. **[à confirmer]** : proposition qui change le produit. Le reste est proposé.

## 1. But

Dire qui sont les meilleurs du pays, jeu par jeu, avec un calcul que chacun peut refaire.

**Réussi si** : un joueur retrouve à la main son total ; un classement publié ne bouge pas entre deux mises à jour ; la fédération s'appuie dessus pour ses sélections.

**Échec même si tout fonctionne** : des points inexplicables ; un barème changé qui réécrit le passé sans le dire ; un mineur sans accord classé sous son pseudo.

## 2. Périmètre

**Dedans** : circuits, ligues, championnats et coupes ; classement cumulé ; classements nationaux ; historique d'un total ; export CSV ; blocs sur les autres pages.

**Dehors** : écrans de réglage (barème, catégories, circuits) en 6a et 6b ; choix automatique d'une sélection, qui reste une décision humaine ; niveau de type Elo.

## 3. Approches étudiées

| Classement national | Compromis | Choix |
|---|---|---|
| **Points selon la place, meilleurs résultats sur 12 mois (maquette)** | Lisible, vérifiable ; favorise un peu ceux qui jouent souvent, limité par le plafond de six résultats | **Retenue** |
| Niveau calculé match par match (Elo) | Plus juste entre joueurs qui se croisent ; opaque, contesté, peu fiable avec peu de matchs | Écartée |

| Mise à jour | Compromis | Choix |
|---|---|---|
| **Un relevé enregistré chaque lundi (maquette)** | Date claire, évolution exacte, page rapide ; une semaine d'attente au plus | **Retenue** |
| Calcul à chaque visite | Toujours à jour ; l'évolution n'a plus de sens, page lente | Écartée |

## 4. Quand les sources se contredisent

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Barème national | Paramètres : 100, 70, 50, 30, 15, 5 ; profil : 120, 90, 80… | Celui des paramètres ; les autres chiffres sont des exemples |
| Barème d'un circuit | 120, 90, 70, 55, 40, 30, 15 | Propre à chaque circuit, sans lien avec le national |
| Communautaire | « 50 % » et « homologué ×0,5 » | Même règle : homologué ×0,5 ; non homologué : aucun point |
| Jeux en équipe | La maquette classe des joueurs | Des **teams [décidé]** |
| « Jeunes −18 » et « Junior » | Deux noms | « Jeunes » partout, comme les sélections |
| Départements | Filtre d'un classement national | Le rang affiché reste le rang national |

## 5. Classements nationaux (`/classements`)

### Calcul

Un classement existe par **jeu actif** et par **catégorie** (Open, Féminin, Jeunes, Vétérans si elle est ouverte).

- **Qui** : des joueurs pour un jeu individuel, des teams pour un jeu en équipe. Une nouvelle donnée du jeu le dit (« individuel » ou « en équipe ») ; elle est déduite du format existant. Un joueur qui change de
  team n'emporte pas de points **[décidé]**.
- **Quels tournois** : terminés, officiels ou homologués, du jeu et **de la catégorie du tournoi**, finis dans les 12 mois avant le relevé. Un tournoi Féminin ne donne donc pas de points Open. Le
  site ne range jamais une personne par sexe ou par âge : il range des tournois.
- **Points** : barème selon la place finale (4b) × coefficient. Places partagées : chacun reçoit les points de la meilleure place du groupe.

| Place | 1 | 2 | 3 | 4 à 8 | 9 à 16 | Au-delà |
|---|---|---|---|---|---|---|
| Points | 100 | 70 | 50 | 30 | 15 | 5 |

- Officiel ×1, homologué ×0,5, arrondi à l'entier supérieur. Un forfait dès le premier match ou une disqualification : aucun point. Moins de huit participants : aucun point **[décidé]**.
- **Total** : les six meilleurs résultats. **Égalité** : meilleur résultat, puis nombre de premières places, puis de deuxièmes ; sinon rang partagé.

### Relevé

- Chaque lundi à 6 h, heure du Bénin, une tâche enregistre un relevé complet : rang, points, résultats retenus, barème employé. La page montre le dernier relevé et sa date.
- **Évolution** : écart avec le relevé précédent ; « nouveau » pour une entrée. La flèche a toujours son texte.
- **Un relevé publié n'est jamais modifié.** Un résultat corrigé ou un barème changé compte au relevé suivant ; la page dit alors « Barème modifié le … ». La fédération peut lancer un relevé plus tôt (6b), avec un motif.
- Un relevé qui échoue laisse le précédent en place et prévient la fédération. Relancé, il ne crée pas de doublon.

### Page

Écrans 12a et 12b : onglets de jeu, catégorie, podium, tableau (rang, évolution, joueur ou team, département, team, points, tournois, dernier résultat), par 50. Filtre département. « Saison 2026 » et « 12 derniers
mois » : seule la seconde période existe ; le choix est retiré.

- Une catégorie sans classé n'a pas d'onglet ; un jeu sans classé montre un état vide.
- **Le détail d'un total** : la ligne s'ouvre et montre les résultats retenus, leur place, leurs points et le coefficient ; sans JavaScript aussi.
- **Méthode de calcul** en bas, avec les vraies valeurs du barème, et le lien vers le règlement sportif s'il est publié.
- **Export CSV** : ce que montre la page, filtres compris, rien de plus ; lisible dans Excel avec les accents.

## 6. Circuits (`/circuits`)

| Champ | Règle |
|---|---|
| Nom, adresse, type | Français et anglais ; circuit, ligue, championnat ou coupe |
| Jeu, catégorie, saison | Un jeu ; « 2026 » ou « 2026–27 » |
| Étapes | Liste ordonnée de tournois du même jeu et de la même catégorie, chacun dans un seul circuit pour ce jeu (un tournoi à deux jeux peut servir deux circuits) ; une étape annoncée sans tournoi : ville et mois |
| Barème | Points par place ou groupe de places, propre au circuit |
| Résultats comptés | Toutes les étapes, ou les N meilleures |
| Coefficient d'étape | 1 par défaut, 2 pour une finale |
| Règlement, officiel, publié | Comme pour un tournoi |

- **Classement cumulé** : recalculé dès qu'une étape se termine ou est corrigée, sans attendre lundi. Égalité : victoires d'étape, puis meilleure place, puis rang partagé. Évolution : par rapport à l'étape précédente.
- **Une ligue en un seul tournoi** (championnat de la 4b) montre le tableau de ce tournoi au lieu d'un cumul ; la progression compte ses journées.
- **Les deux classements sont indépendants** : une étape officielle rapporte des points de circuit, et des points nationaux selon le barème national.
- **Annuaire** : écrans 9a et 9b ; filtres jeu et saison ; progression « 2 / 6 étapes » en texte et en segments. **Page** : écrans 10a et 10b ; étapes cliquables, tableau par étape, barème en
  clair, règle des meilleures étapes, export CSV.
- **Partage** : préfixe `c`, code choisi (`tk26`). Le lien arrive sur le classement ; QR : « Scannez pour voir le classement ».

## 7. Qui est montré

- Un classé non affichable **garde son rang et ses points** sous la mention « Joueur non affiché », sans département, team, évolution, tournois ni détail. Le retirer décalerait les autres et fausserait le calcul.
  L'export fait de même.
- **À régler avant le lancement** (2026-12-30) : la 4a a fixé depuis (§ 6) que la composition d'une team n'est jamais publiée et qu'une team n'est montrée que dans les
  épreuves où `inscriptions.nombres.teams_montrees` la garde. Deux conséquences à reporter ici et dans les plans : le palmarès d'un joueur n'a plus de ligne jouée par sa
  team (plan 6, « aligné par une team ») ; la ligne d'une team classée, son détail et le CSV ne doivent pas nommer un tournoi où elle n'est pas montrée.
- **Filtre par département** : les lignes « non affiché » en sont absentes ; les y laisser dirait leur département.
- **Classement et circuit Jeunes** : règle de la 4a (§ 6). Avant la 5a, tous y sont « non affichés » ; ensuite, l'accord du responsable légal le mentionne en toutes lettres **[décidé]**.

## 8. Ce qui change ailleurs

| Page | Changement |
|---|---|
| Registre | « Circuits » et « Classements » ouverts ; toutes les entrées « Compétitions » le sont alors |
| Page d'un jeu | Top 10 national (Open) et circuits associés |
| Profil d'un joueur, page d'une team | Rang par jeu, points par tournoi |
| Annuaire des joueurs | Rang et tri par rang, quand un jeu est choisi |
| Page d'un tournoi | « Circuit national Tekken 2026 · étape 3 sur 6 » ; points attribués dans les résultats |
| Sélections | Le rang vient du dernier relevé, dans la catégorie de la sélection ; la valeur saisie n'est plus lue. Absent pour un jeu en équipe, où ce sont des teams qui sont classées. Le nombre de sélections reste saisi : aucun historique ne permet de le compter |

## 9. API

`GET /api/v1/classements?jeu=&categorie=&departement=&page=`, `/classements/export.csv`, `/circuits`, `/circuits/{slug}`, `/circuits/{slug}/export.csv`, et une route `etats/…` par page. Conventions de la 3b ; aucune écriture.

## 10. Texte légal

Politique de confidentialité, nouvelle version provisoire : le rang national et les points s'ajoutent aux données publiées ; les relevés sont gardés comme archives sportives ; un joueur peut demander
que son pseudo en soit retiré, son rang restant sans nom.

## 11. Données de démonstration

Le circuit Tekken 2026 de la maquette (deux étapes finies, une en cours, trois à venir ; seule l'étape 2, gagnée par Kpakpato 3–2, est imposée : le tableau cumulé dessiné donne des places impossibles), les six autres circuits, dont un de 2025. Assez de résultats pour des classements de Tekken 8 et
Street Fighter 6 sur deux pages, un classement de teams pour MLBB, une catégorie Féminin, deux relevés, une égalité parfaite, un mineur au rang 3. Les nombres viennent du calcul, pas des maquettes.

## 12. Critères d'acceptation

- [ ] Le total de chaque classé de la démonstration est refait dans un test à partir des places et du barème.
- [ ] Septième résultat, résultat de plus de 12 mois, homologué, non homologué, places partagées, forfait, moins de huit participants, égalité parfaite : un test chacun.
- [ ] Un résultat corrigé ou un barème changé ne modifie aucun relevé existant ; la tâche lancée deux fois donne un seul relevé.
- [ ] Circuit : N meilleures étapes, finale double, étape corrigée, étape sans tournoi, ligue en un tournoi.
- [ ] Un non affichable : aucun pseudo ni département dans l'API, la page, le CSV ou le filtre par département.
- [ ] Flèches comprises sans couleur ; tableaux lisibles au lecteur d'écran et à 375 px sans défilement horizontal de la page.
- [ ] Le CSV neutralise un pseudo qui commence par `=`, `+`, `-` ou `@`.
- [ ] Conforme aux captures à 375 et 1440 px, § 4 compris ; aucun débordement ailleurs ; français et anglais ; `make poids` vert ; WCAG 2.1 AA ; `ci-ok` vert ; 100 % du code modifié couvert.

## 13. À confirmer par le porteur avant la mise en ligne

Barème, coefficient, seuil de huit participants, égalités, par la commission sportive ; annexe du règlement sportif qui les publie.

## 14. Laissé au constructeur

Forme des relevés en base, format du fichier CSV, tracé des segments de progression.

## 15. Organisation du travail

Mission devteam `circuits-classements`, branche `feature/circuits-classements`, partie de `develop` **après la fusion de la 4b**. Plans :
[docs/superpowers/plans/circuits-classements/](../plans/circuits-classements/README.md). Treize lots, confrontés au code réel de la 4b avant le lancement.

```
1-classements ─┬─ 3-demonstration (1, 2) ───────────────────────────────────────┐
               └─ 4-api-classements ── 5-api-circuits (2, 4) ── 6-api-blocs (3, 5)
2-circuits ────┘                                                                ├─ 13-ouverture
7-classement-composants ── 10-page-classements (3, 4, 7) ───────────────────────┤
8-circuit-composants (7) ─ 11-pages-circuits (3, 5, 7, 8) ──────────────────────┤
9-textes-legaux ───────────12-blocs (3, 6, 7) ──────────────────────────────────┘ (12 n'attend pas 9)
```

Les lots 1, 2, 7 et 9 démarrent ensemble ; le 8 attend le 7 (tokens, `Trend`, `Scale`).

### Lots

Conventions de la 4a (§ 17) : chemins relatifs à `apps/web/` sauf `api:` (`apps/api/apps/`) ; tout lot possède ses nouveaux composants, leur démonstration, leur test `e2e/tests/demo/` et
leur fiche `docs/composants/`.

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-classements` | | api | App `classements` : barème, calcul, relevé, tâche du lundi, lecture ; `Jeu.en_equipe` | `api:classements/**`, `api:jeux/{models,services}.py`, `api:jeux/migrations/**`, `api:jeux/tests/test_modele*.py` |
| `2-circuits` | | api | App `circuits` : modèles, cumul, services, lecture, préfixe `c` | `api:circuits/**` |
| `3-demonstration` | 1, 2 | complet | Données du § 11 | `api:{classements,circuits,tournois,inscriptions,matchs,joueurs,teams,jeux,selections}/demo*.py` et leurs `tests/test_demo*.py`, `api:{accueil,lieux,communautes}/tests/test_demo.py`, `api:chiffres/tests/test_chargement.py`, `e2e/tests/*.spec.ts` existants dont les comptes changent (liste dans le plan) |
| `4-api-classements` | 1 | complet | Classement, détail, CSV, état | `api:classements/{serializers,views,urls,export}.py` et `api:classements/tests/test_api*.py`, `api:noyau/tableur.py` et son test, `apps/api/openapi.yaml`, `src/api/schema.d.ts`, `src/fiches/**`, `src/proxy.test.ts` |
| `5-api-circuits` | 2, 4 | complet | Annuaire, page, CSV, états | `api:circuits/{serializers,views,urls,export}.py` et `api:circuits/tests/test_api*.py`, fichiers générés, `src/fiches/**`, `src/proxy.test.ts` |
| `6-api-blocs` | 3, 5 | complet | Rangs et points sur jeu, joueur, team, annuaire, tournoi, sélection | `api:{classements,circuits}/blocs.py` et leurs tests, `api:{joueurs,teams,jeux,selections,tournois,matchs}/**`, `api:{accueil,federation}/tests/**`, fichiers générés, `src/api/*.test.ts` des types touchés |
| `7-classement-composants` | | complet | `c-ranking-table` (détail compris), `c-trend`, `c-scale` (barème) ; `c-podium` avec points ; types et textes ; tokens | `src/api/classements*.ts`, `src/i18n/dictionnaires/classements.*`, `src/composants/Podium/**`, sa démonstration, son test et sa fiche, `src/styles/**` |
| `8-circuit-composants` | 7 | complet | `c-circuit-list`, `c-progress`, `c-stage-track`, `c-circuit-standings` ; types et textes | `src/api/circuits*.ts`, `src/i18n/dictionnaires/circuits.*` |
| `9-textes-legaux` | | complet | Version du § 10 | `api:legal/**`, `e2e/tests/legal.spec.ts` (version 0.7) |
| `10-page-classements` | 3, 4, 7 | complet | `/classements`, export | `src/app/[langue]/(site)/classements/**`, fichiers et composants du lot 7 sauf `src/styles/**`, `e2e/tests/classements.spec.ts`, `poids/classements.json` |
| `11-pages-circuits` | 3, 5, 7, 8 | complet | `/circuits`, `/circuits/[slug]`, exports, partage | `src/app/[langue]/(site)/circuits/**`, fichiers et composants du lot 8, `src/composants/Share*/**`, `src/i18n/dictionnaires/partage.*`, `e2e/tests/{circuits,circuit}.spec.ts`, `poids/{circuits,circuit}.json` |
| `12-blocs` | 3, 6, 7 | complet | Rangs et points sur les pages d'un jeu, d'un joueur, d'une team, d'une sélection, d'un tournoi et dans l'annuaire des joueurs | `src/app/[langue]/(site)/{jeux,joueurs,teams,selections,tournois}/**`, `src/api/{jeux,fiche-jeu,annuaires,fiche-joueur,fiche-team,palmares,selections,fiche-tournoi,resultats}*.ts`, `src/composants/{PlayerDirectory,ProfileHeader,ProfileResults,TeamHeader,TournamentHeader,FinalStandings,ResultFeed}/**`, leurs démonstrations, tests et fiches, `src/i18n/dictionnaires/{fiche-jeu,annuaires,fiche-joueur,fiche-team,fiche-selection,fiche-tournoi,resultats}.*`, `e2e/tests/{jeu,joueurs,joueur,teams,team,selection,tournoi}.spec.ts` et leurs fichiers `poids/` |
| `13-ouverture` | 1 à 12 | complet | Registre, pied de page, liens entre pages, parcours d'ensemble | Comme le lot 16 de la 4b, plus les composants des lots 7 et 8 et `docs/kit/lots/L2-competitions.md` en lecture |

### Contrats entre lots

```python
# 1 : apps/classements/models.py
#   Bareme(debut, places: JSON [[de, points], …], coefficient_homologue: Decimal, minimum_participants, resultats_comptes, auteur_motif) : jamais modifié, un nouveau remplace
#   Releve(fait_le, jour (unique hors motif), motif, bareme) ; LigneReleve(releve, jeu, categorie, joueur | team, rang, points, tournois, retenus: JSON, evolution, nouveau)
#   jeu, joueur, team en PROTECT ; un relevé et ses lignes refusent toute modification et toute suppression, en base ; anonymiser(joueur) est la seule exception
# 1 : apps/classements/calcul.py, sans base : points(place, participants, label, bareme) -> int ; totaliser(resultats, bareme) -> Total ; classer(totaux) -> list[Range]
# 1 : apps/classements/services.py : relever(jour: date | None = None, *, motif: str = "") -> Releve ; changer_bareme(donnees) -> Bareme
# 1 : apps/classements/lecture.py : dernier() -> Releve | None ; lignes(jeu, categorie) -> QuerySet[LigneReleve] ; rang(joueur | team, jeu, categorie) ; bareme_modifie_le() -> date | None
#     points_du_tournoi(epreuve) -> dict[int, int]      # inscription -> points nationaux, avec le barème en vigueur le jour où il a fini
# 1 : apps/classements/periodique.py : lundi 6 h, Africa/Porto-Novo ; jeux.Jeu + en_equipe: bool, rempli par migration de données d'après « format »
# 1 lit les résultats par matchs.lecture.classement(epreuve) (ClassementFinal) ; les autres apps n'importent de classements que lecture, blocs et services
# 2 : apps/circuits/models.py
#   Circuit(nom_fr, nom_en, slug, type, jeu, categorie, saison, bareme: JSON [[de, points], …], etapes_comptees null = toutes, reglement, officiel, publie)
#   Etape(circuit related_name « etapes », ordre, epreuve: OneToOne TournoiJeu null, ville_fr, ville_en, mois, coefficient)
# 2 : apps/circuits/services.py : creer_circuit, modifier_circuit, enregistrer_etapes(circuit, etapes), publier(circuit)
# 2 : apps/circuits/cumul.py : cumul(circuit, *, jusqu_a: int | None = None) -> list[LigneCumul] ; progression(circuit) -> Progression ; en cache, vidé à la fin ou à la correction d'une étape
# 2 : apps/circuits/lecture.py : publies() ; etape_de(epreuve) -> Etape | None ; du_jeu(jeu)
# Barème (national et de circuit) : [[1, 100], [2, 70], [3, 50], [4, 30], [9, 15], [17, 5]] : points à partir de cette place ; dernier palier 0 si rien au-delà
```

```ts
// Camp, LabelTournoi, CategorieTournoi, JeuCite, PlaceFinale : 4a et 4b
type Bareme = { de: number; a: number | null; points: number }[];
type Evolution = { sens: 'monte' | 'descend' | 'stable' | 'nouveau'; ecart: number } | null;      // null : camp masqué ou premier relevé
// 4 : GET /api/v1/classements?jeu=&categorie=&departement=&page=&langue=      jeu absent : le premier classé ; par 50
type Retenu = { tournoi: { slug: string; nom: string; langue: Langue; fin: string }; de: number; a: number; participants: number; label: LabelTournoi; coefficient: number; points: number };
type LigneClassement = { rang: number; camp: Camp; points: number; evolution: Evolution; tournois: number | null; dernier: Retenu | null; retenus: Retenu[] };
type Classement = Page & { jeu: (JeuCite & { en_equipe: boolean }) | null; jeux: JeuCite[]; categorie: CategorieTournoi; categories: CategorieTournoi[]; releve: string | null;
  bareme: Bareme; coefficient_homologue: number; minimum_participants: number; resultats_comptes: number; bareme_modifie_le: string | null;
  podium: LigneClassement[]; lignes: LigneClassement[]; departements: DepartementCite[]; reglement: { adresse: string; titre: string } | null };
//     camp masqué : { genre: 'masque' }, rang et points ; tournois null, dernier null, retenus [] ; le podium n'est servi que sans filtre et en page 1
// 4 : GET /api/v1/classements/export.csv ; état : etats/classements
// 5 : GET /api/v1/circuits?jeu=&saison=&page=&langue=
type LigneCircuit = { slug: string; nom: string; langue: Langue; type: 'circuit' | 'ligue' | 'championnat' | 'coupe'; jeu: JeuCite & { en_equipe: boolean }; categorie: CategorieTournoi; saison: string;
  progression: { faites: number; total: number; unite: 'etape' | 'journee' }; participants: number | null; statut: 'a-venir' | 'en-cours' | 'en-direct' | 'termine' };
type Circuits = Page & { lignes: LigneCircuit[]; filtres: { jeux: JeuCite[]; saisons: string[] } };
// 5 : GET /api/v1/circuits/{slug}?page=&langue=      et /circuits/{slug}/export.csv ; états : etats/circuits, etats/circuits/{slug}
type EtapeServie = { ordre: number; tournoi: { slug: string; nom: string; langue: Langue } | null; ville: string; debut: string | null; mois: string | null; coefficient: number;
  statut: 'a-venir' | 'en-cours' | 'en-direct' | 'termine' | 'annule' };
type LigneCumul = { rang: number; camp: Camp; evolution: Evolution; points: (number | null)[]; retenues: boolean[]; total: number };   // points : un par entrée de etapes, annulées comprises ; camp masqué : tous null
type FicheCircuit = LigneCircuit & Page & { officiel: boolean; etapes: EtapeServie[]; bareme: Bareme; etapes_comptees: number | null; apres: number | null;
  cumul: LigneCumul[]; ligue: Bracket['groupes'][number] | null; reglement: { url: string; ko: number } | null; lien: { prefixe: 'c'; code: string } | null };
// 6 : fiche d'un jeu : classement: LigneClassement[] (dix, Open) et circuits: LigneCircuit[] ; FicheJoueur, FicheTeam : rangs: { jeu: JeuCite; categorie: CategorieTournoi; rang: number;
//     points: number }[] ; LignePalmares et PlaceFinale : points: number | null ; LigneJoueur : rang: number | null, tri=rang (seulement si jeu est donné) ;
//     FicheTournoi : etapes: { circuit: { slug: string; nom: string; langue: Langue }; ordre: number; total: number }[] ; effectif d'une sélection : rang calculé

// 7
export function Trend(p: { evolution: Evolution; langue: Langue }): ReactNode;
export function RankingTable(p: { lignes: LigneClassement[]; enEquipe: boolean; langue: Langue; adresseCamp: (camp: Camp) => string | undefined;
  adresseTournoi: (slug: string) => string | undefined; compact?: boolean }): ReactNode;
export function Scale(p: { bareme: Bareme; langue: Langue; note?: ReactNode }): ReactNode;
// 8
export function CircuitList(p: { lignes: LigneCircuit[]; langue: Langue; adresse: (slug: string) => string }): ReactNode;
export function Progress(p: { faites: number; total: number; libelle: string }): ReactNode;
export function StageTrack(p: { etapes: EtapeServie[]; langue: Langue; adresse: (slug: string) => string }): ReactNode;
export function CircuitStandings(p: { fiche: FicheCircuit; langue: Langue; adresseCamp: (camp: Camp) => string | undefined; evolution: (evolution: Evolution) => ReactNode }): ReactNode;
```

L'évolution est donnée à `CircuitStandings` par la page, qui emploie aussi `Scale`.

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1, 2 | 3 à 6 | Modèles, services, `lecture` | Successifs |
| 1 | 2 | Résultats d'un tournoi | Chacun lit `matchs.lecture` ; aucun import entre eux |
| 3 | 4, 5 | `api:{classements,circuits}/**` | En même temps, sans fichier commun : démonstrations au 3 |
| 4, 5, 6 | tous | Fichiers générés, `src/fiches/**`, `src/proxy.test.ts` | Un seul actif à la fois |
| 7 | 8 | Tokens, `Trend`, `Scale` | `src/styles/**` au 7 seul ; le 8 reçoit l'évolution en paramètre |
| 7 | 10, 11, 12 | `RankingTable`, `Trend`, `Scale`, `Podium` | Successifs ; au 10, figés pour 11 et 12, un défaut se signale |
| 6 | 12 | Types des fiches | Successifs |
| 9 | tous | Textes légaux | Sans recouvrement |

### Arbitrages

Rendus au découpage, le 2026-12-28 :

- **Podium** : visible sans filtre, en première page ; sous un filtre par département, le tableau commence au premier du filtre.
- **Un relevé manqué** (serveur arrêté le lundi) est rattrapé au démarrage suivant de la tâche quotidienne de contrôle, à la date du jour réel ; jamais antidaté.
- **Points montrés sur un tournoi** : ceux du barème en vigueur à sa fin ; un tournoi qui ne compte pas n'en montre aucun.
- **Barème** : un enregistrement par version ; l'écran de réglage vient en 6b.
- **Étape annulée** : elle ne compte ni dans la progression, ni dans le cumul.
- **Rang d'une sélection** : la colonne saisie reste en base sans être lue ; elle sera retirée avec l'écran de la 6b.
- **`en_equipe`** : seule donnée qui dit si un jeu classe des teams ; le format libre reste un texte d'affichage.
- **CSV** : servi par l'API et relayé par une route du site ; séparateur « ; », UTF-8 avec BOM.

Rendus à la relecture croisée des treize plans, le même jour. Chaque plan les porte dans « Arbitrages reçus » ; les contrats ci-dessus sont corrigés. Ceux qui changent un comportement :

- **Retrait d'un ancien classement** : possible dès la 4c par une commande de gestion, `anonymiser_classement` ; l'écran vient en 6b.
- **Relevé à une date passée** : permis avec un motif, sur les seuls tournois finis à cette date ; l'instant réel du calcul est toujours gardé.
- **Détail des points** : une seconde ligne sous chaque classé, pour marcher sans JavaScript ; les lignes sont plus hautes que sur la maquette.
- **Cumul d'un circuit à 375 px** : les colonnes d'étapes restent, dans un cadre défilant ; la maquette les retirait.
- **Sélection** : aucun rang pour un membre non affichable.
- **Profil** : aucun rang Jeunes ; un tournoi joué au sein d'une team ne montre aucun point sur le profil du joueur.
- **Exports** : adresses du site sans extension, `/classements/export` et `/circuits/<slug>/export`.
- **Démonstration** : la ligue EA FC est finie, dix journées sur dix ; la maquette en montrait six.
