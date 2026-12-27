# Contact : objet « référencement » et page préremplie d'un signalement — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le formulaire de contact propose l'objet « Référencer une communauté ou un lieu » (`referencement`), et
`/contact?objet=signalement&page=<chemin du site>` préremplit « Page ou profil concerné », avec ou sans JavaScript.

**Architecture** : `referencement` est un choix de plus de `apps.contact.models.Objet` : la validation, le schéma,
l'e-mail à la fédération, l'accusé, la conservation (12 mois) et le destinataire en découlent ; il faut une migration
des choix, un destinataire de démonstration et les textes. Le paramètre `page` est lu et filtré par la page Next seule
(`page-concernee.ts`), puis donné à `ContactForm` comme valeur de départ du champ. L'API ne change pas sa règle sur
`page_concernee`, texte libre que le visiteur peut modifier.

**Stack** : Django 6.1, DRF, drf-spectacular, pytest, Next.js, Vitest, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 6 « Signaler un lien », § 10
« Contact », § 14 et § 17 « Organisation du travail » ; elle fait autorité). Contact existant :
`docs/superpowers/specs/2026-12-24-2b-federation.md`. Plan de la mission `lieux-communautes`, lot `5-contact` sur 14.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-5-contact` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : `1-liens-externes` fusionné dans la base (il régénère les mêmes fichiers ; un seul lot à la fois).
  Le lot `6-base-api` ne régénère qu'après la fusion de celui-ci.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : ✅ terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Objet `referencement` dans l'API, schéma régénéré · `feature/lieux-communautes-5-contact`
- [x] **Tâche 2** Objet `referencement` dans le formulaire, textes FR et EN
- [x] **Tâche 3** Page concernée préremplie par `?page=`
- [x] **Tâche 4** Tests navigateur et fiche du composant
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/contact/**`
- `apps/api/openapi.yaml` (généré : `make generate` seulement)
- `apps/web/src/api/schema.d.ts` (généré : `make generate` seulement)
- `apps/web/src/api/contact.ts`
- `apps/web/src/api/contact.test.ts`
- `apps/web/src/composants/ContactForm/**`
- `apps/web/src/app/[langue]/(site)/contact/**`
- `apps/web/src/i18n/dictionnaires/contact.*`
- `apps/web/e2e/tests/contact.spec.ts`
- `docs/composants/c-contact-form.md`
- `docs/superpowers/plans/lieux-communautes/5-contact.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/api/apps/{courriel,noyau,legal}/**` (`envoyer_courriel` ; la confidentialité 0.4 est au lot 10)
- `apps/web/src/composants/{Field,Form,Button}/**` (`Field`, `useEnvoi`, `lireValeurs`)
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-contact-form/**` et
  `apps/web/e2e/tests/demo/c-contact-form.spec.ts` : la nouvelle propriété est facultative, rien n'y change
- `apps/web/src/proxy.ts`, `apps/web/e2e/outils/**`, `apps/web/poids/contact.json`
- `docs/superpowers/specs/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM ; données créées par les services ou les
  fabriques (`apps/contact/tests/fabriques.py`). Ne jamais modifier le code de production pour faire passer un test (le
  signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe. Commandes par `make` (et `git`).
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict.
- Fichiers générés jamais modifiés à la main.
- Aucun texte en dur dans un composant client ; FR et EN. Aucune valeur en dur en SCSS (tokens seuls).
- Le formulaire marche sans JavaScript.
- La saisie du visiteur et le paramètre `page` n'entrent dans aucun journal.
- Un test existant adapté doit prouver au moins autant qu'avant.
- En local, seuls les fichiers navigateur touchés ou concernés sont joués ; la suite complète est laissée à la CI.

## Points de revue

1. **Objet de bout en bout** : modèle, migration, validation, schéma, type TypeScript, liste du formulaire, deux
   langues, e-mail à la fédération, accusé, purge à 12 mois, destinataire de démonstration.
2. **`page`** : accepté seulement avec `objet=signalement`, chemin interne, 300 caractères au plus ; sinon champ vide,
   sans message d'erreur.
3. **Aucun reflet** : la valeur n'apparaît que dans `value` du champ `page_concernee` : ni lien, ni titre, ni
   métadonnée, ni canonique.
4. **La saisie prime** : après un refus, le champ garde ce que le visiteur a laissé, même vidé, avec et sans
   JavaScript.
5. **Signalement inchangé** : la fédération ne reçoit toujours que la référence et la date, page préremplie comprise.
6. **Contrôle visuel** à 375, 768, 1024, 1440 et 1920 px, FR et EN : le libellé long du nouvel objet ne fait rien
   déborder.

---

### Tâche 1 : objet `referencement` dans l'API, schéma régénéré

**Fichiers :**
- Créer : `apps/api/apps/contact/migrations/0002_objet_referencement.py`
- Modifier : `apps/api/apps/contact/models.py`, `apps/api/apps/contact/demo.py`, `apps/web/src/api/contact.ts`
- Générés : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts`
- Test : `apps/api/apps/contact/tests/{test_validation,test_courriels,test_purge,test_api_messages,test_demo,test_schema}.py`,
  `apps/web/src/api/contact.test.ts`

**Interfaces :**
- Consomme : `valider(donnees) -> Saisie`, `adresse_de_l_objet(objet: str) -> str`, `purger(maintenant) -> int`,
  `regler_destinataire(objet: str, courriel: str) -> Destinataire`.
- Produit : `Objet.REFERENCEMENT = "referencement", "Référencer une communauté ou un lieu"`, placé entre `TOURNOI` et
  `SIGNALEMENT` (ordre repris par le schéma et le formulaire) ; `Envoi['objet']` de `contact.ts` avec
  `'referencement'` au même rang ; destinataire de démonstration `referencement@fbse.test`.

- [ ] **Étape 1** : écrire les tests.
  - `test_validation.py`, `test_un_referencement_n_a_ni_media_ni_page` : avec
    `saisie(objet="referencement", media="Journal", page_concernee="/communautes/x")`, `valider` rend
    `objet == "referencement"`, `media == ""`, `page_concernee == ""`.
  - `test_courriels.py`, `test_un_referencement_part_a_son_destinataire` (fixture `expedier`, après
    `regler_destinataire("referencement", "referencement@fbse.test")`) : `federation.to` vaut cette seule adresse,
    `federation.subject == f"[Contact] Référencer une communauté ou un lieu — {recu.reference}"`, le corps contient
    `"Objet : Référencer une communauté ou un lieu"` et le texte du message, `federation.reply_to` vaut l'auteur,
    `accuse.to` aussi.
  - `test_purge.py` : deux cas de plus dans `test_la_purge_respecte_les_deux_durees` :
    `("referencement", IL_Y_A_UN_AN + UNE_SECONDE, False)` et `("referencement", IL_Y_A_UN_AN, True)`.
  - `test_api_messages.py`, `test_un_referencement_est_recu` : `poster(client, objet="referencement")` répond 201 et
    `Message.objects.get().objet == "referencement"`.
  - `test_demo.py` : 7 destinataires (au lieu de 6), et
    `adresse_de_l_objet("referencement") == "referencement@fbse.test"`. L'égalité sur `Objet.values` reste.
  - `test_schema.py` : `OBJETS` gagne `"referencement"` avant `"signalement"`.
  - `contact.test.ts`, `relaie un référencement` : `envoyerMessage` avec `objet: 'referencement'` contre la fausse API
    (201) : corps reçu `objet === 'referencement'`, résultat `{ etat: 'envoye', reference }`.
- [ ] **Étape 2** : voir l'échec (`make test-cible T="apps/api/apps/contact"` ; `make typecheck` refuse
  `'referencement'` dans `contact.test.ts`).
- [ ] **Étape 3** : ajouter le choix au modèle, la ligne
  `"referencement": "referencement@fbse.test"` à `DESTINATAIRES`, et écrire la migration à la main (aucune cible `make`
  ne la génère) : `dependencies = [("contact", "0001_initial")]`, deux `migrations.AlterField` sur
  `destinataire.objet` (`blank=True, max_length=20, unique=True`) et `message.objet` (`max_length=20`), avec la liste
  complète des sept choix et libellés. Aucun changement à `validation.py`, `services.py`, `courriels.py`,
  `serializers.py` : ils suivent `Objet`.
- [ ] **Étape 4** : `make generate`, puis ajouter `'referencement'` à l'union `Envoi['objet']`. Le diff des fichiers
  générés ne porte que sur l'énumération de `objet` ; tout autre écart se signale.
- [ ] **Étape 5** : `make test-cible T="apps/api/apps/contact apps/web/src/api"`, `make migrations-check`,
  `make check-generated`, `make typecheck` verts ; cocher ; commit
  (`feat(contact): ajoute l'objet référencement à l'API`).

---

### Tâche 2 : objet `referencement` dans le formulaire, textes FR et EN

**Fichiers :**
- Modifier : `apps/web/src/composants/ContactForm/etat.ts`, `apps/web/src/i18n/dictionnaires/contact.fr.ts`,
  `apps/web/src/i18n/dictionnaires/contact.en.ts`
- Test : `apps/web/src/composants/ContactForm/ContactForm.test.tsx`,
  `apps/web/src/app/[langue]/(site)/contact/page.test.tsx`

**Interfaces :**
- Consomme : `Envoi['objet']` (tâche 1), `textesContactForm(langue)`.
- Produit : `OBJETS = ['general', 'presse', 'partenariat', 'affiliation', 'tournoi', 'referencement', 'signalement']` ;
  `textes.objets.referencement` : « Référencer une communauté ou un lieu » / « List a community or venue ».

- [ ] **Étape 1** : écrire les tests.
  - `ContactForm.test.tsx` : renommer « affiche les six objets… » en « affiche les sept objets… » ; ajouter
    `propose le référencement dans les deux langues (%s)` (`fr`, `en`) : avec `objet: 'referencement'`, l'option
    sélectionnée a la valeur `referencement` et le libellé ci-dessus, et `data-objet` vaut `referencement`.
  - `page.test.tsx`, `préremplit l’objet depuis ?objet=referencement` : `objetChoisi(html) === 'referencement'` et le
    HTML contient `<option value="referencement" selected="">Référencer une communauté ou un lieu</option>`.
- [ ] **Étape 2** : les voir échouer, puis ajouter la valeur à `OBJETS` et les deux libellés. `page.tsx` et
  `relayer.ts` ne changent pas pour cet objet.
- [ ] **Étape 3** :
  `make test-cible T="apps/web/src/composants/ContactForm apps/web/src/app/[langue]/(site)/contact"` et
  `make typecheck` verts ; cocher ; commit (`feat(contact): propose le référencement dans le formulaire`).

Aucun style à ajouter : les champs propres à la presse et au signalement sont déjà masqués pour tout autre objet
(`contact-form.scss`).

---

### Tâche 3 : page concernée préremplie par `?page=`

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(site)/contact/page-concernee.ts`,
  `apps/web/src/app/[langue]/(site)/contact/page-concernee.test.ts`
- Modifier : `apps/web/src/app/[langue]/(site)/contact/page.tsx`,
  `apps/web/src/composants/ContactForm/ContactForm.tsx`
- Test : les deux ci-dessous et `ContactForm.test.tsx`, `page.test.tsx`

**Interfaces :**
- Consomme : `Objet` (`ContactForm/etat.ts`), `searchParams` de la page, `etat.valeurs.page_concernee`.
- Produit :

```ts
// page-concernee.ts
/** Valeur de départ de « Page ou profil concerné » : un chemin du site, pour un signalement seulement. */
export function pageConcernee(objet: Objet, page: string | string[] | undefined): string | undefined;

// ContactForm : propriété facultative
pageInitiale?: string;
```

Règle, dans cet ordre : `objet === 'signalement'` ; une chaîne (un paramètre répété est ignoré) ; 300 caractères au
plus, **avant** toute expression régulière ; puis `/^\/(?!\/)[^\\\s\p{C}]*$/u`. La barre inverse, les blancs et les
caractères de contrôle sont refusés parce qu'un navigateur peut les lire comme un autre site. Sinon `undefined`. La
valeur est rendue telle quelle, sans décodage ni réécriture, et `?requête` ou `#ancre` d'un chemin sont permis.

- [ ] **Étape 1** : écrire les tests.
  - `page-concernee.test.ts` :
    - `garde un chemin du site` (`test.each`) : `'/'`, `'/communautes/tekken-cotonou'`,
      `'/en/communautes/tekken-cotonou'`, `'/j/pseudo?x=1#a'`, `'/' + 'a'.repeat(299)` : rendus à l'identique.
    - `ignore le reste` (`test.each`) : `undefined`, `''`, `'communautes/x'`, `'https://exemple.test/x'`,
      `'//exemple.test'`, `'/\\exemple.test'`, `'javascript:alert(1)'`, `'/a b'`, `'/\t/exemple.test'`, `'/a\n'`,
      `'/a\u0000'`, `'/a\u200b'`, `'/' + 'a'.repeat(300)`, `['/a', '/b']` : `undefined`.
    - `seulement pour un signalement` (`test.each` sur `OBJETS` sauf `signalement`) : `undefined`.
  - `ContactForm.test.tsx` (`formulaire()` accepte `pageInitiale`) :
    - `préremplit la page concernée` : `champ('page_concernee').value === '/communautes/x'`, champ modifiable (ni
      `disabled` ni `readonly`).
    - `après un refus, la saisie prime sur la page préremplie` (`test.each` : `'fbse.bj/j/autre'` et `''`) : action qui
      refuse avec cette valeur dans `valeurs.page_concernee` ; après `envoyer()`, le champ vaut cette valeur, pas
      `pageInitiale`.
  - `page.test.tsx`, avec un lecteur
    `champPage = (html) => /<input[^>]*name="page_concernee"[^>]*>/.exec(html)![0]` :
    - `préremplit la page d’un signalement (%s)` (`fr`, `en`) : avec
      `{ objet: 'signalement', page: '/communautes/tekken-cotonou' }`, `champPage(html)` contient
      `value="/communautes/tekken-cotonou"` et le chemin n'apparaît qu'**une** fois dans tout le HTML.
    - `ignore la page hors signalement ou hors du site (%j)` : `{ page: '/marqueur' }`,
      `{ objet: 'presse', page: '/marqueur' }`, `{ objet: 'signalement', page: 'https://exemple.test/marqueur' }`,
      `{ objet: 'signalement', page: '//exemple.test/marqueur' }`,
      `{ objet: 'signalement', page: ['/marqueur', '/marqueur'] }` : `champPage` sans `value=`, et `marqueur` absent de
      tout le HTML.
    - `la page reçue est échappée` : `page: '/a"><b>'` : le HTML contient `value="/a&quot;&gt;&lt;b&gt;"` (après le
      remplacement de `&amp;` fait par `rendre`) et pas `<b>`.
    - `canonique sans ?objet` : ajouter `page` aux paramètres ; canonique inchangée.
- [ ] **Étape 2** : les voir échouer.
- [ ] **Étape 3** : implémenter. Dans `page.tsx`,
  `const { objet, page } = await searchParams;` puis `pageInitiale={pageConcernee(objetInitial, page)}`. Dans
  `ContactForm`, le champ reçoit `valeur={valeur('page_concernee') ?? pageInitiale}` après `{...commun(…)}` : `??`
  garde une saisie vidée. `relayer.ts`, `actions.ts` et `generateMetadata` ne changent pas (sans JavaScript, l'action
  est postée à l'adresse de la page, et l'état rendu fait foi).
- [ ] **Étape 4** :
  `make test-cible T="apps/web/src/composants/ContactForm apps/web/src/app/[langue]/(site)/contact"` et
  `make typecheck` verts ; cocher ; commit (`feat(contact): préremplit la page concernée d'un signalement`).

---

### Tâche 4 : tests navigateur et fiche du composant

**Fichiers :**
- Modifier : `apps/web/e2e/tests/contact.spec.ts`, `docs/composants/c-contact-form.md`

**Interfaces :**
- Consomme : `ouvrir`, `saisir`, `envoyer`, `reference`, `emails`, `resume`, `visiteur`, `changerIp` du fichier.
- Produit : rien pour les tâches suivantes.

- [ ] **Étape 1** : ajouter les tests. Ceux qui envoient vont dans `describe('envois, sans Caddy')`, dans la boucle
  « avec / sans JavaScript » (adresse IP et e-mail neufs à chaque test).
  - `un référencement part à sa boîte, avec son message` : ouvrir `/contact?objet=referencement` ; `#champ-objet` vaut
    `referencement` ; saisir, envoyer ; `federation.a` vaut `['referencement@fbse.test']`, son contenu contient
    « Référencer une communauté ou un lieu » et le message, `repondreA` vaut l'auteur.
  - `« Signaler un lien » : la page est préremplie, la saisie prime après une erreur` : ouvrir
    `/contact?objet=signalement&page=/communautes/essai-fictif` ; le champ vaut `/communautes/essai-fictif` ; le
    remplacer par `/communautes/corrige`, saisir sans cocher l'accord, envoyer : résumé des erreurs, champ toujours à
    `/communautes/corrige` ; le vider, renvoyer : il reste vide ; cocher, envoyer : référence, et l'e-mail à la
    fédération ne contient ni `essai-fictif` ni `corrige`.
  - Hors envois, `une page externe ou un autre objet est ignoré` : pour `page=https://exemple.test/x`,
    `page=//exemple.test/x` et `?objet=presse&page=/communautes/x`, `#champ-page_concernee` est vide et
    `a[href*="exemple.test"]` a zéro occurrence.
  - Hors envois, `page préremplie en anglais` : `/en/contact?objet=signalement&page=/en/communautes/essai-fictif` ; le
    champ a cette valeur (le proxy garde les paramètres sous les deux langues).
  - `référencement et page préremplie : accessibles, sans débordement (%s)` (`fr`, `en`), pour les deux adresses :
    `verifierAccessibilite(page)`, débordement horizontal nul, capture
    `resultats/captures/contact-{referencement|signalement}-{langue}-${info.project.name}.png` avec
    `style: 'nextjs-portal { display: none }'`.
- [ ] **Étape 2** : avec la pile du lot (`make up`) et `make e2e-fixtures`, puis le jeton e2e :
  `make e2e ARGS="tests/contact.spec.ts"`. Le code existe déjà : si un test échoue, corriger le code du lot ou le test
  selon la cause, jamais par attente fixe.
- [ ] **Étape 3** : regarder les captures aux cinq largeurs.
- [ ] **Étape 4** : fiche `c-contact-form.md` : ajouter l'objet de référencement, la propriété `pageInitiale`
  (valeur de départ, la saisie prime ; filtrée par la page, `contact/page-concernee.ts`) dans l'exemple et le texte ;
  compléter « Champs ».
- [ ] **Étape 5** : cocher ; commit (`test(contact): couvre le référencement et la page préremplie`).

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/contact apps/web/src/api apps/web/src/composants/ContactForm apps/web/src/app/[langue]/(site)/contact"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié (pas en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check`.
- [ ] `make e2e-fixtures`, puis avec le jeton e2e du superviseur : `make e2e ARGS="tests/contact.spec.ts"` et
  `make e2e ARGS="tests/demo/c-contact-form.spec.ts"` (inchangé, doit rester vert).
- [ ] `make poids` : page contact sous son plafond.
- [ ] Contrôle visuel du formulaire à 375, 768, 1024, 1440 et 1920 px, FR et EN.
- [ ] Périmètre :
  `make devteam-perimetre LOT=5-contact PLAN=docs/superpowers/plans/lieux-communautes/5-contact.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la
  faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
