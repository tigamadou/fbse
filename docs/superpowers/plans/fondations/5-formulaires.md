# Lot 5 : formulaires (`c-field`, `c-form`) — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-field` (tous les types du § 5) et `c-form` (résumé des erreurs, succès, saisie conservée), leurs
démonstrations FR / EN et leurs fiches.

**Architecture** : `Field` est un composant sans état, utilisable côté serveur comme dans un composant client. `Form` est
un composant client autour de `useActionState` : il reçoit une action serveur et rend les champs par une fonction qui lui
donne valeur et erreur. La démonstration valide dans une action serveur, sans API et sans rien enregistrer.

**Stack** : Next.js 16 (App Router, actions serveur), React 19, SCSS natif BEM, Vitest, Testing Library, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-23-1-fondations.md` (§ 13 « Organisation du travail » ; elle fait autorité).
Plan de la mission `fondations`, lot 5 sur 11.

## Exécution

- **Mission** : `fondations` · **Issue** : à créer
- **Branche** : `feature/fondations-5-formulaires` · **Base** : `feature/fondations` · **Profil** : web
- **Dépendances** : `1-socle` (lot qui doit être fusionné dans la base avant de démarrer).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, au format
  Conventional Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon,
  aucun commit sans demande explicite. Jamais de commit sur `feature/fondations`, `develop` ou `main`, jamais de
  `--force`, jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 5

- [x] **Tâche 1** Dictionnaire et état de formulaire · `feature/fondations-5-formulaires`
- [x] **Tâche 2** `Field` : saisies d'une ligne, aide, erreur
- [x] **Tâche 3** `Field` : liste, case, radios, interrupteur, fichier, zone de texte à compteur
- [x] **Tâche 4** `Form` : résumé, focus, saisie conservée, succès
- [ ] **Tâche 5** Démonstration `c-field` et fiche
- [ ] **Tâche 6** Démonstration `c-form` avec action serveur et fiche
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/Field/**` [nouveau]
- `apps/web/src/composants/Form/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-field/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-form/**` [nouveau]
- `apps/web/e2e/tests/demo/c-field.spec.ts` [nouveau]
- `apps/web/e2e/tests/demo/c-form.spec.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/formulaires.*` [nouveau]
- `docs/composants/c-field.md` [nouveau]
- `docs/composants/c-form.md` [nouveau]
- `docs/superpowers/plans/fondations/5-formulaires.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier ce que produit `1-socle` et que ce lot consomme :

- `apps/web/src/i18n/{langues,dictionnaire}.ts` : `Langue`, `estLangue`, `Traduction<T>`, `choisir`
- `apps/web/src/config/site.ts` : `estProduction()`
- `apps/web/src/composants/Button/Button.tsx` : `Button` (`variante`, `taille`, `pleineLargeur`, `enCours`, `href`)
- `apps/web/src/composants/Demo/**` : `PageDemo({ titre, langue, children })`, `Exemple({ titre, sombre?, children })`
- `apps/web/e2e/outils/{demo,accessibilite}.ts` : `verifierDemo(page, info, 'c-x')`
- `apps/web/src/styles/**`, `apps/web/next.config.ts`, `apps/web/package.json`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord et vu en échec ; aucun mock de la base ni de l'ORM ; 100 % du code modifié couvert ; pas de
  `retry` ni d'attente fixe ; ne jamais changer le code de production pour faire passer un mauvais test.
- Commandes par `make` seulement. Profil web : pas d'API, donc pas de `make e2e-fixtures`.
- Aucune bibliothèque ajoutée. SCSS : `@use 'abstracts' as *;`, BEM, mobile d'abord ; aucune couleur ni taille en dur.
  Hauteur d'un champ : `$control-lg` (48 px) ; bordure : `$color-field-border` ; ligne tactile : `$tap-target`. Les autres dimensions se composent avec `sp()`. Token absent : s'arrêter.
- Aucun texte en dur : les composants reçoivent leurs libellés en propriétés ; `Form` et `Field` n'importent aucun
  dictionnaire.
- Un test de composant client commence par `// @vitest-environment jsdom`. Rendu serveur testé avec
  `renderToStaticMarkup` (voir `EtatApi.test.tsx`).
- Avant la tâche 1 : lire `_tokens.scss` après le socle (nom du token « bordure de champ », `#8A8A8A`, et de ses
  voisins) et la démonstration de `c-button` (forme d'une page de démonstration : paramètres, métadonnées, porte de
  production).

## Points de revue

1. § 11 « Formulaire de démonstration » : envoi refusé, focus sur le résumé, saisie conservée, puis envoi accepté,
   **avec et sans JavaScript** (tâche 6).
2. § 11 pour `c-field` et `c-form` : page de démonstration, fiche, tous les états ; aucune erreur axe WCAG 2.1 A et AA
   ni débordement aux cinq largeurs, FR et EN ; aucune animation si mouvement réduit.
3. Le mot de passe et le fichier ne reviennent jamais : ni dans l'état, ni dans le HTML renvoyé.
4. Rien n'est enregistré : l'action n'appelle ni API, ni stockage, n'écrit ni fichier ni journal.
5. Contrôle visuel des captures à 375, 768, 1024, 1440 et 1920 px, comparées au formulaire de
   `design/source/Partenaires et Contact.dc.html` (écrans 28a, 28b) et à l'interrupteur de `Admin Parametres.dc.html`
   (`.sw`), sous les réserves du § 3 (bordure `#8A8A8A`, titres et boutons en Rajdhani).

---

### Tâche 1 : dictionnaire et état de formulaire

**Fichiers :**
- Créer : `apps/web/src/i18n/dictionnaires/formulaires.fr.ts`, `formulaires.en.ts`, `apps/web/src/composants/Form/etat.ts`
- Test : `apps/web/src/composants/Form/etat.test.ts`

**Interfaces :**
- Consomme : `Traduction<T>`.
- Produit (module pur, importable côté serveur et client) :

```ts
export type ErreurChamp = { champ: string; message: string };   // champ = `nom` du Field
export type EtatFormulaire = { statut: 'initial' | 'refuse' | 'accepte'; envoi: number;
  erreurs: ErreurChamp[]; valeurs: Record<string, string> };
export const ETAT_INITIAL: EtatFormulaire;                        // initial, 0, [], {}
export function lireValeurs(donnees: FormData, conservables: readonly string[]): Record<string, string>;
export function refuser(precedent: EtatFormulaire, erreurs: ErreurChamp[], valeurs: Record<string, string>): EtatFormulaire;
export function accepter(precedent: EtatFormulaire): EtatFormulaire;   // erreurs [] et valeurs {}
```

Règles de `lireValeurs` : liste blanche (seuls les noms de `conservables` sortent ; les mots de passe n'y figurent
jamais) ; un nom absent de `donnees` (case décochée) vaut `''` et non `undefined`, pour qu'un défaut `?? 'on'` ne la
recoche pas ; une valeur `File` vaut `''` ; `\r\n` devient `\n` (sinon le serveur compte plus de caractères que
`maxLength` dans le navigateur). `refuser` et `accepter` incrémentent `envoi`.

Dictionnaire (`export default`, l'anglais typé `Traduction<typeof fr>`) : sections `champ` (`obligatoire`,
`facultatif`), `formulaire` (`titreResume` « Corrigez les champs suivants » / « Please fix the following fields »,
`titreSucces` « Message envoyé » / « Message sent », `texteSucces`, `nouveau` « Nouveau message » / « New message »,
`envoyer` « Envoyer le message » / « Send message »), `erreurs` (une clé par règle de la tâche 6 ; reprendre la
maquette : « Indiquez votre nom », « Adresse email invalide », « 20 caractères minimum », « Votre accord est
nécessaire »), `demo` (titres, libellés, aides, options). Les tâches 5 et 6 complètent `demo`.

- [ ] **Étape 1** : tests, vus en échec : `un nom hors liste n'est pas conservé` (un champ `motDePasse` posté ne figure
  pas dans le résultat) ; `une case décochée vaut une chaîne vide` ; `un fichier n'est jamais conservé` ; `les fins de
  ligne CRLF sont normalisées` ; `refuser et accepter incrémentent l'envoi` ; `un envoi accepté ne garde aucune valeur`.
- [ ] **Étape 2** : implémenter `etat.ts` et les deux dictionnaires.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/Form` vert, `make typecheck` vert ; commit.

### Tâche 2 : `Field`, saisies d'une ligne, aide, erreur

**Fichiers :**
- Créer : `apps/web/src/composants/Field/{Field.tsx,field.scss}` · Test : `Field/Field.test.tsx`

**Interfaces :** produit (sans `'use client'`, aucun hook) :

```ts
type Option = { valeur: string; libelle: string };
type Commun = { nom: string; libelle: ReactNode; textes: { obligatoire: string; facultatif: string };
  obligatoire?: boolean; aide?: ReactNode; erreur?: string; desactive?: boolean; id?: string };  // id défaut `champ-${nom}`
export type FieldProps = Commun & (
  | { type: 'texte' | 'email' | 'telephone' | 'nombre' | 'date' | 'mot-de-passe'; valeur?: string;
      autoComplete?: string; placeholder?: string; min?: number; max?: number; maxLength?: number }
  | { type: 'zone-de-texte'; valeur?: string; maxLength: number; lignes?: number }          // lignes défaut 7
  | { type: 'liste'; valeur?: string; options: Option[]; invite?: string }                  // invite = option vide
  | { type: 'radios'; valeur?: string; options: Option[] }
  | { type: 'case' | 'interrupteur'; valeur?: string }                                       // coché si 'on'
  | { type: 'fichier'; accept?: string });
export function Field(p: FieldProps): ReactNode;
```

- Correspondance : texte→`text`, email→`email`, telephone→`tel`, nombre→`number` (`inputMode="numeric"`), date→`date`,
  mot-de-passe→`password`.
- Structure : `div.c-field.c-field--<type>` (+ `has-error`, `is-disabled`) ; `<label htmlFor>` toujours visible contenant
  le libellé puis la mention `(obligatoire)` ou `(facultatif)` ; aide `id="<id>-aide"` entre libellé et champ ; erreur
  `id="<id>-erreur"` **sous** le champ. `aria-describedby` = les identifiants présents, aide puis erreur ; attribut
  absent s'il n'y en a aucun. `aria-invalid="true"` seulement avec erreur. `required` si `obligatoire`.
- `valeur` alimente `defaultValue` (champ non contrôlé). **Pour `mot-de-passe` et `fichier`, aucune valeur n'est rendue,
  même si elle est passée.**
- Styles : hauteur 48 px, bordure 1 px au token de champ, `$radius-button`, fond `$color-surface`, padding latéral
  `sp(3)`, `width: 100%`, `min-width: 0` ; libellé `type(label)` en `$weight-medium`, écart `sp(2)` ; aide
  `type(meta)` `$color-ink-2` ; erreur `type(meta)` `$color-red-text` et bordure `$color-red` ; désactivé fond
  `$color-surface-alt`, texte `$color-ink-4`. Texte saisi à 16 px : `@include type(field)`. Focus : anneau global, ne pas le retirer.

- [ ] **Étape 1** : tests, vus en échec : `chaque type d'une ligne rend le bon type HTML` ; `le libellé vise le champ` ;
  `la mention obligatoire ou facultatif est écrite` ; `aide et erreur sont reliées par aria-describedby, dans cet ordre` ;
  `sans aide ni erreur, ni aria-describedby ni aria-invalid` ; `un mot de passe ne rend jamais de valeur` (chaîne
  secrète absente du HTML) ; `un champ désactivé porte disabled`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/Field` et `make lint` verts ; commit.

### Tâche 3 : `Field`, choix, fichier et zone de texte

**Fichiers :**
- Créer : `Field/ZoneTexte.tsx` (`'use client'`, textarea et compteur) · Modifier : `Field.tsx`, `field.scss`
- Test : `Field/Field.test.tsx`, `Field/ZoneTexte.test.tsx` (jsdom)

**Interfaces :** produit `ZoneTexte(p: { attributs: TextareaHTMLAttributes<HTMLTextAreaElement>; maxLength: number })`.

- **Liste** : `<select>` natif ; `invite` devient la première option, valeur `''`.
- **Case, interrupteur** : `input[type=checkbox]` (+ `role="switch"` pour l'interrupteur) avant son libellé dans une ligne
  de 44 px au moins, entièrement cliquable ; aide et erreur dessous. Aucun `value` : le navigateur envoie `on`.
- **Interrupteur** : pas de mention obligatoire / facultatif (un réglage a toujours une valeur). `appearance: none`,
  piste 48 × 28 px `$radius-pill`, pastille 20 px (`::before`) à 4 px du bord, déplacée de 20 px une fois coché, ombre
  `$shadow-card`. Éteint : token de bordure de champ (la maquette dit `#C8C8C8`, contraste 1,7:1, insuffisant) ; allumé :
  `$color-green-text` ; désactivé : `opacity: 0.55` ; transition `$dur-fast`. Libellé à gauche, interrupteur à droite.
- **Case et radios** : 20 px, `accent-color: $color-ink`.
- **Radios** : `<fieldset role="radiogroup">` avec `<legend id="<id>-legende">` et `aria-labelledby`. Le premier bouton
  porte `id="<id>"` (cible du résumé), les suivants `<id>-<index>`. `aria-describedby` sur le groupe et sur chaque
  bouton ; `aria-invalid` sur le groupe. Sans options : légende et aide seules.
- **Fichier** : `<input type="file" accept>` ; aucune valeur.
- **Zone de texte** : `maxLength`, `rows={lignes}`, `resize: vertical`, compteur « n / max » à droite, `id="<id>-compteur"`
  ajouté à `aria-describedby` après aide et erreur, **sans** `aria-live`. Rendu côté serveur avec la longueur de la valeur
  initiale ; sans JavaScript il reste à cette valeur et `maxLength` limite toujours la saisie.

- [ ] **Étape 1** : tests, vus en échec : `la valeur choisie d'une liste est sélectionnée` ; `case cochée si la valeur
  vaut on, décochée si vide` ; `l'interrupteur est une case de rôle switch sans mention` ; `le groupe radio est nommé et
  son erreur reliée` ; `le premier radio porte l'identifiant visé par le résumé` ; `un fichier ne rend pas de valeur` ;
  `le compteur part de la longueur de la valeur` ; `le compteur suit la saisie` (jsdom, `fireEvent.input`).
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests et `make lint` verts ; commit.

### Tâche 4 : `Form`

**Fichiers :**
- Créer : `Form/{Form.tsx,ResumeErreurs.tsx,Succes.tsx,form.scss}` · Test : `Form/Form.test.tsx` (jsdom)

**Interfaces :** consomme `EtatFormulaire`, `Field`, `Button`. Produit :

```ts
// Form.tsx, 'use client'
export function Form(p: {
  action: (precedent: EtatFormulaire, donnees: FormData) => Promise<EtatFormulaire>;
  textes: { envoyer: string; titreResume: string; titreSucces: string };
  succes: ReactNode;                                   // texte et lien « Nouveau message »
  children: (acces: { valeur(nom: string): string | undefined; erreur(nom: string): string | undefined }) => ReactNode;
}): ReactNode;
export function ResumeErreurs(p: { titre: string; erreurs: ErreurChamp[]; focaliser?: boolean }): ReactNode;
export function Succes(p: { titre: string; focaliser?: boolean; children: ReactNode }): ReactNode;
```

- `useActionState(action, ETAT_INITIAL)` ; `<form action={envoyer} noValidate className="c-form">` (la vérification et
  les messages viennent toujours du serveur) ; `Button type="submit"` avec `enCours={enAttente}`.
- **Piège React 19** : après une action, React réinitialise le formulaire. Mettre `defaultValue` à jour ne suffit pas
  (une liste revient à son choix initial). Les champs sont rendus dans `<div key={etat.envoi} className="c-form__champs">` :
  recréés à chaque réponse, ils prennent les valeurs renvoyées ; mot de passe et fichier repartent vides.
- **Résumé** : avant les champs si `statut === 'refuse'` ; `div.c-form__resume` `tabIndex={-1}`, `role="group"`,
  `aria-labelledby` sur son titre ; une ligne par erreur, dans l'ordre reçu, `<a href="#champ-<champ>">message</a>`,
  zone de 44 px. Au clic avec JavaScript, le lien donne aussi le focus au champ (`getElementById(...).focus()`).
  Convention : un champ d'un `Form` garde l'identifiant par défaut.
- **Focus** : quand `focaliser`, poser `autoFocus` (attribut `autofocus` du HTML serveur : seul moyen sans JavaScript)
  et donner le focus par `useEffect` à chaque nouvel `envoi` (`key={etat.envoi}` sur le résumé convient).
- **Succès** : remplace le formulaire ; même focalisation ; titre en `display-title(h3)`, pastille ronde 48 px bordée
  `$color-green` avec coche SVG `aria-hidden`.
- Styles : écart entre champs `sp(5)`, `max-width: 68ch` ; résumé fond `$color-red-tint`, bordure `$color-red`, liens
  `$color-red-text` soulignés, `$radius-card`, `sp(4)` ; succès bordure `$color-line`, `$radius-card`, `sp(10)`.

Les tests passent à `Form` une action locale `async` (pas de mock) qui renvoie `refuser(...)` ou `accepter(...)`, soumettent
par `fireEvent.submit` et attendent par `findBy…`.

- [ ] **Étape 1** : tests, vus en échec : `au départ, ni résumé ni succès` ; `après un refus, le résumé a le focus` ;
  `chaque ligne du résumé mène à son champ` (href, puis clic : le champ a le focus) ; `un refus conserve texte, zone de
  texte, liste, radio, case cochée et interrupteur décoché` ; `un refus vide le mot de passe` ; `un second refus reprend
  le focus` (focus déplacé entre les deux envois) ; `un envoi accepté remplace le formulaire par le succès, qui a le
  focus` ; `pendant l'envoi le bouton est occupé` (action dont le test tient la promesse) ; `le HTML serveur du résumé
  porte autofocus` (`renderToStaticMarkup` de `ResumeErreurs focaliser`).
  Vérifier que le test de conservation **échoue sans la `key`** avant de la poser.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/composants/Form apps/web/src/composants/Field"`, `make typecheck`,
  `make lint` verts ; commit.

### Tâche 5 : démonstration `c-field` et fiche

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-field/page.tsx`, `docs/composants/c-field.md`
- Test : `apps/web/e2e/tests/demo/c-field.spec.ts`, `c-field/page.test.tsx`

**Interfaces :** consomme `PageDemo`, `Exemple`, `choisir`, `Field`, `verifierDemo`.

Un `Exemple` par type des douze du § 5, puis : avec aide, en erreur, désactivé, rempli, interrupteur allumé et éteint,
texte long (libellé, aide et erreur de plusieurs lignes), contenu absent (liste sans option). Chaque champ a un `nom`
unique dans la page (identifiants sans doublon). Aucune action : page serveur, textes de `formulaires.demo`.

- [ ] **Étape 1** : tests, vus en échec. `page.test.tsx` : `la page rend en français et en anglais, sans identifiant en
  double`. e2e : `démonstration conforme en FR et EN` (`verifierDemo(page, info, 'c-field')`) ; `le texte saisi fait
  16 px` (`font-size` calculé d'un champ, d'une liste et d'une zone de texte = `16px`) ; `les zones tactiles font 44 px`
  (boîtes des champs et des lignes case, radio, interrupteur) ; `l'interrupteur bascule à la barre d'espace` ; `aucune
  transition avec mouvement réduit` (`emulateMedia({ reducedMotion: 'reduce' })`, `transition-duration` ≤ `0.00001s`).
- [ ] **Étape 2** : écrire la page et la fiche (gabarit de `docs/composants/README.md` : rôle, code, propriétés et
  exemple d'emploi, pages, lot L0, statut).
- [ ] **Étape 3** : `make test-cible`, `make e2e ARGS="tests/demo/c-field.spec.ts"` (jeton e2e) verts ; regarder les
  captures aux cinq largeurs ; commit.

### Tâche 6 : démonstration `c-form`, action serveur et fiche

**Fichiers :**
- Créer dans `apps/web/src/app/[langue]/(demo)/demo/composants/c-form/` : `page.tsx`, `FormulaireDemo.tsx`
  (`'use client'`), `actions.ts` (`'use server'`), `validation.ts`
- Créer : `docs/composants/c-form.md`
- Test : `c-form/validation.test.ts`, `c-form/actions.test.ts`, `c-form/page.test.tsx`, `apps/web/e2e/tests/demo/c-form.spec.ts`

**Interfaces :** consomme `Form`, `Field`, `ResumeErreurs`, `Succes`, `lireValeurs`, `estLangue`, `estProduction`. Produit :

```ts
export function valider(donnees: FormData, textes: TextesErreurs): ErreurChamp[];       // ordre des champs
export async function envoyerDemo(precedent: EtatFormulaire, donnees: FormData): Promise<EtatFormulaire>;
export function FormulaireDemo(p: { langue: Langue; textes: TextesDemo }): ReactNode;   // réutilisable par 11-poids
```

| `nom` | Type | Règle (message dans `formulaires.erreurs`) |
|---|---|---|
| `sujet` | liste avec invite | obligatoire, valeur de la liste |
| `nom` | texte | obligatoire après `trim`, ≤ 80 |
| `email` | email | obligatoire, `/^\S+@\S+\.\S+$/` |
| `telephone` | téléphone | facultatif ; sinon `/^\+?[0-9 ]{8,20}$/` |
| `participants` | nombre | facultatif ; sinon entier de 2 à 256 |
| `date` | date | obligatoire, date réelle `AAAA-MM-JJ` (refuser `2027-02-30`) |
| `motDePasse` | mot de passe | 8 caractères au moins |
| `mode` | radios `en-ligne` / `sur-place` | obligatoire |
| `message` | zone de texte, 2000 | 20 à 2000 après `trim` et normalisation des fins de ligne |
| `piece` | fichier PNG, JPEG, PDF | facultatif ; taille 0 = absent ; ≤ 512 000 octets ; type permis |
| `alertes` | interrupteur, allumé par défaut (`valeur('alertes') ?? 'on'`) | aucune |
| `consentement` | case | `on` |

- Action : si `estProduction()`, `notFound()` (une action peut être appelée sans passer par la page) ; langue lue dans un
  champ caché `langue`, repli `fr` ; erreurs → `refuser(precedent, erreurs, lireValeurs(donnees, CONSERVABLES))` ;
  `CONSERVABLES` = tous les noms ci-dessus sauf `motDePasse` et `piece` ; sinon `accepter(precedent)`. Aucun `fetch`,
  aucune écriture, aucun journal ; du fichier, seuls taille et type sont lus.
- La page passe à `FormulaireDemo` les textes d'une seule langue. Le succès porte un `<a href>` ordinaire vers la page
  (rechargement complet, avec ou sans JavaScript). Sous le formulaire : `Exemple` statiques de `ResumeErreurs` et
  `Succes`, sans `focaliser`, avec un texte long, et identifiants sans collision avec le formulaire.
- **À vérifier** avant d'écrire : limite de corps des actions serveur (1 Mo par défaut) et rendu de `useActionState`
  sans JavaScript, dans `node_modules/next/dist/docs/` du conteneur web. Au-delà de la limite, Next refuse avant la
  validation : ne pas modifier `next.config.ts`, le noter dans la fiche.

- [ ] **Étape 1** : tests unitaires, vus en échec. `validation` : `un envoi vide signale les champs obligatoires dans
  l'ordre du formulaire` ; `les champs facultatifs vides passent` ; un cas limite par règle (`test.each`, dont 19 et 20
  caractères, 512 000 et 512 001 octets) ; `un envoi complet n'a aucune erreur`. `actions` : `un refus ne renvoie ni mot
  de passe ni fichier` ; `un refus en anglais a des messages anglais` ; `un envoi accepté ne renvoie aucune valeur` ;
  `en production l'action répond 404` (`vi.stubEnv('FBSE_ENV', 'production')`, l'action rejette).
- [ ] **Étape 2** : tests e2e, vus en échec, dans deux blocs `avec JavaScript` et `sans JavaScript`
  (`test.use({ javaScriptEnabled: false })`) lançant le même parcours :
  - `refus puis acceptation` : saisie incomplète (email faux, mot de passe et fichier remplis), envoi ; le résumé est
    `toBeFocused` ; son lien email mène au champ, qui a le focus et dont la description accessible est le message ; les
    valeurs valides, la liste, le radio, l'interrupteur éteint sont conservés ; mot de passe et fichier vides ; la chaîne
    du mot de passe est absente de `page.content()` ; corriger, envoyer : « Message envoyé » ;
  - `nouveau message repart d'un formulaire vide`.
  En plus : `démonstration conforme en FR et EN` (`verifierDemo`) ; `le résumé d'erreurs est accessible`
  (`verifierAccessibilite` après un refus, et aucun débordement) ; `en anglais, le refus reste en anglais sous /en`.
- [ ] **Étape 3** : implémenter ; `make test-cible`, `make typecheck`, `make lint`,
  `make e2e ARGS="tests/demo/c-form.spec.ts"` (jeton e2e) verts ; captures aux cinq largeurs ; fiche ; commit.

---

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/Field apps/web/src/composants/Form apps/web/src/app/[langue]/(demo)/demo/composants/c-field apps/web/src/app/[langue]/(demo)/demo/composants/c-form"`.
- [ ] `make coverage-diff BASE=feature/fondations` : 100 % du code modifié (ne pas lancer en même temps que `test-cible`).
- [ ] `make check-generated` et `make migrations-check` : sans objet (aucune API ni modèle touché).
- [ ] `make e2e ARGS="tests/demo/c-field.spec.ts tests/demo/c-form.spec.ts"`, avec le jeton e2e du superviseur.
- [ ] Une clé retirée de `formulaires.en.ts` fait échouer `make typecheck` (essai local, puis rétablir).
- [ ] Périmètre : `make devteam-perimetre LOT=5-formulaires PLAN=docs/superpowers/plans/fondations/5-formulaires.md BASE=origin/feature/fondations` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
