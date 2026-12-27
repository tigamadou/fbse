# Politique de confidentialité 0.4 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier la version 0.4, provisoire, de la seule politique de confidentialité, en français et en anglais,
sans toucher à la 0.1, à la 0.2, à la 0.3 ni aux trois autres documents.

**Architecture** : une version publiée est immuable (service et déclencheur en base). La 0.4 a ses deux fichiers,
`contenus/fr-0.4.md` et `en-0.4.md`, qui portent le document en entier. `demo.EDITIONS` gagne une édition d'un seul
document ; `charger()` ne change pas : `publier_texte` ne fait rien quand la version est déjà publiée à l'identique, donc
le chargement vaut pour une base neuve, en 0.1, 0.2, 0.3 ou déjà en 0.4. Ni modèle, ni migration, ni service, ni route
ne changent.

**Stack** : Django 6.1, pytest, PostgreSQL 18, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 12, § 14 et § 17 « Organisation du
travail » ; elle fait autorité). Règles des versions : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md`. Plan
de la mission `lieux-communautes`, lot `10-confidentialite` sur 14.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : #336
- **Branche** : `feature/lieux-communautes-10-confidentialite` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Textes 0.4 en français et en anglais · `feature/lieux-communautes-10-confidentialite`
- [x] **Tâche 2** Édition 0.4 dans le chargement et test navigateur
- [x] **Tâche 3** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/plans/lieux-communautes/10-confidentialite.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{actualites,noyau}/**` (`valider_blocs`, commande `donnees_demo`)
- `apps/web/e2e/outils/**`, `apps/web/e2e/playwright.config.ts`
- `apps/web/src/**`
- `docs/superpowers/specs/**` (dont `2026-12-24-2c-textes-legaux.md`, que `contenus/fr.md` copie à l'octet près)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- `contenus/fr.md`, `en.md`, `fr-0.2.md`, `en-0.2.md`, `fr-0.3.md` et `en-0.3.md` ne changent **pas d'un octet**.
- Le français ajouté est **exactement** celui du § 12 de la spec. Aucune autre phrase n'est réécrite : une phrase qui
  paraît fausse se signale.
- Aucune donnée réelle (dépôt public).
- Un test existant adapté doit prouver au moins autant qu'avant.
- La 0.3 reste en base, inchangée ; l'API et le site ne servent que la dernière version publiée. Aucune route ni page à
  ajouter.
- Le test navigateur complet est laissé à la CI ; en local, seul `tests/legal.spec.ts` est joué.

## Points de revue

1. **0.1, 0.2 et 0.3 intactes** : mêmes fichiers, mêmes lignes en base après le chargement.
2. **Un seul document** en 0.4 ; mentions légales et CGU restent en 0.1, protection des mineurs en 0.2.
3. **Texte** : entre la 0.3 et la 0.4, seuls les cinq changements du § 12, dans les deux langues.
4. **Relance** : base neuve, en 0.1, 0.2 ou 0.3, puis une seconde fois sans rien changer.
5. **Date de mise à jour** : 27 décembre 2026 pour la 0.4.
6. **Moteurs de recherche** : la phrase ne parle plus que du joueur majeur, dans les deux langues ; les mineurs n'ont pas de
   profil public.
7. **Contrôle visuel** de `/confidentialite` et `/en/confidentialite` à 375, 768, 1024, 1440 et 1920 px (captures du test
   navigateur).

---

### Tâche 1 : textes 0.4 en français et en anglais

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.4.md`, `apps/api/apps/legal/contenus/en-0.4.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py`, `apps/api/apps/legal/tests/test_redaction.py`,
  `apps/api/apps/legal/tests/test_demo.py`

**Interfaces :**
- Consomme : `apps.legal.redaction.lire(source: str) -> list[Texte]` ; `textes(nom)` et `corps(texte, cle)` de
  `test_contenus.py`.
- Produit : deux fichiers d'un seul document chacun, la politique de confidentialité.

- [ ] **Étape 1** : ajouter à la fin de `tests/test_contenus.py` :

```python
# Spec 3c, § 12 : deux points et une phrase ajoutés, deux phrases et un paragraphe remplacés
CHANGEMENTS_0_4: dict[str, dict[str, Any]] = {
    "fr": {
        "points": [
            "pour les lieux de l'annuaire, le nom, le téléphone et l'adresse e-mail de leur responsable, avec son "
            "accord ;",
            "des photos de ces lieux, où des personnes peuvent apparaître ;",
        ],
        "ancienne": "Leurs coordonnées personnelles ne sont pas publiées.",
        "nouvelle": "Les coordonnées personnelles d'un joueur, majeur ou mineur, ne sont jamais publiées à ce titre.",
        "ancien_profil": "Leur profil peut apparaître dans les moteurs de recherche.",
        "nouveau_profil": "Le profil d'un joueur majeur peut apparaître dans les moteurs de recherche.",
        "retrait": (
            " Le responsable d'un lieu, ou une personne visible sur une photo, peut demander un retrait par le même "
            "formulaire."
        ),
        "liens": (
            "Les boutons de partage, les liens pour rejoindre une communauté et tous les liens vers d'autres sites "
            "(WhatsApp, Facebook, X, Telegram, Google Maps, OpenStreetMap…) ne transmettent rien tant que vous ne les "
            "ouvrez pas. Ensuite, les règles de ces services s'appliquent. Dans un groupe, votre numéro ou votre profil "
            "peut être visible des autres membres."
        ),
    },
    "en": {
        "points": [
            "for venues in the directory, the name, telephone number and e-mail address of their manager, with that "
            "person's consent;",
            "photos of these venues, in which people may appear;",
        ],
        "ancienne": "Their personal contact details are not published.",
        "nouvelle": (
            "A player's personal contact details, whether the player is an adult or a minor, are never published on "
            "that basis."
        ),
        "ancien_profil": "Their profile may appear in search engines.",
        "nouveau_profil": "The profile of an adult player may appear in search engines.",
        "retrait": " The manager of a venue, or a person visible in a photo, may ask for removal through the same form.",
        "liens": (
            "The share buttons, the links to join a community and all links to other sites (WhatsApp, Facebook, X, "
            "Telegram, Google Maps, OpenStreetMap…) send nothing until you open them. After that, the rules of those "
            "services apply. In a group, your number or your profile may be visible to other members."
        ),
    },
}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_de_la_0_4(langue: str) -> None:
    changements = CHANGEMENTS_0_4[langue]
    confidentialite = deepcopy(textes(f"{langue}-0.3")[0])
    personnes = corps(confidentialite, "personnes-presentees")
    # Avant le dernier point, celui des actualités
    points = personnes[1]["elements"]
    points[-1:-1] = [[{"texte": point}] for point in changements["points"]]
    debut, fin = personnes[2]["texte"][0], personnes[2]["texte"][-1]
    assert changements["ancienne"] in debut["texte"]
    debut["texte"] = debut["texte"].replace(changements["ancienne"], changements["nouvelle"])
    assert changements["ancien_profil"] in debut["texte"]
    debut["texte"] = debut["texte"].replace(changements["ancien_profil"], changements["nouveau_profil"])
    fin["texte"] += changements["retrait"]
    corps(confidentialite, "cookies")[1] = {"type": "paragraphe", "texte": [{"texte": changements["liens"]}]}

    assert textes(f"{langue}-0.4") == [confidentialite]
```

- [ ] **Étape 2** : étendre les deux contrôles existants à la 0.4.

```python
# tests/test_redaction.py
@pytest.mark.parametrize("nom", ["fr", "fr-0.2", "fr-0.3", "fr-0.4"])
def test_aucun_mot_perdu(nom: str) -> None:

# tests/test_demo.py
@pytest.mark.parametrize("suffixe", ["", "-0.2", "-0.3", "-0.4"], ids=["0.1", "0.2", "0.3", "0.4"])
def test_anglais_fidele_a_la_structure(suffixe: str) -> None:
```

- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal`. Attendu : `FileNotFoundError` sur `fr-0.4.md` et
  `en-0.4.md`, le reste vert.
- [ ] **Étape 4** : créer `contenus/fr-0.4.md`. Sous l'en-tête ci-dessous, recopier à l'identique tout `fr-0.3.md` à
  partir de `## Politique de confidentialité`, puis faire les cinq changements qui suivent.

```markdown
# Textes légaux provisoires, version 0.4 (spec 3c, § 12)

Statut : provisoires, **non relus par un juriste**. Version `0.4` de la seule politique de confidentialité, datée du 27
décembre 2026. Les versions précédentes restent dans `fr.md`, `fr-0.2.md` et `fr-0.3.md`.
```

  1. « Personnes présentées sur le site » : deux points dans la liste, juste avant « les personnes citées ou
     photographiées dans les actualités. » :

```markdown
- pour les lieux de l'annuaire, le nom, le téléphone et l'adresse e-mail de leur responsable, avec son accord ;
- des photos de ces lieux, où des personnes peuvent apparaître ;
```

  2. Même article, dernier paragraphe : « Leurs coordonnées personnelles ne sont pas publiées. » devient

```markdown
Les coordonnées personnelles d'un joueur, majeur ou mineur, ne sont jamais publiées à ce titre.
```

  La phrase qui suit, « Leur profil peut apparaître dans les moteurs de recherche. », devient

```markdown
Le profil d'un joueur majeur peut apparaître dans les moteurs de recherche.
```

  3. Fin du même paragraphe, après « [Protection des mineurs](/protection-des-mineurs). », ajouter

```markdown
Le responsable d'un lieu, ou une personne visible sur une photo, peut demander un retrait par le même formulaire.
```

  4. « Cookies et mesure d'audience » : le second paragraphe (« Les boutons de partage et les liens vers … ») devient

```markdown
Les boutons de partage, les liens pour rejoindre une communauté et tous les liens vers d'autres sites (WhatsApp, Facebook, X, Telegram, Google Maps,
OpenStreetMap…) ne transmettent rien tant que vous ne les ouvrez pas. Ensuite, les règles de ces services s'appliquent. Dans un groupe, votre numéro
ou votre profil peut être visible des autres membres.
```

- [ ] **Étape 5** : créer `contenus/en-0.4.md` de la même façon, depuis `## Privacy policy` de `en-0.3.md`.

```markdown
# Provisional legal texts, version 0.4 (spec 3c, § 12) — English translation

For information only. The French version prevails.
```

  1. Avant « people mentioned or photographed in the news. » :

```markdown
- for venues in the directory, the name, telephone number and e-mail address of their manager, with that person's
  consent;
- photos of these venues, in which people may appear;
```

  2. « Their personal contact details are not published. » (coupée sur deux lignes dans la source) devient

```markdown
A player's personal contact details, whether the player is an adult or a minor, are never published on that basis.
```

  La phrase qui suit, « Their profile may appear in search engines. », devient

```markdown
The profile of an adult player may appear in search engines.
```

  3. Fin du même paragraphe, après « [Protection of minors](/protection-des-mineurs) page. » :

```markdown
The manager of a venue, or a person visible in a photo, may ask for removal through the same form.
```

  4. Second paragraphe de « Cookies and audience measurement » :

```markdown
The share buttons, the links to join a community and all links to other sites (WhatsApp, Facebook, X, Telegram, Google
Maps, OpenStreetMap…) send nothing until you open them. After that, the rules of those services apply. In a group, your
number or your profile may be visible to other members.
```

- [ ] **Étape 6** : `make test-cible T=apps/api/apps/legal`, tout vert ; `git diff --stat` ne montre aucun des six
  anciens fichiers ; cocher l'Avancement ; commit
  `feat(legal): rédige la version 0.4 de la politique de confidentialité`.

---

### Tâche 2 : édition 0.4 dans le chargement et test navigateur

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : `contenus/fr-0.4.md`, `en-0.4.md` (tâche 1) ; `publier_texte(donnees: DonneesVersion) -> Version` ;
  `Edition(numero: str, mis_a_jour_le: date, suffixe: str, documents: tuple[str, ...])`.
- Produit : après `demo.charger()`, huit versions publiées, dont `confidentialite` 0.4 du 2026-12-27.

- [ ] **Étape 1** : dans `tests/test_demo.py`, adapter les constantes et les tests de chargement. Les corps de
  `publier_les_editions`, `test_charger_sur_une_base_existante` et `test_texte_modifie_apres_publication` ne changent pas.

```python
# Les éditions d'avant la 0.4
PASSEES = [
    ("0.1", date(2026, 12, 24), "", list(Version.Cle.values)),
    ("0.2", date(2026, 12, 25), "-0.2", NOUVEAUX),
    ("0.3", date(2026, 12, 26), "-0.3", ["confidentialite"]),
]

ATTENDUES = sorted(
    ANCIENNES
    + [(cle, "0.2", date(2026, 12, 25), True, True) for cle in NOUVEAUX]
    + [("confidentialite", "0.3", date(2026, 12, 26), True, True)]
    + [("confidentialite", "0.4", date(2026, 12, 27), True, True)]
)
DERNIERES = {"mentions-legales": "0.1", "cgu": "0.1", "confidentialite": "0.4", "protection-des-mineurs": "0.2"}
```

  - `test_charger` : la confidentialité attendue vient de `textes(f"{langue}-0.4")` (au lieu de `-0.3`).
  - `test_charger_sur_une_base_existante` : `@pytest.mark.parametrize("editions", [1, 2, 3], ids=["base en 0.1",
    "base en 0.2", "base en 0.3"])`.
  - `test_charger_deux_fois` : `assert len(avant) == 8`.
  - `test_texte_modifie_apres_publication` : `@pytest.mark.parametrize(("editions", "numero"), [(1, "0.2"), (2, "0.3"),
    (3, "0.4")])`.

- [ ] **Étape 2** : dans `apps/web/e2e/tests/legal.spec.ts`, une seule ligne de `VERSIONS` change (elle vaut pour les
  deux langues).

```ts
  confidentialite: ['0.4', '2026-12-27'],
```

- [ ] **Étape 3** : voir les échecs. `make test-cible T=apps/api/apps/legal` : la confidentialité est encore en 0.3.
  Puis, avec le jeton e2e, `make e2e-fixtures` et `make e2e ARGS="tests/legal.spec.ts"` : seuls les tests « affiche le
  texte de l'API » de la confidentialité échouent.
- [ ] **Étape 4** : dans `demo.py`, ajouter l'édition à la fin de `EDITIONS` et mettre à jour la première phrase du
  docstring. `charger()` ne change pas.

```python
"""Textes provisoires des documents légaux : la 0.1 des quatre, la 0.2 de deux d'entre eux, puis la 0.3 et la 0.4 de la
politique de confidentialité.
```

```python
    Edition("0.4", date(2026, 12, 27), "-0.4", (Version.Cle.CONFIDENTIALITE.value,)),
```

- [ ] **Étape 5** : `make test-cible T=apps/api/apps/legal`, `make e2e-fixtures` (la base du lot, en 0.3, passe en 0.4),
  `make e2e ARGS="tests/legal.spec.ts"` : tout vert aux cinq largeurs. Relancer `make e2e-fixtures` : aucun refus.
  Cocher l'Avancement ; commit `feat(legal): publie la politique de confidentialité 0.4 au chargement`.

---

### Tâche 3 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot : `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/legal.spec.ts"` vert.
- [ ] Contrôle visuel : ouvrir les captures `legal-confidentialite-{fr,en}-{375,768,1024,1440,1920}.png` (dossier
  `resultats/captures` du test navigateur) : texte complet, aucun débordement.
- [ ] Périmètre :
  `make devteam-perimetre LOT=10-confidentialite PLAN=docs/superpowers/plans/lieux-communautes/10-confidentialite.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler (dont
  le point de revue 6).
