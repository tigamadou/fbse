import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { formaterHeure } from '@/i18n/formats';
import { MatchRow } from './MatchRow';

const rendre = renderToStaticMarkup;
const camps: [string, string] = ['Kpakpato', 'Ayaba'];
const heure = new Date('2026-10-24T13:00:00Z');

test.each([
  ['fr', 0, 'Vainqueur : Kpakpato'],
  ['fr', 1, 'Vainqueur : Ayaba'],
  ['en', 0, 'Winner: Kpakpato'],
  ['en', 1, 'Winner: Ayaba'],
] as const)('le vainqueur est en gras et annoncé en texte (%s, camp %i)', (langue, vainqueur, annonce) => {
  const html = rendre(<MatchRow langue={langue} camps={camps} score={[2, 1]} vainqueur={vainqueur} />);
  const perdant = vainqueur === 0 ? 1 : 0;

  expect(html).toContain(`c-match-row__camp--${vainqueur + 1} is-winner">${camps[vainqueur]}<`);
  expect(html).toContain(`c-match-row__camp--${perdant + 1} is-loser">${camps[perdant]}<`);
  expect(html).toContain(`<span class="u-sr-only">${annonce}</span>`);
});

test('sans vainqueur, aucune annonce ni classe perdant, même avec un score inégal', () => {
  const html = rendre(<MatchRow langue="fr" camps={camps} score={[2, 1]} />);

  expect(html).not.toContain('Vainqueur');
  expect(html).not.toContain('is-winner');
  expect(html).not.toContain('is-loser');
  expect(html).toContain('<span class="c-match-row__score">2 – 1</span>');
});

test('se lit dans l’ordre heure, camp 1, score, camp 2', () => {
  const html = rendre(<MatchRow langue="fr" camps={camps} score={[2, 1]} heure={heure} />);

  expect(
    html
      .replace(/<[^>]+>/g, '|')
      .split('|')
      .filter(Boolean),
  ).toEqual([formaterHeure(heure, 'fr'), 'Kpakpato', '2 – 1', 'Ayaba']);
});

test("l'heure passe par formaterHeure", () => {
  for (const langue of ['fr', 'en'] as const) {
    expect(rendre(<MatchRow langue={langue} camps={camps} heure={heure} />)).toContain(
      `<time class="c-match-row__heure" dateTime="2026-10-24T13:00:00.000Z">${formaterHeure(heure, langue)}</time>`,
    );
  }
});

test("le direct s'écrit en toutes lettres et remplace l'heure", () => {
  const html = rendre(<MatchRow langue="fr" camps={camps} score={[1, 1]} heure={heure} direct />);

  expect(html).toContain('<span class="c-match-row__direct">Direct</span>');
  expect(html).not.toContain('<time');
  expect(rendre(<MatchRow langue="en" camps={camps} direct />)).toContain('>Live</span>');
});

test('sans score, dit « contre »', () => {
  const html = rendre(<MatchRow langue="fr" camps={camps} />);

  expect(html).toContain('<span aria-hidden="true">–</span><span class="u-sr-only">contre</span>');
  expect(rendre(<MatchRow langue="en" camps={camps} />)).toContain('>versus</span>');
});

test('sans heure ni direct, garde la colonne vide', () => {
  expect(rendre(<MatchRow langue="fr" camps={camps} />)).toContain('<span class="c-match-row__heure"></span>');
});

test('la grille est dans la ligne, qui sert de conteneur pour s’adapter à sa largeur', () => {
  expect(rendre(<MatchRow langue="fr" camps={camps} />)).toMatch(
    /^<div class="c-match-row"><div class="c-match-row__grille">.*<\/div><\/div>$/,
  );
});
