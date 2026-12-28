# Réclamation de profil et fusion — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord.

**Objectif** : traiter demandes et QR, rattacher un profil à un compte et y fondre le profil créé avec le compte, sans
perdre un résultat ; les anciennes adresses redirigent.

**Architecture** : app `reclamations` ; chaque app fournit `fusion.py` (`modules_des_apps("fusion")`). Le profil fondu
n'est **jamais supprimé** (relevés immuables, lien court permanent) : il est masqué et vidé. `liens` suit un successeur
et le préfixe `r` sort des liens permanents.

**Stack** : Django (aucune route ici), PostgreSQL, S3 privé, Caddy, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md`, § 8, 9, 13 et 16 (« Organisation du travail », qui fait
autorité). Mission `comptes`, lot `3-reclamations`.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-3-reclamations` · **Base** : `feature/comptes` · **Profil** : api
- **Dépendances** (à fusionner avant) : `2-accords`.
- Commandes `make` dans le worktree du lot.
- Un commit par tâche sur la branche du lot : une ligne, Conventional Commits en français, sans trailer ni mention
  d'IA. Jamais sur une branche protégée, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Modèles des demandes, des QR et des fusions
- [ ] **Tâche 2** Fusion de deux profils
- [ ] **Tâche 3** Anciennes adresses et liens courts
- [ ] **Tâche 4** Demandes : dépôt, capture, décision, e-mails
- [ ] **Tâche 5** QR à usage unique
- [ ] **Tâche 6** Préfixe `r` réservé et proxy
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- `compte_supprime.send(sender=Utilisateur, utilisateur=…)` part **avant** tout effacement, dans la même transaction : chaque app y retire ses propres données.
- Profil complet, pour `reclamation-proxy.spec.ts` ; `tests/**`, qui n'existe pas, est retiré.
- `lire_qr(code) -> Joueur | None` est sans effet ; ses erreurs se distinguent de celles de `reclamer_par_qr`. `creer_qr(joueur, *, code=None)` : `code` ne sert qu'à la démonstration et est refusé hors du local.
- `demander` vérifie la capture (JPG ou PNG, 5 Mo, contenu réel), retire ses métadonnées et la range en privé. `reclamations.lecture.reclamable(joueur)` est la seule règle : affichable en entier et sans compte ; faux pour un profil réduit, masqué ou fondu.
- Caddyfile : exclure `r` de `@lien`, pour que `/r/<code>` arrive à Next, et masquer le code dans les journaux du proxy.
- Après un rattachement, appeler `comptes.services.suivre_joueur` et `joueurs.visibilite.a_change`. Le profil gardé reprend les points au relevé suivant.

## Fichiers du lot (exclusifs)

Nouveaux composants : sans objet.

- `apps/api/apps/reclamations/**` [nouveau]
- `apps/api/apps/liens/**`
- `docker/Caddyfile`
- `apps/api/apps/joueurs/fusion.py` [nouveau]
- `apps/api/apps/joueurs/tests/test_fusion*.py` [nouveau]
- `apps/api/apps/teams/fusion.py` [nouveau]
- `apps/api/apps/teams/tests/test_fusion*.py` [nouveau]
- `apps/api/apps/inscriptions/fusion.py` [nouveau]
- `apps/api/apps/inscriptions/tests/test_fusion*.py` [nouveau]
- `apps/api/apps/matchs/fusion.py` [nouveau]
- `apps/api/apps/matchs/tests/test_fusion*.py` [nouveau]
- `apps/api/apps/classements/fusion.py` [nouveau]
- `apps/api/apps/classements/tests/test_fusion*.py` [nouveau]
- `docs/superpowers/plans/comptes/3-reclamations.md` (ce plan : Avancement)
- `apps/web/e2e/tests/reclamation-proxy.spec.ts`

## Fichiers en lecture seule

Tout le reste : s'arrêter et signaler dans l'issue.

## À vérifier au lancement

- `comptes.models.Utilisateur.{joueur (related_name « compte »), confirme_le, suspendu_le, langue}`
- `comptes.services.SaisieRefusee(ValueError)`, `champs: dict[str, str]`
- `comptes.signaux.compte_supprime` : arguments
- `comptes` : `Joueur.mineur` posé à la création selon la date déclarée ; fabriques de comptes et d'accords
- `selections.mineurs.RegleMineurs.cas`, `joueurs.lecture.affichables`, `joueurs.visibilite.a_change(joueur)`
- `inscriptions.models.{Inscription(epreuve, joueur, team), Aligne(inscription, joueur)}`, fabriques `creer_epreuve`,
  `creer_inscription`, `aligner`, aide `inscriptions/tests/concurrence.py`
- `matchs.cache.oublier()`, `classements.models.LigneReleve.joueur`, fabrique `creer_releve`
- Aucun déclencheur 4b ou 4c n'empêche de changer `inscription.joueur` ou `aligne.joueur` après tirage ou fin
- Racine `tests/` : absente, lancée par aucune cible `make` (tâche 6)

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Ni mock de la base ou de l'ORM, ni `retry`, ni `sleep` ; fabriques ou
  services. Ne jamais changer le code de production pour faire passer un test. 100 % du code modifié couvert.
- Commandes par `make`. Migrations à la main, aucune hors du lot. Aucune dépendance.
- Refus : `SaisieRefusee` (ou sous-classe), rien d'écrit, sauf la trace de conflit (tâche 4).
- Journaux : des `pk` seulement, jamais un code de QR, un identifiant de jeu, un pseudo, un e-mail, un nom de fichier.
- E-mails par `apps.courriel.services.envoyer_courriel`, dans la langue du compte.

## Points de revue

1. **Perte de données** : clé vers `Joueur` oubliée, résultat ou passage disparu, relevé modifié.
2. **Concurrence** (décisions, scans, inscription pendant une fusion). **Ordre des verrous**, partout : tournois (`pk` croissant), teams, joueurs (`pk` croissant, `FOR NO KEY UPDATE`),
   utilisateur, puis demandes et QR.
3. **Mineurs** : rien de public sans accord ; profil fondu jamais nommé ; ancienne adresse muette si non affichable.
4. **Capture** privée, sans métadonnées, sans orphelin ; **QR** : empreinte seule, non consommé par un refus ; aucun
   motif ne dit l'identifiant enregistré.

Sans interface : contrôle visuel (375, 768, 1024, 1440, 1920 px) sans objet.

---

### Tâche 1 : modèles

**Fichiers :** créer `reclamations/{__init__,apps,models}.py`, `migrations/{__init__,0001_initial}.py`,
`tests/{__init__,fabriques,test_modele}.py`.

**Interfaces :**
- Consomme : `joueurs.Joueur`, `settings.AUTH_USER_MODEL` (par chaîne).
- Produit :

```python
class Demande:
    reference: str(14), unique      # "REC-" + 10 caractères de liens.services.ALPHABET, tirés par secrets
    utilisateur: FK CASCADE ; joueur: FK Joueur CASCADE          # le profil réclamé
    origine: "formulaire" | "qr" ; etat: "envoyee" | "en-examen" | "acceptee" | "refusee"
    identifiant: str(40) ; temoin: str(120) ; message: str(1000) ; capture: FileField blank (stockage par défaut, privé)
    motif: "" | "identifiant-incorrect" | "preuve-insuffisante" | "profil-attribue" | "fusion-impossible" | "autre"
    conflit_le: DateTimeField null  # signalement à la modération
    envoyee_le ; decidee_le null
class QrReclamation: joueur FK CASCADE ; empreinte str(64) unique ; cree_le ; expire_le ;
                     utilise_le null ; utilise_par FK SET_NULL null ; annule_le null
class Fusion: garde FK Joueur PROTECT ; fondu OneToOne Joueur PROTECT ; utilisateur FK SET_NULL null ; le
```

Contraintes : `reclamations_une_ouverte` (unique `utilisateur`, origine `formulaire`, `etat` envoyee ou en-examen) ;
`reclamations_etat_connu`, `_origine_connue`, `_motif_connu` ; `reclamations_decision` (`decidee_le` non nul si et
seulement si acceptée ou refusée ; `motif` non vide si et seulement si refusée) ; `reclamations_fusion_distincte`
(`garde ≠ fondu`). `post_delete` sur `Demande` : supprime le fichier après validation (`on_commit`).

- [ ] **Étape 1** : `test_modele` : chaque contrainte par son nom ; seconde demande ouverte refusée, admise après
  décision ; `ProtectedError` sur un joueur `garde` ou `fondu` ; demande supprimée : objet S3 supprimé.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/reclamations`, `make migrations-check`. Commit
  `feat(reclamations): ajoute les demandes, les QR et les fusions`.

---

### Tâche 2 : fusion de deux profils

**Fichiers :** créer `reclamations/fusion.py`, les cinq `<app>/fusion.py`, leurs `tests/test_fusion*.py`,
`reclamations/tests/{test_fusion,test_concurrence_fusion}.py`.

**Interfaces** (produit) :

```python
# chaque <app>/fusion.py
CHAMPS: tuple[str, ...]                                   # « app.Modele.champ » vers Joueur, traités ou conservés
def conflits(garde: Joueur, fondu: Joueur) -> list[str]: ...
def reprendre(garde: Joueur, fondu: Joueur) -> None: ...
# reclamations/services.py
@dataclass(frozen=True) class Apercu: conflits: list[str]; reprises: dict[str, int]     # compte par champ de CHAMPS
class FusionRefusee(SaisieRefusee): apercu: Apercu
def apercu_fusion(garde: Joueur, fondu: Joueur) -> Apercu: ...          # aucune écriture
def fusionner(garde: Joueur, fondu: Joueur) -> None: ...                # atomique, définitive
```

`fusionner` : verrous (point de revue 2), **puis** conflits recalculés ; refus si conflit, `garde == fondu`, l'un déjà
fondu, ou `garde` a un compte différent. Puis, `joueurs` en premier, `reprendre` de chaque app ; `utilisateur.joueur`
passe de `fondu` à `garde` ; ligne `Fusion` ; `a_change(garde)` et `a_change(fondu)` ; journal `logger.info` (`pk`).
Une `IntegrityError` devient `FusionRefusee` (écriture arrivée entre-temps), rien d'écrit. Écritures **ligne à ligne**
(`save`, `delete`), jamais `update` en masse : les signaux vident les caches.

| Module | CHAMPS | Reprise |
|---|---|---|
| `inscriptions` | `Inscription.joueur`, `Aligne.joueur` | `joueur = garde`, épreuves tirées ou finies comprises |
| `teams` | `Passage.joueur` | voir ci-dessous |
| `joueurs` | `JeuDuJoueur.joueur`, `selections.Effectif.joueur`, `selections.Resultat.joueur`, `reclamations.Fusion.{garde,fondu}`, `Demande.joueur`, `QrReclamation.joueur`, `comptes.Utilisateur.joueur` | profil, sélections ; les quatre derniers sont conservés ou traités par le service |
| `matchs` | aucun (les camps sont des inscriptions) | `cache.oublier()` après validation |
| `classements` | `LigneReleve.joueur` | **conservé** : rien n'est écrit |

- **Conflit** (`inscriptions`) : une même épreuve (tournoi et jeu) où les deux figurent, en inscrit ou en aligné,
  inscription retirée comprise, même team comprise. Message : nom du tournoi et du jeu.
- **Passages** : même (team, rôle, jeu) et périodes qui se chevauchent (contrainte `teams_passages_sans_chevauchement`)
  → un seul, de la plus ancienne entrée à la plus tardive sortie (vide l'emporte), capitaine si l'un l'était ;
  supprimer avant d'élargir. Sinon `joueur = garde`.
- **Sélections** (dans `joueurs/fusion.py`, `selections` n'étant pas au lot) : même sélection des deux côtés → la ligne
  de `garde` reste, `capitaine` = l'un ou l'autre ; `Resultat.joueur = garde`.
- **Profil** : `garde` garde pseudo et slug. `mineur = fondu.mineur` (il vient de la date du compte) ; `masque` = l'un
  ou l'autre ; prénom et nom : vides si mineur, sinon ceux de `fondu` s'ils sont remplis (saisis par la personne) ;
  département, photo, gamertags : `fondu` s'ils sont remplis ; jeux : ceux de `garde` puis les autres de `fondu` ;
  `depuis` : le plus ancien. Cas sans `fondu.compte` (appel direct) : `mineur` = l'un ou l'autre.
- **Profil fondu** : `masque=True`, `mineur=True`, pseudo `fondu-<pk>` (le pseudo choisi est libéré), prénom, nom,
  département, gamertags, jeux vidés, photo détachée ; slug et lien court intacts.
- **Relevés** : les lignes de `fondu` restent les siennes, donc non nommées ; `garde` apparaît au relevé suivant.
  Circuits : rien à reprendre.

- [ ] **Étape 1** : tests.
  - `test_toute_cle_vers_joueur_est_traitee` : les champs de `apps.get_models()` (ManyToMany compris) liés à `Joueur`
    sont **exactement** la réunion des `CHAMPS`.
  - `test_une_fusion_garde_tous_les_resultats` : inscriptions, alignements, classement final, palmarès et matchs sous
    `garde` (mêmes `pk`), épreuve terminée comprise.
  - `test_le_meme_tournoi_et_le_meme_jeu_bloque` : deux inscrits, inscrit et aligné, deux teams, une retirée ; base
    inchangée. Autre jeu du même tournoi : accepté.
  - Passages (chevauchants, disjoints, capitaine), effectif en double, profil (mineur, masqué).
  - `test_les_releves_ne_changent_pas` : `values()` identiques, lignes du fondu hors de `montrables`, relevé suivant
    réuni sous `garde`.
  - Reprise qui échoue : rien d'écrit. Fondu absent de l'annuaire, de la recherche, des chiffres ; pseudo libéré.
  - `test_concurrence_fusion` (`transaction=True`) : deux fusions du même fondu → une seule ; fusion contre
    `inscrire` : sérialisées, aucun interblocage.
- [ ] **Étape 2** : implémenter ; `make test-cible` des six apps. Commit
  `feat(reclamations): fond un profil dans un autre sans perdre de résultat`.

---

### Tâche 3 : anciennes adresses et liens courts

**Fichiers :** créer `liens/suites.py`, `reclamations/{successions,lecture}.py`, tests ; modifier
`liens/services.py`.

**Interfaces** (produit) :

```python
# liens : contrat facultatif <app>/successions.py : PREFIXE: str ; successeur(cible: str) -> str | None
def suivre(prefixe: str, cible: str) -> str: ...            # liens/suites.py ; lit modules_des_apps("successions")
# reclamations/lecture.py
def successeur(joueur: Joueur) -> Joueur: ...               # suit la chaîne des fusions
def slug_successeur(slug: str) -> str | None: ...           # None : pas fondu, ou successeur non affichable
```

`resoudre` applique `suivre` avant `fournisseur.trouver`. La ligne `Lien` ne change jamais (déclencheur). `liens`
n'importe pas `reclamations`.

- [ ] **Étape 1** : `/api/v1/liens/j/<code du fondu>/aller` → 302 vers `garde` ; chaîne A → B → C ; successeur non
  affichable → 404 sans texte ; sans fusion, inchangé ; `slug_successeur` de même ; tests de `liens` verts.
- [ ] **Étape 2** : coder. Commit `feat(liens): suit le profil qui a repris un profil fondu`.

---

### Tâche 4 : demandes

**Fichiers :** créer `reclamations/{services,courriels}.py` (`services` existe depuis la tâche 2),
`reclamations/templates/**`, `tests/{test_demandes,test_capture,test_decision,test_concurrence_decision}.py` ;
modifier `reclamations/{apps,lecture}.py`.

**Interfaces :**

```python
@dataclass(frozen=True, kw_only=True)
class DonneesDemande: identifiant: str; temoin: str = ""; message: str = ""; capture: bytes | None = None; certifie: bool
def demander(utilisateur: Utilisateur, joueur: Joueur, donnees: DonneesDemande) -> Demande: ...
def examiner(demande: Demande) -> Demande: ...                     # envoyee → en-examen ; rejouable
def accepter(demande: Demande) -> Demande: ...
def refuser(demande: Demande, motif: str) -> Demande: ...
def effacer_captures(avant: datetime) -> int: ...                  # décidées avant cet instant ; appelé par le lot 4
# lecture.py, pour les lots 9 et 13
def reclamable(joueur: Joueur) -> bool: ...                        # affichable, sans compte, non fondu
def premier_tournoi(joueur: Joueur) -> tuple[Tournoi, date] | None: ...   # publics seulement ; rien du créateur
def demandes_de(utilisateur) -> QuerySet[Demande]: ...
def adresse_capture(demande: Demande) -> str | None: ...           # URL signée ; examinateurs seulement
```

- `demander` (verrou joueur puis utilisateur) : compte confirmé, non suspendu ; `reclamable(joueur)` et différent du
  sien ; `certifie` vrai ; identifiant obligatoire ; longueurs, sans balise ; aucune demande ouverte ; trois demandes
  `formulaire` au plus sur 30 jours glissants. Un mineur peut demander.
- **Capture** : 5 Mo au plus ; signature JPEG ou PNG (WebP refusé) ; décodée par `images.services.preparer`, puis
  **réencodée** (ni EXIF ni position) ; nom `reclamations/captures/<uuid4>.<ext>` ; écrite en dernier, retirée si la
  transaction échoue.
- `accepter` : relit sous verrous, refuse si décidée ou si le profil a un compte. Compte avec joueur : `fusionner`
  (garde = réclamé) ; sans : rattache. Les autres demandes ouvertes du profil sont refusées (`profil-attribue`), les QR
  du profil annulés. Un conflit de fusion : lève `FusionRefusee` **après** avoir validé `conflit_le` (transaction
  séparée) ; la demande reste ouverte.
- `refuser` : motif de la liste. `examiner`, `accepter`, `refuser` ne touchent pas au profil avant acceptation.
- E-mails « reçue », « acceptée », « refusée » (motif FR/EN), avec le lien de suivi ; ni identifiant, ni message, ni nom.
- `apps.ready` : sur `compte_supprime`, supprimer les demandes du compte (et donc leurs captures).

- [ ] **Étape 1** : `test_demandes` (chaque refus sans écriture ; 4e en 30 jours refusée, admise au 31e ; profil
  inchangé pendant l'examen) ; `test_capture` (PDF renommé, WebP, 5 Mo + 1 refusés ; GPS retiré ; illisible sans
  signature ; effacement à 30 jours) ; `test_decision` (la rivale refusée avec e-mail ; rattachement sans fusion ;
  mineur avec et sans accord ; conflit : seul `conflit_le`) ; `test_concurrence_decision` (deux rivales → un compte ;
  `demander` pendant une acceptation → refusé ; deux `demander` → une demande).
- [ ] **Étape 2** : coder. Commit `feat(reclamations): reçoit, examine et tranche les demandes`.

---

### Tâche 5 : QR à usage unique

**Fichiers :** créer `reclamations/tests/{test_qr,test_concurrence_qr}.py` ; modifier `reclamations/services.py`.

**Interfaces :**

```python
DUREE_QR = timedelta(hours=48)
class CodeInvalide(SaisieRefusee): ...          # un seul message, sans nom
def creer_qr(joueur: Joueur) -> str: ...        # secrets.token_urlsafe(24) : 192 bits, 32 caractères
def lire_qr(code: str) -> Joueur | None: ...    # ne consomme rien ; seule voie qui montre le pseudo
def reclamer_par_qr(utilisateur: Utilisateur, code: str) -> Joueur: ...
```

- Base : `sha256(code)` seul. `creer_qr` refuse un profil avec compte, masqué ou fondu, et annule ses QR précédents ;
  l'affichabilité n'est pas exigée (joueur sur place).
- `reclamer_par_qr` : compte confirmé ; code ni utilisé, ni expiré (à `expire_le` inclus), ni annulé, profil libre,
  sinon `CodeInvalide` ; fusion ou rattachement immédiat ; `utilise_le`, `utilise_par` ; une `Demande` `qr` acceptée ;
  rivales refusées. Demande ouverte du compte sur ce profil : c'est elle qui est acceptée ; sur un autre : laissée.
- **Conflit** : code **non consommé** ; `conflit_le` posé sur la demande ouverte, sinon sur une `Demande` `qr`
  `envoyee` créée pour la modération ; `FusionRefusee`.

- [ ] **Étape 1** : code absent de toute colonne ; 32 caractères ; second usage, expiré, annulé, inconnu, casse changée :
  même exception et message ; `lire_qr` ne consomme pas ; compte non confirmé refusé ; conflit ;
  `test_concurrence_qr` : deux scans → un rattachement, une `CodeInvalide` ; QR contre `accepter` → un seul compte.
- [ ] **Étape 2** : coder. Commit `feat(reclamations): rattache un profil par un QR à usage unique`.

---

### Tâche 6 : préfixe `r` et proxy

**Fichiers :** modifier `liens/registre.py`, `liens/tests/test_registre.py`, `liens/tests/test_api.py`,
`docker/Caddyfile` ; test du proxy (ci-dessous).

**Interfaces** (produit) :

- `registre.RESERVE = "r"` ; `interdit("r")` vrai dans tous les environnements : `creer_lien("r", …)` lève
  `PrefixeInterdit`, `GET /api/v1/liens/r/<code>` répond 404 tant que le lot 9 n'a pas posé sa route. Les codes `r`
  ne sont **pas** des `Lien` (permanents et en clair, contraires au § 8) : aucune migration, la limite de 16 de la base
  ne les concerne pas.
- Caddyfile : un `handle` placé **avant** `@lien`, pour `path_regexp ^(/(fr|en))?/r/[^/]+/?$` → `web:3000`, avec
  `Referrer-Policy no-referrer`, `Cache-Control no-store`, `X-Robots-Tag "noindex, nofollow"` (en-têtes différés,
  `defer`). Aucune directive `log`. La forme de `@lien` (2 à 16) ne change pas.

Test du proxy : `apps/web/e2e/tests/reclamation-proxy.spec.ts`, **hors des globs**, à faire accorder par le lead :
`/r/<32 car.>` et `/en/r/<32 car.>` portent les trois en-têtes, `/j/<code>` redirige. Sans accord, le signaler (lot 13).

- [ ] **Étape 1** : `test_registre` et `test_api` en échec, puis le test du proxy s'il est accordé.
- [ ] **Étape 2** : implémenter ; valider le Caddyfile par `docker run --rm` avec l'image du proxy de
  `compose.apps.yml` (`caddy validate --adapter caddyfile`, `S3_BUCKET=fbse`). Commit
  `feat(liens): réserve le préfixe r aux codes de réclamation`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint`, `make typecheck` et `make test-cible T=apps/api` verts.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check`.
- [ ] e2e : sans objet en profil api ; si le test du proxy est accordé, `make e2e ARGS="tests/reclamation-proxy.spec.ts"`
  avec le jeton e2e.
- [ ] Périmètre : `make devteam-perimetre LOT=3-reclamations PLAN=docs/superpowers/plans/comptes/3-reclamations.md
  BASE=origin/feature/comptes` ; attendu « Périmètre OK ».
- [ ] § 13 côté services : fusion, QR unique et expiré, fichier déguisé, mineur sans accord.
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes, points à signaler.
