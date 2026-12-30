import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Adresse } from '@/api/annuaires';
import type { LigneTournoi } from '@/api/tournois';
import type { Langue } from '@/i18n/langues';
import { TournamentDirectory } from './TournamentDirectory';

const jeu = (rang: number) => ({ slug: `jeu-${rang}`, nom: `Jeu ${rang}`, code: `J${rang}` });

const tournoi = (partiel: Partial<LigneTournoi> = {}): LigneTournoi => ({
  slug: 'open',
  nom: 'Open fictif',
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-10',
  statut: 'a-venir',
  label: 'officiel',
  categorie: 'open',
  jeux: [jeu(1)],
  format: { participants: 'joueurs', titulaires: null },
  en_ligne: false,
  lieu: 'Salle fictive, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 96,
  places: 128,
  ouverture: null,
  ...partiel,
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-09-01T12:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

const adresse: Adresse = (slug) => `/tournois/${slug}`;

const rendre = (tournois: LigneTournoi[], langue: Langue = 'fr', vers: Adresse = adresse) =>
  renderToStaticMarkup(<TournamentDirectory langue={langue} tournois={tournois} adresse={vers} />);

const un = (partiel: Partial<LigneTournoi> = {}, langue: Langue = 'fr') => rendre([tournoi(partiel)], langue);

/** Texte lu dans le premier élément d'une classe, balises retirées. */
const texte = (html: string, element: string) => {
  const ouverture = new RegExp(`<(\\w+)[^>]*class="c-tournament-directory__${element}"[^>]*>`).exec(html);
  if (!ouverture) return undefined;
  const suite = html.slice(ouverture.index);
  return suite
    .slice(0, suite.indexOf(`</${ouverture[1]}>${element === 'code' ? '<p' : ''}`))
    .replace(/<[^>]*>/g, '')
    .replaceAll('\u00a0', ' ')
    .replaceAll('\u202f', ' ');
};

test('sans tournoi, ne rend rien', () => {
  expect(rendre([])).toBe('');
});

test('une ligne par tournoi, dans l’ordre reçu', () => {
  const html = rendre([tournoi({ slug: 'b', nom: 'Deux' }), tournoi({ slug: 'a', nom: 'Un' })]);

  expect(html).toMatch(/^<ul role="list" class="c-tournament-directory"><li><article/);
  expect(html.match(/<article/g)).toHaveLength(2);
  expect(html.indexOf('>Deux<')).toBeLessThan(html.indexOf('>Un<'));
});

test('le nom mène à la page du tournoi', () => {
  expect(un()).toContain('<h2 class="c-tournament-directory__nom"><a href="/tournois/open">Open fictif</a></h2>');
});

test('sans page ouverte, aucun lien', () => {
  const html = rendre([tournoi()], 'fr', () => undefined);

  expect(html).toContain('<h2 class="c-tournament-directory__nom">Open fictif</h2>');
  expect(html).not.toContain('<a ');
});

test.each<[string, Partial<LigneTournoi>, string, string]>([
  ['un jeu avec des places', {}, '96 / 128 inscrits', '96 / 128 registered'],
  ['aucun inscrit', { inscrits: 0 }, '0 / 128 inscrits', '0 / 128 registered'],
  ['sans limite, 0', { places: null, inscrits: 0 }, '0 inscrit', '0 registered'],
  ['sans limite, 1', { places: null, inscrits: 1 }, '1 inscrit', '1 registered'],
  ['sans limite, 2', { places: null, inscrits: 2 }, '2 inscrits', '2 registered'],
  ['plusieurs jeux', { jeux: [jeu(1), jeu(2)] }, '96 inscrits', '96 registered'],
  ['des milliers', { inscrits: 1200, places: 2048 }, '1 200 / 2 048 inscrits', '1,200 / 2,048 registered'],
])('écrit les inscrits : %s', (_cas, partiel, fr, en) => {
  expect(texte(un(partiel), 'inscrits')).toBe(fr);
  expect(texte(un(partiel, 'en'), 'inscrits')).toBe(en);
});

test.each<[string, Partial<LigneTournoi>, string, string]>([
  ['des places, personne', { inscrits: 0 }, '128 places ouverture le 20 oct.', '128 spots opens 20 Oct'],
  ['une place, personne', { inscrits: 0, places: 1 }, '1 place ouverture le 20 oct.', '1 spot opens 20 Oct'],
  ['deux places', { inscrits: 0, places: 2 }, '2 places ouverture le 20 oct.', '2 spots opens 20 Oct'],
  ['sans places, personne', { inscrits: 0, places: null }, 'Ouverture le 20 oct.', 'Opens 20 Oct'],
  ['déjà des inscrits', { inscrits: 1 }, '1 / 128 inscrits ouverture le 20 oct.', '1 / 128 registered opens 20 Oct'],
  [
    'déjà des inscrits, sans places',
    { inscrits: 2, places: null },
    '2 inscrits ouverture le 20 oct.',
    '2 registered opens 20 Oct',
  ],
])('annonce l’ouverture à venir : %s', (_cas, partiel, fr, en) => {
  const avec = { ouverture: '2026-10-20', ...partiel };

  expect(texte(un(avec), 'inscrits')).toBe(fr);
  expect(texte(un(avec, 'en'), 'inscrits')).toBe(en);
});

test.each(['en-cours', 'termine', 'annule'] as const)('aucune ouverture quand le statut est %s', (statut) => {
  expect(texte(un({ statut, ouverture: '2026-10-20' }), 'inscrits')).toBe('96 / 128 inscrits');
});

test.each([
  [1, 'J1', 'Jeu 1'],
  [2, 'J1+ 1', 'Jeu 1, Jeu 2'],
  [3, 'J1+ 2', 'Jeu 1, Jeu 2, Jeu 3'],
])('avec %i jeux : le code du premier, le nombre des autres et tous les noms', (n, code, noms) => {
  const html = un({ jeux: [1, 2, 3].slice(0, n).map(jeu) });

  expect(html).toContain('<span class="c-tournament-directory__code" aria-hidden="true">');
  expect(texte(html, 'code')).toBe(code);
  expect(texte(html, 'jeux')).toBe(noms);
});

test.each<[string, Partial<LigneTournoi>, string | undefined]>([
  ['en duel', {}, '1v1'],
  ['par teams de 5', { format: { participants: 'teams', titulaires: 5 } }, 'Teams de 5'],
  ['par teams', { format: { participants: 'teams', titulaires: null } }, 'Teams'],
  ['à plusieurs formats', { format: null, jeux: [jeu(1), jeu(2)] }, 'Plusieurs formats'],
  ['inconnu', { format: null }, undefined],
])('écrit le format %s', (_cas, partiel, attendu) => {
  expect(texte(un(partiel), 'format')).toBe(attendu);
});

test('le lieu et le département', () => {
  expect(texte(un(), 'lieu')).toBe('Salle fictive, Cotonou Littoral');
  expect(texte(un({ departement: null }), 'lieu')).toBe('Salle fictive, Cotonou');
});

test('en ligne : la mention dans la langue de la page, sans département', () => {
  const partiel = { en_ligne: true, lieu: 'En ligne' };

  expect(texte(un(partiel), 'lieu')).toBe('En ligne');
  expect(texte(un(partiel, 'en'), 'lieu')).toBe('Online');
  expect(un(partiel)).not.toContain('c-tournament-directory__departement');
});

test.each([
  ['a-venir', 'À venir'],
  ['en-cours', 'En cours'],
  ['termine', 'Terminé'],
  ['annule', 'Annulé'],
] as const)('montre le statut %s, sans « Inscriptions ouvertes » ni bouton', (statut, libelle) => {
  const html = un({ statut, ouverture: '2026-10-20' });

  expect(html).toContain(`c-status--${statut}`);
  expect(html).toContain(`</span>${libelle}</span>`);
  expect(html).not.toMatch(/Inscriptions ouvertes|<button/);
});

test('dit chacun des trois labels', () => {
  expect(un({ label: 'officiel' })).toContain('c-label--officiel');
  expect(un({ label: 'communautaire' })).toContain('c-label--communautaire');
  expect(un({ label: 'homologue' })).toContain('<span class="c-label c-label--dense">Homologué FBSE</span>');
  expect(un({ label: 'homologue' }, 'en')).toContain('>FBSE-approved</span>');
});

test('l’année en cours ne s’écrit pas, la date complète est toujours dans « datetime »', () => {
  const html = un();

  expect(html).toContain('<time dateTime="2026-10-10">');
  expect(texte(html, 'date')).toBe('10 sam. oct.');
});

test('une autre année s’écrit, d’après l’heure du Bénin', () => {
  vi.setSystemTime(new Date('2026-12-31T23:30:00Z'));

  expect(texte(un(), 'date')).toBe('10 sam. oct. 2026');
  expect(texte(un({ debut: '2027-01-09', fin: '2027-01-09' }), 'date')).toBe('9 sam. janv.');
});

test('sur plusieurs jours, la fin suit le début', () => {
  const html = un({ fin: '2026-10-12' });

  expect(texte(html, 'date')).toBe('10 sam. oct. au 12 oct.');
  expect(html).toContain('<time dateTime="2026-10-12">au 12 oct.</time>');
});

test('à cheval sur deux années, l’autre année s’écrit avec sa date', () => {
  expect(texte(un({ debut: '2026-12-30', fin: '2027-01-02' }), 'date')).toBe('30 mer. déc. au 2 janv. 2027');
});

test('page en anglais, tournoi en français : « lang » sur le nom et le lieu seulement', () => {
  const html = un({}, 'en');

  expect(html).toContain('<h2 class="c-tournament-directory__nom" lang="fr">');
  expect(html).toContain('<span class="c-tournament-directory__salle" lang="fr">');
  expect(html.match(/lang="fr"/g)).toHaveLength(2);
  expect(un()).not.toContain('lang=');
});
