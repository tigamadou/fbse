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

test('sans les nouvelles propriétés, le HTML d’une ligne ne change pas', () => {
  expect(rendre(<MatchRow langue="fr" camps={camps} score={[2, 1]} heure={heure} vainqueur={0} />)).toBe(
    '<div class="c-match-row"><div class="c-match-row__grille">' +
      '<time class="c-match-row__heure" dateTime="2026-10-24T13:00:00.000Z">14\u00a0h\u00a000</time>' +
      '<span class="c-match-row__camp c-match-row__camp--1 is-winner">Kpakpato</span>' +
      '<span class="c-match-row__score">2 – 1</span>' +
      '<span class="c-match-row__camp c-match-row__camp--2 is-loser">Ayaba</span>' +
      '<span class="u-sr-only">Vainqueur : Kpakpato</span></div></div>',
  );
});

test('le contexte précède la grille, la mention la suit', () => {
  const html = rendre(<MatchRow langue="fr" camps={camps} contexte="M28 · Finale" mention="Match nul" />);

  expect(html).toMatch(
    /^<div class="c-match-row"><div class="c-match-row__contexte">M28 · Finale<\/div><div class="c-match-row__grille">.*<\/div><div class="c-match-row__mention">Match nul<\/div><\/div>$/,
  );
  expect(html).not.toContain('<a ');
});

test.each([
  ['fr', ', Kpakpato contre Ayaba'],
  ['en', ', Kpakpato versus Ayaba'],
] as const)('avec une adresse, le contexte est un lien qui nomme les deux camps (%s)', (langue, suite) => {
  const html = rendre(<MatchRow langue={langue} camps={camps} contexte="M28" adresse="/m/28" />);

  expect(html).toContain(
    `<div class="c-match-row__contexte"><a class="c-match-row__lien" href="/m/28">M28<span class="u-sr-only">${suite}</span></a></div>`,
  );
});

test('une adresse sans contexte ne donne aucun lien', () => {
  expect(rendre(<MatchRow langue="fr" camps={camps} adresse="/m/28" />)).not.toContain('<a ');
});

test('« lang » ne porte que sur le contexte, pas sur le nom des camps du lien', () => {
  expect(rendre(<MatchRow langue="fr" camps={camps} contexte="Open" lang="en" />)).toContain(
    '<div class="c-match-row__contexte" lang="en">Open</div>',
  );
  const lien = rendre(<MatchRow langue="fr" camps={camps} contexte="Open" lang="en" adresse="/m/28" />);

  expect(lien).toContain('<div class="c-match-row__contexte"><a');
  expect(lien).toContain('<span lang="en">Open</span><span class="u-sr-only">');
});
