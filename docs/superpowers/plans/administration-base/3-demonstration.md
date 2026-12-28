# Démonstration de la base et des demandes — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases `- [ ]`.

**Objectif** : pour une personne (`make demo`), les données du § 12 (une demande de chaque type à chaque état, un
signalement de 23 mois, un lien contrôlé il y a sept mois, un relevé en échec, un journal daté) ; pour les tests
navigateur qui écrivent (`make e2e-fixtures` seulement), des données réservées par largeur et rejouables.

**Architecture** : `demandes/demo.py` [nouveau] pose les demandes par les services des lots 1 et 2 ;
`reclamations/demo.py` gagne des preuves fictives ; `administration/demo_journal.py`, les actes de la 6c ; les lieux et
communautés passent par les actes explicites du lot 2. Des modules `essais.py`, découverts par `donnees_essais` (6b-2),
portent les données des tests.

**Stack** : Django 6.1, PostgreSQL 18, pytest ; Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 6 à 9, 12, 13, 16 « Mission
6c » ; elle fait autorité). Mission `administration-base`, lot `3-demonstration` sur 16. Plans amont, avec leurs
« Arbitrages reçus » : `administration-base/{1-demandes,2-services-base}.md` ; `administration/{1-acces,4-demonstration}.md` ;
`administration-competitions/2-demonstration.md` ; `comptes/{3-reclamations,6-demonstration}.md`.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-3-demonstration` · **Base** : `feature/administration-base` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `2-services-base`, `15-services-personnes`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit d'une ligne par tâche sur la branche du lot (Conventional Commits en français, sans numéro d'issue, sans
  trailer, **jamais de mention de co-auteur IA**). Jamais sur `develop`, `main` ou la branche de mission, ni `--force`,
  ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lieux, communautés et liens · `feature/administration-base-3-demonstration`
- [ ] **Tâche 2** Messages et signalements de démonstration
- [ ] **Tâche 3** Réclamations avec preuves, liens à contrôler, tâches en échec
- [ ] **Tâche 4** Journal daté
- [ ] **Tâche 5** Demandes réservées aux tests
- [ ] **Tâche 6** Fiches et profils réservés aux tests
- [ ] **Tâche 7** Chargement complet et tests navigateur existants
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts** ; interruption : noter sous « Reprise ».

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend les lots 2 et 15.
- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Données des tests qui écrivent : `essais.py` (lot 3), chargés par `make e2e-fixtures` seul ; membre de la commission `essai-commission-<largeur>`. Aucun test ne fige un nombre public.
- Reçoit `matchs/tests/test_essais.py` : son « aucun e-mail » se limite aux matchs.

## Fichiers du lot (exclusifs)

Aucun composant : règle commune sans objet.

- `apps/api/apps/demandes/demo*.py` [nouveau]
- `apps/api/apps/demandes/essais.py` [nouveau]
- `apps/api/apps/demandes/tests/test_demo*.py` [nouveau]
- `apps/api/apps/demandes/tests/test_essais*.py` [nouveau]
- `apps/api/apps/contact/demo*.py`
- `apps/api/apps/contact/tests/test_demo*.py`
- `apps/api/apps/reclamations/demo*.py`
- `apps/api/apps/reclamations/tests/test_demo*.py`
- `apps/api/apps/lieux/demo*.py`
- `apps/api/apps/lieux/essais.py` [nouveau]
- `apps/api/apps/lieux/tests/test_demo*.py`
- `apps/api/apps/lieux/tests/test_essais*.py` [nouveau]
- `apps/api/apps/communautes/demo*.py`
- `apps/api/apps/communautes/essais.py` [nouveau]
- `apps/api/apps/communautes/tests/test_demo*.py`
- `apps/api/apps/communautes/tests/test_essais*.py` [nouveau]
- `apps/api/apps/associations/demo*.py`
- `apps/api/apps/associations/essais.py` [nouveau]
- `apps/api/apps/associations/tests/test_demo*.py`
- `apps/api/apps/associations/tests/test_essais*.py` [nouveau]
- `apps/api/apps/administration/demo*.py`
- `apps/api/apps/administration/essais.py` [nouveau]
- `apps/api/apps/administration/tests/test_demo*.py`
- `apps/api/apps/administration/tests/test_essais*.py` [nouveau]
- `apps/api/apps/joueurs/essais.py` [nouveau] (en plus de la spec : données des tests du lot 8)
- `apps/api/apps/joueurs/tests/test_essais*.py` [nouveau]
- `apps/api/apps/chiffres/tests/test_chargement.py`
- `apps/web/e2e/tests/lieux.spec.ts`
- `apps/web/e2e/tests/lieu.spec.ts`
- `apps/web/e2e/tests/communautes.spec.ts`
- `apps/web/e2e/tests/communaute.spec.ts`
- `apps/web/e2e/tests/associations.spec.ts`
- `apps/web/e2e/tests/association.spec.ts`
- `docs/superpowers/plans/administration-base/3-demonstration.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont les modèles, services, `lecture`, `journal`, `droits` et `demandes.py` des apps, les autres
`demo*.py` et `essais.py`, `apps/noyau/**`, `config/**`, `apps/web/src/**`, `apps/web/e2e/outils/**`, `make/**` et
`scripts/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Lire les lots fusionnés avant la tâche 1. Un nom différent se suit ; une capacité absente se signale, sans écriture
directe qui la remplace (seule exception : `EnvoiCourriel`, tâches 3 et 5).

- `demandes.models.Demande`, `Note` ; valeurs de `type`.
- `demandes.services` : création (automatique ou à appeler), prise, note, clôture ; permission par type ; `urgente_le`
  suit-elle la date de réception.
- `demandes.lecture.signalements(utilisateur)`, lecture de la file et journal d'une lecture.
- Décisions de clôture d'un signalement (§ 14) : prendre la première du code.
- « Lien à contrôler » créé par la commission depuis un signalement.
- Tâche en échec : où un relevé en échec est enregistré (la 4c n'envoie qu'un e-mail) et le service qui le déclare.
- `lieux.services.donner_accord(lieu, facon, par)` ; `DonneesLieu.accord_le` existe-t-il encore.
- `communautes.services.ouvrir_lien`, `controler_lien` ; `DonneesLien.controle_le` existe-t-il encore. **Sans moyen de
  dater un contrôle ancien en local, le signaler.**
- `inscriptions.services.creer_sur_place(donnees, par)` (6b-1) : forme de `donnees` ; profil né `mineur=True`.
- `reclamations.services.demander` (`capture: bytes`), `examiner`, `refuser` ; la fusion de profils non vérifiés admise.
- 6a : `administration.demo.compte`, `LARGEURS`, `journal.inscrire(…, reserve=, le=)`, relance de `demo_journal`.
- `donnees_essais` : découverte de `essais.charger()`, transaction.
- `joueurs.demo_inscrits.INSCRITS[61:80]` : majeurs, sans compte, employés par aucune autre démonstration.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données ; aucune
  horloge simulée : `jour` est un paramètre. Jamais de code de production modifié pour un test (le signaler). 100 % du
  code modifié couvert. Ni `retry` ni attente fixe. `make` et `git` seuls. `mypy` strict, `ruff` avec `S`,
  `filterwarnings = error`.
- Local seulement : chaque `charger()` qui crée une demande, un compte ou une ligne de journal lève `CommandError` avant
  toute écriture si `settings.FBSE_ENV != "local"`.
- **Dépôt public** : tout est inventé ; adresses `@demo.example` ; aucun secret, aucune donnée réelle.
- **Signalements** : texte exactement « Message de démonstration. Il ne rapporte aucun fait réel. », sans nom de
  personne, de mineur ni de lieu. Preuves : image unie portant « DÉMONSTRATION ».
- Aucune migration, route ni dépendance. Dates relatives à `jour` (`J`), `Africa/Porto-Novo`.

## Points de revue

1. **Secret** : rien d'un signalement (ligne, nombre, journal, note) hors de la commission, `super` compris. Le lien à
   contrôler né d'un signalement n'en dit rien.
2. **Nombres publics** : aucune fiche ni aucun joueur public de plus ; seul un lien de groupe s'ajoute.
3. **Démonstration propre** : après `make demo` seul, aucune donnée « Essai ».
4. **Relance** : ni doublon, ni nouvel e-mail, ni date rajeunie (tigamadou/fbse#355) ; une demande traitée à la main
   n'est pas rouverte.
5. **Âge** : à 23 mois, la purge (telle que la laisse le lot 1) garde le signalement ouvert.
6. **Mineurs** : journal et demandes sans donnée de mineur, libellés compris.
7. **E2e concurrents** : une donnée réservée appartient à une largeur.

Critères préparés : § 12 (part « base et demandes ») ; § 13 « Base et demandes », preuves aux lots 8, 9 et 11.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : lieux, communautés et liens

**Fichiers :** `{lieux,communautes,associations}/demo.py` et leurs tests, `chiffres/tests/test_chargement.py`
(chemins sous `apps/api/apps/`).

**Interfaces :**
- Consomme : `donner_accord`, `controler_lien`, `administration.demo.compte("super")`.
- Accord et contrôle passent par les actes, **à la création seulement** (un lieu ou un lien existant n'est jamais
  redaté). Si le lot 2 a gardé `accord_le` et `controle_le` dans ses données, seuls changent les actes qu'il impose.
- Nouveau lien `fb` de « MLBB Parakou » (`FBSEDemoFacticeMLP`), contrôlé il y a **213 jours** : un lien neuf est daté
  aussi sur une base existante. Associations : inchangées, sauf signature imposée par le lot 2.

- [ ] **Étape 1** : tests, vus en échec :
  - `test_un_lien_controle_il_y_a_sept_mois` : `aujourd'hui - 213 jours` ; seul lien de plus de six mois ; publié.
  - Compteurs `(liens, contrôlés)` `(23, 22)` → `(24, 23)`, ici et dans `test_chargement.py`.
  - `test_la_relance_ne_redate_rien` : accords et contrôles identiques après deux chargements.
  - `test_cyber_akpakpa` : si la date d'accord devient celle du jour, seul cet attendu change.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/api/apps/lieux apps/api/apps/communautes
  apps/api/apps/associations apps/api/apps/chiffres"` ; commit
  `feat(communautes): prépare un lien à contrôler dans la démonstration`.

---

### Tâche 2 : messages et signalements

**Fichiers :** créer `demandes/demo.py`, `demandes/tests/test_demo.py`.

**Interfaces :**

```python
class MessageDemo(NamedTuple): cle: str; objet: str; jours: int; etat: str   # cle → f"{cle}@demo.example"
def charger(jour: date | None = None) -> None: ...   # garde ; contact.demo, administration.demo, communautes.demo
```

Message créé par `contact.services.enregistrer_message(saisie, recu_le=)`, retrouvé par son adresse ; prise, note et
clôture par `demandes.services`, **à la création seulement**.

| `cle` | Objet | Reçu | État |
|---|---|---|---|
| `affiliation-nouvelle` · `-cours` · `-close` | affiliation | J − 12 · J − 4 · J − 30 | nouvelle (urgente) · en cours · close |
| `referencement-nouvelle` · `-cours` · `-close` | referencement | J − 2 · J − 11 · J − 20 | de même |
| `message-nouvelle` · `-cours` · `-close` | general · presse · tournoi | J − 1 · J − 7 · J − 15 | de même |
| `signalement-nouvelle` · `-cours` · `-close` | signalement | J − 1 · J − 10 · J − 40 | de même |
| `signalement-ancien` | signalement | J − 23 mois | en cours |

Signalements pris, notés et clos par `commission@demo.example` ; les autres par `moderateur@demo.example` (ou le compte
dont la permission couvre le type). Notes « Note de démonstration. ». `page_concernee` vide, sauf `signalement-cours`
(chemin de la fiche « MLBB Parakou »).

- [ ] **Étape 1** : tests (`charger()` à la date du jour), vus en échec :
  - `test_chaque_type_a_chaque_etat` ; `test_le_signalement_de_23_mois` (ouvert, survit à la purge).
  - `test_signalements_de_la_commission_seule` : `signalements(compte("commission"))` en rend quatre ; refus ou vide
    pour `super`, `moderateur`, `organisateur`, `redacteur` ; la file et son nombre vus par `super` n'en comptent aucun.
  - `test_textes_neutres` : message égal à la phrase fixée.
  - `test_relance` : à `J` puis `J + 3` : mêmes clés, aucun `EnvoiCourriel` de plus, un état changé à la main reste.
  - `test_refuse_hors_local`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/api/apps/demandes` ; commit
  `feat(demandes): charge les messages et signalements de démonstration`.

---

### Tâche 3 : réclamations, liens à contrôler, tâches en échec

**Fichiers :** `reclamations/demo.py` et son test ; `demandes/demo.py` et son test.

**Interfaces :**

```python
# reclamations/demo.py
def preuve_demo() -> bytes: ...   # JPEG produit par Pillow ; aucun fichier au dépôt
```

- `preuve_demo()` passée à `demander` pour `demande-envoyee` et `demande-examen`. Une demande déjà en base n'est pas
  redéposée (base ancienne sans preuve : le dire au rapport).
- Les quatre réclamations de la 5a couvrent les trois états ; `demandes/demo.py` les prend et les clôt si le lot 1 ne le
  fait pas seul.
- **Lien à contrôler** : nouvelle = le lien de 213 jours ; en cours = créée par la commission depuis
  `signalement-cours` (urgente), prise par `moderateur` ; close = lien `tg` de « MLBB Parakou », signalé puis
  `controler_lien`.
- **Tâche en échec** : un relevé par le service du lot 1 (raison « panne de démonstration ») ; un e-mail refusé par
  `EnvoiCourriel.objects.create(destinataire="refus@demo.example", etat=ECHEC, texte="Message de démonstration.",
  essai_prevu_le=None)`, faute de service : rien n'est envoyé. États « en cours » et « close » selon ce que le lot 1
  admet pour un échec ; sinon le signaler.

- [ ] **Étape 1** : tests, vus en échec :
  - `test_les_preuves` : les deux captures en stockage privé ; `adresse_capture` signée.
  - `test_les_liens_a_controler` : un par état ; celui né du signalement n'en porte ni référence ni texte, dans la
    demande, ses notes et le journal vu par `moderateur`.
  - `test_les_taches_en_echec` : relevé et e-mail présents, urgents ; destinataire masqué à la lecture ; aucun envoi en
    file ; relance sans doublon.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/api/apps/demandes apps/api/apps/reclamations"` ;
  commit `feat(demandes): complète la file de démonstration avec preuves, liens et échecs`.

---

### Tâche 4 : journal daté

**Fichiers :** `administration/demo_journal.py`, `tests/test_demo_journal.py`.

**Interfaces :** `def charger_base(jour: date | None = None) -> None`, appelée à la fin de `charger` ; elle charge
d'abord `demandes.demo`. Une douzaine de lignes `inscrire(…, le=)` de `J − 10` à `J − 1` : accord d'un lieu, contrôle
d'un lien, fusion de villes, affiliation, réclamation refusée, demande close, suspension, et deux lignes `reserve=True`
sur un signalement (lecture, clôture), auteur `commission`. Ni joueur, ni mineur, ni texte de demande. Relance : rien
si une de **ses** actions, d'un compte de démonstration, est datée d'avant ce compte.

- [ ] **Étape 1** : tests, vus en échec : `test_les_actes_de_la_base` ; `test_les_lignes_de_signalement_sont_reservees`
  (absentes de `visibles(compte("super"))`, présentes pour `commission`) ; `test_relance` ; adapter
  `test_une_entree_reservee` (une → trois parmi les semées).
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/api/apps/administration` ; commit
  `feat(administration): date le journal de démonstration de la base et des demandes`.

---

### Tâche 5 : demandes réservées aux tests (contrat des lots 9 et 11)

**Fichiers :** créer `administration/essais.py`, `demandes/essais.py` et leurs tests.

- Comptes `essai-commission-375` … `-1920@demo.example` : modérateur, nommés à la commission par `super`. `make demo`
  n'en crée aucun.
- Par largeur `L`, une demande **nouvelle** de chaque sorte, adresse `essai-<sorte>-L@demo.example`, nom
  « Essai L · <sorte> » :

```python
SORTES = ("signalement", "affiliation", "referencement", "message", "reclamation", "reclamation-2", "lien", "echec")
def courante(sorte: str, largeur: int) -> Demande | None: ...   # la dernière génération
def charger() -> None: ...                                      # crée si absente ou plus « nouvelle »
```

Les deux réclamations (à refuser, à accepter) : compte réservé, profil libre de `INSCRITS[61:80]`, avec preuve.
`lien` : communauté non publiée « Essai L · à contrôler », lien échu. `echec` : e-mail refusé, comme en tâche 3.
Une demande consommée reste ; la suivante prend l'adresse `essai-<sorte>-L-2@…`. Les tests choisissent la plus récente
encore nouvelle : aucun nombre ni référence figés.

- [ ] **Étape 1** : tests, vus en échec : `test_une_demande_neuve_par_sorte_et_largeur` ;
  `test_les_comptes_de_commission` (et `make demo` seul n'en a aucun) ; `test_la_relance_n_ecrit_rien` ;
  `test_une_demande_consommee_est_remplacee`.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T="apps/api/apps/demandes apps/api/apps/administration"` ;
  commit `test(demandes): réserve des demandes par largeur pour les tests navigateur`.

---

### Tâche 6 : fiches et profils réservés (contrat des lots 8 et 11)

**Fichiers :** créer `essais.py` de `lieux`, `communautes`, `associations`, `joueurs` et leurs tests.

Tout est **non publié ou non public** : les pages publiques et leurs tests ne voient rien.

| Par largeur `L` | Contenu |
|---|---|
| lieu `essai-lieu-L` | non publié, contact fictif, sans accord, ville « Essai Ville L » (collines) |
| communauté « Essai L · liens » | non publiée, ville « Essai-Ville L », un lien jamais contrôlé, un à 213 jours |
| association `essai-asso-L` | non publiée, ville « Essai Ville L » |
| profils « EssaiDoubleL » et « EssaiDouble_L » | `creer_sur_place` : non publics, à fusionner |
| profil « EssaiJeuneL » | non vérifié : cas du mineur |
| compte `essai-joueur-L@demo.example` | confirmé, à suspendre |

Chaque `charger()` recrée sous un suffixe `-2` ce qui est consommé (accord donné, lien contrôlé, villes fusionnées,
profil fondu, compte suspendu), sans rien supprimer.

- [ ] **Étape 1** : tests, vus en échec, par module : états attendus ; absents des lectures publiques ; relance sans
  écriture ; consommé puis remplacé ; aucun e-mail pour les profils.
- [ ] **Étape 2** : implémenter. **Étape 3** : `make test-cible T=apps/api` ; `make e2e-fixtures` passe deux fois ; commit
  `test(api): réserve des fiches et des profils par largeur`.

---

### Tâche 7 : chargement complet et tests navigateur existants

**Fichiers :** `chiffres/tests/test_chargement.py`, les six `.spec.ts` publics du lot.

- [ ] **Étape 1** : `test_les_nombres_publics` : après deux `donnees_demo`, communautés publiées 13, lieux publiés 13,
  associations publiées 6, joueurs et teams publics comme sur la base de mission (relevés avant la tâche 1).
- [ ] **Étape 2** : `make agent-up LOT=3-demonstration PROFIL=complet BASE=feature/administration-base`, jeton e2e,
  `make e2e-fixtures`, `make e2e` sur les six fichiers ; ne modifier qu'un attendu rendu faux par le nouveau lien ou la
  date d'accord (lu de préférence dans l'API). Un échec ailleurs se signale.
- [ ] **Étape 3** : verts ; commit `test(web): adapte les fiches publiques à la démonstration` (aucun si rien ne change).

---

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts ; `make test-cible T=apps/api`.
- [ ] `make coverage-diff BASE=feature/administration-base` : 100 % (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` : sans changement.
- [ ] `make demo` deux fois, durées notées ; puis `make e2e-fixtures` ; `make poids` vert, plafonds inchangés.
- [ ] Base chargée par `make demo` seul, avant tout `e2e-fixtures`, sans rien vider : contrôle visuel à 375, 768, 1024,
  1440 et 1920 px, FR et EN, des fiches « MLBB Parakou » et « Cyber Akpakpa » et des annuaires ; aucun « Essai ».
- [ ] `make devteam-perimetre LOT=3-demonstration PLAN=docs/superpowers/plans/administration-base/3-demonstration.md BASE=origin/feature/administration-base` : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes, résultats, durées, points à signaler.
