import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { TournoiAnnonce } from '@/api/fiche-jeu';
import type { Langue } from '@/i18n/langues';
import { TournamentList } from './TournamentList';

const tournoi = (partiel: Partial<TournoiAnnonce> = {}): TournoiAnnonce => ({
  slug: 'open',
  nom: 'Open',
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-10',
  lieu: 'Salle fictive',
  statut: 'a-venir',
  ...partiel,
});

const aVenir = (tournois: TournoiAnnonce[], langue: Langue = 'fr', adresses: (string | undefined)[] = []) =>
  renderToStaticMarkup(<TournamentList type="a-venir" tournois={tournois} langue={langue} adresses={adresses} />);
const passes = (tournois: TournoiAnnonce[], langue: Langue = 'fr', adresses: (string | undefined)[] = []) =>
  renderToStaticMarkup(<TournamentList type="passes" tournois={tournois} langue={langue} adresses={adresses} />);
const compte = (html: string, motif: RegExp) => html.match(motif)?.length ?? 0;

afterEach(() => {
  vi.unstubAllEnvs();
});

test('une liste vide ne rend rien', () => {
  expect(aVenir([])).toBe('');
  expect(passes([])).toBe('');
});

test('garde l’ordre reçu, sans titre', () => {
  const html = aVenir([tournoi({ nom: 'Second', debut: '2026-12-01' }), tournoi({ nom: 'Premier' })]);

  expect(html).toMatch(/Second.*Premier/);
  expect(html).not.toMatch(/<h[1-6]/);
  expect(html).toContain('class="c-tournament-list c-tournament-list--a-venir"');
});

describe('dates', () => {
  test.each([
    ['fr', 'sam. 10 oct. 2026'],
    ['en', 'Sat, 10 Oct 2026'],
  ] as const)('au jour près (%s)', (langue, date) => {
    const html = aVenir([tournoi()], langue);

    expect(html).toContain(`<time dateTime="2026-10-10">${date}</time>`);
    expect(compte(html, /<time /g)).toBe(1);
  });

  test('sur plusieurs jours : deux dates séparées par un tiret', () => {
    const html = passes([tournoi({ fin: '2026-10-12' })]);

    expect(html).toContain(
      '<time dateTime="2026-10-10">sam. 10 oct. 2026</time> – <time dateTime="2026-10-12">lun. 12 oct. 2026</time>',
    );
  });

  test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('le jour écrit ne dépend pas du fuseau (%s)', (fuseau) => {
    vi.stubEnv('TZ', fuseau);

    expect(aVenir([tournoi()])).toContain('>sam. 10 oct. 2026</time>');
  });
});

describe('lieu et statut', () => {
  test('à venir : le lieu et le statut', () => {
    const html = aVenir([tournoi()]);

    expect(html).toContain('<span class="c-tournament-list__lieu">Salle fictive</span>');
    expect(html).toContain('c-status--a-venir');
  });

  test('un lieu vide ne laisse aucun élément', () => {
    expect(aVenir([tournoi({ lieu: '' })])).not.toContain('__lieu');
  });

  test('passés : ni lieu ni statut', () => {
    const html = passes([tournoi()]);

    expect(html).not.toContain('__lieu');
    expect(html).not.toContain('c-status');
    expect(html).toContain('class="c-tournament-list c-tournament-list--passes"');
  });

  test.each([
    ['fr', 'en-cours', 'En cours'],
    ['fr', 'a-venir', 'À venir'],
    ['en', 'en-cours', 'In progress'],
    ['en', 'a-venir', 'Upcoming'],
  ] as const)('statut en toutes lettres (%s, %s)', (langue, statut, texte) => {
    expect(aVenir([tournoi({ statut })], langue)).toContain(`${texte}</span>`);
  });
});

test('le contenu resté en français porte sa langue', () => {
  const anglais = aVenir([tournoi()], 'en');

  expect(anglais).toContain('<span class="c-tournament-list__nom" lang="fr">Open</span>');
  expect(anglais).toContain('<span class="c-tournament-list__lieu" lang="fr">Salle fictive</span>');
  expect(aVenir([tournoi()], 'fr')).not.toContain('lang=');
  expect(aVenir([tournoi({ langue: 'en' })], 'en')).not.toContain('lang=');
});

describe('liens', () => {
  test('une adresse : un seul lien sur la ligne, tel quel', () => {
    const html = aVenir([tournoi()], 'en', ['/en/tournois/open']);

    expect(compte(html, /<a /g)).toBe(1);
    expect(html).toContain('<a class="c-tournament-list__ligne" href="/en/tournois/open">');
  });

  test('sans adresse : aucun lien', () => {
    const html = passes([tournoi(), tournoi({ slug: 'deux' })], 'fr', ['/a', undefined]);

    expect(compte(html, /<a /g)).toBe(1);
    expect(html).toContain('<div class="c-tournament-list__ligne">');
  });
});
