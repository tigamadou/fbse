import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import type { FicheJeu } from '@/api/fiche-jeu';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { TeamList } from './TeamList';

type Team = FicheJeu['teams'][number];

const team = (champs: Partial<Team> = {}): Team => ({
  slug: 'cotonou-titans',
  nom: 'Cotonou Titans',
  tag: 'CTN',
  logo: null,
  ville: 'Cotonou',
  membres: 8,
  ...champs,
});

const LOGO = { adresse: '/logo.svg', largeur: 80, hauteur: 80, partage: '/logo.svg', declinaisons: [] };

const rendre = (
  teams: Team[],
  langue: Langue = 'fr',
  adresse: (slug: string) => string | undefined = (slug) => `/teams/${slug}`,
) => renderToStaticMarkup(<TeamList teams={teams} langue={langue} adresse={adresse} />);

test('une liste vide ne rend rien', () => {
  expect(rendre([])).toBe('');
});

test('une liste sans titre, une entrée par team, dans l’ordre reçu', () => {
  const html = rendre([team({ slug: 'petite', nom: 'Petite' }), team({ slug: 'grande', nom: 'Grande' })]);

  expect(html).toMatch(/^<ul role="list" class="c-team-list">/);
  expect(html.match(/<li/g)).toHaveLength(2);
  expect(html).toMatch(/Petite.*Grande/);
  expect(html).not.toMatch(/<h[1-6]/);
});

test('avec adresse, sans logo : toute la ligne est un lien', () => {
  expect(rendre([team()])).toContain(
    '<a class="c-team-list__ligne" href="/teams/cotonou-titans"><span class="c-team-list__sigle">CTN</span> ' +
      '<span class="c-team-list__texte"><span class="c-team-list__nom">Cotonou Titans</span> ' +
      '<span class="c-team-list__detail">Cotonou\u00a0· 8\u00a0membres</span></span></a>',
  );
});

test('sans adresse : aucun lien, la même ligne', () => {
  const html = rendre([team()], 'fr', () => undefined);

  expect(html).not.toContain('<a');
  expect(html).toContain('<div class="c-team-list__ligne">');
  expect(html).toContain('Cotonou Titans');
});

test('l’adresse est demandée avec le slug de chaque team', () => {
  const adresse = vi.fn(() => undefined);

  rendre([team({ slug: 'une' }), team({ slug: 'deux' })], 'fr', adresse);

  expect(adresse.mock.calls).toEqual([['une'], ['deux']]);
});

test('avec logo : image décorative et différée, le tag passe dans le détail', () => {
  const html = rendre([team({ logo: LOGO })]);

  expect(html).toMatch(/<span class="c-team-list__sigle[^"]*"><img[^>]*loading="lazy"[^>]*alt=""/);
  expect(html).toContain('<span class="c-team-list__detail">CTN\u00a0· Cotonou\u00a0· 8\u00a0membres</span>');
});

test.each([
  ['fr', 1, 'membre'],
  ['fr', 8, 'membres'],
  ['fr', 1200, 'membres'],
  ['en', 1, 'member'],
  ['en', 8, 'members'],
  ['en', 1200, 'members'],
] as const)('le nombre de membres (%s, %d)', (langue, membres, mot) => {
  expect(rendre([team({ membres })], langue)).toContain(`· ${formaterNombre(membres, langue)}\u00a0${mot}</span>`);
});
