# Lot 11 — Ouverture de la base et des demandes — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : écrans de la 6c au menu avec leurs pastilles ; secret des signalements prouvé partout ; critères « Base et
demandes » et « Ensemble » du § 13 prouvés un par un ; guide complété.

**Stack** : pytest, Vitest, Playwright, axe.

**Architecture** : preuves d'API transverses (matrice, relevé différentiel avant et après un signalement, chiffres
recalculés), puis Playwright. Production limitée au menu, aux pastilles, aux droits par chemin et aux défauts trouvés.

**Spec** : `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (§ 16 « Organisation du travail »,
« Mission 6c » ; elle fait autorité). Plan de la mission `administration-base`, lot `11-ouverture`, dernier de 16 lots.

## Exécution

- **Mission** : `administration-base` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-base-11-ouverture` · **Base** : `feature/administration-base` · **Profil** : complet
- **Dépendances** (à fusionner avant) : tous les autres lots.
- Un commit par tâche : Conventional Commits en français, une ligne, sans numéro d'issue, sans trailer, **sans mention de
  co-auteur IA**. Ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Menu, pastilles, droits par chemin, aucun lien mort · `feature/administration-base-11-ouverture`
- [ ] **Tâche 2** Droits par route et par rôle, mineurs
- [ ] **Tâche 3** Secret des signalements, partout, par l'API
- [ ] **Tâche 4** Critères « Base et demandes » par l'API
- [ ] **Tâche 5** Parcours au navigateur, contenus sans `make demo`
- [ ] **Tâche 6** Critères « Ensemble » : tableau de bord, tous les écrans
- [ ] **Tâche 7** Guide d'administration
- [ ] **Tâche 8** Cases du § 13, README des specs, issues
- [ ] **Tâche 9** Vérification du lot

> Reprise : (vide)

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend les quinze autres lots.
- Secret des signalements : hors de la commission, ni liste, ni nombre, ni filtre, ni recherche, ni journal, ni e-mail en échec n'en trahit l'existence ; 404 identique à celui d'une clé inconnue. Aucun numéro qui se suit n'est rendu : `Demande.cle` est un UUID, et les identifiants du journal ne sont pas servis.
- Journal d'un signalement : toujours `reserve=True` ; `ecriture.enregistrer` (6a) n'est jamais employé sur un signalement. L'export du journal ne contient jamais d'entrée réservée, même pour un membre de la commission.
- Une seule route de comptes : `GET /admin/demandes/resume` → `{ ouvertes, urgentes, types: { [type]: { ouvertes, urgentes } } }`, limitée à ce que la session voit. Pas de `…/compteurs`.
- Commission vide : l'avis d'un signalement ne part qu'aux membres ; un rappel quotidien « la commission n'a aucun membre » part aux super administrateurs tant qu'elle est vide, signalement ou non. Remplace la règle de la 6a.
- Joueur suspendu : profil et recherche masqués ; sa ligne reste dans les tableaux et classements, nom masqué. Motif `suspendu`, distinct de « accord manquant ».
- `CheckInList` (6b) montre le motif `suspendu`.
- Droits par chemin : `a-traiter` admet la commission ; `journal` admet ADMINISTRATEURS ou la commission ; `villes` demande BASE.
- « Chiffres » joueurs et teams : plus proposés à la saisie dans l'écran de la 6a. Création d'une team et publication : de bout en bout ici, en série.
- La PR finale clôt tigamadou/fbse#355 et tigamadou/fbse#302.

## Fichiers du lot (exclusifs)

Spec, règle commune, puis preuves :

- `apps/web/src/app/(admin)/**`
- `apps/web/src/composants/admin/**`
- `apps/web/src/api/admin/**`
- `apps/web/e2e/tests/**`
- `docs/administration.md`
- `docs/superpowers/specs/README.md`
- `apps/web/src/app/[langue]/(demo)/demo/composants/admin/**`
- `docs/composants/c-admin-*.md`
- `apps/web/src/i18n/dictionnaires/admin-base.*`
- `apps/web/src/i18n/dictionnaires/admin-pilotage.*`
- `apps/web/e2e/outils/prechauffage.ts`
- `apps/api/apps/*/tests/droits_attendus.py`
- `apps/api/apps/administration/tests/test_matrice_droits.py`
- `apps/api/apps/administration/tests/test_droits_base.py`
- `apps/api/apps/administration/tests/test_inventaire_contenus.py`
- `apps/api/apps/demandes/tests/test_secret_signalements.py`
- `apps/api/apps/demandes/tests/test_criteres_demandes.py`
- `apps/api/apps/lieux/tests/test_criteres_base.py`
- `apps/api/apps/pilotage/tests/test_chiffres_independants.py`
- `docs/superpowers/specs/2026-12-28-6b-administration-competitions-base.md` (cases « Base et demandes » et « Ensemble » seules)
- `docs/superpowers/plans/administration-base/11-ouverture.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, dont la production de `apps/api/**`, `apps/web/src/{styles,config,fiches}/**`, `proxy*.ts`,
`app/[langue]/**`, `schema.d.ts`, `e2e/outils/` (hors préchauffage), `poids/**`,
`scripts/**`, `make/**`, `design/**`. Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**. Aucune action à
risque prévue (compose, Dockerfile, `.env` : accord du porteur).

## Contraintes globales

- Test d'abord, vu en échec (preuve verte d'emblée : casser son sujet, puis rétablir) ; ni mock de la base ni de l'ORM ;
  fabriques ; 100 % du code modifié couvert ; ni `retry` ni attente fixe (`expect.poll` borné) ; jamais de code de
  production changé pour faire passer un test.
- **Une fuite dans l'API est signalée avec son test en échec, jamais contournée par l'écran.**
- Panel en français seul, rien de lui dans une page publique ; aucun plafond de poids relevé, aucun fichier `poids/`.
- Aucun numéro de version légale. E2e qui écrivent : données de `essais.py` (`make e2e-fixtures`) ou créées par le test, préfixe par largeur ; `make demo`
  reste intact ; aucun nombre partagé figé, aucun réglage ni droit partagé modifié.
- Signalements d'essai : « Essai automatique, sans contenu », aucun récit, nom ou fait vraisemblable.

## Points de revue

1. **Secret** : pour un non-membre (super administrateur compris), aucune différence de statut, d'en-têtes, de corps, de
   nombre de requêtes SQL ni d'e-mail selon qu'un signalement existe.
2. **Fuites indirectes** : numéros qui se suivent, totaux et pages, filtre par personne, activité récente, fusion bloquée,
   suppression d'un compte, avis ou accusé en échec, « Lien à contrôler » né d'un signalement, commission vide.
3. **Retrait de la commission** : effet à la requête suivante, pastille et recherche comprises.
4. **Rejeu** (tigamadou/fbse#355) : la même demande deux fois ne republie rien.
5. **Mineurs** : sans le droit `mineurs`, ni date ni e-mail du responsable ; journal sans donnée de mineur.
6. **Preuves** : seule la route de l'API, droit revérifié ; aucune adresse du stockage ; effacées à l'échéance.
7. **Dates** : « aujourd'hui » et les bornes sont ceux de Porto-Novo ; aucun test ne dépend de l'heure.
8. **Liens morts** selon le rôle : menu, pastilles, recherche, file, activité récente.

Pour toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : menu, pastilles, droits par chemin

**Fichiers :** modifier `app/(admin)/admin/_menu/ecrans.ts`, `admin/layout.tsx`, `api/admin/acces-chemins.ts`,
`app/(admin)/ecrans.test.ts`, `e2e/tests/admin/{ecrans.json,ecrans.spec.ts}`, `e2e/outils/prechauffage.ts` ; créer
`api/admin/pastilles.ts` ; tests à côté des sources.

**Interfaces :**
- Consomme : `ECRANS_LIVRES`, `permissionsRequises(chemin): readonly string[]` (« l'une d'elles »),
  `AdminMenu({ moi, ecrans, pastilles?: Record<string, { nombre: number; urgent?: boolean }>, pied? })`.
- Produit : `lirePastilles(moi: Moi): Promise<Record<string, { nombre: number; urgent: boolean }>>`, clé
  `/admin/a-traiter`. Aucun appel sans `reclamations`, `messages`, `liens`, `taches` ni `commission` ; panne ou 403 →
  `{}` ; `no-store`. Le nombre est celui des demandes ouvertes **visibles par la session**, compté par l'API : l'écran ne
  soustrait ni n'additionne rien.

| Chemin (et fiches) | L'une des permissions |
|---|---|
| `/admin/joueurs`, `/admin/teams`, `/admin/associations`, `/admin/communautes` | base |
| `/admin/lieux` | tournois |
| `/admin/a-traiter` | reclamations, messages, liens, taches, commission |
| `/admin/journal` | celle de la route du lot 6 (catalogue : administrateurs) |

Catalogue et routes des lots 4 à 6 font foi ; écart signalé.

- [ ] Tests vus en échec : `test.each` du tableau ; « chaque `page.tsx` de `(admin)` a sa ligne dans `ecrans.json` » ;
  « chaque entrée du catalogue dont l'écran existe est allumée, aucune autre » ; **retirer la tolérance** posée par le
  lot 7 dans `ecrans.test.ts` ; « pastille : nombre et mot Urgent » ; « rédacteur hors commission : aucun appel, pas
  d'entrée À traiter » ; « compte nul : pas de pastille » ; « panne : menu sans pastille ».
- [ ] Implémenter ; une ligne par écran de la 6c dans `ecrans.json` (`roles`, `exemple` pour `[id]`).
- [ ] `ecrans.spec.ts` : chaque `a[href^="/admin"]` d'un écran admis mène à 200, pour chaque rôle ; écran non admis : 403,
  aucune donnée dans `page.content()`.
- [ ] Vert ; commit `feat(admin): ouvre la base et les demandes au menu`.

---

### Tâche 2 : droits par route et par rôle, mineurs

**Fichiers :** créer `test_droits_base.py` ; modifier `test_matrice_droits.py` et les `droits_attendus.py`.

**Interfaces :** consomme `ATTENDU: dict[tuple[str, str], frozenset[str]]`, `ouvrir_panel`, `routes_admin()`.

- [ ] Matrice, chaque route des lots 4 à 6 : anonyme, sans rôle, sans code, suspendu, retiré → 404 ; rôle non admis →
  403, rien d'écrit ; case décochée → effet immédiat ; `no-store` ; écriture réussie → entrée au journal ; écriture d'un
  objet existant sans `If-Match` → 428, hors liste close justifiée.
- [ ] `test_droits_base.py`, recopié à la main du § 6 de la 6a, sans appeler `autorise` : base → super administrateur et
  modérateur ; lieux → super administrateur et organisateur ; tâches en échec et export CSV → super administrateur ;
  organisateur et rédacteur : ni réclamation, ni message, ni preuve.
- [ ] `test_sans_le_droit_mineurs` : aucune fiche, liste, file, recherche ni export ne porte date de naissance, e-mail ou
  nom d'un responsable.
- [ ] `test_personne_n_accepte_a_la_place_du_responsable` : aucune route ne crée ni n'accepte un accord ; la relance
  n'écrit qu'au responsable. `test_jamais_de_mot_de_passe` : ni lu, ni posé, ni session ouverte au nom d'un autre.
- [ ] Vert ; commit `test(admin): essaie les droits de la base et des demandes`.

---

### Tâche 3 : secret des signalements, partout

**Fichiers :** créer `demandes/tests/test_secret_signalements.py`.

**Interfaces :** consomme `routes_admin()`, `demandes.lecture.signalements(utilisateur)`,
`droits.{commission,destinataires_signalement}`, `contact.services.enregistrer_message`,
`pilotage.lecture.{chiffres,courbe,chercher}`, `journal.visibles`.

Non-membres : super administrateur, modérateur, organisateur, rédacteur, membre retiré pendant le test. `releve(client)` :
chaque route `GET` du panel (export CSV compris), sur des objets ordinaires, avec chaque page, type (dont `signalement`),
état, `personne=<membre>`, période, et `q=` la référence, le nom, l'e-mail et un mot du message →
`(statut, en-têtes dont ETag, corps, nombre de requêtes SQL)`. Champs volatils écartés : liste close commentée.

Entre deux relevés, par services et routes : recevoir un signalement, le lire, prendre, noter, faire échouer avis et
accusé, clore, vieillir à 23 puis 24 mois, envoyer l'e-mail du matin, purger.

- [ ] `test_rien_ne_change_pour_les_autres` : relevés **identiques**. `test_le_releve_sait_voir` : ceux d'un membre
  diffèrent.
- [ ] `test_identifiant_comme_inconnu` : lecture, preuve, prise en charge, note, clôture, avec l'identifiant d'un
  signalement puis un inexistant : même 404 et même corps, avec et sans `If-Match` et CSRF ; jamais 403, 409 ni 428.
- [ ] `test_aucun_numero_qui_se_suit` : demande et entrée de journal ordinaires, un signalement traité, puis une seconde
  paire : aucun identifiant, référence, rang ou total rendu à un non-membre ne laisse voir un trou.
- [ ] `test_courriels` : aucun `EnvoiCourriel` né du signalement vers un non-membre ni vers l'adresse par défaut ; avis,
  matin et rappel mensuel aux seuls membres, sans contenu ; e-mail en échec absent des tâches hors commission.
- [ ] `test_commission_vide` : avec et sans signalement, les super administrateurs reçoivent **les mêmes** e-mails (§ 6
  de la 6a).
- [ ] `test_lien_a_controler_ne_dit_rien` : la tâche créée par la commission a la forme d'une tâche ordinaire, sans
  référence, texte ni auteur ; son entrée de journal est réservée.
- [ ] `test_journal_et_export` : lectures et actes réservés, absents du journal, des filtres et du CSV d'un non-membre.
- [ ] `test_pas_de_trace_indirecte` : compte ou profil visé : fiche, aperçu de fusion, suppression et suspension
  identiques à ceux d'un autre.
- [ ] Vert (`make test-cible T=apps/api/apps/demandes`) ; tout échec hors lot rapporté avec route et rôle ; commit
  `test(demandes): prouve que seule la commission connaît les signalements`.

---

### Tâche 4 : critères « Base et demandes » par l'API

**Fichiers :** créer `test_criteres_base.py`, `test_criteres_demandes.py`, `test_inventaire_contenus.py`.

**Interfaces :** consomme `lieux.services.donner_accord(lieu, facon, par)`,
`communautes.services.{ouvrir_lien,controler_lien}`, `villes.services.fusionner(de, vers)`, routes des lots 4 et 5.

- [ ] tigamadou/fbse#355, par les routes : même écriture de lieu deux fois (contact changé, ancienne date) : rien de
  publié, aucune date ; accord rejoué après un changement de contact : 409 ; contrôle rejoué après un changement
  d'adresse, ou sans ouverture préalable : refusé ; contrôle de plus de six mois : signalé, lien toujours en ligne.
- [ ] tigamadou/fbse#302 : « Cotonou » et « cotonou » sur un lieu, une team, une communauté, une association ; fusion :
  les quatre à jour, un seul choix aux filtres publics, rejeu sans effet, journal écrit ; la saisie propose les villes du
  département.
- [ ] Réclamation : acceptée ; refusée avec motif, « preuve insuffisante » permettant une nouvelle demande ; deux
  décisions à la même version → une écrite, l'autre 409 ; fusion bloquée : expliquée, rien modifié ; prise en charge
  simultanée (`transaction=True`) : une seule.
- [ ] Durées, horloge injectée : message et réclamation purgés à 12 mois, preuves absentes du stockage ; signalement clos
  effacé à 24 mois ou 30 jours après une clôture tardive ; ouvert : gardé, commission prévenue à 23 mois puis chaque mois.
- [ ] Urgence aux seuils (réclamation et autre message 5 jours, affiliation 10) ; urgences puis ancienneté.
- [ ] `test_inventaire_contenus` : chaque modèle des apps des specs 3b à 5b est classé `PANEL` (route d'écriture nommée,
  présente dans un `ATTENDU`), `PUBLIC` (parcours du site) ou `CALCULE` ; non classé ou route absente : échec.
- [ ] Vert ; commit `test(admin): prouve les critères de la base et des demandes`.

---

### Tâche 5 : parcours au navigateur

**Fichiers :** créer `e2e/tests/parcours-6c.spec.ts`, `e2e/tests/admin/secret.spec.ts`.

**Interfaces :** consomme `connecterAuPanel`, `zoneTactile`, `accessibilite.ts`, les écrans des lots 8 et 9, les essais.
Projets `375` et `1440` (condition commentée), comptes réservés à la largeur.

- [ ] « la base sans démonstration » : créer par les écrans joueur, team et capitaine, association (affilier), communauté
  (ouvrir puis confirmer le lien), lieu (accord) ; les fiches publiques les montrent (`expect.poll`, 60 s) ; modifier
  chacun ; changer le contact du lieu : avertissement puis retrait du site ; fusionner deux villes du test.
- [ ] « à traiter » : affiliation envoyée par le formulaire public, prise, association créée depuis le message, close ;
  réclamation d'essai acceptée et une refusée, preuve lue dans la visionneuse ; son adresse sans session : 404.
- [ ] « tâche en échec » : raison visible, destinataire masqué, aucun texte d'e-mail.
- [ ] `secret.spec.ts` : un membre traite un signalement d'essai ; chaque autre rôle : ni référence ni mot dans aucun
  écran admis, la recherche (raccourci), le journal et son CSV ; son adresse : 404 comme une inconnue ; aucun choix
  « Signalement » au filtre. Aucune comparaison de nombres ici (tests parallèles : tâche 3).
- [ ] Recherche au clavier : joueurs, teams, tournois, contenus, demandes ; seulement ce que le rôle peut ouvrir.
- [ ] Les deux fichiers verts deux fois de suite (`make e2e ARGS=…`) ; commit
  `test(web): parcourt la base, les demandes et le secret des signalements`.

---

### Tâche 6 : critères « Ensemble »

**Fichiers :** créer `test_chiffres_independants.py`, `e2e/tests/admin/ensemble.spec.ts` ; corrections.

- [ ] Jeu fabriqué aux bornes (minuit de Porto-Novo, premier et dernier jour) ; 7 j, 30 j, 90 j, 12 mois : cinq chiffres,
  évolution, courbe et joueurs par jeu égaux à un calcul écrit dans le test (ORM, sans `pilotage.lecture`) ; non
  affichables comptés ; période précédente vide : pas de pourcentage ; par rôle, les seuls blocs permis.
- [ ] À 1440 px, super administrateur : blocs, ordre et grille comparés à
  `design/screens/A-admin/Admin Tableau de bord.jpg`, écarts voulus listés (aucune mesure de visite). Chaque graphique :
  titre, description, tableau aux mêmes valeurs.
- [ ] Chaque écran de `ecrans.json` aux cinq largeurs : axe, aucun débordement, un seul `h1`, capture dans
  `resultats/captures/`. Clavier : menu, liste, fiche, fusion, visionneuse, file, recherche ; focus visible et rendu ;
  « Urgent » écrit, pas seulement coloré.
- [ ] Poids : `etancheite.test.ts` vert, `make poids` sous les plafonds inchangés.
- [ ] Vert ; commit `test(web): vérifie le tableau de bord et tous les écrans du panel`.

---

### Tâche 7 : guide d'administration

**Fichiers :** modifier `docs/administration.md`.

Sans terme technique ; libellés **exactement** ceux des écrans ; ni adresse, identifiant, capture ni exemple de
signalement. Ajouter :

1. Joueurs et teams : profil, masquer, fusionner (définitif), date vérifiée, membres et capitaine.
2. Mineurs et comptes : ce qui est public, relancer le responsable, suspendre, renvoyer un e-mail, suppression.
3. Associations, communautés, lieux : accord, ouvrir puis confirmer un lien, six mois, villes.
4. À traiter : types, délais, prise en charge, preuves, réponses depuis la boîte de la fédération, tâches en échec.
5. Signalements : qui les voit, avis, rappels, clôture, durées, « Lien à contrôler ».
6. Tableau de bord, recherche, journal et export ; qui peut quoi.

- [ ] Refaire à la lettre les points 1, 3 et 4 avec un compte modérateur ; mettre à jour le tableau des droits ; retirer
  l'annonce des manques de la 6c.
- [ ] Commit `docs(administration): explique la base et les demandes`.

---

### Tâche 8 : cases du § 13, README, issues

**Fichiers :** spec 6b (cases seules), README des specs.

Une case n'est cochée que si sa preuve est verte, test nommé au rapport : rejeu et villes (tâches 4, 5) ; signalements (3, 5) ;
réclamations et purges (4) ; contenus sans `make demo` (4, 5, e2e de la 6b) ; tableau de bord (6) ; écrans, `ci-ok`, poids (6, 9).

- [ ] La dernière case reste vide tant que la CI de la PR n'est pas verte : le dire au lead.
- [ ] README : 6b et 6c livrées ; retirer les points « 6b » réglés ; garder ceux de la mise en production ; ajouter les
  seuls points ouverts (dont le § 14 « à confirmer par le porteur »).
- [ ] Rapport : tigamadou/fbse#355 et tigamadou/fbse#302 « à clore par la PR finale » ; rien sur GitHub.
- [ ] Commit `docs(specs): coche les critères de la base et des demandes`.

---

### Tâche 9 : vérification du lot

- [ ] `make lint`, `make typecheck`, `make test-cible T="apps/api/apps apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/administration-base` (pas en même temps que `test-cible`).
- [ ] `make check-generated`, `make migrations-check` (rien d'attendu).
- [ ] `make e2e-fixtures`, `make e2e` en entier (jeton e2e du superviseur), `make poids`.
- [ ] `make devteam-perimetre LOT=11-ouverture PLAN=docs/superpowers/plans/administration-base/11-ouverture.md BASE=origin/feature/administration-base` :
  « Périmètre OK ».
- [ ] Rapport : `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats, critères sans preuve, défauts hors lot.

---

## À vérifier au lancement

- 6a : `ECRANS_LIVRES`, `permissionsRequises`, `AdminMenu.pastilles`, `journal.visibles` et identifiants du journal.
- 6a : `ouvrir_panel`, `routes_admin()`, `test_matrice_droits.py`, `ecrans.{json,test.ts,spec.ts}`, `connecterAuPanel`.
- 6a-2 : envoi d'un signalement quand la commission est vide.
- 6b : `essais.py`, `donnees_essais`, `e2e/outils/essais.ts`, `reclamations/admin/qr*`.
- 6c-1 : `Demande`, `Note`, leurs identifiants, `lecture.signalements`, e-mail du matin, purge (remplace
  `contact.services.purger`).
- 6c-2 : `donner_accord`, `ouvrir_lien`, `controler_lien`, `villes.services.fusionner`.
- 6c-3 : essais (signalement, réclamation et preuve, message, tâche en échec) ; un membre de la commission par largeur.
- 6c-4 : routes des demandes et preuves ; compte par session :
  `GET /api/v1/admin/demandes/resume`.
- 6c-5 et 6 : routes, permissions, recherche, export CSV, accès au journal réservé d'un membre non super administrateur.
- 6c-7 à 9 : adresses, libellés, raccourci de recherche.
