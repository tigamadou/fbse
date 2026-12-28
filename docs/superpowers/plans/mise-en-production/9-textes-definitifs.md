# Textes légaux définitifs : emplacements et brouillons 1.0 — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : préparer les quatre textes que le juriste relira : dire ce que la mise en production change (sauvegardes,
transfert hors du Bénin, journaux), marquer chaque information manquante, créer en un geste les quatre **brouillons 1.0**
que le porteur complète et publie dans le panel, et donner la liste simple de ce qu'il faut fournir.

**Architecture** : deux fichiers modèles `legal/contenus/{fr,en}-1.0.md` (les quatre documents). Une commande
`preparer_textes_legaux` les enregistre en **brouillons** par le service de la 6a. **Elle ne publie rien**, et
`demo.py` ne les connaît pas : aucune version 1.0 ne vient du dépôt, le site local, la pile d'essai et `legal.spec.ts`
ne changent pas. Ni modèle, ni migration, ni route, ni écran.

**Stack** : Django (commande de gestion), pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-8-mise-en-production.md` (§ 6, § 7, § 10, § 12, § 16 « Organisation du
travail » ; elle fait autorité). Mission `mise-en-production`, lot `9-textes-definitifs` sur 11.

**Critères couverts** : § 1 « un texte légal provisoire » et § 10 « Versions 1.0 » (préparation ; relecture et
publication sont faites par des personnes) ; § 13 « Contrôle automatique du § 10 vert » (emplacements) ; aucun secret.

## Exécution

- **Mission** : `mise-en-production` · **Issue** : à compléter au lancement
- **Branche** : `feature/mise-en-production-9-textes-definitifs` · **Base** : `feature/mise-en-production` · **Profil** :
  complet
- **Dépendances** (à fusionner avant) : `1-images`.
- Commandes `make` dans le worktree du lot.
- Un commit d'une ligne par tâche (Conventional Commits en français, sans trailer ni mention d'IA) ; jamais sur
  `develop`, `main` ou `feature/mise-en-production`, ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Modèles 1.0 : reprise et ajouts de la mise en production · `feature/mise-en-production-9-textes-definitifs`
- [ ] **Tâche 2** Emplacements à remplir
- [ ] **Tâche 3** Commande des brouillons 1.0
- [ ] **Tâche 4** Mode d'emploi et liste à fournir
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Cibles : `CIBLE=production` ou `CIBLE=essai` ; un serveur marqué refuse d'agir sans elle. `sauvegarder` et la restauration sont dans `make/sauvegarde.mk` (3) ; `deployer`, `revenir`, `controle-ouverture`, `textes-legaux-preparer` et `demo` d'essai dans `make/production.mk` (5) ; `admin-premier` et `admin-secours` restent dans `make/administration.mk` (6a).
- Attend le lot 1, qui touche `legal/demo.py` pour la pile d'essai.
- Les versions 1.0 sont chargées en brouillon ; publiées dans le panel, elles ne sont plus provisoires. À faire avant le pilote.
- Sauvegardes et durées : reprendre les faits du plan 3 ; toute durée qui dépend de Wasabi reste « [à compléter] ».

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet.

- `apps/api/apps/legal/**`
- `docs/exploitation/textes.md` [nouveau]
- `docs/superpowers/plans/mise-en-production/9-textes-definitifs.md` (ce plan : Avancement)

## Fichiers en lecture seule

Les autres apps, `apps/api/config/**`, `apps/web/**` (dont `e2e/tests/legal.spec.ts`), `Makefile`, `make/**`,
`docs/superpowers/**` hors ce plan.

Besoin d'y toucher → **s'arrêter, le signaler**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Ni mock de la base ni de l'ORM ; fabriques ; code de production jamais
  modifié pour un test ; 100 % du code modifié ; ni `retry` ni attente fixe ; `mypy` strict ; commandes par `make`.
- **Aucun fait ni avis juridique inventé** : pas de nom, pays, durée, loi ou fondement qui ne soit dans la spec ou dans
  un texte déjà publié. Inconnu = « [à compléter : …] » / « [to be completed: …] ».
- Les fichiers `contenus/` existants ne changent **pas d'un octet** ; `demo.py`, ses tests et `EDITIONS` non plus.
- Textes ci-dessous **mot pour mot** ; FR et EN de même structure (articles, blocs, points, liens, gras, emplacements).
- Syntaxe de `redaction.py` : aucune ligne coupée ne commence par un nombre suivi d'un point ou d'une parenthèse.
- Aucune donnée réelle (dépôt public).

## À vérifier au lancement

Écart : adapter dans les fichiers du lot si la phrase reste vraie, sinon **s'arrêter**.

- 7a : la dernière confidentialité est la 0.12 (`fr-0.12.md`) ; CGU 0.3, mineurs 0.11, mentions 0.1
- 6c, 7a : articles `destinataires`, `duree-de-conservation`, `protection-contre-les-abus` présents, ce dernier finissant par « Journaux techniques de l'hébergeur : [à compléter : contenu et durée]. »
- 6a lot 19 : `legal.services.brouillon(document) -> Version | None`, `enregistrer_brouillon(donnees, version=None)`, `BrouillonExistant(VersionRefusee)`, `publier_depuis_le_panel` refuse un majeur 0
- 6a lot 7 : `GET /textes-legaux/{cle}/brouillon` rend un brouillon existant même sans aucune version publiée
- 6a lot 13 : la fiche permet de modifier l'introduction, les articles et de décocher « provisoire » ; la comparaison accepte l'absence de version publiée
- 6a lot 4 : la démonstration crée un brouillon 1.0 (la commande doit le laisser intact)
- 6a : rien d'autre ne charge les textes légaux sur une base neuve de production (ni migration, ni amorçage)
- 5a, 6c : liste réelle des « [à compléter » de la dernière édition de chaque document (tâche 2)
- Mission 8, lot 1 : `python manage.py preparer_textes_legaux` lançable dans l'image de production, `contenus/` inclus

## Exceptions à demander au porteur

**Aucune pour ce lot** : ni compose, ni Dockerfile, ni `.env*`, ni workflow, ni volume, ni restauration, ni `Makefile`.
Pendant la session d'ouverture seulement (hors lot) : lancer la commande en production, puis **publier** chaque version
(irréversible), deux gestes du porteur ou faits avec son accord.

## Points de revue

1. **Promesse fausse** : « gardés 30 jours » (journaux), « chiffrées avant de quitter le serveur », « effacements
   appliqués de nouveau », « masqués » décrivent les lots 1, 2, 3 et 7, pas ce lot. Le mode d'emploi les liste comme à
   vérifier avant publication ; une phrase fausse se corrige dans le brouillon.
2. **Publication par le dépôt** : aucun chemin du code ne publie une 1.0 ; relancer la commande n'écrase jamais un
   brouillon déjà corrigé par le juriste.
3. **Emplacement invisible au contrôle** : marqueur coupé par un gras, un lien ou un retour à la ligne ; anglais oublié.
4. **Mineurs** : leurs données sont aussi dans les sauvegardes hors du Bénin ; le texte le dit.
5. **Durées non confirmées** : restent « à compléter ».
6. **Contradiction** : les effacements déjà annoncés valent pour le site ; `sauvegardes` dit le reste.

Aucune interface : pas d'e2e nouveau. Le contrôle visuel des pages avec les textes 1.0 (375, 768, 1024, 1440 et
1920 px) se fait au lot `10-repetition`, qui publie sur une base jetable.

---

### Tâche 1 : modèles 1.0, reprise et ajouts

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-1.0.md`, `en-1.0.md`, `apps/api/apps/legal/tests/test_modeles_1_0.py`
- Modifier : `apps/api/apps/legal/tests/test_redaction.py`

**Interfaces :**
- Consomme : `redaction.lire(source) -> list[Texte]` ; `demo.EDITIONS` (importé, non modifié) pour trouver la dernière
  édition de chaque document ; `test_demo.forme`.
- Produit : quatre documents par fichier, dans l'ordre de `Version.Cle`. En-tête : « Modèles des brouillons 1.0 (spec 8) »,
  « **non relus par un juriste**, jamais publiés par le dépôt » ; en anglais « Templates for the 1.0 drafts (spec 8) —
  English translation », « For information only. The French version prevails. ».

Mentions, CGU et mineurs : copie à l'identique de leur dernière édition (titre, introduction, articles). Confidentialité :
copie de la sienne, avec les seuls changements suivants.

1. `destinataires`, paragraphe ajouté en dernier.
   - FR : `La fédération confie aussi une copie chiffrée de sauvegarde à Wasabi, un service de stockage situé hors du Bénin.`
   - EN : `The federation also entrusts an encrypted backup copy to Wasabi, a storage service located outside Benin.`
2. `duree-de-conservation`, deux points à la fin de la dernière liste.
   - FR : `- Sauvegardes : 30 jours, plus une copie par mois gardée 12 mois.` · `- Journaux techniques du site : 30 jours.`
   - EN : `- Backups: 30 days, plus one copy per month kept for 12 months.` · `- Site technical logs: 30 days.`
3. Deux articles nouveaux juste **après** `duree-de-conservation`.

```markdown
### Les sauvegardes (`sauvegardes`)

Chaque nuit, la base de données et les fichiers du site sont copiés, chiffrés avant de quitter le serveur, puis envoyés à Wasabi. Les jours de tournoi, la base est aussi copiée toutes les heures.

Ces copies servent à remettre le site en état après une panne ou une perte. Elles sont gardées **30 jours**, plus une copie par mois pendant **12 mois**.

Une donnée effacée sur le site reste dans les sauvegardes jusqu'à leur suppression. Si la fédération restaure une sauvegarde, les effacements faits depuis sont appliqués de nouveau, à partir d'un registre conservé hors du serveur.

### Données envoyées hors du Bénin (`transfert-hors-du-benin`)

Les copies de sauvegarde sortent du Bénin. Elles contiennent les données décrites sur cette page, y compris celles de joueurs mineurs.

Stockage des sauvegardes : [à compléter : pays et région de stockage des sauvegardes].

Serveur du site : [à compléter : pays du serveur].

Cadre de ce transfert : [à compléter : fondement du transfert et formalités auprès de l'APDP, à rédiger par le juriste].
```

```markdown
### Backups (`sauvegardes`)

Every night, the site's database and files are copied, encrypted before they leave the server, then sent to Wasabi. On tournament days, the database is also copied every hour.

These copies are used to restore the site after a failure or a loss. They are kept for **30 days**, plus one copy per month for **12 months**.

Data erased on the site remains in the backups until they are deleted. If the federation restores a backup, the erasures made since then are applied again, using a register kept off the server.

### Data sent outside Benin (`transfert-hors-du-benin`)

Backup copies leave Benin. They contain the data described on this page, including data about underage players.

Backup storage: [to be completed: country and region where backups are stored].

Site server: [to be completed: country of the server].

Framework for this transfer: [to be completed: legal basis of the transfer and filings with the APDP, to be written by the lawyer].
```

4. `protection-contre-les-abus` : le dernier paragraphe (journaux de l'hébergeur) est **remplacé** par deux paragraphes.

```markdown
**Journaux techniques** : le site enregistre les demandes reçues et ses erreurs, avec l'adresse IP, pour sa sécurité et pour corriger les pannes. Ils sont gardés **30 jours**. Les termes de recherche et les liens secrets y sont masqués. Les erreurs sont regroupées sans adresse e-mail, jeton ni contenu de formulaire.

Journaux propres à l'hébergeur : [à compléter : contenu et durée des journaux de l'hébergeur].
```

```markdown
**Technical logs**: the site records the requests it receives and its errors, with the IP address, for security and to fix failures. They are kept for **30 days**. Search terms and secret links are masked in them. Errors are grouped without email addresses, tokens or form content.

The host's own logs: [to be completed: content and duration of the host's logs].
```

- [ ] **Étape 1** : tests.
  - `test_quatre_documents[fr|en]` : quatre `Texte`, titres égaux à ceux des dernières éditions ;
  - `test_reprise[fr|en]` : mentions, CGU et mineurs égaux en tout à leur dernière édition ; confidentialité : introduction
    et tout article hors des cinq nommés égaux, `sauvegardes` puis `transfert-hors-du-benin` juste après
    `duree-de-conservation` ;
  - `test_ajouts[fr|en]` : « 30 jours », « 12 mois » (`sauvegardes`), « 30 jours » (journaux), « Wasabi »
    (`destinataires`), « mineurs » (transfert) ; mêmes faits en anglais ;
  - `test_anglais_fidele` : `forme` égale article par article ;
  - `"fr-1.0"`, `"en-1.0"` ajoutés à `test_redaction.test_aucun_mot_perdu`.
- [ ] **Étape 2** : `make test-cible T=apps/api/apps/legal`, échec `FileNotFoundError`.
- [ ] **Étape 3** : écrire les fichiers, vert ; commit `feat(legal): rédige les modèles des textes 1.0`.

---

### Tâche 2 : emplacements à remplir

**Fichiers :**
- Créer : `apps/api/apps/legal/emplacements.py`, `tests/test_emplacements.py`
- Modifier : `contenus/fr-1.0.md`, `en-1.0.md` (libellés seulement, si nécessaire)

**Interfaces :**
- Consomme : les modèles de la tâche 1.
- Produit (utilisable par tout code, dont le contrôle du lot 4 s'il est fusionné après) :

```python
MARQUEUR: re.Pattern[str]   # r"\[\s*(?:à\s+compléter|to\s+be\s+completed)\s*:\s*([^\[\]]+)\]" ; \s couvre l'espace insécable
def emplacements(introduction: str, articles: Sequence[Mapping[str, object]]) -> list[tuple[str, str]]
    # (clé d'article ou "introduction", libellé), dans l'ordre de lecture ; le texte d'un bloc est recollé avant la recherche
```

Règle des modèles : un emplacement = une information, avec un libellé qui se comprend seul, sans gras ni lien à
l'intérieur. Les libellés hérités restent tels quels.

Attendus connus (le reste se relève dans les dernières éditions et s'ajoute au tableau de la tâche 4) :

| Document · article | Libellé FR |
|---|---|
| mentions · `editeur` | références d'enregistrement de la fédération |
| mentions · `directeur-de-la-publication` | nom et fonction |
| mentions · `hebergement` | nom, adresse et téléphone de l'hébergeur |
| confidentialité · `responsable` | références |
| confidentialité · `destinataires` | noms et pays |
| confidentialité · `duree-de-conservation` | durée (boîte e-mail) ; durée (registre) ; durée de conservation (profil à l'accueil) ; durée (suivi des messages), selon ce que disent les éditions reprises |
| confidentialité · `transfert-hors-du-benin` | les trois de la tâche 1 |
| confidentialité · `protection-contre-les-abus` | contenu et durée des journaux de l'hébergeur |

Ne remplir aucun emplacement hérité, même si une durée a été « proposée » : seul le porteur confirme.

- [ ] **Étape 1** : tests.
  - `test_trouve` : marqueur en paragraphe, en élément de liste, réparti sur deux segments, avec espace insécable ;
    FR et EN ; aucun sur un texte sans marqueur ;
  - `test_liste_des_modeles` : constante `ATTENDUS` (document, article, libellé FR) égale à ce que rend `emplacements`
    sur `fr-1.0.md` : toute disparition ou tout ajout est voulu ;
  - `test_autant_en_anglais` : mêmes (document, article) et même nombre en anglais ; aucun « à compléter » dans `en-1.0.md`
    hors préambule ;
  - `test_aucun_marqueur_mal_forme` : autant de « à compléter » (hors préambule) que de correspondances de `MARQUEUR`.
- [ ] **Étape 2** : voir échouer, implémenter, vert ; commit
  `feat(legal): repère les emplacements à remplir des textes légaux`.

---

### Tâche 3 : commande des brouillons 1.0

**Fichiers :**
- Créer : `apps/api/apps/legal/preparation.py`, `management/__init__.py`, `management/commands/__init__.py`,
  `management/commands/preparer_textes_legaux.py`, `tests/test_preparation.py`

**Interfaces :**
- Consomme : `lire`, `DonneesVersion`, `services.{brouillon,enregistrer_brouillon,BrouillonExistant}`,
  `lecture.derniere_publiee`, `emplacements`.
- Produit :

```python
@dataclass(frozen=True)
class Preparation:
    document: str
    etat: Literal["cree", "brouillon-conserve", "deja-publiee"]
    emplacements: int        # restant dans le brouillon ou la version concernée, deux langues

@transaction.atomic
def preparer_brouillons() -> list[Preparation]
```

`python manage.py preparer_textes_legaux` : une ligne française par document (état, nombre d'emplacements), code 0.

Décisions : pour chaque document, version publiée de majeur ≥ 1 → `deja-publiee` ; sinon brouillon existant, ou
`BrouillonExistant` levée par une création simultanée → `brouillon-conserve` ; sinon `enregistrer_brouillon` avec le
numéro « 1.0 », la date du jour local, les deux langues et `provisoire=True` (la personne qui publie décoche après la
relecture). Aucun appel à `publier*`. Tout ou rien.

- [ ] **Étape 1** : tests.
  - `test_base_neuve` : quatre brouillons 1.0 provisoires, `Version.objects.filter(publiee=True)` vide ;
  - `test_apres_les_0_x` (`demo.charger()`) : quatre brouillons ; la version publiée servie par
    `GET /api/v1/legal/cgu` reste la 0.x ;
  - `test_relance_n_ecrase_rien` : brouillon modifié, relance : inchangé, `brouillon-conserve` ;
  - `test_version_1_0_publiee` (`creer_version(publiee=True)`) : `deja-publiee`, aucun nouveau brouillon ;
  - `test_le_brouillon_se_publie_par_le_panel` : `publier_depuis_le_panel` accepte chacun des quatre ;
  - `test_commande` (`call_command`) : quatre lignes, avec le nom du document et le nombre.
- [ ] **Étape 2** : voir échouer, implémenter, vert ; commit
  `feat(legal): prépare les brouillons 1.0 sans rien publier`.

---

### Tâche 4 : mode d'emploi et liste à fournir

**Fichiers :** créer `docs/exploitation/textes.md`.

**Interfaces :**
- Consomme : `ATTENDUS` (tâche 2), la commande (tâche 3), les écrans `/admin/textes-legaux` de la 6a.
- Produit : un document en français simple, lisible par quelqu'un qui n'est pas développeur, qui contient :

1. **Qui fait quoi** : la commande (lancée par la personne qui tient le serveur) crée les brouillons ; la fédération les
   complète dans le panel avec le texte du juriste ; on compare puis on publie ; une version publiée ne se modifie plus.
2. **Quand** : site en maintenance, **avant le tournoi pilote** (sans CGU publiées aucun compte ne les accepte, et un
   texte provisoire bloque le contrôle). La commande à lancer : la cible `make` si elle existe au lancement, sinon la
   ligne `manage.py`, marquée « cible à ajouter ».
3. **Publier** : français du juriste, anglais relu par le porteur, plus aucun emplacement, case « provisoire » décochée.
   Publier les CGU redemande l'acceptation à tous les comptes.
4. **Ce que le porteur fournit** : un tableau « information | où elle va (page, article) | reçu », une ligne par
   emplacement d'`ATTENDUS` qui lui revient, plus : confirmation des durées (30 jours et 12 mois de sauvegardes après
   lecture de l'offre Wasabi ; 30 jours de journaux ; registre des effacements, 13 mois proposés), adresse dédiée aux
   données personnelles s'il y en a une, les trois engagements de la spec 2c § 9, relecture de l'anglais.
5. **Ce que le juriste fournit** : relecture des quatre textes ; accord parental (le lien ne prouve pas l'identité) ;
   durées de conservation ; transfert hors du Bénin et formalités APDP ; données restant dans les sauvegardes après un
   effacement. Aucune réponse n'est proposée à sa place.
6. **Vérifier avant de publier que c'est vrai** : sauvegardes chiffrées et copie horaire des jours de tournoi ; 30 jours
   de garde des sauvegardes et des journaux ; copies mensuelles 12 mois ; termes de recherche et liens secrets masqués ;
   erreurs sans donnée personnelle ; effacements rejoués après restauration. Une phrase fausse se corrige dans le brouillon.
7. **Après l'ouverture** : toute évolution passe par le panel (1.1, 1.2…) ; les modèles du dépôt ne servent qu'à la
   première mise en place.

- [ ] Aucune donnée réelle ; chaque ligne d'`ATTENDUS` figure dans le point 4 ou 5 (relecture croisée).
- [ ] Commit `docs(exploitation): explique les textes à fournir et leur publication`.

---

### Tâche 5 : vérification du lot

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/mise-en-production` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart.
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/legal.spec.ts"`, inchangé et vert.
- [ ] `git diff --stat origin/feature/mise-en-production` : aucun fichier `contenus/` existant ni `demo.py` modifié.
- [ ] Périmètre : `make devteam-perimetre LOT=9-textes-definitifs PLAN=docs/superpowers/plans/mise-en-production/9-textes-definitifs.md BASE=origin/feature/mise-en-production` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, emplacements relevés, points à
  signaler (dont, pour la PR : textes et anglais à relire par le porteur puis le juriste).
