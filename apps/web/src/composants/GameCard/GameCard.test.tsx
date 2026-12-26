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
  joueurs: 612,
  ...champs,
});

const rendre = (champs?: Partial<JeuResume>, proprietes: Partial<Parameters<typeof GameCard>[0]> = {}) =>
  renderToStaticMarkup(<GameCard langue="fr" href="/jeux/tekken-8" {...proprietes} jeu={jeu(champs)} />);

const texte = (html: string) => html.replace(/<[^>]+>/g, '');

test('montre le nom, la mention, l’éditeur, le genre, le format, les plateformes et les tournois', () => {
  const html = rendre();

  expect(html).toMatch(
    /<h3 class="c-game-card__titre"><a class="c-game-card__lien" href="\/jeux\/tekken-8">Tekken 8<\/a><\/h3>/,
  );
  expect(texte(html)).toContain('Bandai Namco\u00a0· Combat');
  expect(html).toContain('aria-label="Format et plateformes"');
  expect(html).toContain('>1v1</li>');
  expect(html).toContain('>PS5\u00a0· PC</li>');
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
  [{ format: '' }, 'PS5\u00a0· PC'],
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

test('le point séparateur ne peut pas commencer une ligne', () => {
  expect(rendre()).not.toContain(' ·');
});

test('les deux comptes, côte à côte dans le même conteneur', () => {
  expect(rendre()).toContain(
    '<div class="c-game-card__chiffres"><p class="c-game-card__tournois"><b>38</b> tournois</p>' +
      '<p class="c-game-card__joueurs"><b>612</b> joueurs</p></div>',
  );
});

test.each([
  ['fr', 0, null],
  ['fr', 1, '1 joueur'],
  ['fr', 2, '2 joueurs'],
  ['en', 0, null],
  ['en', 1, '1 player'],
  ['en', 2, '2 players'],
  ['en', 1234, '1,234 players'],
] as const)('accorde les joueurs en %s pour %i', (langue, joueurs, attendu) => {
  const html = rendre({ joueurs, langue }, { langue });

  if (attendu === null) expect(html).not.toContain('c-game-card__joueurs');
  else expect(texte(html.match(/<p class="c-game-card__joueurs">.*?<\/p>/)![0])).toBe(attendu);
});

test.each([
  [{ tournois: 0 }, 'joueurs', 'tournois'],
  [{ joueurs: 0 }, 'tournois', 'joueurs'],
])('un seul compte non nul : %o', (champs, present, absent) => {
  const html = rendre(champs);

  expect(html).toContain('c-game-card__chiffres');
  expect(html).toContain(`c-game-card__${present}`);
  expect(html).not.toContain(`c-game-card__${absent}`);
});

test('les deux comptes à zéro : pas de conteneur', () => {
  expect(rendre({ tournois: 0, joueurs: 0 })).not.toContain('c-game-card__chiffres');
});
