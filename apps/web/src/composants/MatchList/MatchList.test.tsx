import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { fiche, KPAKPATO, MASQUE } from '@/app/[langue]/(demo)/demo/composants/c-match-header/donnees';
import type { MatchServi } from '@/api/matchs';
import type { Langue } from '@/i18n/langues';
import { MatchList } from './MatchList';

type Ligne = Parameters<typeof MatchList>[0]['lignes'][number];

const ligne = (partiel: Partial<MatchServi> = {}, autres: Partial<Ligne> = {}): Ligne => ({
  match: fiche(partiel),
  tour: 'Grande finale',
  ...autres,
});

const rendre = (lignes: Ligne[], langue: Langue = 'fr') =>
  renderToStaticMarkup(<MatchList lignes={lignes} langue={langue} />);

const texte = (html: string, classe: string) => html.match(new RegExp(`class="${classe}[^"]*"[^>]*>([^<]*)<`))?.[1];
const camps = (html: string) => [...html.matchAll(/c-match-row__camp--\d[^"]*">([^<]*)</g)].map(([, nom]) => nom);
const mention = (html: string) => texte(html, 'c-match-row__mention');

test('vide : rien', () => {
  expect(rendre([])).toBe('');
});

test('une liste, un match par élément, dans l’ordre reçu', () => {
  const html = rendre([ligne({ numero: 30 }), ligne({ numero: 2, etat: 'en-direct' })]);

  expect(html).toMatch(/^<ul class="c-match-list" role="list"><li>/);
  expect(html.match(/<li>/g)).toHaveLength(2);
  expect(html.indexOf('M30')).toBeLessThan(html.indexOf('M2 '));
});

test('le contexte : numéro, tour, tournoi et date, les absents omis', () => {
  expect(rendre([ligne()])).toContain('>M28 · Grande finale<');
  expect(rendre([ligne({}, { tournoi: 'Open', jour: '2026-10-04' })])).toContain(
    '>M28 · Grande finale · Open · 04.10.2026<',
  );
});

test('la langue du tournoi ne porte que sur son nom', () => {
  expect(rendre([ligne({}, { tournoi: 'Open', lang: 'fr', jour: '2026-10-04' })], 'en')).toContain(
    '>M28 · Grande finale · <span lang="fr">Open</span> · 04.10.2026<',
  );
});

test('terminé : camps, score et vainqueur', () => {
  const html = rendre([ligne()]);

  expect(camps(html)).toEqual(['Kpakpato', 'Zangbéto']);
  expect(texte(html, 'c-match-row__score')).toBe('3 – 2');
  expect(html).toContain('camp--1 is-winner');
  expect(mention(html)).toBeUndefined();
});

test.each([
  ['a', ['Kpakpato', 'Zangbéto'], '3 – 2', 'Victoire'],
  ['b', ['Zangbéto', 'Kpakpato'], '2 – 3', 'Défaite'],
] as const)('vu du camp %s : lui en premier', (camp, noms, score, resultat) => {
  const html = rendre([ligne({}, { camp })]);

  expect(camps(html)).toEqual(noms);
  expect(texte(html, 'c-match-row__score')).toBe(score);
  expect(html).toContain(`camp--${camp === 'a' ? 1 : 2} is-winner`);
  expect(mention(html)).toBe(resultat);
});

test('le direct s’écrit, l’horaire donne l’heure, sauf annulé ou terminé avec sa date', () => {
  expect(rendre([ligne({ etat: 'en-direct', vainqueur: null })])).toContain('c-match-row__direct');
  expect(rendre([ligne({ etat: 'a-venir', score: null, vainqueur: null })])).toContain('<time');
  expect(rendre([ligne()])).toContain('<time');
  expect(rendre([ligne({}, { jour: '2026-10-04' })])).not.toContain('<time');
  expect(rendre([ligne({ etat: 'annule', vainqueur: null })])).not.toContain('<time');
  expect(rendre([ligne({ horaire: null })])).not.toContain('<time');
});

test.each(['a-venir', 'annule'] as const)('%s : aucun score, même servi', (etat) => {
  expect(rendre([ligne({ etat, vainqueur: null })])).toContain('<span class="u-sr-only">contre</span>');
});

test.each([
  [{ forfait: 'a', vainqueur: 'b' }, undefined, 'Forfait : Kpakpato'],
  [{ forfait: 'b', vainqueur: 'a' }, undefined, 'Forfait : Zangbéto'],
  [{ forfait: 'double', vainqueur: null }, undefined, 'Double forfait'],
  [{ score: [1, 1], vainqueur: null }, undefined, 'Match nul'],
  [{ etat: 'annule', vainqueur: null }, undefined, 'Match annulé'],
  [{ forfait: 'b', vainqueur: 'a' }, 'a', 'Victoire · Forfait : Zangbéto'],
  [{ forfait: 'b', vainqueur: 'a' }, 'b', 'Défaite · Forfait : Zangbéto'],
  [{ forfait: 'double', vainqueur: null }, 'a', 'Défaite · Double forfait'],
  [{ score: [1, 1], vainqueur: null }, 'b', 'Match nul'],
] as const)('mention de %o, camp %s', (partiel, camp, attendue) => {
  const html = rendre([ligne(partiel as Partial<MatchServi>, camp ? { camp } : {})]);

  expect(mention(html)).toBe(attendue);
  if ('forfait' in partiel) expect(texte(html, 'c-match-row__score')).toBe('');
});

test.each([
  ['fr', 'Joueur non affiché'],
  ['en', 'Player not shown'],
] as const)('camps masqués : la seule mention, aucun identifiant (%s)', (langue, masque) => {
  const un = rendre([ligne({ a: MASQUE, forfait: 'a', vainqueur: 'b' }, { adresse: '/m/1' })], langue);
  expect(camps(un)).toEqual([masque, 'Zangbéto']);
  expect(mention(un)).toContain(masque);
  expect(un).not.toContain('kpakpato');
  expect(un).not.toContain(KPAKPATO.nom);

  const deux = rendre([ligne({ a: MASQUE, b: MASQUE })], langue);
  expect(camps(deux)).toEqual([masque, masque]);
  expect(deux).not.toMatch(/kpakpato|zangb/i);
});

test('l’adresse donne le lien de la ligne ; sans elle, aucun lien', () => {
  expect(rendre([ligne({}, { adresse: '/m/28' })])).toContain('href="/m/28"');
  expect(rendre([ligne()])).not.toContain('<a ');
});
