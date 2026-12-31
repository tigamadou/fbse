import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Camp, MatchServi } from '@/api/bracket';
import { phraseMatch } from '@/api/bracket-tours';
import { joueur, match } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import { BracketMatch } from './BracketMatch';

type Options = { langue?: 'fr' | 'en'; adresse?: string; dense?: boolean };

function rendre(partiel: Partial<MatchServi> = {}, { langue = 'fr', ...options }: Options = {}) {
  const racine = renderToStaticMarkup(<BracketMatch match={match(partiel)} langue={langue} {...options} />);
  return racine;
}

/** Les lignes de camp, dans l'ordre : leurs classes et leur contenu. */
const camps = (html: string) =>
  [...html.matchAll(/<span class="(c-bracket-match__camp[^"]*)">((?:<span[^>]*>[^<]*<\/span>)*)<\/span>/g)].map(
    ([, classes = '', contenu = '']) => ({
      classes,
      textes: [...contenu.matchAll(/>([^<]*)<\/span>/g)].map(([, texte]) => texte),
    }),
  );

/** Ce qu'un lecteur d'écran entend. */
const lu = (html: string) => /<span class="u-sr-only">([^<]*)<\/span>/.exec(html)?.[1];

afterEach(() => {
  vi.unstubAllEnvs();
});

test('le vainqueur et le perdant d’après « vainqueur », jamais d’après le score', () => {
  const [a, b] = camps(rendre({ score: [2, 1], vainqueur: 'b' }));

  expect(a?.classes).toContain('is-loser');
  expect(b?.classes).toContain('is-winner');
  expect(a?.textes).toEqual(['1', 'Kpakpato', '2']);
  expect(b?.textes).toEqual(['8', 'Ayaba', '1']);
});

test('sans vainqueur, ni gagnant ni perdant', () => {
  expect(rendre({ score: [1, 1], vainqueur: null })).not.toMatch(/is-winner|is-loser/);
});

test('un camp non affichable ne laisse passer ni nom, ni tête de série, ni identifiant', () => {
  const trop = {
    ...(joueur('Secret', 77, { slug: 'secret-slug', tag: 'SEC', nom_civil: 'Jean Secret' }) as object),
    genre: 'masque',
  } as unknown as Camp;

  const html = rendre({ a: trop }, { adresse: '/matchs/9' });

  expect(html).toContain('Joueur non affiché');
  expect(html).not.toMatch(/secret|SEC\b|>77</i);
  expect(camps(html)[0]?.textes).toEqual(['', 'Joueur non affiché', '2']);
});

test('ni nom civil, ni département, ni image, ni team d’un camp montré', () => {
  const a = joueur('Kpakpato', 1, {
    nom_civil: 'Nom Civil',
    departement: { cle: 'littoral', nom: 'Littoral' },
    image: {
      adresse: '/medias/portrait.webp',
      largeur: 320,
      hauteur: 320,
      partage: '/medias/portrait-partage.webp',
      declinaisons: [],
    },
    team: { slug: 'les-amazones', nom: 'Les Amazones', tag: 'AMZ' },
  });

  expect(rendre({ a })).not.toMatch(/Nom Civil|Littoral|<img|portrait|amazones|AMZ/i);
});

test('une team montre sa tête de série et son nom', () => {
  const equipe = { ...(joueur('Amazones', 3) as Extract<Camp, { slug: string }>), genre: 'team' as const };
  const [a] = camps(rendre({ a: equipe }));

  expect(a?.textes).toEqual(['3', 'Amazones', '2']);
});

test('un score de zéro s’écrit', () => {
  const [, b] = camps(rendre({ score: [2, 0] }));

  expect(b?.textes).toEqual(['8', 'Ayaba', '0']);
});

test('un camp en attente dit d’où il vient', () => {
  const html = rendre({
    etat: 'a-venir',
    score: null,
    vainqueur: null,
    b: { genre: 'attente', issue: 'vainqueur', match: 12 },
  });

  expect(camps(html)[1]).toEqual({
    classes: 'c-bracket-match__camp is-attente',
    textes: ['', 'vainqueur de M12', ''],
  });
});

test('un exempté n’a ni lien ni score, même avec une adresse', () => {
  const html = rendre(
    { etat: 'exempte', b: { genre: 'exempt' }, score: null, vainqueur: null },
    { adresse: '/matchs/9' },
  );

  expect(html).not.toContain('<a');
  expect(html).toContain('class="c-bracket-match is-exempte"');
  expect(camps(html)[1]).toEqual({ classes: 'c-bracket-match__camp is-exempt', textes: ['', 'exempté', ''] });
});

test('à venir : aucun score, l’heure et le poste sont lus après la phrase', () => {
  const partiel = { etat: 'a-venir', score: null, vainqueur: null } as const;
  const html = rendre({ ...partiel, horaire: '2026-10-10T14:00:00Z', poste: 'Poste 10' });

  expect(camps(html).map(({ textes }) => textes.at(-1))).toEqual(['', '']);
  expect(lu(html)).toBe(`${phraseMatch(match(partiel), 'fr')}, 15\u00a0h\u00a000, Poste 10`);
  expect(html).toContain('<span>M9 · 15\u00a0h\u00a000 · Poste 10</span>');
});

test('un score à venir servi par erreur n’est pas montré', () => {
  const html = rendre({ etat: 'a-venir', score: [0, 0], vainqueur: null });

  expect(camps(html).map(({ textes }) => textes.at(-1))).toEqual(['', '']);
});

test('en direct : la carte est marquée et le dit', () => {
  const html = rendre({ etat: 'en-direct', vainqueur: null, poste: 'Poste 2' });

  expect(html).toContain('class="c-bracket-match is-direct"');
  expect(html).toContain('<span class="c-bracket-match__direct">En direct</span>');
  expect(lu(html)).toMatch(/en direct, Poste 2$/);
  expect(camps(html).map(({ textes }) => textes.at(-1))).toEqual(['2', '1']);
});

test('un match terminé se lit par sa phrase seule, l’horaire reste affiché', () => {
  const partiel = { horaire: '2026-10-10T14:00:00Z', poste: 'Poste 10' };
  const html = rendre(partiel);

  expect(lu(html)).toBe(phraseMatch(match(), 'fr'));
  expect(html).toContain('Poste 10</span>');
  expect(html).not.toContain('En direct');
});

test('sans horaire ni poste, aucun séparateur orphelin', () => {
  const html = rendre({ etat: 'a-venir', score: null, vainqueur: null, horaire: null, poste: '' });

  expect(html).toContain('<span>M9</span>');
  expect(html).not.toContain('·');
  expect(lu(html)).toBe(phraseMatch(match({ etat: 'a-venir', score: null, vainqueur: null }), 'fr'));
});

describe('forfait', () => {
  test('« forfait » à la place du score du seul camp fautif', () => {
    const html = rendre({ forfait: 'b', score: [2, 0], vainqueur: 'a' });

    expect(camps(html).map(({ textes }) => textes.at(-1))).toEqual(['2', 'forfait']);
  });

  test('aux deux camps en cas de double forfait', () => {
    const html = rendre({ forfait: 'double', score: null, vainqueur: null });

    expect(camps(html).map(({ textes }) => textes.at(-1))).toEqual(['forfait', 'forfait']);
    expect(html).not.toMatch(/is-winner|is-loser/);
  });
});

test('un match annulé est écrit comme tel', () => {
  const html = rendre({ etat: 'annule', score: null, vainqueur: null });

  expect(html).toContain('<span>M9 · Annulé</span>');
});

test('un score corrigé est lu', () => {
  expect(lu(rendre({ corrige: true }))).toBe(`${phraseMatch(match(), 'fr')}, Score corrigé`);
});

test('hors du texte lu, tout est caché aux lecteurs d’écran', () => {
  const html = rendre({ corrige: true }, { adresse: '/matchs/9' });

  expect(html).toMatch(/^<a [^>]*><span class="u-sr-only">[^<]*<\/span><span [^>]*aria-hidden="true"/);
  expect(html.match(/aria-hidden/g)).toHaveLength(1);
  // Rien après la partie cachée
  expect(html).toMatch(/<\/span><\/span><\/span><\/a>$/);
});

test('un seul lien, vers le match ; sans adresse, un simple bloc', () => {
  const avec = rendre({}, { adresse: '/tournois/open/matchs/9' });

  expect(avec.match(/<a /g)).toHaveLength(1);
  expect(avec).toContain('href="/tournois/open/matchs/9"');
  expect(rendre()).toMatch(/^<div class="c-bracket-match">/);
});

test('la version serrée est marquée', () => {
  expect(rendre({}, { dense: true })).toContain('class="c-bracket-match c-bracket-match--dense"');
});

test('en anglais, aucun texte d’interface français, et l’heure du Bénin quel que soit le serveur', () => {
  vi.stubEnv('TZ', 'Pacific/Kiritimati');
  const html = [
    rendre(
      { etat: 'en-direct', vainqueur: null, horaire: '2026-10-10T14:00:00Z', a: { genre: 'masque' } },
      { langue: 'en' },
    ),
    rendre({ forfait: 'double', score: null, vainqueur: null, corrige: true }, { langue: 'en' }),
    rendre({ etat: 'annule', score: null, vainqueur: null }, { langue: 'en' }),
  ].join('');

  expect(html).toContain('15:00');
  expect(html).toContain('Player not shown');
  expect(html).not.toMatch(/forfait|En direct|en direct|Annulé|corrigé|contre|vainqueur|affiché/);
});

test('la ligne d’un camp non affiché est marquée, pour que sa mention ne soit jamais abrégée', () => {
  const [a, b] = camps(rendre({ a: { genre: 'masque' } }));

  expect(a?.classes).toContain('is-masque');
  expect(b?.classes).not.toContain('is-masque');
});
