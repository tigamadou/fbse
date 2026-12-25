# Textes légaux 0.2 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier la version 0.2, provisoire, de la politique de confidentialité et de la protection des mineurs,
en français et en anglais, sans toucher à la 0.1 ni aux deux autres documents.

**Architecture** : une version publiée est immuable (service et déclencheur en base). `contenus/fr.md` et `en.md`
restent les sources de la 0.1, inchangées. La 0.2 a ses deux fichiers, `contenus/fr-0.2.md` et `en-0.2.md`, qui
portent les deux documents en entier. `demo.charger()` publie la 0.1 des quatre documents puis la 0.2 des deux :
`publier_texte` ne fait rien quand la version est déjà publiée à l'identique, donc le chargement vaut pour une base
neuve, une base en 0.1 et une base en 0.2. Ni modèle, ni migration, ni service, ni route ne changent.

**Stack** : Django 6.1, pytest, PostgreSQL 18, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-25-3b-joueurs-teams.md` (§ 13, § 15 et § 18 « Organisation du travail » ;
elle fait autorité). Règles des versions : `docs/superpowers/specs/2026-12-24-2c-pages-legales-404.md`. Plan de la
mission `joueurs-teams`, lot `5-textes-legaux` sur 7.

## Exécution

- **Mission** : `joueurs-teams` · **Issue** : à créer
- **Branche** : `feature/joueurs-teams-5-textes-legaux` · **Base** : `feature/joueurs-teams` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/joueurs-teams`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 3

- [x] **Tâche 1** Textes 0.2 en français et en anglais · `feature/joueurs-teams-5-textes-legaux`
- [x] **Tâche 2** Publication de la 0.2 et test navigateur
- [ ] **Tâche 3** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/plans/joueurs-teams/5-textes-legaux.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{actualites,noyau}/**` (`valider_blocs`, commande `donnees_demo`)
- `apps/web/e2e/outils/**`, `apps/web/e2e/tests/demo/c-legal-layout.spec.ts` (son « version 0.1 » vient de la
  démonstration du composant, pas de l'API : il ne change pas)
- `apps/web/src/**`
- `docs/superpowers/specs/**` (dont `2026-12-24-2c-textes-legaux.md`, que `contenus/fr.md` copie à l'octet près)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- `contenus/fr.md` et `contenus/en.md` ne changent **pas d'un octet**.
- Le français de la 0.2 est **exactement** celui du § 13. Aucune autre phrase n'est réécrite : une phrase qui paraît
  fausse se signale.
- Un test existant adapté doit prouver au moins autant qu'avant.
- Le test navigateur complet est laissé à la CI ; en local, seul `tests/legal.spec.ts` est joué.

## Points de revue

1. **0.1 intacte** : mêmes fichiers, mêmes lignes en base après le chargement.
2. **Deux documents seulement** en 0.2 ; mentions légales et CGU restent en 0.1.
3. **Texte** : entre la 0.1 et la 0.2, seules les quatre modifications du § 13, dans les deux langues. Le nouveau point
   se place avant « les personnes citées ou photographiées dans les actualités », qui garde le point final.
4. **Relance** : base neuve, base en 0.1, base déjà en 0.2.
5. **Date de mise à jour** : 25 décembre 2026 pour la 0.2, 24 décembre 2026 pour la 0.1.
6. **Contrôle visuel** des deux pages à 375, 768, 1024, 1440 et 1920 px (captures du test navigateur), FR et EN.

---

### Tâche 1 : textes 0.2 en français et en anglais

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.2.md`, `apps/api/apps/legal/contenus/en-0.2.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py` (nouveau), `apps/api/apps/legal/tests/test_redaction.py`,
  `apps/api/apps/legal/tests/test_demo.py`

**Interfaces :**
- Consomme : `apps.legal.redaction.lire(source: str) -> list[Texte]`.
- Produit : deux fichiers de deux documents chacun, dans l'ordre confidentialité puis mineurs.

- [ ] **Étape 1** : écrire `tests/test_contenus.py`. La 0.2 attendue est la 0.1 à laquelle on applique les seules
  modifications du § 13.

```python
"""La version 0.2 (spec 3b, § 13) : la 0.1, à quatre modifications près."""

from copy import deepcopy
from pathlib import Path
from typing import Any

import pytest

from apps.legal.redaction import Texte, lire

CONTENUS = Path(__file__).parent.parent / "contenus"

CHANGEMENTS: dict[str, dict[str, Any]] = {
    "fr": {
        "point": (
            "pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur photo, leur département, leurs jeux, "
            "leurs identifiants de jeu et leurs passages en team ;"
        ),
        "paragraphe": [
            {
                "texte": "Les joueurs sont présentés sous leur pseudo, pas sous leur nom civil. Leur profil peut "
                "apparaître dans les moteurs de recherche. Un joueur peut demander la correction ou le retrait de son "
                "profil par le "
            },
            {"texte": "formulaire de contact", "lien": "/contact"},
            {
                "texte": ". Une photo retirée peut rester accessible à qui en a gardé l'adresse ; la demande peut aussi "
                "porter sur sa suppression. Des règles plus strictes s'appliquent aux mineurs : voir la page "
            },
            {"texte": "Protection des mineurs", "lien": "/protection-des-mineurs"},
            {"texte": "."},
        ],
        "introduction": (
            "Des joueurs présentés ou comptés sur ce site peuvent avoir moins de 18 ans. Cette page explique ce que le "
            "site montre d'eux, et comment signaler un problème."
        ),
        "mineurs": (
            "Un joueur mineur n'a pas de profil public et n'apparaît pas dans l'annuaire des joueurs. Sur la page de sa "
            "team, il est compté dans l'effectif sans être nommé."
        ),
    },
    "en": {
        "point": (
            "for players in the directory, their gamer tag and, depending on the case, their photo, their department, "
            "their games, their game IDs and their team history;"
        ),
        "paragraphe": [
            {
                "texte": "Players are presented under their gamer tag, not their legal name. Their profile may appear "
                "in search engines. A player may ask for their profile to be corrected or removed through the "
            },
            {"texte": "contact form", "lien": "/contact"},
            {
                "texte": ". A removed photo may remain accessible to anyone who kept its address; the request may also "
                "cover deleting it. Stricter rules apply to minors: see the "
            },
            {"texte": "Protection of minors", "lien": "/protection-des-mineurs"},
            {"texte": " page."},
        ],
        "introduction": (
            "Players featured or counted on this site may be under 18. This page explains what the site shows about "
            "them, and how to report a problem."
        ),
        "mineurs": (
            "A player who is a minor has no public profile and does not appear in the player directory. On their "
            "team's page, they are counted in the roster without being named."
        ),
    },
}


def textes(nom: str) -> list[Texte]:
    return lire((CONTENUS / f"{nom}.md").read_text(encoding="utf-8"))


def corps(texte: Texte, cle: str) -> Any:
    return next(article["corps"] for article in texte.articles if article["cle"] == cle)


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_du_paragraphe_13(langue: str) -> None:
    changements = CHANGEMENTS[langue]
    confidentialite, mineurs = deepcopy(textes(langue)[2:])
    personnes = corps(confidentialite, "personnes-presentees")
    # Avant le dernier point, les personnes des actualités
    personnes[1]["elements"].insert(-1, [{"texte": changements["point"]}])
    personnes[2] = {"type": "paragraphe", "texte": changements["paragraphe"]}
    corps(mineurs, "ce-que-le-site-publie").append(
        {"type": "paragraphe", "texte": [{"texte": changements["mineurs"]}]}
    )

    assert textes(f"{langue}-0.2") == [
        confidentialite,
        Texte(mineurs.titre, changements["introduction"], mineurs.articles),
    ]
```

- [ ] **Étape 2** : dans `tests/test_redaction.py`, paramétrer le contrôle « aucun mot perdu » sur les deux fichiers
  français (`test_copie_du_fichier_des_textes` et `test_structure_francaise` restent sur `fr.md`).

```python
@pytest.mark.parametrize("nom", ["fr", "fr-0.2"])
def test_aucun_mot_perdu(nom: str) -> None:
    source = (CONTENUS / f"{nom}.md").read_text(encoding="utf-8")
    sources = re.split(r"^(?=## )", source, flags=re.MULTILINE)[1:]

    assert [recolle(texte) for texte in lire(source)] == [depouille(document) for document in sources]
```

- [ ] **Étape 3** : dans `tests/test_demo.py`, paramétrer la fidélité de la traduction sur les deux éditions.

```python
@pytest.mark.parametrize("suffixe", ["", "-0.2"], ids=["0.1", "0.2"])
def test_anglais_fidele_a_la_structure(suffixe: str) -> None:
    source_fr = (CONTENUS / f"fr{suffixe}.md").read_text(encoding="utf-8")
    source_en = (CONTENUS / f"en{suffixe}.md").read_text(encoding="utf-8")
    francais, anglais = lire(source_fr), lire(source_en)

    assert [[forme(article) for article in texte.articles] for texte in anglais] == [
        [forme(article) for article in texte.articles] for texte in francais
    ]
    # Le préambule du fichier français cite la mention : seuls les documents comptent
    documents = source_fr[source_fr.index("\n## ") :]
    manques = [
        len(re.findall(r"\[à\s+compléter\s*:", documents)),
        len(re.findall(r"\[to\s+be\s+completed:", source_en)),
    ]
    assert manques[0] == manques[1] > 0
    assert "à compléter" not in source_en
```

- [ ] **Étape 4** : `make test-cible T=apps/api/apps/legal`. Attendu : échecs `FileNotFoundError` sur `fr-0.2.md` et
  `en-0.2.md`, le reste vert.
- [ ] **Étape 5** : créer `contenus/fr-0.2.md`.

````markdown
# Textes légaux provisoires, version 0.2 (spec 3b, § 13)

Statut : provisoires, **non relus par un juriste**. Version `0.2` de deux documents, datée du 25 décembre 2026. La version
`0.1` reste dans `fr.md`.

## Politique de confidentialité

Introduction : Quelles données personnelles le site utilise, pourquoi, pendant combien de temps, et comment exercer vos droits.

### Responsable du traitement (`responsable`)

La Fédération Béninoise des Sports Électroniques est responsable des données décrites ici. Pour toute question, utilisez le
[formulaire de contact](/contact).

Formalités auprès de l'Autorité de Protection des Données à caractère Personnel (APDP) : [à compléter : références].

### Données du formulaire de contact (`formulaire-de-contact`)

Quand vous nous écrivez, nous enregistrons :

- votre nom et votre adresse e-mail ;
- l'objet et le texte de votre message ;
- le nom de votre média, pour une demande de presse ;
- la page ou le profil concerné, si vous l'indiquez dans un signalement ;
- la langue utilisée, la date de réception et la date de votre accord.

Ces données servent uniquement à traiter votre demande et à vous répondre. Elles sont enregistrées avec votre accord, donné en
cochant la case du formulaire.

### Personnes présentées sur le site (`personnes-presentees`)

Le site publie :

- le nom, la fonction et une courte présentation des membres du bureau, parfois leur photo ;
- le nom des responsables des commissions et des ligues ;
- le nom et le rôle des membres du staff des équipes nationales ;
- pour les joueurs des équipes nationales, leur pseudo et, selon les cas, leur photo, leur rôle de capitaine, leur rang national, leur
  nombre de sélections et leurs résultats ;
- pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur photo, leur département, leurs jeux, leurs identifiants de jeu et leurs
  passages en team ;
- les personnes citées ou photographiées dans les actualités.

Les joueurs sont présentés sous leur pseudo, pas sous leur nom civil. Leur profil peut apparaître dans les moteurs de recherche. Un joueur peut demander
la correction ou le retrait de son profil par le [formulaire de contact](/contact). Une photo retirée peut rester accessible à qui en a gardé
l'adresse ; la demande peut aussi porter sur sa suppression. Des règles plus strictes s'appliquent aux mineurs : voir la page
[Protection des mineurs](/protection-des-mineurs).

### Qui reçoit vos données (`destinataires`)

Votre message est transmis par e-mail aux personnes de la fédération chargées de votre demande. Vous recevez un accusé de réception à
l'adresse que vous avez indiquée.

Le contenu d'un signalement n'est jamais envoyé par e-mail. Il est réservé à la commission de discipline.

La fédération ne vend pas vos données. L'hébergeur du site et le service d'envoi des e-mails interviennent pour son compte :
[à compléter : noms et pays].

### Durée de conservation (`duree-de-conservation`)

- Message de contact : supprimé 12 mois après sa réception.
- Signalement : supprimé 24 mois après sa réception.
- Trace des e-mails envoyés à cette occasion : supprimée en même temps que le message.
- Copie reçue dans la boîte e-mail de la fédération : [à compléter : durée].

### Cookies et mesure d'audience (`cookies`)

Le site ne dépose aucun cookie, n'affiche aucune publicité et ne mesure pas l'audience.

Les boutons de partage et les liens vers WhatsApp, Facebook, X, Telegram ou OpenStreetMap ne transmettent rien tant que vous
ne les ouvrez pas. Ensuite, les règles de ces services s'appliquent.

### Protection contre les abus (`protection-contre-les-abus`)

Pour limiter les envois répétés, le site garde pendant une heure environ une empreinte de votre adresse IP et de votre adresse
e-mail. L'adresse IP n'est pas enregistrée avec votre message.

Journaux techniques de l'hébergeur : [à compléter : contenu et durée].

### Vos droits (`vos-droits`)

Vous pouvez demander à consulter, corriger ou supprimer vos données, vous opposer à leur utilisation ou retirer votre accord. Écrivez-nous
par le [formulaire de contact](/contact), en indiquant la référence de votre message si vous l'avez.

Nous pouvons vous demander de confirmer que l'adresse e-mail concernée est bien la vôtre.

Si notre réponse ne vous convient pas, vous pouvez saisir l'APDP. Ces droits sont prévus par la loi n° 2017-20 portant code du numérique
en République du Bénin.

## Protection des mineurs

Introduction : Des joueurs présentés ou comptés sur ce site peuvent avoir moins de 18 ans. Cette page explique ce que le site montre
d'eux, et comment signaler un problème.

### Ce que le site publie (`ce-que-le-site-publie`)

Sur les pages des équipes nationales, le site affiche, pour un joueur mineur, seulement son pseudo et sa place de titulaire ou de remplaçant.

Ces pages ne montrent ni son nom civil, ni son âge, ni sa photo, ni son classement. La photo d'une équipe qui compte un mineur n'y est
pas affichée, et un résultat est attribué à l'équipe, pas au joueur.

Une actualité peut citer ou montrer un mineur. Une photo retirée d'une page peut aussi rester accessible à qui en a gardé l'adresse. Dans
les deux cas, vous pouvez demander le retrait.

Un joueur mineur n'a pas de profil public et n'apparaît pas dans l'annuaire des joueurs. Sur la page de sa team, il est compté dans l'effectif sans être
nommé.

### En cas de doute (`en-cas-de-doute`)

Quand elle ne connaît pas l'âge d'un joueur, la fédération le traite comme un mineur. Tous les joueurs d'une équipe Jeunes sont
traités ainsi, quel que soit leur âge.

### Demander un retrait (`demander-un-retrait`)

Un mineur, un parent ou un responsable légal peut demander le retrait d'une information ou d'une photo par le
[formulaire de contact](/contact).

### Signaler un comportement (`signaler`)

Tout comportement inapproprié envers un mineur peut être signalé par le [formulaire de contact](/contact?objet=signalement), avec l'objet
« Signalement ». Le signalement est confidentiel et réservé à la commission de discipline.

**Si un mineur est en danger, appelez aussi le 138**, la ligne nationale d'assistance aux enfants, gratuite et joignable à toute heure.

### Mineurs et formulaire de contact (`mineurs-et-contact`)

Si tu as moins de 18 ans, demande à un parent ou à un adulte de confiance de t'aider avant de nous écrire, sauf si tu veux signaler un
problème et que tu ne peux pas en parler autour de toi.
````

- [ ] **Étape 6** : créer `contenus/en-0.2.md`.

````markdown
# Provisional legal texts, version 0.2 (spec 3b, § 13) — English translation

For information only. The French version prevails.

## Privacy policy

Introduction: Which personal data the site uses, why, for how long, and how to exercise your rights.

### Data controller (`responsable`)

The Beninese Esports Federation is responsible for the data described here. For any question, use the
[contact form](/contact).

Filings with the Personal Data Protection Authority (APDP): [to be completed: references].

### Contact form data (`formulaire-de-contact`)

When you write to us, we record:

- your name and e-mail address;
- the subject and text of your message;
- the name of your media outlet, for a press enquiry;
- the page or profile concerned, if you give it in a report;
- the language used, the date of receipt and the date of your consent.

This data is used only to handle your request and reply to you. It is recorded with your consent, given by ticking the
box on the form.

### People featured on the site (`personnes-presentees`)

The site publishes:

- the name, role and a short introduction of the board members, sometimes their photo;
- the names of the people in charge of the commissions and leagues;
- the names and roles of the national team staff;
- for national team players, their gamer tag and, depending on the case, their photo, their role as captain, their
  national ranking, their number of selections and their results;
- for players in the directory, their gamer tag and, depending on the case, their photo, their department, their games,
  their game IDs and their team history;
- people mentioned or photographed in the news.

Players are presented under their gamer tag, not their legal name. Their profile may appear in search engines. A player
may ask for their profile to be corrected or removed through the [contact form](/contact). A removed photo may remain
accessible to anyone who kept its address; the request may also cover deleting it. Stricter rules apply to minors: see
the [Protection of minors](/protection-des-mineurs) page.

### Who receives your data (`destinataires`)

Your message is sent by e-mail to the people in the federation who handle your request. You receive an acknowledgement
at the address you gave.

The content of a report is never sent by e-mail. It is reserved for the disciplinary commission.

The federation does not sell your data. The site host and the e-mail delivery service act on its behalf:
[to be completed: names and countries].

### How long data is kept (`duree-de-conservation`)

- Contact message: deleted 12 months after it is received.
- Report: deleted 24 months after it is received.
- Record of the e-mails sent for it: deleted at the same time as the message.
- Copy received in the federation's mailbox: [to be completed: duration].

### Cookies and audience measurement (`cookies`)

The site sets no cookies, shows no advertising and does not measure its audience.

The share buttons and the links to WhatsApp, Facebook, X, Telegram or OpenStreetMap send nothing until you open them.
After that, the rules of those services apply.

### Protection against abuse (`protection-contre-les-abus`)

To limit repeated submissions, the site keeps a fingerprint of your IP address and e-mail address for about one hour.
The IP address is not recorded with your message.

The host's technical logs: [to be completed: content and duration].

### Your rights (`vos-droits`)

You may ask to see, correct or delete your data, object to its use or withdraw your consent. Write to us through the
[contact form](/contact), giving the reference of your message if you have it.

We may ask you to confirm that the e-mail address concerned is really yours.

If our reply does not satisfy you, you may refer the matter to the APDP. These rights are provided for by Law No.
2017-20 on the Digital Code in the Republic of Benin.

## Protection of minors

Introduction: Players featured or counted on this site may be under 18. This page explains what the site shows about
them, and how to report a problem.

### What the site publishes (`ce-que-le-site-publie`)

On the national team pages, the site shows, for a player who is a minor, only their gamer tag and whether they are a
starter or a substitute.

These pages show neither their legal name, nor their age, nor their photo, nor their ranking. The photo of a team that
includes a minor is not displayed there, and a result is credited to the team, not to the player.

A news article may mention or show a minor. A photo removed from a page may also remain accessible to anyone who kept
its address. In both cases, you can ask for it to be removed.

A player who is a minor has no public profile and does not appear in the player directory. On their team's page, they
are counted in the roster without being named.

### In case of doubt (`en-cas-de-doute`)

When it does not know a player's age, the federation treats the player as a minor. All players on a youth team are
treated in this way, whatever their age.

### Asking for removal (`demander-un-retrait`)

A minor, a parent or a legal guardian may ask for information or a photo to be removed through the
[contact form](/contact).

### Report behaviour (`signaler`)

Any inappropriate behaviour towards a minor can be reported through the [contact form](/contact?objet=signalement),
with the subject “Report”. The report is confidential and reserved for the disciplinary commission.

**If a child is in danger, also call 138**, the national child helpline, free of charge and available at any time.

### Minors and the contact form (`mineurs-et-contact`)

If you are under 18, ask a parent or a trusted adult to help you before writing to us, unless you want to report a
problem and cannot talk about it with anyone around you.
````

- [ ] **Étape 7** : `make test-cible T=apps/api/apps/legal`, tout vert ; `git diff --stat` ne montre ni `fr.md` ni
  `en.md` ; cocher l'Avancement ; commit `feat(legal): rédige la version 0.2 de la confidentialité et de la protection des mineurs`.

---

### Tâche 2 : publication de la 0.2 et test navigateur

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : les quatre fichiers de `contenus/` ; `publier_texte(donnees: DonneesVersion) -> Version` (inchangé).
- Produit : `demo.charger()`, signature inchangée. `GET /api/v1/legal/{confidentialite,protection-des-mineurs}` sert la
  0.2 ; les deux autres servent la 0.1.

- [ ] **Étape 1** : avant toute modification de `demo.py`, `make e2e-fixtures` : la pile du lot est en 0.1.
- [ ] **Étape 2** : dans `apps/web/e2e/tests/legal.spec.ts`, remplacer la constante `DOCUMENTS` par les versions
  attendues.

```ts
// Numéro et date attendus de chaque document
const VERSIONS: Record<string, [string, string]> = {
  'mentions-legales': ['0.1', '2026-12-24'],
  cgu: ['0.1', '2026-12-24'],
  confidentialite: ['0.2', '2026-12-25'],
  'protection-des-mineurs': ['0.2', '2026-12-25'],
};
const DOCUMENTS = Object.keys(VERSIONS);
```

  Et, dans « affiche le texte de l’API, mot pour mot et dans l’ordre », remplacer les lignes
  `expect(version.numero).toBe('0.1');` et `…toHaveText('version 0.1');` par :

```ts
        const [numero, date] = VERSIONS[document];
        expect([version.numero, version.mis_a_jour_le]).toEqual([numero, date]);
        expect(version.provisoire).toBe(true);
        await expect(gabarit(page, 'numero-version')).toHaveText(`version ${numero}`);
```

  (`expect(version.provisoire).toBe(true);` existe déjà : ne pas le doubler.) Puis
  `make e2e ARGS="tests/legal.spec.ts"` avec le jeton e2e. Attendu : échecs sur `confidentialite` et
  `protection-des-mineurs` (« 0.1 » reçu au lieu de « 0.2 »).
- [ ] **Étape 3** : dans `tests/test_demo.py`, remplacer `test_charger` et `test_charger_deux_fois`, et ajouter les deux
  tests ci-dessous (`test_texte_modifie_sous_un_numero_publie` reste tel quel). Ajouter
  `from apps.legal.services import DonneesVersion` à l'import existant des services.

```python
NOUVEAUX = ["confidentialite", "protection-des-mineurs"]


def publier_la_0_1() -> None:
    """L'état d'une base chargée avant la 0.2."""
    for document, francais, anglais in zip(Version.Cle.values, lire(FRANCAIS), lire(ANGLAIS), strict=True):
        publier_texte(
            DonneesVersion(
                document=document,
                numero="0.1",
                mis_a_jour_le=date(2026, 12, 24),
                introduction_fr=francais.introduction,
                articles_fr=francais.articles,
                introduction_en=anglais.introduction,
                articles_en=anglais.articles,
                provisoire=True,
            )
        )


def etat() -> list[tuple[str, str, date, bool, bool]]:
    return sorted(
        (v.document, v.numero, v.mis_a_jour_le, v.publiee, v.provisoire) for v in Version.objects.all()
    )


ANCIENNES = [(cle, "0.1", date(2026, 12, 24), True, True) for cle in Version.Cle.values]
ATTENDUES = sorted(ANCIENNES + [(cle, "0.2", date(2026, 12, 25), True, True) for cle in NOUVEAUX])


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_charger(client: Client, langue: str) -> None:
    demo.charger()

    assert etat() == ATTENDUES
    anciens = dict(zip(Version.Cle.values, lire((CONTENUS / f"{langue}.md").read_text(encoding="utf-8")), strict=True))
    nouveaux = dict(zip(NOUVEAUX, lire((CONTENUS / f"{langue}-0.2.md").read_text(encoding="utf-8")), strict=True))
    for cle in Version.Cle.values:
        servi = client.get(f"/api/v1/legal/{cle}?langue={langue}").json()
        texte = (anciens | nouveaux)[cle]
        assert (servi["numero"], servi["langue"], servi["introduction"], servi["articles"]) == (
            "0.2" if cle in NOUVEAUX else "0.1",
            langue,
            texte.introduction,
            texte.articles,
        )


def test_charger_sur_une_base_en_0_1() -> None:
    publier_la_0_1()
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert list(Version.objects.order_by("pk").values())[:4] == avant
    assert etat() == ATTENDUES


def test_charger_deux_fois() -> None:
    demo.charger()
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert len(avant) == 6
    assert list(Version.objects.order_by("pk").values()) == avant


def test_texte_0_2_modifie_apres_publication() -> None:
    publier_la_0_1()
    publier_texte(donnees(document="confidentialite", numero="0.2"))
    avant = list(Version.objects.order_by("pk").values())

    with pytest.raises(VersionRefusee, match=r"^confidentialite 0\.2 est déjà publiée"):
        call_command("donnees_demo")

    assert list(Version.objects.order_by("pk").values()) == avant
```

- [ ] **Étape 4** : `make test-cible T=apps/api/apps/legal/tests/test_demo.py`. Attendu : `test_charger` (fr, en),
  `test_charger_sur_une_base_en_0_1`, `test_charger_deux_fois` et `test_texte_0_2_modifie_apres_publication` échouent
  (aucune 0.2, aucun refus).
- [ ] **Étape 5** : remplacer `apps/api/apps/legal/demo.py`.

```python
"""Textes provisoires des documents légaux : la 0.1 des quatre, puis la 0.2 de deux d'entre eux.

Relançable : rien ne change. Un texte modifié sous un numéro déjà publié est refusé : il lui faut un nouveau numéro.
"""

from dataclasses import dataclass
from datetime import date
from pathlib import Path

from apps.legal.models import Version
from apps.legal.redaction import Texte, lire
from apps.legal.services import DonneesVersion, publier_texte

CONTENUS = Path(__file__).parent / "contenus"


@dataclass(frozen=True)
class Edition:
    numero: str
    mis_a_jour_le: date
    # « fr{suffixe}.md » et « en{suffixe}.md »
    suffixe: str
    # Dans l'ordre des textes des fichiers
    documents: tuple[str, ...]


# Dans l'ordre des numéros : sur une base neuve, une version inférieure à la publiée serait refusée
EDITIONS = (
    Edition("0.1", date(2026, 12, 24), "", tuple(Version.Cle.values)),
    Edition(
        "0.2",
        date(2026, 12, 25),
        "-0.2",
        (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value),
    ),
)


def _textes(nom: str) -> list[Texte]:
    return lire((CONTENUS / f"{nom}.md").read_text(encoding="utf-8"))


def charger() -> None:
    for edition in EDITIONS:
        francais_et_anglais = zip(
            edition.documents, _textes(f"fr{edition.suffixe}"), _textes(f"en{edition.suffixe}"), strict=True
        )
        for document, francais, anglais in francais_et_anglais:
            publier_texte(
                DonneesVersion(
                    document=document,
                    numero=edition.numero,
                    mis_a_jour_le=edition.mis_a_jour_le,
                    introduction_fr=francais.introduction,
                    articles_fr=francais.articles,
                    introduction_en=anglais.introduction,
                    articles_en=anglais.articles,
                    provisoire=True,
                )
            )
```

- [ ] **Étape 6** : `make test-cible T=apps/api/apps/legal`, tout vert.
- [ ] **Étape 7** : `make e2e-fixtures` (base en 0.1 : la 0.2 s'ajoute), puis `make e2e ARGS="tests/legal.spec.ts"`,
  tout vert. Regarder les captures `legal-confidentialite-*` et `legal-protection-des-mineurs-*` de
  `apps/web/e2e/resultats/captures/` aux cinq largeurs, FR et EN.
- [ ] **Étape 8** : cocher l'Avancement ; commit `feat(legal): publie la version 0.2 de la confidentialité et de la protection des mineurs`.

---

### Tâche 3 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/joueurs-teams` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` verts (rien ne doit changer).
- [ ] `make e2e-fixtures` puis `make e2e ARGS="tests/legal.spec.ts"` avec le jeton e2e du superviseur ; la suite
  complète est laissée à la CI de la PR.
- [ ] Périmètre :
  `make devteam-perimetre LOT=5-textes-legaux PLAN=docs/superpowers/plans/joueurs-teams/5-textes-legaux.md BASE=origin/feature/joueurs-teams` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
