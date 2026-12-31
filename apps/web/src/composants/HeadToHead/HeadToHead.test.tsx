import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { CONFRONTATIONS, fiche, MASQUE, ZANGBETO } from '@/app/[langue]/(demo)/demo/composants/c-match-header/donnees';
import type { Camp, Confrontations, FicheMatch } from '@/api/matchs';
import type { Langue } from '@/i18n/langues';
import { HeadToHead } from './HeadToHead';

const adresse = (slug: string, numero: number): string | undefined => `/tournois/${slug}/matchs/${numero}`;

const rendre = (
  partiel: Partial<FicheMatch> = {},
  confrontations: Partial<Confrontations> = {},
  langue: Langue = 'fr',
  adresseMatch = adresse,
) =>
  renderToStaticMarkup(
    <HeadToHead
      match={fiche({ confrontations: { ...CONFRONTATIONS, ...confrontations }, ...partiel })}
      langue={langue}
      tour={(ligne) => `Tour ${ligne.tour}`}
      adresseMatch={adresseMatch}
    />,
  );

/** Les parts de la barre : modificateur et proportion. */
const parts = (html: string) =>
  [...html.matchAll(/c-head-to-head__part--(\w+)" style="flex-grow:(\d+)"/g)].map(([, cote, n]) => [cote, Number(n)]);

test('rien sans confrontations', () => {
  expect(rendre({ confrontations: null })).toBe('');
});

test.each<[string, Camp]>([
  ['masqué', MASQUE],
  ['exempté', { genre: 'exempt' }],
  ['en attente', { genre: 'attente', issue: null, match: null }],
])('rien dès qu’un camp est %s, et aucune adresse demandée', (_, camp) => {
  const espion = vi.fn(adresse);

  expect(rendre({ a: camp }, {}, 'fr', espion)).toBe('');
  expect(rendre({ b: camp }, {}, 'fr', espion)).toBe('');
  expect(rendre({ a: camp, b: camp }, {}, 'fr', espion)).toBe('');
  expect(espion).not.toHaveBeenCalled();
});

test('le total, le bilan et la barre', () => {
  const html = rendre();

  expect(html).toContain('>6 matchs depuis 2025<');
  expect(html).not.toContain('dont');
  expect(html).toMatch(/c-head-to-head__camp--a is-winner.*?>Kpakpato<\/span> <strong[^>]*>4</);
  expect(html).toMatch(/c-head-to-head__camp--b is-loser.*?>2<\/strong> <span[^>]*>Zangbéto</);
  expect(parts(html)).toEqual([
    ['a', 4],
    ['b', 2],
  ]);
  expect(html).toContain('<span class="c-head-to-head__barre" aria-hidden="true">');
});

test('les nuls sont dits et ont leur part, au milieu', () => {
  const html = rendre({}, { total: 5, gagnes: [3, 1] });

  expect(html).toContain('>dont 1 nul<');
  expect(parts(html)).toEqual([
    ['a', 3],
    ['nul', 1],
    ['b', 1],
  ]);
});

test('que des nuls, ou à égalité : personne n’est marqué, la barre tient', () => {
  const nuls = rendre({}, { total: 2, gagnes: [0, 0] });
  expect(parts(nuls)).toEqual([['nul', 2]]);
  expect(nuls).toContain('>dont 2 nuls<');
  expect(nuls).not.toMatch(/is-winner|is-loser/);

  expect(rendre({}, { total: 2, gagnes: [1, 1] })).not.toMatch(/is-winner|is-loser/);
});

test('chaque ligne lit sa date, son libellé et son score, dans l’ordre des camps a et b', () => {
  const lignes = rendre()
    .split('<li>')
    .slice(1)
    .map((ligne) =>
      ligne
        .replace(/<[^>]+>/g, '|')
        .split('|')
        .map((morceau) => morceau.trim())
        .filter((morceau) => morceau && morceau !== '→')
        .join(' '),
    );

  expect(lignes).toEqual([
    '04.10.2026 Étape 2 — Tour 1 3 – 2',
    '13.09.2026 Étape 1 — Tour 1 2 – 3',
    '23.08.2026 Tekken Cotonou Monthly #8 — Tour 1 2 – 0',
    '09.08.2026 Coupe de l’Ouémé — Tour 1 1 – 2',
    '14.12.2025 Championnat national 2025 — Tour 1 2 – 1',
  ]);
});

test('la liste nommée : date, tournoi, tour, score et lien', () => {
  const espion = vi.fn(adresse);
  const html = rendre({}, {}, 'fr', espion);

  expect(html).toContain('<ul class="c-head-to-head__liste" role="list" aria-label="Dernières confrontations">');
  expect(html.match(/<li>/g)).toHaveLength(CONFRONTATIONS.derniers.length);
  expect(html).toContain('>04.10.2026<');
  expect(html).toContain('>3 – 2<');
  expect(html).toContain('<span>Étape 2</span> — Tour 1');
  expect(html).toContain('href="/tournois/etape-2/matchs/28"');
  expect(html).toContain('<span class="c-head-to-head__fleche" aria-hidden="true">→</span>');
  expect(espion.mock.calls[0]).toEqual(['etape-2', 28]);
});

test('une date du premier de l’an ne glisse pas, sans adresse ni lien ni flèche', () => {
  const [premiere] = CONFRONTATIONS.derniers;
  const html = rendre({}, { derniers: [{ ...premiere!, jour: '2026-01-01' }] }, 'en', () => undefined);

  expect(html).toContain('>01.01.2026<');
  expect(html).not.toMatch(/<a |→/);
  expect(html).toContain('<span lang="fr">Étape 2</span>');
  expect(html).toContain('>6 matches since 2025<');
});

test('les camps gardent l’ordre du match affiché', () => {
  const html = rendre({ a: ZANGBETO }, { gagnes: [2, 4] });

  expect(html).toMatch(/c-head-to-head__camp--a is-loser.*?>Zangbéto</);
});
