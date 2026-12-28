# Lot 5 — Page de l'accord parental — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : `/accord/<jeton>` permet à un responsable légal, sans compte, de comprendre, d'accepter ou de refuser,
puis de retirer son accord, en français et en anglais, sans JavaScript, en 30 Ko tout compris.

**Architecture** : Caddy envoie `/accord/*` à Django (`/api/v1/accords/<jeton>`, vue Django simple, hors schéma OpenAPI).
`apps/noyau/pages.py` fournit une page légère réutilisable (5b) : gabarit autonome, styles en ligne produits depuis
`_tokens.scss` par `scripts/styles-pages.py`, en-têtes de sécurité, contrôle CSRF. `apps/accords/pages.py` ne porte que
l'affichage et la saisie : toute règle reste dans les services du lot 2.

**Stack** : Django 6.1 (moteur de gabarits), Python 3.14 (script), bats, Caddy, pytest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-5a-comptes.md` (§ 6, § 10, § 16 « Organisation du travail » ; elle fait
autorité). Plan de la mission `comptes`, lot `5-page-accord` sur 16.

## Exécution

- **Mission** : `comptes` · **Issue** : à compléter au lancement
- **Branche** : `feature/comptes-5-page-accord` · **Base** : `feature/comptes` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-reclamations`.
- Toutes les commandes `make` se lancent dans le worktree du lot. Un commit par tâche (automatisé, sinon sur demande) :
  une ligne, Conventional Commits en français, sans numéro d'issue ni trailer, **jamais de co-auteur IA**. Jamais de
  commit sur `develop`, `main` ou `feature/comptes`, ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Styles tirés des tokens, vérifiés en CI · `feature/comptes-5-page-accord`
- [ ] **Tâche 2** La page légère de `noyau`
- [ ] **Tâche 3** La page de l'accord : lecture, textes, aperçu
- [ ] **Tâche 4** Accepter, refuser, retirer
- [ ] **Tâche 5** Route du proxy, bout en bout, poids
- [ ] **Tâche 6** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter l'étape, les
fichiers touchés et la suite dans `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Attend le lot 3 (Caddyfile). `consulter`, `donner`, `refuser` et `retirer` : signatures du lot 2.
- `make/standard.mk` : ajouté pour la cible qui régénère la feuille de style. Les tokens ajoutés par le lot 10 ne changent pas ceux lus ici.
- Les parcours lus dans Mailpit sont au lot 16. `/accord/apercu` n'existe qu'en local.

## Fichiers du lot (exclusifs)

- `apps/api/apps/accords/pages.py` [nouveau]
- `apps/api/apps/accords/urls.py`
- `apps/api/apps/accords/templates/**` [nouveau]
- `apps/api/apps/accords/tests/test_pages*.py` [nouveau]
- `apps/api/apps/noyau/pages.py` [nouveau]
- `apps/api/apps/noyau/templates/**` [nouveau]
- `apps/api/apps/noyau/tests/test_pages*.py` [nouveau]
- `docker/Caddyfile` (après le lot 3)
- `scripts/**` (style des pages légères et poids)
- `apps/web/e2e/tests/accord.spec.ts` [nouveau]
- `apps/web/poids/accord.json` [nouveau]
- `docs/superpowers/plans/comptes/5-page-accord.md` (ce plan : Avancement)
- `make/standard.mk`

## Fichiers en lecture seule

- `apps/web/src/**` (dont `styles/abstracts/_tokens.scss`, au lot 10), `apps/web/e2e/outils/**`
- `apps/api/config/**`, `apps/api/apps/accords/` hors les fichiers ci-dessus (lot 2), `apps/api/apps/comptes/**`,
  `apps/api/apps/noyau/{jetons,limites,visiteur,traduction}.py`
- `make/**`, `compose*.yml`, `.github/**`, `scripts/poids-plafonds.json` (dans le glob, mais **aucun plafond ni type ne
  change** sans l'accord du porteur)

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Rien de ceci n'est codé ; lire le code des lots 1 et 2 et les « Arbitrages reçus » de leurs plans.

- `apps.accords.services.consulter(jeton: str) -> Accord | None` : lecture **sans consommer** (absente du contrat du § 16).
  `etat == "attendu"` : lien de demande ; `etat == "donne"` : lien personnel ; `None` : inconnu, expiré, consommé,
  refusé, retiré, ou accord devenu sans objet (18 ans).
- `services.donner(jeton, *, prenom, nom, lien)` : consomme de façon atomique, envoie la preuve avec le lien personnel ;
  échec (jeton déjà pris) signalé par un retour faux ou `None`.
- `services.refuser(jeton)` : idem ; supprime le compte et les deux adresses (§ 6).
- `services.retirer(jeton)` : idem, avec le lien personnel ; effet immédiat (cas, caches, `accord_change`).
- Qui fixe `Accord.version` : le service (lu en base). La page n'écrit aucun numéro de version.
- Valeurs de `Accord.lien` (`parent`, `tuteur`, `autre`) et longueurs de `prenom`, `nom`.
- `Accord.utilisateur.joueur.pseudo` et `Utilisateur.langue` (`fr`, `en`).
- Le lien des e-mails du lot 2 est `SITE_URL/accord/<jeton>` ; durées : demande 14 jours, lien personnel valable tant
  que l'accord peut être retiré.
- Fabriques de compte et d'accord des lots 1 et 2.

Si `consulter` manque, ou si les services ne prennent pas un jeton : **s'arrêter et le signaler**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; fabriques pour les données ; e-mails lus
  dans la boîte de test de Django. Ne jamais modifier le code de production pour faire passer un test. 100 % du code
  modifié. Ni `retry` ni attente fixe. Commandes par `make`.
- **Aucun JavaScript**, aucune police ni image chargée, aucun admin Django. Aucune valeur de style écrite à la main.
- **Un `GET` (ou `HEAD`) n'écrit rien** : des messageries ouvrent les liens d'avance.
- La page ne montre que le **pseudo** : ni nom, âge, date de naissance, département, ni adresse e-mail (mineur ou
  responsable). Rien de tout cela dans `<head>`.
- Le jeton n'entre ni dans un journal, ni dans le `Referer`, ni dans un lien ou une métadonnée de la page.
- FR et EN : mêmes clés ; mise en page tenant 30 % de texte en plus.

## Points de revue

1. **Lien consommé par un aperçu** : `GET` répétés, puis l'accord fonctionne encore.
2. **`Referrer-Policy: strict-origin`**, ni `same-origin` (le jeton partirait vers `/confidentialite`) ni `no-referrer`
   (le navigateur envoie alors `Origin: null` et Django refuse le `POST`). Seul un vrai navigateur le prouve.
3. **Journaux** : `runserver`, `django.request`, `django.security.csrf` et les erreurs de Caddy écrivent l'adresse.
4. Touche Entrée ou double clic : jamais un accord par défaut ; deux envois, un seul effet.
5. Lien mort : même page pour inconnu, expiré, déjà utilisé, refusé, retiré ; aucun pseudo.
6. Aperçu (`apercu`) : absent en production, n'écrit rien, ne montre aucune donnée réelle.
7. CSP : l'empreinte correspond au style servi, sinon la page s'affiche nue sans qu'aucun test d'API le voie.
8. Un pseudo est échappé.

Pour toute UI : un test de bout en bout **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

Critères du § 13 couverts (part de la page) : liens d'accord à usage unique et expiration ; accord avec et sans
JavaScript ; aucune donnée de compte dans un cache partagé ; français et anglais ; `make poids` ; WCAG 2.1 AA.

---

### Tâche 1 : styles tirés des tokens

**Fichiers :**
- Créer : `scripts/styles-pages.py`, `scripts/styles-pages.css` (gabarit),
  `apps/api/apps/noyau/templates/noyau/page_legere.css` (généré, versionné, en-tête « ne pas modifier »)
- Test : `scripts/tests/styles-pages.bats`

**Interfaces :**
- Consomme : `apps/web/src/styles/abstracts/_tokens.scss` (lecture).
- Produit : `python3 scripts/styles-pages.py --ecrire | --verifier [--tokens F --gabarit F --sortie F]` ; sorties : 0 à
  jour ou écrit, 1 périmé (diff affiché et commande à lancer), 2 token inconnu ou illisible.
- Gabarit : CSS ordinaire avec `{color-ink}`, `{space.4}`, `{type.body.mobile}`, `{breakpoint.md}`. Le script lit les
  `$nom: …;` (sur plusieurs lignes), les cartes `$space`, `$type-scale`, `$breakpoints`, résout les références
  (`$focus-ring` cite `$color-ink`), retire les commentaires.
- Tokens employés, tous existants (aucun à demander au lot 10) : `color-ink`, `-ink-2`, `-ink-3`, `-field-border`,
  `-action-hover`, `-line`, `-surface`, `-surface-alt`, `-red-text`, `-red-tint`, `-green-text`, `-green-tint`,
  `font-text`, `font-display`, `weight-*`, `space`, `type-scale` (h1, h3, body, label, field, button), `radius-button`,
  `radius-card`, `focus-ring`, `control-lg`, `tap-target`, `reading-width`, `gutter-mobile`, `breakpoints.md`.
- CSS : mobile d'abord, classes BEM `l-page-legere`, `c-carte`, `c-champ`, `c-bouton`, `c-alerte` ; `focus-visible` ; champ à
  16 px ; cases et radios avec zone de `tap-target` ; `overflow-wrap: anywhere` pour le pseudo ; aucune animation.

- [ ] **Étape 1** : bats, à voir échouer : « le CSS versionné est à jour » (`--verifier` sur le dépôt, lancé en CI par
  `make scripts-test`) ; « un token modifié dans une copie : sortie 1 » ; « token inconnu : sortie 2 » ; « référence et
  valeur sur plusieurs lignes résolues » ; « un token ajouté et non employé ne change rien » ; « le gabarit ne contient
  ni couleur `#`, ni `rgb(`, ni longueur en `px` ou `rem` écrite à la main ».
- [ ] **Étape 2** : implémenter ; produire le CSS avec
  `docker run --rm -v "$PWD:/depot" -w /depot fbse-outils python3 scripts/styles-pages.py --ecrire` (après `make outils` ;
  aucune cible `make` dans les globs du lot : le signaler au rapport).
- [ ] **Étape 3** : `make scripts-test` vert ; cocher ; commit.

### Tâche 2 : la page légère

**Fichiers :**
- Créer : `apps/api/apps/noyau/pages.py`, `apps/api/apps/noyau/templates/noyau/page_legere.html`
- Test : `apps/api/apps/noyau/tests/test_pages.py` (`RequestFactory`)

**Interfaces :**
- Consomme : `page_legere.css` (tâche 1).
- Produit :

```python
def page_legere(request: HttpRequest, gabarit: str, contexte: Mapping[str, object], *, statut: int = 200) -> HttpResponse: ...
def csrf_valide(request: HttpRequest) -> bool: ...
def lire_langue_page(request: HttpRequest, defaut: str | None = None) -> Langue: ...   # ?langue, sinon defaut, sinon Accept-Language, sinon fr
def masquer_dans_les_journaux(motif: re.Pattern[str]) -> None: ...                     # idempotente
```

- `settings.TEMPLATES` n'existe pas et `config/` n'est pas au lot : un `django.template.Engine(app_dirs=True)` propre au
  module, échappement automatique actif. `contexte` porte `langue` et `titre` ; `{% csrf_token %}` lit
  `contexte["csrf_token"]` (la vue y met `get_token(request)`, seulement s'il y a un formulaire).
- `page_legere.html` : `<html lang>`, `viewport`, `<meta name="robots" content="noindex, nofollow">`, `<title>`,
  `meta description`, `og:title` et `og:description` **génériques** (ni `og:image`, ni `og:url`, ni canonique),
  `<link rel="icon" href="data:,">` (sinon `/favicon.ico` répond 404 et `make poids` échoue), `<style>` en ligne, sigle
  « FBSE » en texte, `<main>`, bloc `contenu`, lien vers l'autre langue (`?langue=`).
- En-têtes : `Cache-Control: no-store` ; `Referrer-Policy: strict-origin` ; `X-Robots-Tag: noindex, nofollow` ;
  `Content-Language` ; `Content-Security-Policy: default-src 'none'; style-src 'sha256-…'; img-src data:; form-action
  'self'; base-uri 'none'; frame-ancestors 'none'`. L'empreinte se calcule sur le texte exact placé entre les balises.
- `csrf_valide` : `CsrfViewMiddleware(...).process_view(request, None, (), {}) is None`, pour les vues `csrf_exempt` qui
  rendent elles-mêmes un 403 lisible et traduit (celui de Django est une page technique en anglais).

- [ ] **Étape 1** : tests, à voir échouer : `en_tetes_de_securite`, `empreinte_csp_egale_au_style_servi`,
  `aucun_script_ni_ressource_externe`, `langue_parametre_puis_defaut_puis_entete`, `valeur_du_contexte_echappee`,
  `csrf_sans_jeton_refuse_et_avec_jeton_accepte`, `journal_masque_dans_message_et_arguments` (les trois journaux,
  `caplog`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/noyau` vert ; cocher ; commit.

### Tâche 3 : lecture, textes et aperçu

**Fichiers :**
- Créer : `apps/api/apps/accords/pages.py`,
  `apps/api/apps/accords/templates/accords/{repondre,gerer,invalide,resultat}.html`
- Modifier : `apps/api/apps/accords/urls.py` (`accords/<str:jeton>`, nom `page-accord`)
- Test : `apps/api/apps/accords/tests/test_pages.py`

**Interfaces :**
- Consomme : tâche 2 ; `services.consulter`.
- Produit : `page_accord(request, jeton)` : `csrf_exempt`, `GET`, `HEAD`, `POST` ; textes dans
  `TEXTES: dict[Langue, dict[str, str]]` de `pages.py` ; `masquer_dans_les_journaux` appelé à l'import avec
  `/accords?/[^/?\s"]+`. Langue par défaut : celle du compte si le jeton est valide.
- États du `GET` : `attendu` → `repondre.html` (200) ; `donne` → `gerer.html` (200) ; `None` → `invalide.html` (**404**).
- `repondre.html`, dans cet ordre (§ 6), avec un `h1` puis un `h2` par bloc :
  1. ce qui est enregistré (e-mail, date de naissance, pseudo, jeux, résultats ; votre nom, votre lien, votre adresse) ;
  2. ce qui devient public : pseudo, jeux, team, résultats ;
  3. ce qui ne l'est jamais : nom, département, photo, gamertags, date de naissance ;
  4. les tournois : l'accord vaut pour le profil et pour les tournois, vous êtes prévenu à chaque inscription ; **participer
     à un tournoi « Jeunes », ou figurer dans son bracket, ses résultats, son palmarès ou son classement, montre que le
     joueur a moins de 18 ans** ;
  5. la durée : adresse du responsable effacée 30 jours après les 18 ans ; sans réponse 30 jours ou en cas de refus, le
     compte et les deux adresses sont supprimés ;
  6. votre droit de retirer l'accord à tout moment, avec le lien reçu par e-mail ; liens vers `/protection-des-mineurs` et
     `/confidentialite` (préfixe `/en`), mêmes faits que ces textes (lot 15).

  Puis le formulaire (sans `action`, il revient à la même adresse) : prénom, nom (`required`, `autocomplete`), lien (radios
  parent, tuteur, autre), certification (« Je certifie être le responsable légal de ce joueur »), réponse (radios
  accepter / refuser, **aucune présélectionnée**), un seul bouton « Envoyer ma réponse ».
- `gerer.html` : pseudo, date de l'accord (heure du Bénin), ce qu'entraîne le retrait (profil non affiché partout,
  inscriptions à venir annulées), case de confirmation `required`, bouton « Retirer mon accord ».
- `invalide.html` : « Ce lien n'est plus valable. » ; si vous avez déjà répondu, employez le lien reçu par e-mail ; sinon
  demandez au joueur de vous le renvoyer. Aucun pseudo, aucun motif.
- **Aperçu** : avec `settings.LOCAL` seulement, le jeton `apercu` rend `repondre.html` (ou `gerer.html` avec
  `?mode=gerer`) avec un pseudo fictif de 20 caractères et la mention « Aperçu : rien n'est enregistré ». Il sert à
  `make poids` et à l'e2e sans les données du lot 6. Hors local, `apercu` est un jeton comme un autre.

- [ ] **Étape 1** : tests, à voir échouer : `get_demande_200_et_les_six_blocs` (FR puis EN, phrase Jeunes comprise),
  `gets_et_head_repetes_ne_consomment_rien`, `page_ne_porte_que_le_pseudo` (ni e-mails, ni date, ni département),
  `head_sans_pseudo`, `lien_personnel_montre_le_retrait`, `inconnu_expire_consomme_meme_page_404_sans_pseudo`,
  `apercu_local_seulement`, `textes_fr_et_en_memes_cles`, `jeton_absent_des_journaux`, `autre_methode_405`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/accords` vert ; cocher ; commit.

### Tâche 4 : accepter, refuser, retirer

**Fichiers :**
- Modifier : `apps/api/apps/accords/pages.py`, les gabarits
- Test : `apps/api/apps/accords/tests/test_pages_envoi.py` (`Client(enforce_csrf_checks=True)`)

**Interfaces :**
- Consomme : `services.{consulter,donner,refuser,retirer}`, `csrf_valide`.
- Produit : ordre du `POST` : CSRF (403, `invalide.html` avec « La page a expiré, rouvrez le lien ») → `consulter` (404) →
  validation → service → `resultat.html` en 200 (`donne`, `refuse`, `retire`), sans redirection.
- Le champ envoyé doit correspondre à l'état : un envoi de réponse sur un accord `donne`, ou de retrait sur un accord
  `attendu`, n'appelle aucun service et réaffiche la page.
- Saisie invalide : **422**, résumé d'erreurs en tête (`role="alert"`, liens vers les champs), `aria-invalid` et
  `aria-describedby`, saisie conservée, `<title>` préfixé « Erreur ». Les quatre champs et la réponse sont exigés pour
  accepter comme pour refuser (§ 6).
- Service qui rend faux (second envoi, course) : `invalide.html` (404).
- Résultats : « Accord enregistré, une preuve arrive par e-mail avec votre lien personnel » ; « Refus enregistré, le compte
  est supprimé » ; « Accord retiré ». Aperçu : mêmes validations et pages, **aucun appel de service**.

- [ ] **Étape 1** : tests, à voir échouer : `accepter_donne_l_accord_et_envoie_la_preuve`,
  `refuser_supprime_le_compte`, `retirer_rend_le_profil_non_affichable`, `second_envoi_un_seul_effet`,
  `lien_de_demande_ne_retire_pas_et_lien_personnel_ne_repond_pas`, `chaque_champ_manquant_422_et_saisie_conservee`,
  `sans_reponse_choisie_rien_n_est_fait`, `lien_hors_liste_422`, `sans_csrf_403_et_rien_ne_change`,
  `jeton_d_un_compte_sans_effet_sur_un_autre`, `apercu_post_n_ecrit_rien`, le tout en FR et en EN pour les messages.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/accords` vert ; cocher ; commit.

### Tâche 5 : proxy, bout en bout et poids

**Fichiers :**
- Modifier : `docker/Caddyfile`
- Créer : `apps/web/e2e/tests/accord.spec.ts`, `apps/web/poids/accord.json`

**Interfaces :**
- Produit, avant le `handle` final, sans toucher aux règles du lot 3 :

```
handle_path /accord/* {
	rewrite * /api/v1/accords{path}
	encode gzip
	reverse_proxy api:8000
}
```

  et dans les options globales un filtre du journal par défaut qui remplace le segment qui suit `/accord/` ou
  `/api/v1/accords/` dans `request>uri` (`log default { format filter { … regexp } }`).
- `accord.json` : `{ "chemin": "/accord/apercu", "type": "inscription-qr" }` : type existant, 0 Ko de JavaScript, 0 Ko de
  police, 30 Ko au total. `scripts/poids*` ne change pas : la mesure lit ce fichier, sa pile est en local et passe par le
  `Caddyfile`. Polices : les piles des tokens retombent sur les polices du téléphone, aucune n'est déclarée.

- [ ] **Étape 1** : e2e, à voir échouer (toutes les largeurs, FR et EN, `javaScriptEnabled: false`) : page 200 et
  en-têtes ; `verifierAccessibilite` sur demande, retrait, erreur et lien mort ; aucun débordement ; aucune balise
  `script` et une seule requête ; style appliqué (fond du bouton = encre, preuve de la CSP) ; **envoi réel du formulaire
  d'aperçu** accepté (cookie CSRF et `Origin` à travers Caddy) ; `Referer` absent du jeton en suivant le lien de
  confidentialité ; Entrée dans un champ avec la seule certification cochée n'accepte rien ; parcours au clavier ; jeton
  inconnu 404 ; captures `resultats/captures/accord-…`.
- [ ] **Étape 2** : implémenter ; `make up`, `make e2e-fixtures`, `make e2e ARGS="tests/accord.spec.ts"`.
- [ ] **Étape 3** : `make poids` vert (noter la valeur) ; contrôle visuel des captures aux cinq largeurs ; arrêter `api`,
  demander `/accord/essai-journal`, vérifier que `docker compose logs proxy` ne contient pas `essai-journal`, relancer ;
  cocher ; commit.

### Tâche 6 : vérification du lot

**Fichiers :** aucun nouveau (corrections dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/accords apps/api/apps/noyau"` et `make scripts-test`.
- [ ] `make coverage-diff BASE=feature/comptes` : 100 % du code modifié.
- [ ] `make check-generated` (aucun fichier généré ne change) et `make migrations-check` (sans objet).
- [ ] `make e2e` avec le jeton e2e du superviseur, puis `make poids`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=5-page-accord PLAN=docs/superpowers/plans/comptes/5-page-accord.md BASE=origin/feature/comptes` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut`, tâches, commits, commandes et résultats ; signaler : parcours complet avec un vrai lien et
  Mailpit à faire au lot 16 ; cible `make` manquante pour régénérer le CSS ; en production (mission 8),
  `CSRF_TRUSTED_ORIGINS` ou `SECURE_PROXY_SSL_HEADER`, et masquage des jetons dans les journaux du serveur retenu.
