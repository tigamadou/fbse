# Messages de tournoi : avis, regroupement, rappels, agenda — Plan d'implémentation

> **Pour les agents d’exécution** : tâche par tâche, tests d’abord.

**Objectif** : les messages des § 6 et 8 partent une seule fois, dans la langue du compte, avec copie au responsable légal quand elle est due ; les corrections d'un tournoi sont regroupées ; un envoi massif ne bloque pas les autres e-mails.

**Architecture** : app `apps/avis` : une ligne `Avis` par destinataire, genre et objet (l'emplacement d'un message, réarmable), une empreinte du dernier contenu envoyé contre les doublons, une tâche par minute. Le message est composé **au moment de l'envoi**, sur l'état réel. `apps/courriel` gagne les pièces jointes. Aucune route.

**Stack** : Django 6.1, PostgreSQL 18, Celery, pytest.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 6, 8, 12 et § 15 « Organisation du travail » ; elle fait autorité). Plan de la mission `inscription`, lot `2-courriels-tournoi` sur 11.

**Critères du § 12** (part du lot) : chaque e-mail du § 8 reçu une fois, dans la bonne langue ; tournoi déplacé deux fois en dix minutes : un seul message.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-2-courriels-tournoi` · **Base** : `feature/inscription` · **Profil** : api
- **Dépendances** (à fusionner avant) : `1-inscriptions`.
- `make` dans le worktree du lot. Un commit par tâche, sans trailer ni mention d’IA ; jamais sur la branche de mission ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Pièces jointes des e-mails · `feature/inscription-2-courriels-tournoi`
- [ ] **Tâche 2** App `avis` : modèle, `planifier`, `annuler`, envoi unique
- [ ] **Tâche 3** Agenda
- [ ] **Tâche 4** Messages, destinataires et préférences
- [ ] **Tâche 5** Réponse aux signaux d'inscription et de tournoi
- [ ] **Tâche 6** Passage périodique : rappels, teams incomplètes, envois échus
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Cocher **après tests verts**.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Signaux : `inscription_changee(inscription=, avant=)`, `composition_changee(inscription=, ajoutes=, retires=)`, `tournoi_deplace`, `tournoi_annule` et `resultats_publies(tournoi=)`. « Place non obtenue après l'accord » : `avant='attente-accord'`, `accord_le` rempli, état autre qu'inscrit.
- Annulation par le responsable : page `/accord/inscription/<jeton>`, rendue par Django (lot 4), avec les services `lire_annulation` et `annuler_par_responsable` (lot 1) ; bouton, jamais d'effet sur un `GET` ; jeton masqué des journaux.
- Un seul réglage, `Utilisateur.rappels` (5a), pour le rappel et les résultats : `MonCompte.rappels` et `PATCH /compte/profil { rappels }`. Pas de `ReglageAvis`.
- Les avis sont gardés 12 mois, et effacés avec le compte. Le responsable reçoit sa copie quel que soit le réglage du mineur.
- Une commande de démonstration n'envoie aucun message.

## Fichiers du lot (exclusifs)

Aucun composant : règle commune sans objet.

- `apps/api/apps/avis/**` [nouveau]
- `apps/api/apps/courriel/**`
- `docs/superpowers/plans/inscription/2-courriels-tournoi.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{inscriptions,tournois,teams,joueurs,comptes,accords,contact,noyau,effacements,jeux,lieux,liens}/**`
- `apps/api/config/**` (app et `periodique.py` découverts seuls), `apps/api/openapi.yaml`, `apps/web/**`, `docker/**`, `compose*.yml`, `make/**`, `scripts/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Une capacité absente se signale avant la tâche concernée.

- Lot 1 : `apps.inscriptions.signaux.inscription_changee(inscription=, avant=)`, `avant` = ancien état (`None` à la création), émis **dans la transaction** pour : création, passage à « inscrit » (compte, accord, e-mail confirmé, sur place), retrait, composition changée, retrait d'un aligné.
- Lot 1 : **place non obtenue** = `inscription_changee` avec `avant="attente-accord"`, `accord_le` rempli, état autre qu'inscrit. Sans cela, le message 2 est impossible.
- Lot 1 : `tournoi_deplace(tournoi=)` (date, heure, lieu), `tournoi_annule(tournoi=)`, `resultats_publies(tournoi=)`.
- Lot 1 : valeurs d’`Inscription.Etat`, `accord_le` ; `inscrite_le` renouvelée à la réinscription.
- 4a : `Inscription.{epreuve,joueur,team,alignes}`, `Aligne.{joueur,titulaire}`, `TournoiJeu.titulaires` ; `tournois.lecture.{lieu_affiche,langue_du_tournoi}`.
- 5a : `Utilisateur.{email,langue,rappels,date_naissance,joueur}` ; `comptes.services.{age,reglages_age}` ; `utilisateur.accord.{etat,courriel}` ; `noyau.jetons.creer`.
- Page du lien d'annulation du responsable (`/accord/inscription/<jeton>`) : **attribuée à aucun lot** par le § 15. Arbitrage requis avant la tâche 4.

## Décisions

**Modèles** (`apps/avis/models.py`) :

```python
class Avis:        # destinataire FK Utilisateur CASCADE, null = la fédération ; genre ; objet (str 60)
                   # prevu_le null (non nul = en attente) ; envoye_le null ; empreinte (str 64, vide)
                   # unique (destinataire, genre, objet), nulls_distinct=False ; index partiel sur prevu_le
class ReglageAvis: # utilisateur OneToOne CASCADE ; resultats: bool = True
```

Aucune adresse ni texte : la suppression d’un compte efface tout par cascade.

| Genre | Objet | Délai | Empreinte | Destinataire |
|---|---|---|---|---|
| `confirmation` | `inscription:<pk>` | aussitôt | `inscrite_le` | joueur, ou chaque aligné avec compte |
| `place-non-obtenue` | `inscription:<pk>` | aussitôt | `accord_le` | mineur |
| `rappel` | `tournoi:<pk>` | aussitôt, créé la veille dès 18 h | `debut` | joueurs et alignés inscrits |
| `modification` | `tournoi:<pk>` | 15 min | dates, heure, champs du lieu | idem |
| `annulation` | `tournoi:<pk>` | 15 min | `annulation` | idem |
| `resultats` | `tournoi:<pk>` | 15 min | `resultats` | idem |
| `titulaire-manquant` | `inscription:<pk>` | aussitôt | alignés restants | capitaine du jeu, à défaut managers |
| `team-incomplete` | `inscription:<pk>` | aussitôt | clôture | fédération |

- **Anti-doublon unique** : on n'envoie que si l'empreinte calculée diffère de celle du dernier envoi. Signal rejoué ou tournoi rouvert : rien de plus. Réinscription : `inscrite_le` change, nouvelle confirmation.
- **Fenêtre** : `planifier` sur un avis en attente garde l'échéance la plus proche, elle ne repousse jamais ; sur un avis envoyé, il le réarme.
- **Rappel jamais planifié d’avance** : créé la veille dès 18 h (Bénin) par le passage, d’après le tournoi tel qu’il est ; une nouvelle date donne un nouveau rappel.
- « Pas pour une inscription du jour même » : seulement si le plus tardif de `inscrite_le` et `accord_le` est antérieur à minuit au début de la veille.
- « Inscrit » = présent compris. Les états en attente ne reçoivent aucun message de tournoi.
- **Copie au responsable** : compte mineur (âge < `max(18, ReglagesAge.accord)`), accord `donne`, `courriel` rempli ; genres `confirmation`, `place-non-obtenue`, `rappel`, `modification`, `annulation`. Elle ne suit pas les préférences du mineur. Elle nomme le **pseudo seul**.
- **Préférences** : rappel = `Utilisateur.rappels` (5a) ; résultats = `ReglageAvis.resultats` (aucun champ n'existe en 5a). Le lot 6 les lit et les écrit par les services de ce lot.
- **Lien d'annulation** (responsable, inscription individuelle seulement, avant la clôture) : `{SITE_URL}/accord/inscription/<jeton>`, `jetons.creer("inscription-annulation", str(pk), jusqu'à la clôture)`. Passée la clôture, ou pour une team : « contactez l'organisateur ».
- **Cadence** : 50 avis échus par passage, un par minute : 256 messages partent en six minutes et les autres e-mails s'intercalent dans la file.

## Contraintes globales

- Test écrit d’abord, vu en échec, puis code. Aucun mock (base, ORM, horloge : les fonctions reçoivent `maintenant`) ; fabriques. Jamais de code de production changé pour un mauvais test. 100 % du code modifié couvert ; ni `retry` ni attente fixe ; `make` et `git` seuls.
- `filterwarnings = error`, `mypy` strict, `ruff` avec `S` ; `make migrations-check`.
- E-mails en texte et HTML (saisies échappées), sujet sans pseudo. Journaux : identifiant d’avis et type d’exception seulement.
- Aucun message ne contient de nom ou prénom d'un joueur, de date de naissance ou de mot de passe.

## Points de revue

1. **Doublons** : relance, deux workers, signal rejoué.
2. **Message périmé** : tournoi redéplacé, annulé, rétabli, terminé ; inscription retirée ; accord retiré : tout se relit à l'envoi. Jamais « demain » le jour même.
3. **Mineurs** : responsable sans nom ; rien après retrait de l'accord ni à 18 ans ; aucun message d'équipe ne nomme un aligné.
4. **Fuites** : jeton d'annulation hors des journaux, e-mail non persistant (vidé après envoi) ; l'agenda ne contient aucune donnée personnelle.
5. **Lien mort** : la page d'annulation doit exister avant l'ouverture. Son chemin échappe en partie au masquage `/accords?/[^/?\s"]+` de la 5a : la page doit déclarer le sien.
6. **Une erreur d'avis n'annule jamais une inscription** : la composition se fait hors de la transaction métier.
7. Limite acceptée : annulé, rétabli puis annulé de nouveau, pas de second message.

Chemins des tâches sous `apps/api/apps/`.

---

### Tâche 1 : pièces jointes

**Fichiers :**
- Modifier : `courriel/{models,services,tasks}.py`
- Créer : `courriel/migrations/0003_envoicourriel_pieces.py`
- Test : `courriel/tests/test_envoi.py`

**Interfaces — Produit :**

```python
@dataclass(frozen=True) class PieceJointe: nom: str; contenu: str; type_mime: str     # services.py, texte seulement
def envoyer_courriel(..., *, repondre_a: str = "", persistant: bool = False, pieces: Sequence[PieceJointe] = ()) -> EnvoiCourriel
# EnvoiCourriel.pieces = JSONField(default=list, blank=True), vidé avec texte et html une fois parti
```

- [ ] **Étape 1** : `test_piece_jointe_recue` ; `test_pieces_videes_apres_envoi` ; `test_piece_gardee_entre_deux_tentatives` (`smtp_en_panne`) ; `test_nom_de_piece_avec_retour_a_la_ligne_refuse`. Les tests existants restent verts.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/courriel`, `make migrations-check`.
- [ ] **Étape 3** : commit `feat(courriel): joint des fichiers texte aux e-mails`.

---

### Tâche 2 : app `avis`

**Fichiers :**
- Créer : `avis/{__init__,apps,models,services,tasks}.py`, `migrations/{__init__,0001_initial}.py`, `tests/{__init__,conftest,fabriques,test_modele,test_services,test_concurrence}.py`

**Interfaces — Produit :**

```python
DELAI_DE_REGROUPEMENT = timedelta(minutes=15) ; LOT_PAR_PASSAGE = 50
def planifier(destinataire: Utilisateur | None, genre: Genre, objet: str, prevu_le: datetime) -> Avis: ...
def annuler(objet: str, *genres: Genre, destinataires: Iterable[Utilisateur] | None = None) -> int: ...  # vide prevu_le
def traiter(avis_id: int, maintenant: datetime | None = None) -> bool: ...
def envoyer_echus(maintenant: datetime | None = None, limite: int = LOT_PAR_PASSAGE) -> int: ...

# tasks.py : envoyer_un(avis_id) ; passage() (tâche 6)
@dataclass(frozen=True) class Courriel: destinataire: str; type_message: str; sujet: str; texte: str; html: str; persistant: bool; pieces: tuple[PieceJointe, ...]
Composeur = Callable[[Avis, datetime], tuple[str, list[Courriel]] | None]     # (empreinte, messages) ; None : sans objet
```

`traiter`, une transaction par avis : `select_for_update(skip_locked=True)` ; ignorer si `prevu_le` nul ou futur ; composer (registre `Genre → Composeur`, rempli tâche 4) ; `None`, liste vide ou empreinte inchangée → `prevu_le` vidé, rien d'autre ; sinon un `envoyer_courriel` par message, puis `envoye_le`, `empreinte`, `prevu_le=None` ensemble. `ValueError` (adresse refusée) : abandon journalisé ; autre erreur : annulation de la transaction, journal, échéance repoussée de 15 min. `envoyer_echus` prend les plus anciens, un échec n'arrête pas les suivants.

- [ ] **Étape 1** : tests avec un composeur de test inscrit puis retiré par la fixture. `test_unique_meme_pour_la_federation` ; `test_planifier_ne_repousse_pas` (à t et t+10 min : échéance t+15) ; `test_avis_envoye_rearme` ; `test_meme_empreinte_pas_de_second_envoi` ; `test_pas_avant_l_echeance` ; `test_transaction_annulee_aucun_envoi` ; `test_erreur_repousse_sans_bloquer_les_suivants` ; `test_passage_borne` (60 échus : 50 puis 10) ; `test_suppression_du_compte_efface_avis_et_reglage` ; concurrence (`transaction=True`) : deux `traiter` du même avis → un seul `EnvoiCourriel` ; deux `planifier` simultanés → une ligne.
- [ ] **Étape 2** : implémenter ; `make test-cible T=apps/api/apps/avis`, `make migrations-check`.
- [ ] **Étape 3** : commit `feat(avis): planifie et envoie une seule fois chaque message`.

---

### Tâche 3 : agenda

**Fichiers :**
- Créer : `avis/agenda.py`, `avis/tests/test_agenda.py`

**Interfaces — Produit :** `def agenda(tournoi: Tournoi, langue: Langue, maintenant: datetime) -> PieceJointe` : `tournoi.ics`, `text/calendar`, iCalendar 2.0, `METHOD:PUBLISH`.

- `UID:tournoi-<pk>@<hôte de SITE_URL>` stable ; `SEQUENCE` = secondes de `maintenant`, pour qu'un nouvel envoi remplace l'entrée.
- Sans heure : `VALUE=DATE`, `DTEND` = `fin` + 1 jour. Avec heure : `DTSTART` en UTC depuis l'heure du Bénin, `DTEND` = `fin` à 23 h 59.
- `SUMMARY`, `LOCATION` (`lieu_affiche`), `URL` de la page du tournoi. Ni `ATTENDEE`, ni pseudo.
- Échappement de `\ ; ,` et des retours à la ligne ; lignes CRLF repliées à 75 octets sans couper un caractère.

- [ ] **Étape 1** : `test_journee_entiere` (fin exclusive) ; `test_10h_au_benin_donne_090000Z` ; `test_uid_stable_sequence_croissante` ; `test_echappement_et_repli_75_octets_avec_accents` ; `test_aucune_donnee_personnelle`.
- [ ] **Étape 2** : implémenter ; commit `feat(avis): produit l'agenda d'un tournoi`.

---

### Tâche 4 : messages, destinataires, préférences

**Fichiers :**
- Créer : `avis/{courriels,destinataires,preferences}.py`, `avis/tests/{test_courriels,test_destinataires,test_preferences}.py`
- Modifier : `avis/apps.py` (inscrit les composeurs)

**Interfaces — Produit :**

```python
def inscrits(tournoi) -> set[Utilisateur]: ...                    # joueurs et alignés avec compte, inscriptions inscrites ou présentes
def capitaines(inscription) -> set[Utilisateur]: ...              # Passage actuel : capitaine du jeu, sinon managers
def responsable(utilisateur, jour: date) -> str | None: ...
@dataclass(frozen=True) class Preferences: rappels: bool; resultats: bool
def preferences(utilisateur) -> Preferences: ...                                                   # lot 6
def regler_preferences(utilisateur, *, rappels: bool | None = None, resultats: bool | None = None) -> Preferences: ...   # lot 6
```

Chaque composeur relit l'état et rend `None` si le message n'a plus d'objet :

| Genre | Sans objet quand | Contenu |
|---|---|---|
| `confirmation` | inscription non inscrite ; destinataire plus joueur ni aligné ; tournoi annulé ou terminé | tournoi, jeu, date, heure, lieu, agenda ; comment se désister ; team : son nom et « vous pouvez vous retirer » |
| `place-non-obtenue` | inscription devenue inscrite | « La place est partie avant l'accord », lien du tournoi |
| `rappel` | `debut` ≠ demain ; tournoi annulé ou brouillon ; plus inscrit ; inscrit le jour même | date, heure, lieu, lien |
| `modification` | tournoi annulé, terminé, brouillon ; plus inscrit | date, heure, lieu **actuels**, agenda |
| `annulation` | tournoi non annulé | phrase d'annulation de la langue, si elle existe |
| `resultats` | tournoi non terminé ; `resultats` désactivé | lien de la page du tournoi |
| `titulaire-manquant` | plus assez de manque ; clôture passée ; inscription retirée | team, tournoi, « un titulaire manque », sans dire qui |
| `team-incomplete` | complète ou retirée | team, tournoi, jeu ; adresse par `contact.courriels.adresse_de_l_objet("")` |

Langue : `utilisateur.langue` (responsable compris), fédération en français. Textes `{"fr": …, "en": …}` ; heures « heure du Bénin » ; liens `SITE_URL[/en]/tournois/<slug>` et `[/en]/compte`. `rappel` et `resultats` disent comment se désactiver. `persistant=True` pour `modification`, `annulation`, `team-incomplete` seulement.

- [ ] **Étape 1** : tests par genre, FR et EN : sujet, lieu, lien ; chaque ligne « sans objet ». `test_confirmation_joint_l_agenda` ; `test_annulation_sans_agenda` ; `test_copie_au_responsable_sans_nom` (noms témoins absents, pseudo présent, adresse du mineur absente) ; `test_lien_d_annulation_individuel_avant_cloture_seulement` ; `test_aucune_copie_apres_retrait_ni_a_18_ans` (veille et jour) ; `test_resultats_sans_copie` ; `test_rappels_desactives_le_responsable_recoit_quand_meme` ; `test_resultats_desactives` ; `test_pas_de_reglage_vaut_actif` ; `test_message_d_equipe_ne_nomme_aucun_aligne` ; aucun jeton dans `caplog`.
- [ ] **Étape 2** : implémenter ; commit `feat(avis): rédige les messages de tournoi et leurs copies`.

---

### Tâche 5 : signaux

**Fichiers :**
- Créer : `avis/signaux.py`, `avis/tests/test_signaux.py` ; modifier `avis/apps.py` (`ready`, `dispatch_uid`)

Les récepteurs ne font que `planifier` et `annuler` ; envoi immédiat par `on_commit(envoyer_un.delay, robust=True)`, les autres attendent le passage.

| Signal | Effet |
|---|---|
| `inscription_changee`, devenue inscrite ou composition changée | `confirmation` pour le joueur ou chaque aligné avec compte ; avis en attente des sortis de la composition annulés, leurs lignes `confirmation` supprimées (un retour les prévient de nouveau) |
| idem, demande sans place après accord | `place-non-obtenue` |
| idem, retirée | annule `confirmation` en attente |
| idem, team à qui manque un titulaire, clôture non passée | `titulaire-manquant` aux capitaines |
| `tournoi_deplace` | `modification` à `inscrits`, à +15 min |
| `tournoi_annule` | annule `modification`, `confirmation`, `rappel` en attente ; `annulation` à +15 min |
| `resultats_publies` | `resultats` à +15 min |

- [ ] **Étape 1** : `test_confirmation_aussitot` ; `test_mineur_en_attente_aucun_message` ; `test_accord_donne_confirme` ; `test_place_non_obtenue` ; `test_signal_rejoue_un_seul_message` ; `test_reinscription_confirme_de_nouveau` ; `test_deplace_deux_fois_en_dix_minutes_un_seul_message` (contenu = dernière date) ; `test_redeplace_apres_envoi_nouveau_message` ; `test_annule_apres_deplacement_seule_l_annulation_part` ; `test_retabli_avant_l_echeance_rien` ; `test_resultats_une_fois_apres_reouverture` ; `test_titulaire_retire_capitaine_prevenu` ; `test_transaction_annulee_aucun_avis`.
- [ ] **Étape 2** : implémenter ; commit `feat(avis): prévient les inscrits des changements`.

---

### Tâche 6 : passage périodique

**Fichiers :**
- Créer : `avis/{periodique,echeances}.py`, `avis/tests/{test_echeances,test_periodique}.py` ; compléter `avis/tasks.py`

**Interfaces — Produit :**

```python
def planifier_rappels(maintenant: datetime) -> int: ...            # heure locale >= 18 h : tournois dont debut = demain
def signaler_teams_incompletes(maintenant: datetime) -> int: ...   # clôture (sinon début du jour) passée depuis moins de 48 h
# PLANIFICATION = {"avis-passage": {"task": "apps.avis.tasks.passage", "schedule": crontab()}}   # aucun import de modèle
# passage() : planifier_rappels, signaler_teams_incompletes, envoyer_echus
```

Ni brouillon ni annulé. Team incomplète : inscription inscrite, titulaires alignés < `epreuve.titulaires` ; rien n’est retiré.

- [ ] **Étape 1** : `test_rappel_a_18_h_la_veille_pas_a_17_h_59` (23 h 30 UTC tombe le lendemain au Bénin) ; `test_pas_de_rappel_le_jour_meme` ; `test_inscrit_la_veille_sans_rappel` ; `test_tournoi_avance_ou_reporte_apres_rappel_nouveau_rappel` ; `test_annule_sans_rappel` ; `test_deux_passages_un_rappel` ; `test_team_incomplete_signalee_une_fois` ; `test_256_inscrits_partent_en_six_passages` ; `test_un_courriel_demande_pendant_la_vague_passe_avant_la_fin` (ordre des publications) ; `test_cle_periodique_prefixee`.
- [ ] **Étape 2** : implémenter ; commit `feat(avis): envoie les rappels et signale les teams incomplètes`.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api"` (les récepteurs réagissent aux écritures d'inscriptions et de tournois des autres apps).
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % du code modifié.
- [ ] `make check-generated` (aucun écart) et `make migrations-check`.
- [ ] e2e et contrôle visuel (375, 768, 1024, 1440, 1920 px) : sans objet (profil `api`, aucune page).
- [ ] Périmètre : `make devteam-perimetre LOT=2-courriels-tournoi PLAN=docs/superpowers/plans/inscription/2-courriels-tournoi.md BASE=origin/feature/inscription` ; attendu « Périmètre OK ».
- [ ] Rapport final : `Statut`, commits, résultats, points à signaler.
