# CGU 0.2, Confidentialité et Protection des mineurs 0.8 — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : publier, en français et en anglais, les versions provisoires des CGU (0.2), de la politique de
confidentialité (0.8) et de la page Protection des mineurs (0.8) qui décrivent les comptes, l'accord du responsable légal
et la réclamation de profil.

**Architecture** : une version publiée est immuable. La 0.8 a `contenus/fr-0.8.md` et `en-0.8.md` (confidentialité puis
mineurs, en entier) ; les CGU, qui ont leur propre suite de numéros, ont `contenus/fr-cgu-0.2.md` et `en-cgu-0.2.md`
(suffixe `-cgu-0.2`). `demo.EDITIONS` gagne deux éditions ; `charger()` ne change pas. Ni modèle, ni migration, ni
service, ni route. Contrairement aux éditions précédentes, des phrases existantes sont **réécrites** : elles deviennent
fausses avec les comptes.

**Stack** : Django 6.1, pytest, PostgreSQL 18, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 5 à § 8, § 11, § 16 « Organisation du travail » ; elle
fait autorité). Règles des versions : `2026-12-24-2c-pages-legales-404.md`. Mission `comptes`, lot `15-textes-legaux` sur 16.
Critères du § 13 couverts : la part « français et anglais, `make poids` vert, `ci-ok` vert, 100 % du code modifié
couvert ». Aucun critère ne porte sur le texte.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-15-textes-legaux` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans
  demande explicite. Jamais de commit sur `develop`, `main` ou `feature/comptes`, jamais de `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** CGU 0.2 · `feature/comptes-15-textes-legaux`
- [ ] **Tâche 2** Confidentialité 0.8
- [ ] **Tâche 3** Protection des mineurs 0.8
- [ ] **Tâche 4** Éditions au chargement et `legal.spec.ts`
- [ ] **Tâche 5** Fichier des textes à relire
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours de
tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine étape.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Cookies à nommer : session, `csrftoken`, `fbse_verification`, `fbse_refus`, retour après connexion. Durées : celles du lot 4, marquées « proposées ».
- Le texte dit les mêmes faits que la page de l'accord (lot 5) : visible dans les pages Jeunes, absent du profil. Le porteur le relit dans la PR.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet, ce lot n'en crée aucun.

- `apps/api/apps/legal/**`
- `apps/web/e2e/tests/legal.spec.ts`
- `docs/superpowers/specs/2026-12-28-5a-textes-legaux.md` [nouveau]
- `docs/superpowers/plans/comptes/15-textes-legaux.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{actualites,noyau,courriel,contact,joueurs,selections}/**`
- `apps/web/src/**`, `apps/web/e2e/outils/**`, les autres tests de `apps/web/e2e/tests/`
- `docs/superpowers/specs/**` hors le fichier du lot

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Ni mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques. Ne jamais modifier le code de production pour faire passer un test (le signaler). 100 % du code modifié
  couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`). `filterwarnings = error` ; `mypy` strict.
- Les fichiers existants de `contenus/` (0.1 à 0.7) ne changent **pas d'un octet**.
- **Rédaction** : français simple, vouvoiement (tutoiement gardé dans « Mineurs et formulaire de contact ») ; l'anglais
  suit la même structure (mêmes articles, blocs, nombre de points, liens, gras, passages « à compléter »).
- **On n'écrit que les engagements des tableaux ci-dessous.** Ni durée, ni âge, ni délai, ni droit, ni loi en plus. La
  seule loi citée reste la phrase existante sur la loi n° 2017-20 (reprise telle quelle). Une information absente
  s'écrit « [à compléter : …] » / « [to be completed: …] ».
- **Liens permis**, et eux seuls : `/contact`, `/contact?objet=signalement`, `/confidentialite`,
  `/protection-des-mineurs`, `/cgu`, `/federation/textes`. Les pages de compte n'existent pas dans ce lot : « Mon
  compte » s'écrit sans lien (`legal.spec.ts` vérifie que chaque lien répond 200).
- Syntaxe du lecteur (`redaction.py`) : paragraphes, listes « - », gras, liens. Aucune ligne coupée ne commence par un
  nombre suivi d'un point ou d'une parenthèse.
- Aucune donnée réelle (dépôt public).

## À vérifier au lancement

Lot sans dépendance : ces points sont encore des contrats. Ce qui est déjà fusionné se compare au texte ; un écart se
signale dans l'issue (le texte non publié en ligne peut être corrigé avant la PR finale).

- 4c : `contenus/fr-0.7.md`, `en-0.7.md` ; `demo.EDITIONS` finit par la 0.7 ; 13 versions après `charger()` ; CGU en 0.1 ; `test_demo.PASSEES` contient les éditions jusqu'à la 0.6
- Aucune autre version 0.8 ou CGU 0.2 publiée (sinon numéro libre suivant, partout)
- `comptes.services` (lot 1) : lien de confirmation 24 h ; suppression des comptes non confirmés à 7 jours ; session 30 jours renouvelée ; mot de passe 10 caractères, lien d'une heure ; pseudo 3 à 20 et 90 jours ; refus sous 13 ans et cookie d'une heure
- `comptes.services.suspendre` (lot 1) : un compte suspendu ne se connecte plus
- lot 1 : liste des cookies réellement déposés (session, anti-contrefaçon, refus d'âge, connexion externe) ; aucun de mesure ni de publicité
- lot 1 / 7 : durée des empreintes d'IP et d'e-mail des limites ; l'IP ou le navigateur sont-ils gardés avec les sessions ouvertes (si oui, le dire dans « compte »)
- `accords.services` (lot 2) : 14 jours, 2 renvois, relance à 3 jours, suppression au refus ou à 30 jours ; retrait immédiat, inscriptions à venir annulées
- `comptes.suppression`, `comptes.export`, `periodique` (lot 4) : 14 jours ; export 24 h ; adresse du responsable effacée 30 jours après 18 ans ; inactivité 3 ans avec e-mail avant suppression ; capture effacée 30 jours après la décision
- **traces d'e-mails** : `courriel.EnvoiCourriel` garde l'adresse sans purge ; la suppression (lot 4) doit effacer les lignes du compte et du responsable, sinon « les deux adresses sont supprimées » est faux
- **relevés des classements** : après suppression d'un compte, le pseudo n'y paraît plus (lot 4 doit employer l'anonymisation de la 4c)
- lot 16 : nouvelle acceptation des CGU à la connexion suivante ; annonce d'un changement de confidentialité
- lot 14 : tout profil sans nom publié est en `noindex`
- lot 10 : libellés « Mon compte » / « My account » et « Joueur non affiché » / « Player not shown »

## Points de revue

1. **Aucune phrase devenue fausse** : relire chaque document en entier. « Aucun cookie » ne subsiste nulle part, ni « un
   joueur mineur n'a pas de profil public » sans la réserve de l'accord ; « aucun compte » ne vaut que pour la consultation.
2. **Mineurs** : avant l'accord, rien de public ; après, pseudo, jeux, team et résultats seulement ; jamais nom,
   département, photo, gamertags, date de naissance. La mention Jeunes (« montre que le joueur a moins de 18 ans ») est là.
3. **Pas de sur-promesse** : ni vérification de l'identité ou de l'âge, ni délai d'examen chiffré, ni effacement des
   sauvegardes, ni e-mail au responsable à chaque inscription (5b).
4. **Liens morts** : aucun lien vers une page de compte.
5. **Versions** 0.1 à 0.7 intactes ; mentions légales restent en 0.1 ; base neuve, base en 0.7 et double chargement.
6. **Contrôle visuel** des six adresses (FR et EN) à 375, 768, 1024, 1440 et 1920 px : sommaire plus long.

---

### Tâche 1 : CGU 0.2

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-cgu-0.2.md`, `en-cgu-0.2.md`
- Test : `apps/api/apps/legal/tests/test_contenus.py`, `test_redaction.py`

**Interfaces :**
- Consomme : `lire(source: str) -> list[Texte]` ; `textes(nom)`, `corps(texte, cle)` ; `forme(article)` de `test_demo.py`
  (ou sa copie locale dans `test_contenus.py`).
- Produit : un document « Conditions générales d'utilisation » / « Terms of use » par fichier (titre repris de `fr.md` /
  `en.md`). En-tête du fichier sur le modèle de `fr-0.4.md` : « Textes légaux provisoires, CGU version 0.2 (spec 5a,
  § 11) », « **non relus par un juriste** ».

Introduction : « Les règles d'utilisation du site de la FBSE et de ses comptes. Le consulter est gratuit et ne demande
aucun compte. » (le compte ne sert qu'à tenir un profil). Articles, dans cet ordre :

| Clé | Titre FR | Engagements |
|---|---|---|
| `objet` | Objet | La 0.1, plus : créer un compte de joueur, tenir son profil, réclamer un profil existant |
| `acces` | Accès au site | La 0.1 sans changement |
| `compte` | Votre compte | Gratuit, personnel ; un compte a un seul profil ; à partir de **13 ans** ; sous **18 ans**, accord du responsable légal ([Protection des mineurs](/protection-des-mineurs)) ; informations exactes, date de naissance comprise, non modifiable par vous ; mot de passe de **10 caractères** au moins, à garder pour soi ; adresse à confirmer par un lien valable **24 heures**, sinon compte supprimé au bout de **7 jours** |
| `pseudo` | Pseudo | **3 à 20 caractères** : lettres, chiffres, espace, tiret bas, tiret, point ; unique sans tenir compte des majuscules ni des accents ; convenable ; mots interdits et noms réservés refusés ; ne pas se faire passer pour autrui ; changement possible une fois tous les **90 jours** |
| `comportement` | Comportement | Liste : pas d'usurpation ; pas de pseudo, photo ou message injurieux, menaçant ou discriminatoire ; pas d'accès au compte d'autrui ; pas de contournement des règles d'âge ni des limites du site |
| `reclamation-de-profil` | Réclamer un profil | Seulement son propre profil ; une demande ouverte à la fois, **trois par mois** ; informations et capture sincères, certifiées ; une **fausse réclamation** est refusée et peut faire suspendre le compte ; examen « sous quelques jours » ; rien ne change pendant l'examen ; acceptée, la fusion des profils est **définitive** ; QR remis sur place : **48 heures**, un seul usage, rattachement immédiat |
| `suspension` | Suspension | La fédération peut suspendre un compte qui ne respecte pas ces conditions ; il ne permet plus de se connecter ; contester par le [formulaire de contact](/contact) |
| `suppression` | Supprimer son compte | Depuis « Mon compte » ; **14 jours** pour changer d'avis ; puis compte et données du profil effacés ; les résultats restent sous « Joueur non affiché » ; un profil sans résultat disparaît ; compte sans connexion depuis **3 ans** : prévenu puis supprimé |
| `formulaire-de-contact`, `contenus-et-liens` | (0.1) | Sans changement |
| `evolution` | Évolution des conditions | La 0.1, plus : une nouvelle version est à accepter à la connexion suivante |
| `droit-applicable` | (0.1) | Sans changement |

- [ ] **Étape 1** : dans `test_contenus.py` :
  - `test_cgu_0_2_structure[fr|en]` : clés égales à la liste ci-dessus ; `formulaire-de-contact`, `contenus-et-liens`,
    `droit-applicable` et `acces` égaux à ceux de `textes(langue)[1]` ;
  - `CHIFFRES: dict[str, dict[str, dict[str, list[str]]]]` (fichier → langue → clé → fragments attendus) et
    `test_chiffres[fichier-langue]` : chaque fragment est dans le texte recollé de l'article. Pour les CGU : `compte`
    (« 13 ans », « 18 ans », « 10 caractères », « 24 heures », « 7 jours »), `pseudo` (« 3 à 20 », « 90 jours »),
    `reclamation-de-profil` (« trois par mois », « 48 heures »), `suppression` (« 14 jours », « 3 ans ») ; en anglais
    « 13 », « 18 », « 10 characters », « 24 hours », « 7 days », « 3 to 20 », « 90 days », « three per month », « 48 hours »,
    « 14 days », « 3 years » ;
  - `test_liens_permis[fichier-langue]` : tout `segment["lien"]` est dans la liste des liens permis ;
  - `test_cgu_0_2_anglais_fidele` : `forme` égale article par article (le test existant exige des « à compléter » : ne
    pas y ajouter ce fichier).
- [ ] **Étape 2** : `"fr-cgu-0.2"` et `"en-cgu-0.2"` dans `test_redaction.test_aucun_mot_perdu`.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/legal` : `FileNotFoundError` attendu.
- [ ] **Étape 4** : écrire les deux fichiers ; relancer, vert ; commit `feat(legal): rédige les CGU 0.2 avec les comptes`.

---

### Tâche 2 : Politique de confidentialité 0.8

**Fichiers :**
- Créer : `apps/api/apps/legal/contenus/fr-0.8.md`, `en-0.8.md`
- Test : `test_contenus.py`, `test_redaction.py`, `test_demo.py`

**Interfaces :**
- Consomme : le premier document de `fr-0.7.md` / `en-0.7.md` ; `CHIFFRES`, `test_liens_permis`.
- Produit : les deux fichiers avec, pour l'instant, la seule confidentialité (premier document).

Partir de la 0.7. Ordre des articles : `responsable`, `formulaire-de-contact`, **`compte`**, **`responsable-legal`**,
**`connexion-google-discord`**, **`reclamation-de-profil`**, `personnes-presentees`, `destinataires`,
`duree-de-conservation`, `cookies`, `protection-contre-les-abus`, `vos-droits`, **`changements`**.

| Clé | Engagements (nouveaux ou modifiés) |
|---|---|
| `compte` « Données de votre compte » | E-mail ; mot de passe (seule une empreinte est gardée) ; date de naissance ; département ; langue ; version et date des acceptations ; prénom et nom **des majeurs seulement**, marqués « Affiché sur votre profil public » ; pseudo, jeux, identifiants de jeu ; photo facultative des majeurs (JPG, PNG ou WebP, **5 Mo**, données de position retirées) ; services liés, sessions ouvertes, date de dernière connexion. Sous **13 ans** : aucun compte, ce qui a été saisi n'est pas enregistré |
| `responsable-legal` « Responsable légal d'un mineur » | E-mail du responsable, demandé à la création et différent de celui du compte ; à sa réponse : prénom, nom, lien avec le mineur, date et version ; sert à obtenir et prouver l'accord ; adresse effacée **30 jours** après les 18 ans |
| `connexion-google-discord` « Connexion avec Google ou Discord » | Quand ces boutons sont proposés : le site reçoit l'identifiant et l'e-mail vérifié, **rien d'autre** (ni photo ni amis) ; le service sait que vous vous connectez au site ; ses règles s'appliquent ; on peut délier depuis « Mon compte » |
| `reclamation-de-profil` « Réclamation d'un profil » | Identifiant de jeu, capture facultative (JPG ou PNG, **5 Mo**), témoin, message, certification ; capture privée, lue par les seules personnes qui examinent, effacée **30 jours** après la décision ; une personne citée comme témoin peut demander son retrait par le [formulaire](/contact) |
| `personnes-presentees` | La 0.7, plus un paragraphe : pour un mineur avec accord, seulement pseudo, jeux, team et résultats ; sans accord, aucun profil. La phrase « Le profil d'un joueur majeur peut apparaître dans les moteurs de recherche. » devient : « Un profil qui affiche un nom peut apparaître dans les moteurs de recherche ; un profil sans nom ne leur est pas proposé. » |
| `destinataires` | La 0.7, plus : personnes chargées d'examiner les réclamations ; Google ou Discord si vous les utilisez ; le responsable reçoit les messages sur l'accord (le premier ne contient que le pseudo et l'explication) |
| `duree-de-conservation` | Les points de la 0.7, plus : compte non confirmé **7 jours** ; accord sans réponse **30 jours** ou refusé : compte et les deux adresses supprimés (les résultats d'un profil réclamé restent, non affichés) ; suppression demandée : **14 jours** puis effacement, résultats sous « Joueur non affiché » ; fichier d'export **24 heures** ; capture **30 jours** ; adresse du responsable **30 jours** après la majorité ; session **30 jours**, renouvelée par l'usage ; sans connexion depuis **3 ans** : prévenu puis supprimé ; registre des effacements (identifiant interne, type, date, rien d'autre) : « [à compléter : durée] » |
| `cookies` | Premier paragraphe : « Le site dépose seulement les cookies nécessaires à la connexion et à la sécurité. Il n'affiche aucune publicité et ne mesure pas l'audience. » Liste : session (**30 jours**) ; protection des formulaires ; après un refus pour l'âge, un cookie sans donnée personnelle pendant **une heure**. Le paragraphe des liens externes est inchangé |
| `protection-contre-les-abus` | La 0.7, plus : de même, pour une durée limitée, pour la création de compte, la connexion, le mot de passe oublié et la vérification d'un pseudo ; après **dix échecs en 15 minutes**, attente croissante et e-mail d'alerte, jamais de blocage définitif |
| `vos-droits` | La 0.7, plus un paragraphe avant celui de l'APDP : depuis « Mon compte », corriger ses données, télécharger ses données (fichier JSON, prêt en une minute, disponible **24 heures**), supprimer son compte ; la date de naissance se corrige en écrivant à la fédération |
| `changements` « Changements de cette politique » | Un changement est annoncé ; numéro et date en haut de page |

En anglais, la phrase des cookies est exactement : « The site only sets the cookies needed to sign in and for security. »

- [ ] **Étape 1** : `test_confidentialite_0_8_structure[fr|en]` : liste des clés ; `responsable` et
  `formulaire-de-contact` égaux à la 0.7 ; les blocs de la 0.7 de `duree-de-conservation`, `destinataires` et
  `vos-droits` s'y retrouvent ; la phrase des cookies est le premier paragraphe de `cookies` ; aucun article ne contient
  « ne dépose aucun cookie » / « does not set any cookie ».
  `CHIFFRES["0.8"]` : `compte` (« 5 Mo », « 13 ans »), `responsable-legal` (« 30 jours »), `reclamation-de-profil`
  (« 30 jours »), `duree-de-conservation` (« 7 jours », « 30 jours », « 14 jours », « 24 heures », « 3 ans »), `cookies`
  (« 30 jours », « une heure »), `protection-contre-les-abus` (« dix échecs », « 15 minutes »), `vos-droits`
  (« 24 heures ») ; mêmes fragments en anglais (« 5 MB », « 13 », « days », « hours », « years », « one hour »,
  « ten failed », « 15 minutes »), chacun avec son nombre.
- [ ] **Étape 2** : `"fr-0.8"`, `"en-0.8"` dans `test_aucun_mot_perdu` ; `"-0.8"` dans
  `test_demo.test_anglais_fidele_a_la_structure`.
- [ ] **Étape 3** : voir l'échec, écrire les fichiers, vert ; commit
  `feat(legal): rédige la confidentialité 0.8 avec les comptes`.

---

### Tâche 3 : Protection des mineurs 0.8

**Fichiers :**
- Modifier : `contenus/fr-0.8.md`, `en-0.8.md` (second document ajouté)
- Test : `test_contenus.py`

**Interfaces :**
- Consomme : le second document de la 0.7.
- Produit : `lire()` rend deux documents, confidentialité puis mineurs.

Introduction : la 0.7, qui annonce aussi les âges et l'accord du responsable légal. Articles :

| Clé | Engagements |
|---|---|
| `ages` « Les âges » | Pas de compte avant **13 ans** ; de 13 à **17 ans**, accord d'un responsable légal ; âge calculé à l'heure du Bénin ; né un 29 février : anniversaire le 1er mars les années sans 29 février ; la date est déclarée, le site ne la vérifie pas ; le compte d'un mineur n'enregistre ni prénom ni nom |
| `accord-du-responsable` « L'accord du responsable légal » | Liste des étapes : le mineur confirme son e-mail ; le responsable reçoit alors un lien, sans compte à créer ; il donne prénom, nom, lien (parent, tuteur, autre), certifie, accepte ou refuse ; il reçoit une preuve avec un lien personnel. Lien valable **14 jours**, renvoyé par le mineur **deux fois** au plus, une relance au bout de **3 jours** ; sans réponse après **30 jours** ou refus : compte et adresses supprimés. L'accord vaut pour le profil et pour les tournois. Le site ne vérifie pas l'identité de la personne qui répond |
| `ce-que-le-site-publie` | Avant l'accord : aucun profil, absent de l'annuaire. Avec l'accord : pseudo, jeux, team, résultats. Jamais, sur son profil ni dans les compétitions : nom, département, photo, identifiants de jeu, date de naissance. Profil absent des moteurs de recherche ; dans l'annuaire, sans département. Participer à un tournoi Jeunes, ou figurer dans son bracket, ses résultats, son palmarès ou son classement, **montre que le joueur a moins de 18 ans**. Garder : les paragraphes de la 0.7 sur les pages des équipes nationales (les mêmes règles **même avec l'accord**), les actualités, le tableau et le classement. Le paragraphe « Un joueur mineur n'a pas de profil public… » commence par « Sans l'accord de son responsable légal, » |
| `retirer-l-accord` « Retirer son accord » | À tout moment par le lien personnel ; effet immédiat : profil non affiché partout, relevés compris, inscriptions à venir annulées |
| `majorite` « À 18 ans » | Compte majeur le jour même ; e-mail invitant à ajouter son nom ; adresse du responsable effacée **30 jours** après |
| `en-cas-de-doute` | « Sans date de naissance, un joueur est traité comme un mineur, sauf si la fédération l'a noté majeur. Sur les pages d'une équipe Jeunes, tous les joueurs sont traités comme des mineurs, quel que soit leur âge ; sans date de naissance, ses membres le sont partout. » |
| `demander-un-retrait`, `signaler`, `mineurs-et-contact` | Sans changement (dont le numéro 138) |

- [ ] **Étape 1** : `test_mineurs_0_8_structure[fr|en]` : les neuf clés dans cet ordre ; les trois dernières égales à la
  0.7 ; les paragraphes « équipes nationales », « actualité », « tableau » et « classement » de la 0.7 figurent tels
  quels. `CHIFFRES` : `ages` (« 13 ans », « 17 ans », « 29 février »), `accord-du-responsable` (« 14 jours »,
  « deux fois », « 3 jours », « 30 jours »), `ce-que-le-site-publie` (« moins de 18 ans »), `majorite` (« 30 jours ») ;
  en anglais « 13 », « 17 », « 29 February », « 14 days », « twice », « 3 days », « 30 days », « under 18 », « 30 days ».
- [ ] **Étape 2** : voir l'échec, écrire, vert ; commit
  `feat(legal): rédige la protection des mineurs 0.8 avec l'accord du responsable`.

---

### Tâche 4 : éditions au chargement et `legal.spec.ts`

**Fichiers :**
- Modifier : `apps/api/apps/legal/demo.py`
- Test : `apps/api/apps/legal/tests/test_demo.py`, `apps/web/e2e/tests/legal.spec.ts`

**Interfaces :**
- Consomme : les fichiers des tâches 1 à 3 ; `Edition(numero, mis_a_jour_le, suffixe, documents)`.
- Produit : après `demo.charger()`, seize versions publiées ; dernières : mentions 0.1, CGU 0.2, confidentialité 0.8,
  mineurs 0.8. La version des CGU à accepter se lit par `derniere_publiee("cgu").numero` (lots 1, 11, 16).

- [ ] **Étape 1** : `test_demo.py` : `PASSEES` gagne la 0.7 ; `ATTENDUES` et `DERNIERES` comme ci-dessus ; `test_charger`
  lit `-cgu-0.2` et `-0.8` ; `test_charger_sur_une_base_existante` gagne « base en 0.7 » ; `test_charger_deux_fois` :
  16 ; `test_texte_modifie_apres_publication` gagne `cgu` 0.2, `confidentialite` 0.8 et `protection-des-mineurs` 0.8.
- [ ] **Étape 2** : `legal.spec.ts` : `VERSIONS.cgu = ['0.2', '2026-12-28']`, confidentialité et mineurs
  `['0.8', '2026-12-28']`.
- [ ] **Étape 3** : voir les échecs (`make test-cible T=apps/api/apps/legal` ; avec le jeton e2e, `make e2e-fixtures`,
  `make e2e ARGS="tests/legal.spec.ts"`).
- [ ] **Étape 4** : ajouter à la fin de `EDITIONS`
  `Edition("0.2", date(2026, 12, 28), "-cgu-0.2", (Version.Cle.CGU.value,))` puis
  `Edition("0.8", date(2026, 12, 28), "-0.8", (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value))` ;
  compléter le docstring.
- [ ] **Étape 5** : tout vert ; second `make e2e-fixtures` sans refus ; commit
  `feat(legal): publie les CGU 0.2 et la version 0.8 au chargement`.

---

### Tâche 5 : fichier des textes à relire

**Fichiers :**
- Créer : `docs/superpowers/specs/2026-12-28-5a-textes-legaux.md`

**Interfaces :**
- Consomme : les fichiers français des tâches 1 à 3.
- Produit : le fichier que le porteur relit dans sa PR et transmet au juriste.

En-tête : « Textes légaux provisoires (spec 5a) », « Statut : provisoires, **non relus par un juriste** », date et
versions. Puis « À relire par le porteur », puis les trois documents français **copiés à l'identique** de `contenus/`.
La section « À relire » liste :

- l'accord parental par lien, nom et case à cocher : il ne prouve pas l'identité (juriste, avant la mise en ligne) ;
- les âges 13 et 18, la date déclarée, la conformité au code du numérique et les formalités APDP ;
- les règles de comportement, de suspension et de contestation des CGU, et la fausse réclamation : proposées ici, le § 11
  ne donne que les thèmes ;
- chaque durée : 24 heures, 7, 14, 30 jours, 3 ans, 90 jours ; « sous quelques jours » pour l'examen ;
- les « à compléter » (APDP, hébergeur, envoi d'e-mails, journaux, boîte de la fédération, registre des effacements) ;
- ce que le texte ne dit pas : préavis avant suppression pour inactivité, conservation d'une réclamation et d'un compte
  après retrait de l'accord, sauvegardes (mission 8), pays de Google et Discord ;
- la traduction anglaise ; à réviser en 5b (e-mail au responsable à chaque inscription) et en 6a (âges réglables : un âge
  relevé demande une nouvelle version).

- [ ] **Étape 1** : écrire le fichier.
- [ ] **Étape 2** : vérifier par `git diff --no-index` avec chaque fichier de `contenus/` que les documents copiés ne
  diffèrent que par l'en-tête ; commit `docs: ajoute les textes légaux des comptes à relire`.

---

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make format`, puis `make lint` et `make typecheck` verts.
- [ ] `make test-cible T=apps/api/apps/legal`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : aucun écart attendu.
- [ ] `make poids` vert, plafonds inchangés (les trois pages grossissent : un dépassement se signale).
- [ ] Avec le jeton e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/legal.spec.ts"`.
- [ ] Contrôle visuel : captures `legal-{cgu,confidentialite,protection-des-mineurs}-{fr,en}-{375,768,1024,1440,1920}.png`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=15-textes-legaux PLAN=docs/superpowers/plans/comptes/15-textes-legaux.md BASE=origin/feature/comptes` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler, dont la
  liste « À relire par le porteur » à recopier dans la PR.
