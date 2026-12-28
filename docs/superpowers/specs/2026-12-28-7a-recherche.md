# Spec 7a : Recherche globale

Statut : validée par le porteur le 2026-12-28.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md) et les specs 2a à 5b, dont elle réemploie les règles de visibilité. Fiche du kit : [L6](../../kit/lots/L6-utilitaires.md), partie « Recherche ». Rien n'a encore été décidé
par le porteur ici ; **[à confirmer]** signale ce qui change le produit.

## 1. But

Trouver un joueur, une team, un tournoi ou un lieu sans savoir où il est rangé, même mal orthographié.

**Réussi si** : le bon résultat est dans les trois premiers pour un pseudo tapé avec une faute ; la réponse arrive en moins d'une seconde en 3G.

**Échec même si tout fonctionne** : une personne non affichable qui apparaît, ou dont l'existence se devine ; une recherche enregistrée avec son auteur.

## 2. Périmètre

**Dedans** : page `/recherche`, bouton de l'en-tête, recherche de la page 404, proposition d'orthographe. **Dehors** : recherche du panel (6b), recherche dans le texte des documents PDF, suggestions personnalisées.

## 3. Approches étudiées

| Moteur | Compromis | Choix |
|---|---|---|
| **PostgreSQL (accents et fautes de frappe)** | Rien à installer, toujours à jour, mêmes règles de visibilité ; suffisant jusqu'à des dizaines de milliers de fiches | **Proposée** |
| Moteur dédié (Meilisearch…) | Plus fin ; un service à héberger, une copie à synchroniser et donc un risque de montrer une fiche retirée | Écartée |

## 4. Quand les sources se contredisent

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Types | Sept sur la maquette | Neuf : s'y ajoutent associations et circuits, livrés depuis |
| « Un joueur sans compte peut être référencé sous un autre pseudo » | Conseil d'aide | Gardé, tel quel |
| Numéro « 34a » et « 5.30 » | Deux numéros | Même écran |

## 5. Ce qui se cherche

| Type | Champs |
|---|---|
| Joueurs | Pseudo ; nom, s'il est publié |
| Teams, associations, communautés | Nom, tag ou sigle, ville |
| Tournois, circuits | Nom, jeu, ville, lieu |
| Jeux | Nom, code, éditeur |
| Lieux | Nom, ville |
| Actualités | Titre, chapô |

- **Seulement ce que le visiteur peut déjà voir** : chaque type emploie la fonction qui filtre sa propre liste. Jamais une copie dans un index séparé.
- Un mineur avec accord (5a) se trouve par son pseudo, comme dans l'annuaire. Un non affichable n'est ni montré, ni compté, ni proposé en correction.
- **Ordre** : égalité exacte, début du nom, début d'un mot, contenu, ressemblance ; à égalité, le plus actif puis l'alphabet. Un nom compte plus qu'une ville.
- Accents, casse, tirets et espaces ignorés. De 2 à 80 caractères. La langue de la page choisit les titres, l'autre langue est cherchée aussi.

## 6. Page (`/recherche?q=&type=`)

Écrans 34a et 34b.

- **Tout** : un groupe par type, trois résultats, « Voir tous les tournois ». Groupe vide : absent. L'ordre des groupes suit le meilleur résultat. **Onglet d'un type** : pagination par 20.
- **Frappe** : attente de 300 ms, requête précédente annulée, adresse mise à jour sans remplir l'historique, nombre de résultats annoncé une fois. Sans JavaScript : un formulaire ordinaire.
- **Aucun résultat** : « Vouliez-vous dire tekken ? » seulement si ce terme donne des résultats ; les trois conseils ; liens vers les annuaires.
- **Vide** : le champ et des raccourcis ; ni historique, ni « recherches populaires ».
- **En-tête** : le bouton mène à la page, champ prêt à écrire. **404** : le champ revient, comme sur la capture 35a.
- Jamais indexée. API en panne : `c-error-state`, saisie gardée ; la 404, elle, s'affiche toujours.

## 7. API et vie privée

`GET /api/v1/recherche?q=&type=&page=&langue=`. Une seule route, nombre de requêtes à la base constant, réponse en moins de 300 ms avec 20 000 joueurs et 2 000 tournois. Limite : 60 recherches par minute et par adresse IP. **Les termes cherchés ne sont ni
enregistrés, ni rattachés à un compte**, et sont retirés de tous les journaux : proxy, Next.js et API. La confidentialité le dit, dans une nouvelle version provisoire.

## 8. Données de démonstration

Les fiches existantes suffisent ; s'y ajoutent des homonymes et un non affichable dont le pseudo ressemble à celui d'un joueur public.

## 9. Critères d'acceptation

- [ ] « kpa », « cotonou », « zangbeto » sans accent, « tekan » → « tekken », tag seul, nom de famille, terme anglais : le résultat attendu, dans l'ordre attendu.
- [ ] Un non affichable, un brouillon, une fiche dépubliée : absents des résultats, des totaux et des corrections, dès la requête suivante.
- [ ] Caractères spéciaux (`%`, `_`, guillemets), 80 caractères, un seul caractère : aucune erreur, message clair.
- [ ] Frappe rapide : jamais les résultats d'un ancien terme. Clavier, lecteur d'écran et sans JavaScript.
- [ ] Temps du § 7 tenus sur le volume dit ; aucun terme cherché dans les journaux.
- [ ] Conforme aux captures à 375 et 1440 px ; aucun débordement ailleurs ; français et anglais ; `make poids` vert (type standard) ; WCAG 2.1 AA ; `ci-ok` vert ; 100 % du code modifié couvert.

## 10. Laissé au constructeur

Index PostgreSQL, seuil de ressemblance, poids exacts du classement.

## 11. Organisation du travail

Mission devteam `recherche`, branche `feature/recherche`, partie de `develop` **après la fusion de la 6c**. Plans : [docs/superpowers/plans/recherche/](../plans/recherche/README.md). Cinq lots, confrontés au code réel avant le
lancement.

```
1-moteur ── 2-api-recherche ──┐
3-recherche-composants ───────┴─ 4-page-recherche ── 5-ouverture (4, et textes légaux compris)
```

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune (4a, § 17) |
|---|---|---|---|---|
| `1-moteur` | | api | Index, fonctions de recherche par type, ordre, correction, démonstration, volume du § 7 | `api:recherche/**` hors `{serializers,views,urls}.py`, un `recherche.py` et une migration d'index par app cherchée (`api:*/recherche.py`, `api:*/migrations/*_recherche.py`, `api:*/tests/test_recherche.py`), `api:joueurs/demo*.py` et leurs tests |
| `2-api-recherche` | 1 | complet | Route, limite, journaux sans terme cherché | `api:recherche/{serializers,views,urls}.py` et `tests/test_api*.py`, `/docker/Caddyfile`, `/apps/api/config/settings.py`, `/apps/web/next.config.ts`, `/scripts/journaux-recherche.sh`, `/make/standard.mk`, `/.github/workflows/ci.yml`, fichiers générés |
| `3-recherche-composants` | | complet | `c-search-field`, `c-search-results`, `c-search-suggestion` ; types et textes | `src/composants/SearchBox/**`, sa démonstration, son test et sa fiche, `src/api/recherche*.ts`, `src/i18n/dictionnaires/recherche.*`, `src/styles/**` |
| `4-page-recherche` | 2, 3 | complet | `/recherche`, frappe, sans JavaScript, erreurs | `src/app/[langue]/(site)/recherche/**`, fichiers et composants du lot 3 sauf `src/styles/**`, `e2e/tests/recherche.spec.ts`, `poids/recherche.json` |
| `5-ouverture` | 4 | complet | Bouton de l'en-tête, champ de la 404, confidentialité, parcours du § 9 | `src/composants/{SiteHeader,Introuvable}/**`, `src/app/global-not-found*`, `src/config/**`, `src/fiches/**`, `src/proxy*.ts`, `api:legal/**`, `e2e/tests/**`, `e2e/outils/adresses.json`, `src/i18n/dictionnaires/erreurs.*`, `docs/superpowers/specs/README.md` |

```python
# 1 : chaque app cherchée déclare dans recherche.py : SOURCE = Source(type, publiables: Callable[[], QuerySet], champs: Sequence[Champ], activite, tri, presenter) ; découverte comme les routes ; publiables est la fonction de sa propre liste
# 1 : apps/recherche/moteur.py : chercher(terme: str, *, type: str | None, page: str, langue: Langue) -> Resultats ; proposer(terme) -> str | None, seulement d'après des fiches publiables et si la correction donne des résultats
```

```ts
// 2 : GET /api/v1/recherche?q=&type=&page=&langue=      q hors de 2 à 80 caractères : { trop: 'court' | 'long' }, 200 ; 429 au-delà de 60 par minute
type TypeCherche = 'joueurs' | 'teams' | 'tournois' | 'circuits' | 'jeux' | 'lieux' | 'communautes' | 'associations' | 'actualites';
type Trouve = { type: TypeCherche; slug: string; nom: string; langue: Langue; detail: string; image: ImageServie | null };
type Recherche = { q: string; trop: 'court' | 'long' | null; total: number; proposition: string | null; groupes: { type: TypeCherche; total: number; lignes: Trouve[] }[]; page: number; pages: number };
```

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 2 | `api:recherche/**` | Successifs |
| 2 | 3, 4 | Contrat `Recherche`, fichiers générés | Le 3 écrit le type, le 4 prouve la correspondance |
| 3 | 4 | Composants | Successifs |
| 4 | 5 | Page, 404, en-tête | Successifs |

**Arbitrages** : la limite compte par adresse IP, avec `noyau.limites` ; en panne de Redis, la recherche répond. La frappe appelle l'API depuis le navigateur ; le terme n'est écrit que dans l'adresse de la page, que les journaux
masquent. `SearchBox`, déjà livré, est étendu, pas doublé.

Rendus à la relecture croisée des plans, le 2026-12-28 (le détail est dans les « Arbitrages reçus » de chaque plan) :

- **Onglets** : la réponse garde tous les types trouvés avec leur nombre ; seul le type demandé porte des lignes.
- **« tekan »** trouve « Tekken 8 » par ressemblance ; « vouliez-vous dire » sert aux fautes plus éloignées.
- **Limite de 60 recherches par minute et par adresse** : elle peut gêner des visiteurs d'un même opérateur mobile. *À confirmer par le porteur.*
- **Journaux** : le terme est absent de ceux du proxy, de l'API, de Next.js et de PostgreSQL ; `make journaux-recherche` le prouve.
- **En-tête sur téléphone** : celui du site est gardé, sans la barre « retour » de la maquette 34b. *À confirmer par le porteur.*
- **Actions à risque à accorder au lancement** : extension PostgreSQL `pg_trgm`, `docker/Caddyfile`, `.github/workflows/ci.yml`.
