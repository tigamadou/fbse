# Lot 2 — Carte d'un jeu — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : livrer `c-game-card` (`GameCard`), les types `JeuResume` et `ListeJeux`, et les dictionnaires `jeux` de la
carte et de la page liste. Le lot n'appelle pas l'API : il se prouve par sa démonstration.

**Architecture** : `GameCard` est un composant serveur, sans JavaScript client, qui reçoit un `JeuResume`. Un seul lien,
dans le titre, étendu à toute la carte par `::after`. Le titre vient en premier dans le document ; la feuille de style
place le logo au-dessus. `Photo` est réemployé sans modification, avec `object-fit: contain` posé par la carte. La grille
appartient à la page (lot 4) : la démonstration en donne le modèle.

**Stack** : Next.js 16 (App Router), React 19, TypeScript, SCSS natif, Vitest (+ Testing Library), Playwright, axe.

**Spec** : `docs/superpowers/specs/2026-12-25-3a-jeux.md`, § 4, 6, 11 et 14 (« Organisation du travail » ; elle fait
autorité). Maquettes : écrans 13a et 13b (`design/source/Jeux.dc.html`, `design/screens/L3-base/Jeux.jpg`). Plan de la
mission `jeux`, lot 2-carte-jeu, sur 4 lots.

## Exécution

- **Mission** : `jeux` · **Issue** : à créer
- **Branche** : `feature/jeux-2-carte-jeu` · **Base** : `feature/jeux` · **Profil** : complet
- **Dépendances** : aucune.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- Un commit par tâche autorisé sur la branche du lot : Conventional Commits en français, une ligne, sans numéro
  d'issue, sans trailer, jamais de co-auteur IA. Jamais de `--force` ni de `--no-verify`.

## Avancement

Statut : terminé · Prochaine tâche : aucune

- [x] **Tâche 1** Types et dictionnaires · `feature/jeux-2-carte-jeu`
- [x] **Tâche 2** `GameCard` et sa feuille de style
- [x] **Tâche 3** Démonstration et fiche
- [x] **Tâche 4** Tests navigateur et contrôle visuel
- [x] **Tâche 5** Vérification du lot

> Reprise : (vide)

## Fichiers du lot (exclusifs)

- `apps/web/src/api/jeux*.ts` [nouveau]
- `apps/web/src/i18n/dictionnaires/jeux.*` [nouveau]
- `apps/web/src/composants/GameCard/**` [nouveau]
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card/**` [nouveau]
- `apps/web/e2e/tests/demo/c-game-card.spec.ts` [nouveau]
- `docs/composants/c-game-card.md` [nouveau]
- `docs/superpowers/plans/jeux/2-carte-jeu.md` (ce plan : Avancement)

## Fichiers en lecture seule

Tout le reste, en particulier : `apps/web/src/styles/**` (au lot 3), `apps/web/src/composants/{Photo,Demo,Label,SelectionCard}/**`,
`apps/web/src/api/{images,schema.d}.ts`, `apps/web/src/i18n/{formats,dictionnaire,langues,metadonnees}.ts`,
`apps/web/src/{fiches/**,config/**,proxy.ts}`, `apps/web/src/app/[langue]/(site)/**`, `apps/web/e2e/outils/**`,
`apps/web/e2e/playwright.config.ts`, `apps/api/**`, `scripts/**`.

Besoin d'y toucher (un token manquant compris) → **s'arrêter et le signaler dans l'issue**.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. 100 % du code modifié couvert, démonstration comprise.
- Pas de mock de la base ni de l'ORM ; fabriques pour les données. Ni `retry` ni attente fixe. Ne pas changer le code de
  production pour faire passer un mauvais test : le signaler.
- Toutes les commandes passent par `make` ; `test-cible` et `coverage-diff` ne tournent jamais en même temps.
- Aucun framework CSS ; couleurs, tailles, espacements et points de rupture tirés des tokens seuls ; BEM ; mobile d'abord
  (375 px, puis `mq()`).
- Composant serveur ; contenu et lien utilisables sans JavaScript ; prévoir 30 % de longueur en plus pour l'anglais.
- WCAG 2.1 AA ; vert réservé aux statuts (ici la pastille « Officiel »).
- Noms et signatures du contrat du § 14 : ne pas les changer.
- Dépôt public : aucun logo ni visuel d'éditeur, aucun fichier `jeu-*.jpg` ; images de démonstration abstraites.

## Décisions de ce lot

| Sujet | Décision | Raison |
|---|---|---|
| Mention « Officiel » | Élément propre à la carte, textes `jeux`, à toutes les largeurs | `c-label` écrit « Officiel FBSE » ; 13b l'omet, le § 4 demande tout le contenu |
| Format et plateformes | Une liste : texte séparé par « · » sous `md`, pastilles à partir de `md` | 13b puis 13a ; les plateformes sont écrites telles quelles (§ 4) |
| Logo | Entier (`object-fit: contain`), dans une zone qui laisse libre la bande de la mention | Proportions quelconques, ni rogné, ni déformé, ni recouvert |
| Sans logo | Code du jeu, `aria-hidden`, `$color-ink-2` sur `$color-surface-alt` | Le #8a8a8a de la maquette est sous 4,5:1 |
| Rayon | `$radius-card` (10 px), pas les 8 px de la maquette | Même rayon que les autres cartes |
| Titre | `display-title(titre-carte-sm)` | Rajdhani capitales (§ 4) ; tient dans 136 px |
| `niveau` | 3 par défaut | Comme les autres cartes ; la page liste passe 2 |
| « joueurs actifs » | Absent | Spec 3b |

## Points de revue

1. Signatures et types du contrat du § 14 inchangés ; aucun composant réutilisé modifié.
2. Un seul lien par carte avec `href`, aucun sans ; son nom accessible est le seul nom du jeu.
3. Aucun champ vide ne laisse de séparateur, de ligne, de liste ou de filet.
4. Tournois : masqués à zéro ; « 1 tournoi », « 2 tournois », « 1 tournament », « 2 tournaments ».
5. Logos haut et large : entiers, non déformés, hors de la mention « Officiel ».
6. Deux colonnes à 375 px sans débordement, « Mobile Legends: Bang Bang », mot long et anglais compris.
7. `lang` posé sur le genre seul, et seulement s'il diffère de la langue de la page.
8. Aucune valeur de style hors tokens ; aucun texte en dur dans le composant.

Pour toute UI : un test e2e **et** un contrôle visuel à 375, 768, 1024, 1440 et 1920 px.

---

### Tâche 1 : types et dictionnaires

**Fichiers :**
- Créer : `apps/web/src/api/jeux.ts`, `apps/web/src/i18n/dictionnaires/jeux.{fr,en}.ts`
- Test : `apps/web/src/i18n/dictionnaires/jeux.test.ts`

**Interfaces :**
- Consomme : `ImageServie` (`@/api/images`), `Langue` (`@/i18n/langues`), `Traduction` (`@/i18n/dictionnaire`).
- Produit : `JeuResume`, `ListeJeux`, dictionnaire `jeux`.

```ts
// apps/web/src/api/jeux.ts : types seuls, repris du contrat sans changement
import type { Langue } from '@/i18n/langues';
import type { ImageServie } from './images';

/** `nom` : nom complet, sinon nom. Texte vide : donnée absente. `tournois` peut valoir 0. */
export type JeuResume = {
  slug: string;
  nom: string;
  code: string;
  editeur: string;
  genre: string;
  /** Langue servie du genre */
  langue: Langue;
  format: string;
  plateformes: string[];
  logo: ImageServie | null;
  tournois: number;
};

export type ListeJeux = { jeux: JeuResume[] };
```

```ts
// apps/web/src/i18n/dictionnaires/jeux.fr.ts
const jeux = {
  titre: 'Les jeux officiels',
  introduction:
    'Titres reconnus par la fédération pour les compétitions officielles, les classements nationaux et la sélection.',
  filAriane: { nom: 'Fil d’Ariane', accueil: 'Accueil', page: 'Jeux' },
  liste: 'Liste des jeux',
  officiel: 'Officiel',
  caracteristiques: 'Format et plateformes',
  tournoi: 'tournoi',
  tournois: 'tournois',
  vide: {
    titre: 'Aucun jeu officiel pour le moment.',
    explication: 'La fédération publiera ici les titres qu’elle reconnaît.',
  },
  panne: { titre: 'Jeux indisponibles', explication: 'Le service ne répond pas. Réessayez dans un instant.' },
  meta: {
    titre: 'Jeux officiels',
    description: 'Les jeux d’esport reconnus par la Fédération Béninoise des Sports Électroniques.',
  },
};

export default jeux;
```

```ts
// apps/web/src/i18n/dictionnaires/jeux.en.ts
import type { Traduction } from '../dictionnaire';
import type fr from './jeux.fr';

const jeux: Traduction<typeof fr> = {
  titre: 'Official games',
  introduction: 'Titles recognised by the federation for official competitions, national rankings and the national team.',
  filAriane: { nom: 'Breadcrumb', accueil: 'Home', page: 'Games' },
  liste: 'List of games',
  officiel: 'Official',
  caracteristiques: 'Format and platforms',
  tournoi: 'tournament',
  tournois: 'tournaments',
  vide: {
    titre: 'No official game yet.',
    explication: 'The federation will list the titles it recognises here.',
  },
  panne: { titre: 'Games unavailable', explication: 'The service is not responding. Try again shortly.' },
  meta: {
    titre: 'Official games',
    description: 'The esports games recognised by the Benin Esports Federation.',
  },
};

export default jeux;
```

- [ ] **Étape 1** : écrire le test, le voir échouer (modules absents).

```ts
// apps/web/src/i18n/dictionnaires/jeux.test.ts
import { expect, test } from 'vitest';
import en from './jeux.en';
import fr from './jeux.fr';

test('le titre de la liste n’annonce aucun nombre de jeux', () => {
  expect([fr.titre, en.titre]).toEqual(['Les jeux officiels', 'Official games']);
  for (const textes of [fr, en]) {
    expect(`${textes.titre} ${textes.introduction} ${textes.meta.description}`).not.toMatch(/\d|\bsix\b/i);
  }
});

test.each([fr, en])('ne laisse aucun texte vide', (textes) => {
  const feuilles = (valeur: unknown): string[] =>
    typeof valeur === 'string' ? [valeur] : Object.values(valeur as object).flatMap(feuilles);

  expect(feuilles(textes).filter((texte) => texte.trim() === '')).toEqual([]);
});
```

- [ ] **Étape 2** : créer les trois fichiers ci-dessus.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/i18n/dictionnaires/jeux.test.ts`, `make typecheck` ; cocher
  l'Avancement ; commit `feat(site): pose les types et les textes de la liste des jeux`.

---

### Tâche 2 : `GameCard` et sa feuille de style

**Fichiers :**
- Créer : `apps/web/src/composants/GameCard/{GameCard.tsx,game-card.scss}`
- Test : `apps/web/src/composants/GameCard/GameCard.test.tsx`

**Interfaces :**
- Consomme : tâche 1 ; `Photo` (`@/composants/Photo/Photo`), `formaterNombre`, `choisir`.
- Produit : `GameCard(p: { jeu: JeuResume; langue: Langue; href?: string; niveau?: 2 | 3; prioritaire?: boolean })`.

- [ ] **Étape 1** : écrire le test, le voir échouer.

```tsx
// apps/web/src/composants/GameCard/GameCard.test.tsx
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { JeuResume } from '@/api/jeux';
import { GameCard } from './GameCard';

const logo = { adresse: '/logo.svg', largeur: 80, hauteur: 320, partage: '/logo.svg', declinaisons: [] };

const jeu = (champs: Partial<JeuResume> = {}): JeuResume => ({
  slug: 'tekken-8',
  nom: 'Tekken 8',
  code: 'TK8',
  editeur: 'Bandai Namco',
  genre: 'Combat',
  langue: 'fr',
  format: '1v1',
  plateformes: ['PS5', 'PC'],
  logo,
  tournois: 38,
  ...champs,
});

const rendre = (champs?: Partial<JeuResume>, proprietes: Partial<Parameters<typeof GameCard>[0]> = {}) =>
  renderToStaticMarkup(<GameCard langue="fr" href="/jeux/tekken-8" {...proprietes} jeu={jeu(champs)} />);

const texte = (html: string) => html.replace(/<[^>]+>/g, '');

test('montre le nom, la mention, l’éditeur, le genre, le format, les plateformes et les tournois', () => {
  const html = rendre();

  expect(html).toMatch(/<h3 class="c-game-card__titre"><a class="c-game-card__lien" href="\/jeux\/tekken-8">Tekken 8<\/a><\/h3>/);
  expect(texte(html)).toContain('Bandai Namco · Combat');
  expect(html).toContain('aria-label="Format et plateformes"');
  expect(html).toContain('>1v1</li>');
  expect(html).toContain('>PS5 · PC</li>');
  expect(texte(html)).toContain('38 tournois');
  expect(texte(html)).toContain('Officiel');
});

test('un seul lien, et le titre précède le reste dans le document', () => {
  const html = rendre();

  expect(html.match(/<a /g)).toHaveLength(1);
  expect(html.indexOf('c-game-card__titre')).toBeLessThan(html.indexOf('c-game-card__media'));
});

test('sans href, aucun lien', () => {
  const html = rendre({}, { href: undefined });

  expect(html).not.toContain('<a ');
  expect(html).toContain('>Tekken 8</h3>');
});

test('le niveau du titre suit la propriété', () => {
  expect(rendre({}, { niveau: 2 })).toContain('<h2 class="c-game-card__titre">');
});

test('le logo est décoratif, différé sauf s’il est prioritaire', () => {
  expect(rendre()).toMatch(/<img[^>]*loading="lazy"[^>]*alt=""/);
  expect(rendre({}, { prioritaire: true })).toContain('loading="eager"');
  expect(rendre()).not.toContain('c-game-card__code');
});

test('sans logo, le code du jeu, décoratif', () => {
  const html = rendre({ logo: null });

  expect(html).not.toContain('<img');
  expect(html).toContain('<span class="c-game-card__code" aria-hidden="true">TK8</span>');
});

test.each([
  [{ editeur: '' }, 'Combat'],
  [{ genre: '' }, 'Bandai Namco'],
])('un champ vide ne laisse pas de séparateur : %o', (champs, attendu) => {
  expect(rendre(champs)).toMatch(new RegExp(`<p class="c-game-card__origine">(<span>)?${attendu}(</span>)?</p>`));
});

test('sans éditeur ni genre, sans format ni plateformes : ni ligne, ni liste', () => {
  const html = rendre({ editeur: '', genre: '', format: '', plateformes: [] });

  expect(html).not.toContain('c-game-card__origine');
  expect(html).not.toContain('<ul');
});

test.each([
  [{ format: '' }, 'PS5 · PC'],
  [{ plateformes: [] }, '1v1'],
])('format ou plateformes seuls : %o', (champs, attendu) => {
  const html = rendre(champs);

  expect(html.match(/<li /g)).toHaveLength(1);
  expect(html).toContain(`>${attendu}</li>`);
});

test.each([
  ['fr', 0, null],
  ['fr', 1, '1 tournoi'],
  ['fr', 2, '2 tournois'],
  ['en', 0, null],
  ['en', 1, '1 tournament'],
  ['en', 2, '2 tournaments'],
  ['en', 1234, '1,234 tournaments'],
] as const)('accorde les tournois en %s pour %i', (langue, tournois, attendu) => {
  const html = rendre({ tournois, langue }, { langue });

  if (attendu === null) expect(html).not.toContain('c-game-card__tournois');
  else expect(texte(html)).toContain(attendu);
});

test('un genre resté en français est marqué sur une page anglaise, lui seul', () => {
  const html = rendre({ langue: 'fr' }, { langue: 'en' });

  expect(html).toContain('<span lang="fr">Combat</span>');
  expect(html.match(/lang="/g)).toHaveLength(1);
  expect(rendre()).not.toContain('lang="');
});
```

- [ ] **Étape 2** : implémenter.

```tsx
// apps/web/src/composants/GameCard/GameCard.tsx
import type { ReactNode } from 'react';
import type { JeuResume } from '@/api/jeux';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import jeuxEn from '@/i18n/dictionnaires/jeux.en';
import jeuxFr from '@/i18n/dictionnaires/jeux.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './game-card.scss';

type Proprietes = {
  jeu: JeuResume;
  langue: Langue;
  /** Absent : la carte n'a aucun lien */
  href?: string;
  niveau?: 2 | 3;
  /** Logo au-dessus de la ligne de flottaison */
  prioritaire?: boolean;
};

/** Carte d'un jeu reconnu : logo ou code, nom, éditeur, genre, format, plateformes et nombre de tournois. */
export function GameCard({ jeu, langue, href, niveau = 3, prioritaire }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: jeuxFr, en: jeuxEn });
  const { nom, code, editeur, genre, format, plateformes, logo, tournois } = jeu;
  const Titre = `h${niveau}` as const;
  const caracteristiques = [
    { cle: 'format', texte: format },
    { cle: 'plateformes', texte: plateformes.join(' · ') },
  ].filter(({ texte }) => texte);
  const mot = new Intl.PluralRules(langue).select(tournois) === 'one' ? textes.tournoi : textes.tournois;

  return (
    <article className="c-game-card">
      {/* Le titre vient en premier dans le document ; la feuille de style place le média */}
      <div className="c-game-card__corps">
        <Titre className="c-game-card__titre">
          {href ? (
            <a className="c-game-card__lien" href={href}>
              {nom}
            </a>
          ) : (
            nom
          )}
        </Titre>
        {(editeur || genre) && (
          <p className="c-game-card__origine">
            {editeur}
            {editeur && genre && ' · '}
            {genre && <span lang={jeu.langue === langue ? undefined : jeu.langue}>{genre}</span>}
          </p>
        )}
        {caracteristiques.length > 0 && (
          <ul role="list" className="c-game-card__caracteristiques" aria-label={textes.caracteristiques}>
            {caracteristiques.map(({ cle, texte }) => (
              <li key={cle} className={`c-game-card__caracteristique c-game-card__caracteristique--${cle}`}>
                {texte}
              </li>
            ))}
          </ul>
        )}
        {tournois > 0 && (
          <p className="c-game-card__tournois">
            <b>{formaterNombre(tournois, langue)}</b> {mot}
          </p>
        )}
      </div>
      <div className="c-game-card__media">
        {logo ? (
          // Décoratif : le titre nomme le jeu
          <Photo
            image={logo}
            sizes="(min-width: 1440px) 450px, (min-width: 1024px) 31vw, 46vw"
            prioritaire={prioritaire}
          />
        ) : (
          <span className="c-game-card__code" aria-hidden="true">
            {code}
          </span>
        )}
        <span className="c-game-card__officiel">
          <span className="c-game-card__point" aria-hidden="true" />
          {textes.officiel}
        </span>
      </div>
    </article>
  );
}
```

```scss
// apps/web/src/composants/GameCard/game-card.scss
@use 'abstracts' as *;

.c-game-card {
  position: relative;

  // Le z-index du lien étendu reste interne à la carte
  isolation: isolate;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  border: 1px solid $color-line;
  border-radius: $radius-card;
  background: $color-surface;
  color: $color-ink;
  overflow-wrap: anywhere;

  &:has(&__lien):hover {
    border-color: $color-ink-4;
  }

  &__corps {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: sp(1);
    min-width: 0;
    padding: sp(3);
  }

  &__titre {
    @include display-title(titre-carte-sm);
  }

  // Le lien couvre la carte : elle reste cliquable sans JavaScript, et ne compte qu'un lien
  &__lien {
    text-decoration: none;

    &:hover {
      color: inherit;
    }

    &::after {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      border-radius: $radius-card;
    }

    // L'anneau entoure la carte, pas le texte
    &:focus-visible {
      outline: none;

      &::after {
        @include focus-ring;
      }
    }
  }

  &__origine,
  &__caracteristiques,
  &__tournois {
    color: $color-ink-2;

    @include type(meta);
  }

  &__caracteristiques {
    min-width: 0;
  }

  // Sous 768 px : une ligne de texte, le point reste collé à ce qui précède
  &__caracteristique {
    display: inline;

    &:not(:last-child)::after {
      content: '\00a0· ';
    }
  }

  // En bas de carte, aligné d'une carte à l'autre
  &__tournois {
    margin-top: auto;

    b {
      font-weight: $weight-regular;
    }
  }

  &__media {
    position: relative;
    display: flex;
    order: -1;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: $radius-card $radius-card 0 0;
    background: $color-surface-alt;

    // Le logo entier, quelles que soient ses proportions, sous la bande de la mention
    .c-photo {
      position: absolute;
      top: sp(10);
      left: sp(3);
      width: calc(100% - #{sp(6)});
      height: calc(100% - #{sp(12)});
      object-fit: contain;
    }
  }

  &__code {
    color: $color-ink-2;
    font-family: $font-display;
    font-weight: $weight-bold;

    @include type(h3);
  }

  &__officiel {
    position: absolute;
    top: sp(2);
    left: sp(2);
    display: inline-flex;
    align-items: center;
    gap: sp(2);
    max-width: calc(100% - #{sp(4)});
    min-height: sp(6);
    padding: 0 sp(2);
    border: 1px solid $color-line;
    border-radius: $radius-chip;
    background: $color-surface;
    font-weight: $weight-medium;

    @include type(meta);
  }

  &__point {
    flex: none;
    width: sp(2);
    height: sp(2);
    border-radius: 50%;
    background: $color-green;
  }

  @include mq(md) {
    &__corps {
      gap: sp(3);
      padding: sp(5);
    }

    &__media {
      aspect-ratio: 2;

      .c-photo {
        top: sp(12);
        left: sp(4);
        width: calc(100% - #{sp(8)});
        height: calc(100% - #{sp(16)});
      }
    }

    &__officiel {
      top: sp(3);
      left: sp(3);
    }

    &__caracteristiques {
      display: flex;
      flex-wrap: wrap;
      gap: sp(2);
    }

    &__caracteristique {
      display: inline-flex;
      align-items: center;
      min-width: 0;
      min-height: sp(6);
      padding: 0 sp(2);
      border: 1px solid $color-line;
      border-radius: $radius-chip;
      color: $color-ink;
      font-weight: $weight-medium;

      &:not(:last-child)::after {
        content: none;
      }

      &--format {
        border-color: $color-ink;
        font-weight: $weight-bold;
      }
    }

    &__tournois {
      padding-top: sp(3);
      border-top: 1px solid $color-line-soft;

      b {
        display: block;
        color: $color-ink;
        font-family: $font-display;
        font-weight: $weight-bold;

        @include type(h3);
      }
    }
  }
}
```

`margin-top: auto` sur `__tournois` s'applique aux deux largeurs ; le filet ne disparaît qu'avec le paragraphe.

- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/GameCard`, `make lint`, `make typecheck` ; cocher
  l'Avancement ; commit `feat(site): ajoute la carte d'un jeu`.

---

### Tâche 3 : démonstration et fiche

**Fichiers :**
- Créer : `apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card/{page.tsx,textes.ts,demo-game-card.scss}`,
  `docs/composants/c-game-card.md`
- Test : `…/c-game-card/page.test.tsx`

**Interfaces :**
- Consomme : `GameCard`, `JeuResume`, dictionnaire `jeux` (`liste`), `PageDemo`, `Exemple`, `metadonnees`.
- Produit : `/demo/composants/c-game-card`, support des tests navigateur et modèle de grille pour le lot 4.

Contenu de la page (modèle : `c-selection-card/page.tsx`, mêmes `generateMetadata` non indexées et 404) :

| `data-cas` de la liste | Cartes |
|---|---|
| `grille` | Les six de la maquette, avec leurs valeurs (MLBB : `nom: 'Mobile Legends: Bang Bang'`), toutes avec `href`, sans logo, `niveau={3}` |
| `logos` | Deux cartes avec `href` : logo haut (80 × 320) et logo large (640 × 120) |
| `limites` | Trois cartes sans `href`, sans logo, dans cet ordre : (1) `editeur`, `genre`, `format` vides, `plateformes: []`, `tournois: 0` ; (2) `tournois: 1` ; (3) mot de 40 caractères en `nom`, en `editeur` et dans chacune des six `plateformes`, `tournois: 1234567` |

- `href` = `localiser(langue, '/demo/composants/c-game-card')` (aucune fiche n'est ouverte).
- Genres passés dans la langue de la page (`textes.ts` : `combat`, `football`, `strategie`), sauf la deuxième de `limites`, qui garde `genre: 'Combat'`, `langue: 'fr'` pour montrer le genre non traduit.
- Chaque liste : `<ul role="list" className="p-demo-game-card" data-cas="…" aria-label={jeux.liste}>`, une carte par `li`.
- Logos : `data:` SVG abstraits écrits dans `page.tsx` (aucun fichier image), à liseré visible sur tout le pourtour pour
  que rognage et déformation se voient :

```ts
const logo = (largeur: number, hauteur: number): ImageServie => {
  const adresse = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largeur}" height="${hauteur}">` +
      `<rect x="4" y="4" width="${largeur - 8}" height="${hauteur - 8}" fill="none" stroke="#4a4a4a" stroke-width="8"/></svg>`,
  )}`;
  return { adresse, largeur, hauteur, partage: adresse, declinaisons: [] };
};
```

```scss
// demo-game-card.scss : la grille de la page des jeux (lot 4)
@use 'abstracts' as *;

.p-demo-game-card[role='list'] {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: sp(2);

  @include mq(lg) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: sp(4);
  }
}
```

Textes (`textes.ts`, `fr` et `en: Traduction<typeof fr>`) : `titre` « Carte d’un jeu » / « Game card » ; `exemples.grille`,
`.logos`, `.limites` ; les trois genres.

Fiche `docs/composants/c-game-card.md` (modèle : `c-selection-card.md`) : rôle, code, pages (`/jeux`, lot 4 ;
démonstration), lot 3a · statut fait ; signature ; contenu et champs vides ; lien unique ; logo et code ; disposition sous
et à partir de 768 px ; genre non traduit (`lang`, l'avis `c-lang-notice` revient à la page) ; grille : 2 colonnes, 3 à
partir de 1024 px.

- [ ] **Étape 1** : écrire `page.test.tsx`, le voir échouer.

```tsx
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Demo, { generateMetadata } from './page';

const proprietes = (langue: string) => ({ params: Promise.resolve({ langue }) });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', '', 'Carte d’un jeu'],
  ['en', '/en', 'Game card'],
])('montre les variantes en %s', async (langue, prefixe, titre) => {
  const html = renderToStaticMarkup(await Demo(proprietes(langue)));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html.match(/<article /g)).toHaveLength(11);
  expect(html.match(/<img /g)).toHaveLength(2);
  expect(html.match(/class="c-game-card__lien"/g)).toHaveLength(8);
  expect(html).toContain('Mobile Legends: Bang Bang');
  expect(html).toContain(`href="${prefixe}/demo/composants/c-game-card"`);
});

test('le genre non traduit est marqué sur la page anglaise seulement', async () => {
  expect(renderToStaticMarkup(await Demo(proprietes('en')))).toContain('<span lang="fr">Combat</span>');
  expect(renderToStaticMarkup(await Demo(proprietes('fr')))).not.toContain('<span lang=');
});

test('ses métadonnées sont non indexées', async () => {
  expect(await generateMetadata(proprietes('fr'))).toMatchObject({
    alternates: { canonical: 'https://fbse.bj/demo/composants/c-game-card' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(Demo(proprietes('de'))).rejects.toMatchObject(introuvable);
  await expect(generateMetadata(proprietes('de'))).rejects.toMatchObject(introuvable);
});
```

- [ ] **Étape 2** : écrire la page, les textes, la feuille et la fiche.
- [ ] **Étape 3** : `make test-cible T="apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card"` ; cocher
  l'Avancement ; commit `feat(site): ajoute la démonstration de la carte d'un jeu`.

---

### Tâche 4 : tests navigateur et contrôle visuel

**Fichiers :**
- Créer : `apps/web/e2e/tests/demo/c-game-card.spec.ts`
- Modifier (corrections) : fichiers de la carte et de la démonstration

**Interfaces :**
- Consomme : la démonstration ; `verifierDemo`.
- Produit : la preuve aux cinq largeurs.

- [ ] **Étape 1** : pile du lot lancée (`make up`), `make e2e-fixtures`, puis écrire le test.

```ts
import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-game-card';
const cartes = (page: Page, cas: string) => page.locator(`[data-cas="${cas}"] .c-game-card`);
const boite = async (cible: Locator) => (await cible.boundingBox())!;

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-game-card');
});

test('deux colonnes, trois à partir de 1024 px', async ({ page }) => {
  await page.goto(ADRESSE);
  const hauts = await cartes(page, 'grille').evaluateAll((toutes) =>
    toutes.map((c) => Math.round(c.getBoundingClientRect().top)),
  );

  expect(hauts.filter((haut) => haut === hauts[0])).toHaveLength(page.viewportSize()!.width < 1024 ? 2 : 3);
});

for (const prefixe of ['', '/en']) {
  test(`aucun contenu ne sort de sa carte (${prefixe || 'fr'})`, async ({ page }) => {
    await page.goto(`${prefixe}${ADRESSE}`);
    const debords = await page
      .locator('.c-game-card')
      .evaluateAll((toutes) => toutes.filter((c) => c.scrollWidth > c.clientWidth).length);

    expect(debords).toBe(0);
  });
}

test('chaque logo est entier, non déformé, sous la mention', async ({ page }) => {
  await page.goto(ADRESSE);
  for (const carte of await cartes(page, 'logos').all()) {
    const image = carte.locator('.c-photo');
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveCSS('object-fit', 'contain');
    const [logo, media, mention] = await Promise.all([
      boite(image),
      boite(carte.locator('.c-game-card__media')),
      boite(carte.locator('.c-game-card__officiel')),
    ]);

    expect(logo.y).toBeGreaterThanOrEqual(mention.y + mention.height);
    expect(logo.x).toBeGreaterThanOrEqual(media.x);
    expect(logo.x + logo.width).toBeLessThanOrEqual(media.x + media.width);
    expect(logo.y + logo.height).toBeLessThanOrEqual(media.y + media.height);
  }
});

test('le logo est au-dessus du nom', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'grille').first();
  const media = await boite(carte.locator('.c-game-card__media'));
  const titre = await boite(carte.locator('.c-game-card__titre'));

  expect(media.y + media.height).toBeLessThanOrEqual(titre.y);
});

test('un seul lien, nommé par le jeu, qui couvre toute la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'grille').first();
  await expect(carte.getByRole('link')).toHaveCount(1);
  await expect(carte.getByRole('link')).toHaveAccessibleName('Tekken 8');

  // Au centre du logo, c'est bien le lien qui reçoit le clic
  const media = carte.locator('.c-game-card__media');
  await media.scrollIntoViewIfNeeded();
  const { x, y, width, height } = await boite(media);
  const sous = await page.evaluate(
    ([cx, cy]) => document.elementFromPoint(cx!, cy!)?.className,
    [x + width / 2, y + height / 2],
  );
  expect(sous).toBe('c-game-card__lien');
});

test('au clavier, l’anneau de focus entoure la carte', async ({ page }) => {
  await page.goto(ADRESSE);
  // Après une touche, le focus posé par le test reste « visible »
  await page.keyboard.press('Tab');
  const lien = cartes(page, 'grille').first().locator('.c-game-card__lien');
  await lien.focus();

  await expect(lien).toHaveCSS('outline-style', 'none');
  expect(await lien.evaluate((e) => getComputedStyle(e, '::after').outlineStyle)).toBe('solid');
});

test('des champs vides ne laissent ni ligne ni filet', async ({ page }) => {
  await page.goto(ADRESSE);
  const carte = cartes(page, 'limites').first();

  await expect(carte.getByRole('heading')).toBeVisible();
  await expect(carte.locator('a, ul, .c-game-card__origine, .c-game-card__tournois')).toHaveCount(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les cartes et leur lien sont là', async ({ page }) => {
    await page.goto(ADRESSE);

    await expect(cartes(page, 'grille')).toHaveCount(6);
    await expect(cartes(page, 'grille').first().getByRole('link')).toBeVisible();
  });
});
```

- [ ] **Étape 2** : `make e2e ARGS="tests/demo/c-game-card.spec.ts"` (jeton e2e du superviseur) ; corriger jusqu'au vert.
- [ ] **Étape 3** : **contrôle visuel** des captures `apps/web/e2e/resultats/captures/c-game-card-*` à 375, 768, 1024,
  1440 et 1920 px, `fr` et `en`, comparées à `design/screens/L3-base/Jeux.jpg` (écarts admis : § 4 de la spec et
  « Décisions de ce lot ») : « Mobile Legends: Bang Bang » coupé entre les mots, mention lisible à 375 px, logos entiers,
  comptes de tournois alignés sur une même rangée, point séparateur jamais en début de ligne. Corriger, relancer.
- [ ] **Étape 4** : cocher l'Avancement ; commit `test(site): prouve la carte d'un jeu aux cinq largeurs`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/composants/GameCard apps/web/src/i18n apps/web/src/app/[langue]/(demo)/demo/composants/c-game-card"`.
- [ ] `make coverage-diff BASE=feature/jeux` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (ni API ni migration), les lancer quand même.
- [ ] `make e2e-fixtures` puis `make e2e` avec le jeton e2e du superviseur.
- [ ] `make poids` : sans objet (aucune page livrée, la page et son budget sont au lot 4).
- [ ] Périmètre :
  `make devteam-perimetre LOT=2-carte-jeu PLAN=docs/superpowers/plans/jeux/2-carte-jeu.md BASE=origin/feature/jeux` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
