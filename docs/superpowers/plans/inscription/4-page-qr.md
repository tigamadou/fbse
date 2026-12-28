# Lot 4 — Page du QR — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : `/i/<code>` inscrit au tournoi depuis un téléphone en 3G : formulaire, bloc mineur, confirmation, états
fermés, visiteur connecté ; sans JavaScript, 30 Ko tout compris, français et anglais.

**Architecture** : Caddy envoie `/i/<code>` à `GET|POST /api/v1/i/<code>` (vue Django simple, hors OpenAPI), sans la
redirection des autres liens courts. `inscriptions/pages.py` affiche avec la page légère de la 5a ;
`inscriptions/formulaires.py` enchaîne les services de `comptes` et d'`inscriptions`. Aucune règle d'âge, de place ou de
compte n'est écrite ici.

**Stack** : Django 6.1, PostgreSQL 18, Redis, Caddy, pytest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5b-inscription.md` (§ 5, 7, 12, 15 « Organisation du travail » ; elle fait
autorité). Plan de la mission `inscription`, lot `4-page-qr` sur 11.

## Exécution

- **Mission** : `inscription` · **Issue** : à compléter au lancement
- **Branche** : `feature/inscription-4-page-qr` · **Base** : `feature/inscription` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `1-inscriptions`, `3-demonstration`.
- Actif en même temps que le lot 5 : les fichiers d'`inscriptions` sont énumérés un par un.
- `make` dans le worktree du lot. Un commit par tâche, une ligne, Conventional Commits en français, sans numéro d'issue
  ni trailer, **jamais de co-auteur IA** ; ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Adresse `/i/<code>`, résolution et pages d'état · `feature/inscription-4-page-qr`
- [ ] **Tâche 2** Formulaire d'un nouveau joueur, bloc mineur, aperçu
- [ ] **Tâche 3** Envoi : compte et demande, adresse connue, double envoi
- [ ] **Tâche 4** Confirmation, renvoi et correction de l'adresse
- [ ] **Tâche 5** Visiteur connecté
- [ ] **Tâche 6** Proxy de bout en bout, 3G, poids
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter l'étape,
les fichiers touchés et la suite dans `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend aussi le lot 3 : poids et tests se font sur de vraies données ; `/i/apercu` n'est pas créé.
- Compteur et double envoi : `verrouiller_envoi`, `par_cle`, `creer_compte`, puis `demander`, ou `retenir_place` si l'adresse existe déjà. Le compteur bouge donc de la même façon dans les deux cas : la limite signalée dans ce plan disparaît.
- Le compte créé se lit par `comptes.services.utilisateur_du_suivi(suivi)` (5a). `refus_previsible` passe avant toute création.
- Annulation par le responsable : page `/accord/inscription/<jeton>`, rendue par Django (lot 4), avec les services `lire_annulation` et `annuler_par_responsable` (lot 1) ; bouton, jamais d'effet sur un `GET` ; jeton masqué des journaux.
- Mineur : la page dit d'abord de confirmer son e-mail, puis que le responsable reçoit le sien aussitôt après.
- Reçoit la feuille de style des pages légères et le fichier qu'elle produit. `POST /api/v1/inscriptions/qr` et `GET /liens/i/{code}` ne sont pas créés.

## Fichiers du lot (exclusifs)

- `apps/api/apps/inscriptions/pages.py` [nouveau]
- `apps/api/apps/inscriptions/formulaires.py` [nouveau]
- `apps/api/apps/inscriptions/templates/**` [nouveau]
- `apps/api/apps/inscriptions/tests/test_pages*.py` [nouveau]
- `apps/api/apps/inscriptions/tests/test_formulaires*.py` [nouveau]
- `apps/api/apps/inscriptions/urls.py` (créé par le lot 1 ; garder l'inclusion de `routes.py`)
- `apps/api/apps/liens/**`
- `docker/Caddyfile`
- `apps/web/e2e/tests/inscription-qr.spec.ts` [nouveau] (tient aussi lieu de test du proxy : `/tests/**` n'existe pas)
- `apps/web/poids/inscription-qr.json` [nouveau]
- `docs/superpowers/plans/inscription/4-page-qr.md` (ce plan : Avancement)

Aucun nouveau composant React : la règle commune des composants est sans objet.
- `scripts/styles-pages.css`
- `apps/api/apps/noyau/templates/noyau/page_legere.css`

## Fichiers en lecture seule

`apps/api/apps/{noyau,comptes,accords,tournois}/**`, le reste d'`apps/api/apps/inscriptions/` (lots 1 et 5),
`apps/api/config/**`, le reste d'`apps/web/**`, `scripts/**`, `make/**`, `compose*.yml`. Besoin d'y toucher →
**s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `inscriptions.services.demander(joueur, epreuve, *, certifie, source="qr")` : accepte un compte **non confirmé** ;
  calcule l'âge sur la date saisie (`DemandeCompte` ou `Utilisateur`), jamais sur `joueur.mineur` (vrai tant que le
  compte n'est pas confirmé).
- **Absent du contrat, indispensable** : les conditions lues sans joueur ni écriture, supposées
  `services.refus_previsible(epreuve, *, naissance=None, certifie=False) -> str | None` (`ferme`, `complet`, `age`,
  `categorie`, `tiree`). Sans elle : **s'arrêter**, ne pas recopier les règles.
- **Absent du contrat** : la pose de `Inscription.cle_envoi`, supposée `demander(..., cle_envoi: str | None = None)`.
- `InscriptionRefusee.code` ; `Inscription.etat`.
- Préfixe `i` (lot 1) : `resoudre("i", code) -> (lien, contenu) | Absent`, `lien.cible == str(tournoi.pk)`, même code que
  le lien `t`, brouillon non publié, annulé et terminé publiés.
- `inscriptions.nombres.inscrits_par_epreuve` compte `attente-courriel`, jamais `attente-accord` ; péremption à la
  lecture (`services.perimer`).
- 4a : `tournois.lecture.{publies, statut_public, lieu_affiche, departement_affiche, langue_du_tournoi}`,
  `Tournoi.{debut, heure, departement, categorie, lieu_accueil}`, `TournoiJeu.{participants, places}`.
- 5a lot 5 : `noyau.pages.{page_legere, csrf_valide, lire_langue_page}` ; bloc `contenu` ; classes `c-carte`, `c-champ`,
  `c-bouton`, `c-alerte` ; `<select>` et `<input type="date">` mis en forme.
- 5a lots 1 et 7 : `comptes.views.{lire_donnees_compte, refus_d_age, marquer_refus_d_age, limiter}` ;
  `comptes.services.{creer_compte, renvoyer_confirmation, changer_courriel_en_attente, pseudo_disponible}` ;
  `SaisieRefusee.champs` ; `comptes.age.{age_depuis, reglages_age}` ; familles `compte-creation` (60 par heure et par
  IP, 3 par adresse) et `compte-renvoi` ; clé de session `compte.suivi`.
- Du suivi au compte, supposé `noyau.jetons.lire("suivi", suivi)` → pk de `DemandeCompte` → `.utilisateur` (`None` si
  l'adresse était prise). Lecture seule, isolée dans `formulaires.utilisateur_du_suivi`.
- 5a lots 10 et 11 : `/connexion?suite=/i/<code>` accepte ce chemin et y revient.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques ou services ; e-mails lus
  dans la boîte de test de Django. Ne jamais plier le code à un mauvais test. 100 % du code modifié. Ni `retry` ni
  attente fixe. Commandes par `make` (et `git`). `filterwarnings = error`, `mypy` strict.
- **Aucun JavaScript**, police, image ni en-tête du site. Seules les classes de la feuille de la 5a : aucune valeur de
  style à la main, aucun token nouveau.
- **Un `GET` ou `HEAD` n'écrit rien** (hors cookie CSRF).
- Mot de passe jamais réaffiché ; aucune saisie ni adresse dans les journaux.
- FR et EN : mêmes clés ; 30 % de texte en plus. Aucun numéro de version légale. Données en `.example`.

## Points de revue

1. **Énumération** : adresse connue ou non, même statut, en-têtes, cookies, texte et nombre d'e-mails, double envoi et
   correction compris. **Limite à arbitrer** : le compteur public de places n'augmente que pour une adresse neuve ; la
   confirmation n'affiche aucun nombre.
2. **Fausse promesse** : une adresse déjà connue n'obtient aucune place ; le texte, commun à tous, le dit.
3. **Double envoi** : sans la clé consultée avant `creer_compte`, le second voit « Pseudo indisponible ».
4. **Concurrence** : dernière place ; verrou du tournoi pris **avant** toute lecture (ordre des verrous de la 4a).
5. **Moins de 13 ans** : aucune ligne, e-mail, clé ni session ; contrôlé avant l'âge du tournoi.
6. **Mineur** : aucun nom gardé ni réaffiché ; aucune place ; jamais « Réservé ».
7. **Liens** : `/i/` seul préfixe servi sans redirection ; `/i/<code>/<service>`, `t`, `d` inchangés ; 404 et 410 comme
   les autres liens.
8. **Retour de connexion** vers une page hors Next : une redirection côté client y échouerait.
9. **30 Ko** au pire cas (bloc mineur et toutes les erreurs).
10. CSRF sur chaque `POST` ; une page restée ouverte longtemps échoue lisiblement, saisie gardée.

Critères du § 12 couverts : page du QR (30 Ko, 0 JavaScript, 0 police, 3G, clavier, lecteur d'écran) ; une place pour
vingt demandes, mineur jamais compté, deux envois identiques (part QR) ; captures 375 et 1440 px et § 4 ; français et
anglais ; `make poids` ; WCAG 2.1 AA.

Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : adresse, résolution et pages d'état

**Fichiers :** créer `inscriptions/pages.py`, `templates/inscriptions/{qr_base,qr_etat}.html`,
`tests/test_pages_qr_etats.py` ; modifier `inscriptions/urls.py`, `docker/Caddyfile`.

**Interfaces :**
- Consomme : `liens.services.resoudre`, `page_legere`, lectures de la 4a.
- Produit : `path("i/<str:code>", page_qr, name="page-qr")` (`csrf_exempt` ; `GET`, `HEAD`, `POST` ; autre : 405) ;
  `etat_du_tournoi(tournoi) -> Ouvert(epreuves) | Ferme(motif)`, motifs `pas-encore`, `close`, `complet`, `annule`,
  `termine`, `teams`. Ouvertes : épreuves `joueurs` sans `refus_previsible`.
- Caddy, **avant** `@lien`, qui sinon prendrait `/i/<code>` :
  - `GET`, `HEAD` sur `^/[iI]/[A-Za-z0-9-]{2,16}$` : `reverse_proxy api:8000` qui réécrit la copie en `/api/v1/i/<code>`
    (requête `?…` gardée), mêmes `handle_response` 404 et 410 que `@lien` ; `encode gzip` ;
  - `POST` sur ce chemin : même réécriture, sans `handle_response` ;
  - `^/en/[iI]/<code>$` : 302 vers `/i/<code>?langue=en` (retour de connexion en anglais).

En-tête (`qr_base`) : sigle, « Vous vous inscrivez depuis », nom, « Sam. 10 oct. · lieu » (heure du Bénin ; jours et
mois FR et EN dans `pages.py`). Page d'état : phrase du motif et lien `/tournois/<slug>` (`/en/…`). Teams seules : « Le
capitaine inscrit la team. » Tournoi mixte : épreuves solo proposées, même phrase pour les autres.

- [ ] Tests, à voir échouer : `code_inconnu_ou_brouillon_404`, `supprime_410`, `casse_du_code_ignoree`,
  `chaque_etat_200_avec_sa_phrase_et_le_lien` (six motifs, FR et EN), `complet_compte_les_places`,
  `attente_accord_ne_ferme_pas`, `get_et_head_n_ecrivent_rien`, `autre_methode_405`, `post_sur_tournoi_ferme`.
- [ ] Implémenter ; `make test-cible T="apps/api/apps/inscriptions apps/api/apps/liens"` vert ; cocher ; commit
  `feat(inscriptions): page du QR et états d'un tournoi fermé`.

### Tâche 2 : formulaire, bloc mineur et aperçu

**Fichiers :** créer `inscriptions/formulaires.py`, `templates/inscriptions/qr_formulaire.html`,
`tests/test_pages_qr_formulaire.py` ; modifier `pages.py`.

**Interfaces — Produit :** `Saisie` (valeurs réaffichables, **sans** mot de passe) ; `bloc_mineur(date_saisie) -> bool`
(âge au jour du Bénin sous `reglages_age().accord`) ; `TEXTES: dict[Langue, dict[str, str]]`.

- Formulaire sans `action`, ordre de l'écran 4a : « Créez votre compte », « Gratuit · moins d'une minute » ; prénom, nom
  (« si vous êtes majeur ») ; pseudo ; e-mail ; mot de passe (`new-password`, « 10 caractères au moins », sans jauge) ;
  jeu (radios si plusieurs, aucune présélection) ; département pré-rempli (tournoi ou lieu), modifiable, vide si en
  ligne ; date de naissance (`type="date"`, `bday`) ; certification si catégorie féminine ; « M'inscrire à <tournoi> »
  cochée, « n / total places » (sans total si illimité), « début à H h » si `heure`, lien vers le règlement ; CGU et
  confidentialité ; champ piège `site_web` ; `cle_envoi` cachée (`secrets.token_urlsafe(16)`, neuve à chaque `GET`,
  gardée au réaffichage) ; jeton CSRF ; « Créer mon compte et m'inscrire » ; « Déjà un compte ? Se connecter »
  (`/connexion?suite=/i/<code>`, `/en/connexion?…` en anglais, chemin encodé).
- Bloc mineur (4b), seulement après un envoi à date mineure : « Vous avez moins de 18 ans » (seuil lu), texte de la
  maquette, « aucune place n'est réservée avant son accord », e-mail du responsable ; prénom et nom ne sont alors ni
  affichés ni repris.
- Aperçu : `settings.LOCAL` seulement, code `apercu` : tournoi fictif au nom de 60 caractères ; `?mineur=1` montre le
  bloc. `POST` validé sans aucun service ni écriture.

- [ ] Tests : `champs_dans_l_ordre_et_etiquettes_reliees`, `departement_du_lieu_preselectionne`,
  `jeu_demande_seulement_si_plusieurs`, `certification_seulement_en_feminin`, `lien_de_connexion_porte_suite`,
  `bloc_absent_au_premier_affichage`, `aucun_script_ni_ressource_externe`, `apercu_local_seulement`,
  `apercu_post_n_ecrit_rien`, `textes_fr_et_en_memes_cles`.
- [ ] Implémenter ; tests verts ; commit `feat(inscriptions): formulaire du QR et bloc du responsable légal`.

### Tâche 3 : envoi d'un nouveau joueur

**Fichiers :** modifier `formulaires.py`, `pages.py`, `qr_formulaire.html` ; test `tests/test_formulaires.py`,
`tests/test_formulaires_concurrence.py` (`transaction=True`).

**Interfaces — Produit** (§ 15) : `traiter(donnees: Mapping[str, str], *, tournoi, request) -> Resultat`,
`Resultat = Envoye(suivi, pseudo, courriel, majeur) | Refuse(erreurs: dict[str, str], statut)`.

Ordre, chaque étape pouvant arrêter la suite :
1. `csrf_valide`, sinon 403 et formulaire repeint (« La page a expiré »).
2. `site_web` rempli : résultat d'apparence réussie, rien d'écrit.
3. Cookie `refus_d_age`, ou âge sous `reglages_age().minimum` : refus poli, `marquer_refus_d_age`, rien d'autre.
4. Transaction, verrou du tournoi (`select_for_update(no_key=True)`).
5. Clé de cache `qr-envoi:<HMAC(cle_envoi, pseudo, courriel, épreuve)>` présente : rendre son `suivi`, sans limite ni
   service. Des champs modifiés donnent une autre clé.
6. `limiter("compte-creation", ip, courriel)` : 429, « Trop d'essais, réessayez dans une heure ».
7. Case d'inscription cochée : `refus_previsible(naissance, certifie)` sur l'épreuve choisie : erreur du champ (`age`,
   `categorie`) ou page d'état (`complet`, `ferme`). **Avant** toute lecture de l'adresse : un refus ne crée aucun
   compte, adresse connue ou non.
8. `creer_compte(lire_donnees_compte(…))` ; `SaisieRefusee` : 422.
9. `utilisateur_du_suivi(suivi)` ; s'il existe et case cochée :
   `demander(joueur, epreuve, certifie=…, source="qr", cle_envoi=…)`. `InscriptionRefusee` : tout est annulé (les
   e-mails partent à `on_commit`).
10. `suivi` mis en cache une heure avant la fin de la transaction, retiré si elle échoue.

Erreurs : 422, résumé `role="alert"` lié aux champs, `aria-invalid`, `aria-describedby`, `<title>` préfixé « Erreur ».
Pseudo : « Pseudo indisponible » (avec « C'est vous ? Réclamez ce profil » si `reclamable`), sans suggestion.

- [ ] Tests, à voir échouer : `majeur_cree_compte_et_place_tenue`, `mineur_demande_sans_place_et_compteur_inchange`,
  `mineur_sans_responsable_422_avec_bloc_sans_noms`, `case_decochee_compte_sans_inscription`,
  `adresse_connue_meme_resultat_sans_inscription`, `adresse_connue_refus_identiques` (complet, âge, catégorie),
  `moins_de_13_aucune_trace_et_cookie`, `essai_suivant_refuse_par_le_cookie`, `age_du_tournoi_sans_compte_cree`,
  `saisie_gardee_sauf_mot_de_passe`, `deux_envois_identiques_une_inscription` (adresse neuve puis connue),
  `second_envoi_ne_consomme_pas_la_limite`, `meme_cle_champs_modifies_retraite`, `champ_piege`, `sans_csrf_403`,
  `61e_creation_429`, `aucune_saisie_dans_les_journaux` ; concurrence :
  `vingt_envois_une_place_un_inscrit_dix_neuf_complet`, `meme_envoi_simultane_une_inscription`.
- [ ] Implémenter ; tests verts ; commit `feat(inscriptions): inscription et création de compte par le QR`.

### Tâche 4 : confirmation, renvoi et correction

**Fichiers :** créer `templates/inscriptions/qr_confirmation.html`, `tests/test_pages_qr_confirmation.py` ; modifier
`pages.py`, `formulaires.py`.

**Interfaces :**
- `Envoye` : session `compte.suivi` et `inscription.qr` `{code, pseudo, courriel, majeur, epreuve, certifie, inscrire,
  cle}`, puis **303** vers `/i/<code>?etape=envoi` (recharger ne renvoie rien). Sans ces données, ou pour un autre code :
  le formulaire. La confirmation reste lisible si le tournoi devient complet.
- Page 4d : « Vérifiez votre boîte mail », adresse saisie ; Pseudo, Tournoi, Début. Tournoi : « Demande enregistrée, à
  confirmer » (majeur), « Demande enregistrée, sans place réservée » (mineur), « Compte seulement » (case décochée).
  Majeur : « Votre place est gardée 24 heures au plus, jusqu'au début du tournoi. » Mineur : « Votre responsable recevra
  un e-mail après votre confirmation. » Pour tous : « Si un compte existe déjà à cette adresse, l'e-mail le dit et cet
  envoi ne réserve rien : connectez-vous pour vous inscrire. » et « Pas d'e-mail ? Présentez votre pseudo à l'accueil. »
- « Renvoyer l'e-mail » (`action=renvoi`) et « Modifier l'adresse » (`details`, `action=adresse`) :
  `renvoyer_confirmation`, `changer_courriel_en_attente`, limite `compte-renvoi`, CSRF, 303. Si le suivi gagne alors un
  compte sans inscription (adresse d'abord prise) : reprendre les étapes 4, 7 et 9 avec les données de session.

- [ ] Tests : `redirection_303_puis_confirmation`, `recharger_n_envoie_rien`, `sans_session_formulaire`,
  `texte_identique_adresse_connue_ou_non`, `mineur_jamais_reserve`, `aucun_nombre_de_places`, `renvoi_un_e_mail`,
  `corriger_une_adresse_prise_cree_l_inscription`, `corriger_vers_une_adresse_prise_meme_reponse`, `renvoi_limite_429`.
- [ ] Implémenter ; tests verts ; commit `feat(inscriptions): confirmation de l'envoi du QR`.

### Tâche 5 : visiteur connecté

**Fichiers :** créer `templates/inscriptions/qr_connecte.html`, `tests/test_pages_qr_connecte.py` ; modifier `pages.py`,
`formulaires.py`.

**Interfaces :**
- `request.user.is_authenticated` : pas de formulaire de compte. Jeu (si plusieurs), certification (féminin), règlement à
  accepter (`required`), « S'inscrire en tant que <pseudo> », CSRF, `cle_envoi`.
- `inscrire_connecte(donnees, *, tournoi, utilisateur)` : verrou du tournoi ; inscription portant cette clé → même
  résultat ; sinon `demander(source="qr", …)` ; 303 vers `?etape=fait`, qui lit l'état en base : « Vous êtes inscrit »
  ou « Demande enregistrée, sans place réservée ».
- Déjà inscrit ou en attente : l'état, sans bouton, même tournoi complet ou clos. Autre inscription le même jour :
  avertissement sans blocage. Compte sans joueur : « Ce compte ne peut pas s'inscrire. » Refus `age`, `categorie`,
  `accord`, `complet` : sa phrase et le lien du tournoi.

- [ ] Tests : `bouton_au_pseudo_sans_formulaire_de_compte`, `inscription_puis_etat_inscrit`,
  `mineur_avec_accord_inscrit`, `mineur_sans_accord_sans_place`, `deja_inscrit_meme_si_complet`,
  `deux_envois_une_inscription`, `reglement_obligatoire_422`, `meme_jour_avertit`, `compte_sans_joueur`,
  `chaque_refus_a_sa_phrase` (FR, EN), `sans_csrf_403`, `ni_nom_ni_e_mail_affiches`.
- [ ] Implémenter ; tests verts ; commit `feat(inscriptions): inscription du visiteur connecté par le QR`.

### Tâche 6 : proxy, bout en bout et poids

**Fichiers :** créer `e2e/tests/inscription-qr.spec.ts`, `poids/inscription-qr.json` ; corrections au `Caddyfile` et aux
gabarits.

**Interfaces :** `inscription-qr.json` : `{ "chemin": "/i/apercu", "type": "inscription-qr" }` (plafond existant,
inchangé). L'aperçu évite de dépendre des données du lot 3, absentes de ce lot.

- [ ] Tests (`javaScriptEnabled: false`) : `/i/apercu` 200 **sans redirection**, une seule requête, aucun `script`, style
  appliqué, `no-store` ; 30 Ko au plus pour `?mineur=1` et un envoi en erreur ; réseau bridé en 3G lente, bouton visible
  sans attente fixe ; `verifierAccessibilite` (formulaire, bloc mineur, erreur) ; clavier ; aucun débordement aux cinq
  largeurs ; envoi réel de l'aperçu à travers Caddy (CSRF, `Origin`) ; `/i/zzzz` : page 404 du site ; `/i/apercu/wa`
  404 ; `/en/i/apercu` mène à l'anglais ; un lien `t` de démonstration redirige toujours ; le `/i/` d'un tournoi terminé
  de démonstration montre son état ; « Se connecter » avec un compte de démonstration, FR et EN, avec et sans
  JavaScript, revient sur `/i/<code>` (rien n'est modifié). Captures `resultats/captures/inscription-qr-…`.
- [ ] Implémenter ; `make up`, `make e2e-fixtures`, `make e2e ARGS="tests/inscription-qr.spec.ts"`.
- [ ] `make poids` vert (noter la valeur) ; contrôle visuel contre
  `design/screens/L5-compte-inscription/Inscription QR.jpg` ; écarts voulus : prénom et nom ajoutés, ni jauge ni
  « Disponible », département et date l'un sous l'autre, « Réservé » remplacé. Commit
  `test(inscriptions): parcours et poids de la page du QR`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/inscriptions apps/api/apps/liens"`.
- [ ] `make coverage-diff BASE=feature/inscription` : 100 % du code modifié.
- [ ] `make check-generated` (rien ne change), `make migrations-check` (sans objet).
- [ ] `make e2e` avec le jeton e2e du superviseur, puis `make poids`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=4-page-qr PLAN=docs/superpowers/plans/inscription/4-page-qr.md BASE=origin/feature/inscription` ;
  « Périmètre OK ».
- [ ] Rapport final `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes ; signaler : parcours réel (envoi, Mailpit,
  confirmation) à faire au lot 11, avec les données du lot 3 ; limite d'énumération par le compteur de places ; 60
  créations par heure et par IP face à une salle de 128.
