# Spec 4c : Circuits et classements

Statut : proposée, à valider par le porteur.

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

- Officiel ×1, homologué ×0,5, arrondi à l'entier supérieur. Un forfait dès le premier match ou une disqualification : aucun point. Moins de huit participants : aucun point **[à confirmer]**.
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
- **Filtre par département** : les lignes « non affiché » en sont absentes ; les y laisser dirait leur département.
- **Classement et circuit Jeunes** : règle de la 4a (§ 6). Avant la 5a, tous y sont « non affichés » ; ensuite, l'accord du responsable légal le mentionne en toutes lettres **[à confirmer]**.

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
