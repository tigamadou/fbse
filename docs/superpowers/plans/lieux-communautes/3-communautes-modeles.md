# Communautés enrichies et tournois rattachés, socle des données — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : une communauté porte une liste ordonnée de jeux, un département, un type, une présentation, un lieu
habituel et des liens de jonction contrôlés ; elle a son lien court `k` ; un tournoi se rattache à un lieu et à une
communauté. L'accueil et les jeux rendent **exactement la même forme de réponse** qu'avant.

**Architecture** : `apps/communautes` (modèle, trois migrations, `services.py`, `lecture.py`, `liens.py`, `demo.py`) ;
`apps/tournois` (deux clés étrangères, `lecture.py`) ; `apps/accueil` et `apps/jeux` adaptés. **Aucune route, aucun
fichier généré.**

**Stack** : Django 6.1, PostgreSQL 18, pytest.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 6, 8, 9, 13 et § 17
« Organisation du travail » ; elle fait autorité). Plan de la mission `lieux-communautes`, lot
`3-communautes-modeles` sur 14.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-3-communautes-modeles` · **Base** : `feature/lieux-communautes` ·
  **Profil** : api
- **Dépendances** : `1-liens-externes` et `2-lieux-modeles`, fusionnés dans la base.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** `ORGANISES` et `ANNONCES` dans `tournois/lecture.py`
- [x] **Tâche 2** Modèle enrichi, migration des données, accueil et jeux adaptés
- [x] **Tâche 3** Service d'écriture des communautés
- [x] **Tâche 4** Lien court « k » et `joindre`
- [x] **Tâche 5** Démonstration des communautés
- [x] **Tâche 6** Tournois rattachés et leur lecture
- [x] **Tâche 7** Démonstration des tournois
- [x] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/communautes/**`
- `apps/api/apps/tournois/**`
- `apps/api/apps/accueil/**`
- `apps/api/apps/jeux/**`
- `apps/api/apps/chiffres/tests/**`
- `docs/superpowers/plans/lieux-communautes/3-communautes-modeles.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/liens/**` (lot 1 : `externes.py` avec `Service`, `AdresseRefusee`, `normaliser` ; `contrat.py` avec
  `joindre` ; `services.py` avec `creer_lien`, `FORME_CODE` ; la route `…/liens/k/{code}/{service}/aller`)
- `apps/api/apps/lieux/**` (lot 2 : `Lieu`, `demo.charger`, `tests/fabriques`)
- `apps/api/apps/joueurs/services.py` (`creer_lien_court`, `motif_du_refus`)
- `apps/api/apps/federation/models.py` (`Departement`), `apps/api/apps/actualites/blocs.py`
  (`verifier_sans_balise`, `ArticleRefuse`), `apps/api/apps/images/**`, `apps/api/apps/noyau/**`
- `apps/api/apps/{actualites,associations,teams,chiffres}/*.py` (hors `chiffres/tests`)
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/openapi.yaml`, `apps/web/**`, `docs/superpowers/specs/**`,
  `compose*.yml`, `Makefile`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

**Avant la tâche 1** : lire le code livré par les lots 1 et 2 (noms exacts de `externes.py`, formes admises, route à
trois parties, noms des lieux de `lieux/demo.py`, fabrique d'un lieu). Un écart avec le § 17 se signale.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune liste centrale : apps, liens et démonstration sont découverts. Pas d'admin Django. Aucune dépendance ajoutée.
- Écritures par les services (la migration de données est la seule exception). Pas de suppression : on dépublie ; la
  base refuse de supprimer ce qui est cité ailleurs.
- **Aucun responsable ni membre nommé** : ni champ, ni donnée. Aucune donnée réelle (dépôt public).
- Migrations **écrites à la main**, contrôlées par `make migrations-check`.
- Un test existant adapté doit prouver au moins autant qu'avant.
- Tout refus d'un service est l'exception de ce service, message préfixé du champ (`"champ : motif"`), rien d'écrit.

## Points de revue

1. **Aucun lien non contrôlé ne sort** : ni accueil, ni `joindre` ; l'adresse d'un groupe n'est dans aucune réponse.
2. **Réponses inchangées** : accueil et jeux gardent clés, types et valeurs de démonstration ; `openapi.yaml` intact
   (`make check-generated`). Lieux, noms de champs et `Multi-jeux` viennent au lot 6 : ne rien anticiper.
3. **Non publié** : absent de l'accueil, de la page d'un jeu (liste **et** total), de `joindre` et du lien court.
4. **Migration** : les lignes et leur jeu survivent ; une ville inconnue arrête avec un message qui la nomme.
5. **Imports** : `tournois/lecture.py` n'importe que Django et `tournois.models` ; `jeux` n'importe plus rien
   d'`accueil` ; aucun cycle.
6. Nombre de requêtes de l'accueil et de la page d'un jeu constant ; `PLAFOND = 20` de l'accueil non relevé.

---

### Tâche 1 : `ORGANISES` et `ANNONCES` dans `tournois/lecture.py`

**Fichiers :**
- Créer : `apps/api/apps/tournois/lecture.py`, `apps/api/apps/tournois/tests/test_lecture.py`
- Modifier : `apps/api/apps/accueil/services.py`, `apps/api/apps/jeux/lecture.py`

**Interfaces :**
- Produit :

```python
ORGANISES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.TERMINE)                      # ni brouillon, ni à venir, ni annulé
ANNONCES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.A_VENIR, Tournoi.Statut.INSCRIPTIONS_OUVERTES)
def nombre_organises() -> Count:  # Count("tournois", filtré sur ORGANISES, distinct=True), pour annotate()
```

`TOURNOIS_ANNONCES` (accueil) et `ORGANISES` (jeux) disparaissent, sans alias ; `jeux.lister` emploie
`nombre_organises()`.

- [ ] **Étape 1** : `test_lecture` : `Jeu.objects.annotate(n=nombre_organises())` sur un jeu avec un tournoi de chaque
  statut → 2 ; jeu sans tournoi → 0. Le voir échouer.
- [ ] **Étape 2** : créer le module, remplacer les imports (`grep` sur les deux anciens noms : plus aucun).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/accueil apps/api/apps/jeux"` ; cocher ;
  commit `refactor(tournois): réunit les statuts organisés et annoncés dans la lecture des tournois`.

---

### Tâche 2 : modèle enrichi, migration des données, accueil et jeux adaptés

Une seule tâche : retirer `jeu` et `plateformes` casse d'un coup l'accueil, les jeux et la démonstration.

**Fichiers :**
- Créer : `communautes/migrations/{0002_enrichie,0003_reprendre_les_communautes,0004_retirer_jeu_et_plateformes}.py`,
  `communautes/lecture.py`, `communautes/tests/{test_migration,test_lecture}.py`
- Modifier : `communautes/{models,demo}.py`, `communautes/tests/{fabriques,test_modele}.py`,
  `accueil/{services,serializers}.py`, `jeux/lecture.py`, `accueil/tests/{test_sections,test_demo,test_requetes}.py`,
  `jeux/tests/{test_api,test_requetes}.py`

**Interfaces :**
- Consomme : `apps.liens.externes.Service`, `apps.lieux.models.Lieu`, `Departement`.
- Produit :

```python
class TypeCommunaute(models.TextChoices): joueurs "Joueurs" ; feminine "Féminine" ; scolaire "Scolaire et universitaire"

class Communaute(models.Model):
    Type: TypeAlias = TypeCommunaute
    # gardés : nom(80), sigle(6), slug, membres, image, ordering ["-membres", "nom"]
    publiee = BooleanField(default=True)
    ville = CharField(max_length=60, blank=True)
    departement = CharField(max_length=10, choices=Departement, blank=True)     # vide avec ville : « Nationale »
    type = CharField(max_length=10, choices=TypeCommunaute, default=joueurs)
    presentation_fr = presentation_en = CharField(max_length=600, blank=True)
    creation = PositiveSmallIntegerField("année de création", null=True, blank=True)
    lieu_habituel = FK("lieux.Lieu", PROTECT, null=True, blank=True, related_name="communautes")
    liens_controles: list["LienDeJonction"]           # posé par liens_publies(), jamais sans lui
    @property nom_premier_jeu -> str                  # nom du premier jeu, "" sans jeu
    @property noms_plateformes -> list[str]           # Service(lien.service).label de liens_controles, dans l'ordre

class JeuDeLaCommunaute(models.Model):
    communaute = FK(Communaute, CASCADE, related_name="jeux")
    jeu = FK("jeux.Jeu", PROTECT, related_name="listes_communautes")
    ordre = PositiveSmallIntegerField()     # ordering ["ordre", "pk"] ; unicité « communautes_jeu_une_fois »

class LienDeJonction(models.Model):
    communaute = FK(Communaute, CASCADE, related_name="liens")
    service = CharField(max_length=2, choices=Service)
    adresse = CharField(max_length=200)
    precision_fr = precision_en = CharField(max_length=80, blank=True)
    controle_le = DateField("dernier contrôle", null=True, blank=True)
    ordre = PositiveSmallIntegerField()     # ordering ["ordre", "pk"]

# communautes/lecture.py
def publiees() -> QuerySet[Communaute]: ...      # publiee=True
def liens_publies() -> Prefetch:                  # Prefetch("liens", controle_le non nul, ordre puis pk,
    ...                                           #          to_attr="liens_controles")
```

Contraintes : `communautes_departement_connu` (vide ou parmi les douze), `communautes_ville_et_departement` (les deux
vides ou les deux remplis), `communautes_type_connu`, `communautes_service_connu`,
`communautes_un_lien_par_plateforme` (unicité communauté, service). Disparaissent : `PlateformeCommunaute`,
`Communaute.Plateforme`, `jeu`, `plateformes` et leurs deux contraintes.

**Trois migrations**, pour ne pas modifier une table dans la transaction qui vient d'y écrire (contraintes différées de
PostgreSQL) :
- `0002` : champs et tables ajoutés (dépend de `0001_initial`, `lieux 0001_initial`, `jeux 0001_initial`) ; `ville`
  passe `blank=True`.
- `0003` : `RunPython(reprendre, noop)`, modèles historiques. Table figée
  `{"Cotonou": "littoral", "Parakou": "borgou", "Abomey": "zou", "Porto-Novo": "oueme"}` (ville comparée après
  `strip()`). **D'abord** relever toutes les lignes à ville non vide et inconnue ; s'il y en a, `RuntimeError` :
  « Communautés sans département connu : <slug> (<ville>), … Corriger la ville ou supprimer la ligne, puis relancer la
  migration. » Sinon, pour chaque ligne : une ligne `JeuDeLaCommunaute` (`ordre=0`) et le département ; ville vide :
  département vide. Les anciennes plateformes ne sont pas reprises, aucun lien court ici (le service le crée).
- `0004` : retire `jeu`, `plateformes` et leurs contraintes, ajoute les contraintes ville / département et type.

**Lecture ailleurs** (formes intactes) :
- Sérialiseur `AccueilCommunauteSerializer` : seuls les `source` changent, `jeu` → `nom_premier_jeu` (même
  `help_text`), `plateformes` → `noms_plateformes`. Aucun autre attribut de champ.
- `accueil.composer` : `publiees().select_related("image").prefetch_related(Prefetch("jeux",
  queryset=JeuDeLaCommunaute.objects.select_related("jeu")), liens_publies())`, même tri, mêmes quatre.
- `jeux.lire_fiche` : `publiees().filter(jeux__jeu=jeu)`, pour le total et les trois.

**Fabriques** (aucun lien court) ; garder l'argument `jeu=` évite de réécrire les appels existants :

```python
def creer_communaute(jeu: Jeu | None = None, jeux: Sequence[Jeu] | None = None, **champs: object) -> Communaute: ...
    # ville « Cotonou », departement « littoral » ; un jeu créé à défaut
def creer_lien_de_jonction(communaute: Communaute | None = None, **champs: object) -> LienDeJonction: ...
    # « wa », https://chat.whatsapp.com/Factice<n>, controle_le = aujourd'hui, ordre = à la suite
```

Démonstration (provisoire, réécrite en tâche 5) : écrit par l'ORM les jeux, le département et les liens datés du
tableau de la tâche 5, sans doublon à la relance.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `accueil/tests/test_demo` : **avant toute autre modification** (test de caractérisation, vert sur l'ancien code),
    ajouter les valeurs exactes des quatre communautés : `[(slug, jeu, ville, plateformes)]` =
    `("tekken-cotonou","Tekken 8","Cotonou",["WhatsApp","Discord"])`,
    `("clash-porto-novo","Clash Royale","Porto-Novo",["Discord","WhatsApp"])`,
    `("mlbb-parakou","MLBB","Parakou",["Telegram","TikTok"])`,
    `("fc-abomey-gamers","EA FC 27","Abomey",["WhatsApp"])`, et les huit clés de chaque élément.
  - `test_migration` (`transaction=True`, modèle `jeux/tests/test_migration.py`) : reculer à
    `("communautes","0001_initial")` ; `project_state` avec ce nœud **et** la feuille de `jeux` (sinon les jeux créés
    manquent de colonnes) ; jeux créés par `creer_jeu` et passés par `jeu_id`.
    - Base remplie : une ligne par ville connue, une à ville `" Cotonou "`, une à ville `""`, avec plateformes. Après les
      feuilles : mêmes pk, noms, membres et images ; `[(l.jeu_id, l.ordre)]` = le jeu d'avant ; départements attendus
      (vide pour la dernière) ; `publiee` vrai, `type` « joueurs », **aucun** lien.
    - Ville inconnue (« Djougou » et « Bohicon », plus une connue) : `migrate` lève avec les deux slugs et les deux
      villes dans le message ; aucune ligne de jeu écrite ; après avoir supprimé les deux, les feuilles passent.
    - `finally` : vider les communautés par les modèles de l'état courant, puis migrer aux feuilles.
  - `test_modele` : remplacer les trois tests de plateformes par les refus, chacun avec le nom de la contrainte :
    département inconnu ; ville sans département et l'inverse ; type inconnu ; service `"xx"` ; deux liens « wa » ;
    même jeu deux fois. Une communauté nationale est acceptée. `jeu.delete()` listé et `lieu.delete()` d'un lieu
    habituel lèvent `ProtectedError`. `jeux.all()` suit `ordre` (inverse du catalogue) ; `nom_premier_jeu` suit cet
    ordre et vaut `""` sans jeu. Tests de tri et de slug gardés.
  - `test_lecture` : `publiees()` écarte une non publiée ; avec `liens_publies()`, `liens_controles` ne contient que les
    liens datés, dans l'ordre `ordre` (pas celui de création) ; `noms_plateformes` suit.
  - `accueil/tests/test_sections` : le test des quatre communautés remplace `plateformes=` par deux
    `creer_lien_de_jonction` datés (wa, dc) et un troisième **sans date** (tg), absent de la réponse ; dictionnaire
    attendu inchangé. Nouveaux : communauté à deux jeux → `jeu` = le premier ; non publiée très nombreuse absente ;
    nationale → `ville == ""`.
  - `accueil/tests/test_requetes` : dans `completer`, les communautés ont deux jeux et deux liens datés.
  - `jeux/tests` : une communauté non publiée du jeu n'est ni listée ni comptée ; une communauté dont ce jeu est le
    **deuxième** l'est ; `test_requetes` inchangé dans ses assertions.
- [ ] **Étape 2** : modèle, migrations, lecture, fabriques, accueil, jeux, démonstration.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/communautes apps/api/apps/accueil apps/api/apps/jeux"`,
  `make migrations-check`, `make check-generated` ; cocher ; commit
  `feat(communautes): porte plusieurs jeux et des liens de jonction contrôlés`.

---

### Tâche 3 : service d'écriture des communautés

**Fichiers :**
- Créer : `communautes/services.py`, `communautes/tests/test_services.py`

**Interfaces :**
- Consomme : `normaliser(service: str, adresse: str) -> str`, `AdresseRefusee`, `motif_du_refus`,
  `verifier_sans_balise`.
- Produit (consommé par les lots 6 et la spec 6b) :

```python
class CommunauteRefusee(Exception): """Message affichable, préfixé du champ ; rien n'est écrit."""

@dataclass(frozen=True, kw_only=True)
class DonneesLien:
    service: str; adresse: str; precision_fr: str = ""; precision_en: str = ""; controle_le: date | None = None

@dataclass(frozen=True, kw_only=True)
class DonneesCommunaute:
    nom: str; sigle: str; jeux: Sequence[Jeu]
    ville: str = ""; departement: str = ""; type: str = "joueurs"
    presentation_fr: str = ""; presentation_en: str = ""; membres: int = 0; creation: int | None = None
    lieu_habituel: Lieu | None = None; liens: Sequence[DonneesLien] = (); image: Image | None = None
    publiee: bool = True

def enregistrer_communaute(donnees: DonneesCommunaute, communaute: Communaute | None = None) -> Communaute: ...
```

Règles (`@transaction.atomic`, tout validé avant d'écrire) :
1. `nom` (80) et `sigle` (6) obligatoires ; textes coupés de leurs espaces, bornés, sans balise. `ville` (60) : espaces
   de bord retirés et espaces doubles réduits (`" ".join(valeur.split())`).
2. `ville` et `departement` : les deux ou aucun ; département connu ; `type` connu.
3. `jeux` : au moins un, sans doublon. Présentation et précision : l'anglais exige le français.
4. `membres` ≥ 0 ; `creation` entre 1 et l'année courante, ou rien.
5. Liens, dans l'ordre reçu : service connu, un au plus par service, `adresse = normaliser(...)`
   (`AdresseRefusee` → « liens : … ») ; `controle_le` jamais futur.
6. **Changer l'adresse efface la date** : si un lien du même service existe avec une autre adresse normalisée, la date
   reçue est ignorée et vaut `None` ; dater est une seconde écriture.
7. Slug : `slugify(nom)` coupé à 70, `"communaute"` à défaut, puis `-2`, `-3`… ; fixé à la création. Existante : relue
   sous `select_for_update` (« communaute : n'existe plus »). Unicité sous `atomic()` imbriqué :
   `communautes_communaute_slug_key` → « nom : adresse prise au même instant, recommencer ».
8. Jeux et liens remplacés ; les préchargements périmés de l'instance rendue sont oubliés.

- [ ] **Étape 1** : écrire `test_services`, le voir échouer.
  - Création complète relue : tous les champs ; jeux et liens dans l'ordre donné ; adresse stockée égale à
    `normaliser(...)` d'une saisie avec `www.` et paramètres ; ville `"  Porto  Novo "` → `"Porto Novo"` ; slug de
    « Tekken Cotonou » ; homonyme → `-2` ; renommée → slug gardé ; nationale acceptée.
  - Réécriture : ordre des jeux et des liens inversé ; lien retiré disparaît ; même adresse (saisie autrement) garde la
    date donnée ; autre adresse avec date → `controle_le is None` ; réécriture suivante avec la même adresse et une date
    → datée.
  - Refus paramétrés, `match="^<champ> :"`, aucune ligne écrite : nom vide et 81 caractères, sigle 7, `<b>`, ville 61,
    ville sans département et l'inverse, `departement="paris"`, type inconnu, présentation 601, anglais seul
    (présentation, précision), précision 81, membres `-1`, creation année prochaine et 0, `jeux=()`, jeu en double,
    service `"xx"`, deux « wa », adresse `http://`, `t.me.exemple.com/x`, `facebook.com/l.php`, date demain.
  - Une réécriture refusée laisse les anciens jeux et liens ; communauté supprimée entre-temps → refus ; slug pris au
    même instant (`transaction=True`, `avant_insertion("communautes_communaute", …)` comme les tests de
    `joueurs.services`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/communautes` ; cocher ; commit
  `feat(communautes): ajoute le service d'écriture des communautés`.

---

### Tâche 4 : lien court « k » et `joindre`

**Fichiers :**
- Créer : `communautes/liens.py`, `communautes/tests/test_liens.py`
- Modifier : `communautes/services.py`

**Interfaces :**
- Consomme : contrat des liens (lot 1), `creer_lien_court`, `FORME_CODE`, `publiees()`.
- Produit :

```python
PREFIXE = "k"
def code_souhaite(sigle: str) -> str | None: ...   # forme vérifiée AVANT la mise en minuscules (signe Kelvin)
def trouver(cible: str) -> Contenu | Indisponible: ...   # illisible, absente, non publiée : NON_PUBLIE ; sinon
    # page /communautes/<slug>, titre = nom, surtitre « Communauté » / « Community »
def joindre(cible: str, service: str) -> str | None: ...   # adresse enregistrée du lien daté d'une publiée ; None sinon
```

`cible` = `str(pk)`, motif `[0-9]{1,18}` ; `liens.py` n'importe les modèles que dans les fonctions.
`enregistrer_communaute` crée le lien **s'il manque** (création ou réécriture d'une ligne reprise par la migration) :
`creer_lien_court(PREFIXE, str(pk), code_souhaite(sigle))` ; un changement de sigle n'en crée pas d'autre.

- [ ] **Étape 1** : écrire `test_liens`, le voir échouer (par les routes du lot 1, sans suivre de redirection).
  - Sigle « TKC » : `GET /api/v1/liens/k/tkc` porte titre et surtitre fr et en ; `…/k/tkc/wa/aller` → 302,
    `Location` = adresse normalisée ; adresse changée puis redatée : même URL, nouvelle `Location`.
  - 404 : lien non daté, service absent de la communauté, service `"zz"`, communauté non publiée (aussi sans
    service), cible `"x"`, `"²"`, `"9" * 30`, `"999999999"` (`trouver` → `NON_PUBLIE`, `joindre` → `None`).
  - Adresse interdite écrite directement par l'ORM (`https://facebook.com/l.php?u=x`) et datée : 404.
  - Daté après coup : apparaît à la requête suivante.
  - Code : sigle d'un caractère ou avec espace → 4 caractères de `liens.services.ALPHABET` ; `tkc` déjà pris → tiré au
    sort ; `code_souhaite("\u212aO") is None`.
  - Ligne créée par la fabrique (sans lien court) puis réécrite par le service : un lien, et un seul après une seconde
    écriture avec un autre sigle.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/communautes apps/api/apps/liens"` ; cocher ; commit
  `feat(communautes): donne un lien court et des liens de groupe à chaque communauté`.

---

### Tâche 5 : démonstration des communautés

**Fichiers :**
- Modifier : `communautes/demo.py`, `communautes/tests/test_demo.py`, `chiffres/tests/test_chargement.py`

Les **cinq** communautés actuelles seulement, mêmes nom, sigle, jeu, ville, membres ; type « joueurs » ; ni
présentation, ni année, ni lieu habituel (lot 6). Écrites par `enregistrer_communaute`, retrouvées par
`slugify(nom)`, image gardée ; liens datés du jour du chargement. Adresses visiblement fausses :

| Communauté | Département | Liens, dans l'ordre |
|---|---|---|
| tekken-cotonou | littoral | wa `https://chat.whatsapp.com/FBSEDemoFacticeTKC`, dc `https://discord.gg/FBSEDemoFacticeTKC` |
| clash-porto-novo | oueme | dc `https://discord.gg/FBSEDemoFacticeCRP`, wa `https://chat.whatsapp.com/FBSEDemoFacticeCRP` |
| mlbb-parakou | borgou | tg `https://t.me/fbse_demo_factice_mlp`, tt `https://tiktok.com/@fbse_demo_factice_mlp` |
| fc-abomey-gamers | zou | wa `https://chat.whatsapp.com/FBSEDemoFacticeFCA` |
| tekken-parakou | borgou | wa `https://chat.whatsapp.com/FBSEDemoFacticeTKP` |

Une forme refusée par `normaliser` se corrige ici (en gardant « demo » et « factice »), jamais dans `liens`.

- [ ] **Étape 1** : écrire les tests, les voir échouer. Après deux chargements : 5 communautés, membres
  `[312, 204, 148, 96, 86]` ; 8 liens tous datés, chaque adresse contient « factice » (sans casse) ; 5 liens courts `k`
  de codes `{tkc, crp, mlp, fca, tkp}` ; `/api/v1/liens/k/tkc/wa/aller` → 302 ; départements du tableau.
  `test_chargement` : ajouter `LienDeJonction` (8) aux comptes, et 5 liens `k`, après deux `donnees_demo`.
- [ ] **Étape 2** : réécrire `demo.py` (appelle `demo_jeux.charger()`).
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/communautes apps/api/apps/accueil apps/api/apps/chiffres"` (les
  valeurs de l'accueil posées en tâche 2 restent vertes sans retouche) ; cocher ; commit
  `feat(communautes): charge la démonstration par le service`.

---

### Tâche 6 : tournois rattachés et leur lecture

**Fichiers :**
- Créer : `tournois/migrations/0002_rattachements.py`
- Modifier : `tournois/{models,lecture}.py`, `tournois/tests/{test_modele,test_lecture}.py`

**Interfaces :**
- Produit (consommé par le lot 6) :

```python
# Tournoi
lieu_accueil = FK("lieux.Lieu", PROTECT, null=True, blank=True, related_name="tournois")
communaute = FK("communautes.Communaute", PROTECT, null=True, blank=True, related_name="tournois")

# tournois/lecture.py
A_VENIR_MAX, PASSES_MAX = 3, 6
@dataclass(frozen=True, kw_only=True)
class Rattaches: nombre: int; a_venir: list[Tournoi]; passes: list[Tournoi]
def rattaches(tournois: QuerySet[Tournoi]) -> Rattaches: ...   # à lire dans un instantané
```

`nombre` : statuts `ORGANISES` ; `a_venir` : `ANNONCES`, en cours d'abord puis `debut`, `pk` ; `passes` : terminés,
`-fin`, `-debut`, `-pk`. Aucune relation chargée (les formes actuelles n'en lisent pas). La page d'un jeu garde ses
quatre passés : ne pas lui appliquer `rattaches`.

Migration : dépend de `tournois 0001_initial`, `lieux 0001_initial`,
`communautes 0004_retirer_jeu_et_plateformes`. Les champs texte `lieu_fr` / `lieu_en` restent.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_modele` : un tournoi sans rattachement est valide ; `lieu.delete()` et `communaute.delete()` d'un élément cité
    lèvent `ProtectedError`.
  - `test_lecture` : `rattaches(lieu.tournois.all())` et `rattaches(communaute.tournois.all())` sur 5 annoncés (dont un en
    cours plus tardif, en tête), 8 terminés, un brouillon, un annulé : `nombre == 9`, 3 à venir et 6 passés dans l'ordre
    exact, aucun tournoi dans les deux listes, ni brouillon ni annulé ; vide → `Rattaches(nombre=0, a_venir=[],
    passes=[])` ; les tournois d'un autre lieu n'entrent pas ; 3 requêtes quel que soit le volume.
- [ ] **Étape 2** : modèle, migration, lecture.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/communautes"`, `make migrations-check` ;
  cocher ; commit `feat(tournois): rattache un tournoi à un lieu et à une communauté`.

---

### Tâche 7 : démonstration des tournois

**Fichiers :**
- Modifier : `tournois/demo.py`, `tournois/tests/test_demo.py`

`charger()` appelle aussi `demo_lieux.charger()` et `demo_communautes.charger()`. Deux dictionnaires, sans toucher à
`Exemple` : texte `lieu_fr` → nom du lieu (`Lieu.objects.get(nom=…)`), et slug → slug de communauté. Les deux champs
sont réécrits à chaque chargement (`None` sinon).

- « Palais des Sports, Cotonou » → Palais des Sports ; « Cyber Akpakpa, Cotonou » → Cyber Akpakpa ; « Espace Jeunes,
  Parakou » → Espace Jeunes ; « Salle Pahou, Ouidah » → Salle Pahou ; « Palais des Congrès, Parakou » → Palais des
  Congrès. « Stade de l'Amitié », « En ligne », « Porto-Novo », « Dassa-Zoumè » : aucun. Les noms exacts sont ceux de
  `lieux/demo.py` ; un lieu absent de la liste se signale.
- `tekken-cotonou-monthly-8` et `-10` → `tekken-cotonou`.

- [ ] **Étape 1** : écrire les tests, les voir échouer. Après deux chargements sur base vide : 13 tournois ; table
  exacte `{slug: nom du lieu}` des rattachés (9) et `None` pour les 4 autres ; seuls les deux « monthly » ont une
  communauté ; `rattaches` de Cyber Akpakpa : `nombre == 1`, deux à venir ; de Tekken Cotonou : `nombre == 1`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/api/apps/tournois apps/api/apps/accueil apps/api/apps/jeux
  apps/api/apps/actualites apps/api/apps/chiffres"` ; cocher ; commit
  `feat(tournois): rattache les tournois de démonstration`.

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] Tests : `make test-cible T="apps/api"` (le modèle des tournois et la démonstration servent à d'autres apps).
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart : `openapi.yaml` et `schema.d.ts` intacts) et `make migrations-check`.
- [ ] `make e2e-fixtures` deux fois de suite : la démonstration se charge et se relance. `make e2e` : sans objet en
  profil `api` ; `accueil.spec.ts` et `jeu.spec.ts` sont joués par la CI de la PR.
- [ ] Contrôle visuel (375, 768, 1024, 1440, 1920 px) : sans objet, aucune interface.
- [ ] Périmètre : `make devteam-perimetre LOT=3-communautes-modeles
  PLAN=docs/superpowers/plans/lieux-communautes/3-communautes-modeles.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
