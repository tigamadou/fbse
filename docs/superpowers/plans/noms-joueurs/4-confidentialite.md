# Politique de confidentialité 0.3 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier la version 0.3, provisoire, de la seule politique de confidentialité, en français et en anglais,
sans toucher à la 0.1, à la 0.2 ni aux trois autres documents.

**Architecture** : une version publiée est immuable (service et déclencheur en base). La 0.3 a ses deux fichiers,
`contenus/fr-0.3.md` et `en-0.3.md`, qui portent le document en entier. `demo.EDITIONS` gagne une édition d'un seul
document ; `charger()` ne change pas : `publier_texte` ne fait rien quand la version est déjà publiée à l'identique, donc
le chargement vaut pour une base neuve, une base en 0.1, en 0.2 ou déjà en 0.3. Ni modèle, ni migration, ni service, ni
route ne changent.

**Stack** : Django 6.1, pytest, PostgreSQL 18, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-26-3b-bis-noms-joueurs.md` (§ 9, § 11 et § 14 « Organisation du travail » ;
elle fait autorité). Règles des versions : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md`. Plan de la mission
`noms-joueurs`, lot `4-confidentialite` sur 4.

## Exécution

- **Mission** : `noms-joueurs` · **Issue** : à créer
- **Branche** : `feature/noms-joueurs-4-confidentialite` · **Base** : `feature/noms-joueurs` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/noms-joueurs`, jamais de `--force`, jamais de
  `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Textes 0.3 en français et en anglais · `feature/noms-joueurs-4-confidentialite`
- [x] **Tâche 2** Édition 0.3 dans le chargement et test navigateur
- [x] **Tâche 3** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/plans/noms-joueurs/4-confidentialite.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{actualites,noyau}/**` (`valider_blocs`, commande `donnees_demo`)
- `apps/web/e2e/outils/**`, `apps/web/e2e/playwright.config.ts`, `apps/web/e2e/tests/demo/c-legal-layout.spec.ts` (son
  « version 0.1 » vient de la démonstration du composant : il ne change pas)
- `apps/web/src/**`
- `docs/superpowers/specs/**` (dont `2026-12-24-2c-textes-legaux.md`, que `contenus/fr.md` copie à l'octet près)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- `contenus/fr.md`, `en.md`, `fr-0.2.md` et `en-0.2.md` ne changent **pas d'un octet**.
- Le français de la 0.3 est **exactement** celui du § 9. Aucune autre phrase n'est réécrite : une phrase qui paraît fausse
  se signale.
- Aucune donnée réelle (dépôt public).
- Un test existant adapté doit prouver au moins autant qu'avant.
- « La 0.2 reste consultable comme les versions précédentes » (§ 11) : comme aujourd'hui, elle **reste en base**,
  inchangée. L'API et le site ne servent que la dernière version publiée, et la consultation publique des anciennes est
  hors v1 (spec 2c, § 3). Aucune route ni page à ajouter.
- Le test navigateur complet est laissé à la CI ; en local, seul `tests/legal.spec.ts` est joué.

## Points de revue

1. **0.1 et 0.2 intactes** : mêmes fichiers, mêmes lignes en base après le chargement.
2. **Un seul document** en 0.3 ; mentions légales et CGU restent en 0.1, protection des mineurs en 0.2.
3. **Texte** : entre la 0.2 et la 0.3, seuls les trois passages du § 9, dans les deux langues.
4. **Relance** : base neuve, base en 0.1, base en 0.2, puis une seconde fois sans rien changer.
5. **Date de mise à jour** : 26 décembre 2026 pour la 0.3.
6. **Contrôle visuel** de `/confidentialite` et `/en/confidentialite` à 375, 768, 1024, 1440 et 1920 px (captures du test
   navigateur).

---

### Tâche 1 : textes 0.3 en français et en anglais

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.3.md`, `apps/api/apps/legal/contenus/en-0.3.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py`, `apps/api/apps/legal/tests/test_redaction.py`,
  `apps/api/apps/legal/tests/test_demo.py`

**Interfaces :**
- Consomme : `apps.legal.redaction.lire(source: str) -> list[Texte]` ; `textes()` et `corps()` de `test_contenus.py`.
- Produit : deux fichiers d'un seul document chacun, la politique de confidentialité.

- [ ] **Étape 1** : dans `tests/test_contenus.py`, remplacer la première ligne par
  `"""Les nouvelles versions : la précédente, aux seules modifications de sa spec près."""`, puis ajouter à la fin :

```python
# Spec 3b bis, § 9 : les deux points sur les joueurs et la première phrase du dernier paragraphe
CHANGEMENTS_0_3: dict[str, dict[str, str]] = {
    "fr": {
        "equipes": (
            "pour les joueurs des équipes nationales, leur pseudo et, selon les cas, leur nom, leur photo, leur rôle de "
            "capitaine, leur rang national, leur nombre de sélections et leurs résultats ;"
        ),
        "annuaire": (
            "pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur nom, leur photo, leur département, "
            "leurs jeux, leurs identifiants de jeu, leurs passages en team et le mois de leur entrée dans la base ;"
        ),
        "ancienne": "Les joueurs sont présentés sous leur pseudo, pas sous leur nom civil.",
        "nouvelle": (
            "Les joueurs majeurs peuvent être présentés sous leur pseudo et leur nom. Leurs coordonnées personnelles "
            "ne sont pas publiées."
        ),
    },
    "en": {
        "equipes": (
            "for national team players, their gamer tag and, depending on the case, their name, their photo, their role "
            "as captain, their national ranking, their number of selections and their results;"
        ),
        "annuaire": (
            "for players in the directory, their gamer tag and, depending on the case, their name, their photo, their "
            "department, their games, their game IDs, their team history and the month they were added to the database;"
        ),
        "ancienne": "Players are presented under their gamer tag, not their legal name.",
        "nouvelle": (
            "Players who are adults may be presented under their gamer tag and their name. Their personal contact "
            "details are not published."
        ),
    },
}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_de_la_0_3(langue: str) -> None:
    changements = CHANGEMENTS_0_3[langue]
    confidentialite = deepcopy(textes(f"{langue}-0.2")[0])
    personnes = corps(confidentialite, "personnes-presentees")
    # Les deux points avant le dernier, celui des actualités
    points = personnes[1]["elements"]
    points[-3] = [{"texte": changements["equipes"]}]
    points[-2] = [{"texte": changements["annuaire"]}]
    debut = personnes[2]["texte"][0]
    assert debut["texte"].startswith(changements["ancienne"])
    debut["texte"] = changements["nouvelle"] + debut["texte"].removeprefix(changements["ancienne"])

    assert textes(f"{langue}-0.3") == [confidentialite]
```

- [ ] **Étape 2** : étendre les deux contrôles existants à la 0.3.

```python
# tests/test_redaction.py
@pytest.mark.parametrize("nom", ["fr", "fr-0.2", "fr-0.3"])
def test_aucun_mot_perdu(nom: str) -> None:

# tests/test_demo.py
@pytest.mark.parametrize("suffixe", ["", "-0.2", "-0.3"], ids=["0.1", "0.2", "0.3"])
def test_anglais_fidele_a_la_structure(suffixe: str) -> None:
```

- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal`. Attendu : `FileNotFoundError` sur `fr-0.3.md` et
  `en-0.3.md`, le reste vert.
- [ ] **Étape 4** : créer `contenus/fr-0.3.md`. Sous l'en-tête ci-dessous, recopier à l'identique la section de
  `fr-0.2.md` qui va de `## Politique de confidentialité` jusqu'à la ligne qui précède `## Protection des mineurs`
  (exclue).

```markdown
# Textes légaux provisoires, version 0.3 (spec 3b bis, § 9)

Statut : provisoires, **non relus par un juriste**. Version `0.3` de la seule politique de confidentialité, datée du 26
décembre 2026. Les versions précédentes restent dans `fr.md` et `fr-0.2.md`.
```

  Puis, dans « Personnes présentées sur le site », remplacer les deux points sur les joueurs par :

```markdown
- pour les joueurs des équipes nationales, leur pseudo et, selon les cas, leur nom, leur photo, leur rôle de capitaine, leur rang national, leur
  nombre de sélections et leurs résultats ;
- pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur nom, leur photo, leur département, leurs jeux, leurs identifiants de jeu, leurs
  passages en team et le mois de leur entrée dans la base ;
```

  et la première phrase du dernier paragraphe (« Les joueurs sont présentés sous leur pseudo, pas sous leur nom civil. »)
  par :

```markdown
Les joueurs majeurs peuvent être présentés sous leur pseudo et leur nom. Leurs coordonnées personnelles ne sont pas publiées.
```

  La suite du paragraphe (moteurs de recherche, correction et retrait, photo, mineurs) ne change pas.

- [ ] **Étape 5** : créer `contenus/en-0.3.md` de la même façon, depuis la section `## Privacy policy` de `en-0.2.md`
  (jusqu'à `## Protection of minors`, exclu).

```markdown
# Provisional legal texts, version 0.3 (spec 3b bis, § 9) — English translation

For information only. The French version prevails.
```

  Les deux points :

```markdown
- for national team players, their gamer tag and, depending on the case, their name, their photo, their role as captain,
  their national ranking, their number of selections and their results;
- for players in the directory, their gamer tag and, depending on the case, their name, their photo, their department,
  their games, their game IDs, their team history and the month they were added to the database;
```

  À la place de « Players are presented under their gamer tag, not their legal name. » :

```markdown
Players who are adults may be presented under their gamer tag and their name. Their personal contact details are not
published.
```

- [ ] **Étape 6** : `make test-cible T=apps/api/apps/legal`, tout vert ; `git diff --stat` ne montre aucun des quatre
  anciens fichiers ; cocher l'Avancement ; commit
  `feat(legal): rédige la version 0.3 de la politique de confidentialité`.

---

### Tâche 2 : édition 0.3 dans le chargement et test navigateur

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : `contenus/fr-0.3.md`, `en-0.3.md` (tâche 1) ; `publier_texte(donnees: DonneesVersion) -> Version`.
- Produit : après `demo.charger()`, sept versions publiées, dont `confidentialite` 0.3 du 2026-12-26.

- [ ] **Étape 1** : dans `tests/test_demo.py`, remplacer `publier_la_0_1`, `ATTENDUES` et les tests de chargement
  (`test_charger`, `test_charger_sur_une_base_en_0_1`, `test_charger_deux_fois`, `test_texte_0_2_modifie_apres_publication`)
  par ce qui suit. `FRANCAIS`, `ANGLAIS`, `NOUVEAUX`, `etat()`, `ANCIENNES`, `test_anglais_fidele_a_la_structure` et
  `test_texte_modifie_sous_un_numero_publie` restent ; `ANCIENNES` doit précéder son usage.

```python
def textes(nom: str) -> list[Texte]:
    return lire((CONTENUS / f"{nom}.md").read_text(encoding="utf-8"))


# Les éditions d'avant la 0.3 : numéro, date, suffixe des fichiers, documents
PASSEES = [
    ("0.1", date(2026, 12, 24), "", list(Version.Cle.values)),
    ("0.2", date(2026, 12, 25), "-0.2", NOUVEAUX),
]


def publier_les_editions(nombre: int) -> None:
    """L'état d'une base chargée avant la dernière édition."""
    for numero, jour, suffixe, documents in PASSEES[:nombre]:
        for document, francais, anglais in zip(documents, textes(f"fr{suffixe}"), textes(f"en{suffixe}"), strict=True):
            publier_texte(
                DonneesVersion(
                    document=document,
                    numero=numero,
                    mis_a_jour_le=jour,
                    introduction_fr=francais.introduction,
                    articles_fr=francais.articles,
                    introduction_en=anglais.introduction,
                    articles_en=anglais.articles,
                    provisoire=True,
                )
            )


ATTENDUES = sorted(
    ANCIENNES
    + [(cle, "0.2", date(2026, 12, 25), True, True) for cle in NOUVEAUX]
    + [("confidentialite", "0.3", date(2026, 12, 26), True, True)]
)
DERNIERES = {"mentions-legales": "0.1", "cgu": "0.1", "confidentialite": "0.3", "protection-des-mineurs": "0.2"}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_charger(client: Client, langue: str) -> None:
    demo.charger()

    assert etat() == ATTENDUES
    attendus = dict(zip(Version.Cle.values, textes(langue), strict=True))
    attendus |= dict(zip(NOUVEAUX, textes(f"{langue}-0.2"), strict=True))
    attendus |= dict(zip(["confidentialite"], textes(f"{langue}-0.3"), strict=True))
    for cle in Version.Cle.values:
        servi = client.get(f"/api/v1/legal/{cle}?langue={langue}").json()
        assert (servi["numero"], servi["langue"], servi["introduction"], servi["articles"]) == (
            DERNIERES[cle],
            langue,
            attendus[cle].introduction,
            attendus[cle].articles,
        )


@pytest.mark.parametrize("editions", [1, 2], ids=["base en 0.1", "base en 0.2"])
def test_charger_sur_une_base_existante(editions: int) -> None:
    publier_les_editions(editions)
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert list(Version.objects.order_by("pk").values())[: len(avant)] == avant
    assert etat() == ATTENDUES


def test_charger_deux_fois() -> None:
    demo.charger()
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert len(avant) == 7
    assert list(Version.objects.order_by("pk").values()) == avant


@pytest.mark.parametrize(("editions", "numero"), [(1, "0.2"), (2, "0.3")])
def test_texte_modifie_apres_publication(editions: int, numero: str) -> None:
    publier_les_editions(editions)
    publier_texte(donnees(document="confidentialite", numero=numero))
    avant = list(Version.objects.order_by("pk").values())

    with pytest.raises(VersionRefusee, match=rf"^confidentialite {re.escape(numero)} est déjà publiée"):
        call_command("donnees_demo")

    assert list(Version.objects.order_by("pk").values()) == avant
```

  Importer `Texte` avec `lire` : `from apps.legal.redaction import Texte, lire`.

- [ ] **Étape 2** : dans `apps/web/e2e/tests/legal.spec.ts`, une seule ligne de `VERSIONS` change (elle vaut pour les
  deux langues).

```ts
  confidentialite: ['0.3', '2026-12-26'],
```

- [ ] **Étape 3** : voir les échecs. `make test-cible T=apps/api/apps/legal` : la confidentialité est encore en 0.2. Puis,
  avec le jeton e2e, `make e2e-fixtures` et `make e2e ARGS="tests/legal.spec.ts"` : seuls les tests « affiche le texte de
  l'API » de la confidentialité échouent.
- [ ] **Étape 4** : dans `demo.py`, ajouter l'édition à la fin de `EDITIONS` et mettre à jour la première ligne du
  docstring. `charger()` ne change pas.

```python
"""Textes provisoires des documents légaux : la 0.1 des quatre, la 0.2 de deux d'entre eux, puis la 0.3 de la politique
de confidentialité.
```

```python
    Edition("0.3", date(2026, 12, 26), "-0.3", (Version.Cle.CONFIDENTIALITE.value,)),
```

- [ ] **Étape 5** : `make test-cible T=apps/api/apps/legal`, `make e2e-fixtures` (la base du lot, en 0.2, passe en 0.3),
  `make e2e ARGS="tests/legal.spec.ts"` : tout vert aux cinq largeurs. Relancer `make e2e-fixtures` : aucun refus.
  Cocher l'Avancement ; commit `feat(legal): publie la politique de confidentialité 0.3 au chargement`.

---

### Tâche 3 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] Tests ciblés du lot : `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/noms-joueurs` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/legal.spec.ts"` vert.
- [ ] Contrôle visuel : ouvrir les captures `legal-confidentialite-{fr,en}-{375,768,1024,1440,1920}.png` (dossier
  `resultats/captures` du test navigateur) : texte complet, aucun débordement.
- [ ] Périmètre :
  `make devteam-perimetre LOT=4-confidentialite PLAN=docs/superpowers/plans/noms-joueurs/4-confidentialite.md BASE=origin/feature/noms-joueurs` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
