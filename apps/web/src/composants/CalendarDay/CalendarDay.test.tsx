import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import type { TournoiCalendrier } from '@/api/calendrier';
import { PAGES } from '@/config/navigation';
import type { Langue } from '@/i18n/langues';
import { tournoi } from '../../app/[langue]/(demo)/demo/composants/c-calendar/donnees';
import { CalendarDay } from './CalendarDay';

type Options = { langue?: Langue; adresse?: (slug: string) => string | undefined };
const rendre = (tournois: TournoiCalendrier[], { langue = 'fr', adresse }: Options = {}) =>
  renderToStaticMarkup(
    <CalendarDay langue={langue} jour="2026-10-10" tournois={tournois} adresse={adresse ?? ((slug) => `/t/${slug}`)} />,
  );
const compte = (html: string, motif: RegExp) => html.match(motif)?.length ?? 0;
const texte = (html: string) => html.replace(/<[^>]+>/g, '');
const detail = (html: string) => /<p class="c-calendar-day__detail">(.*?)<\/p>/.exec(html)?.[1] ?? '';

describe('titre et nombre', () => {
  test.each([
    [0, 'aucun tournoi'],
    [1, '1\u00a0tournoi'],
    [2, '2\u00a0tournois'],
  ])('à %s tournoi(s)', (nombre, dit) => {
    const html = rendre(Array.from({ length: nombre }, (_, i) => tournoi({ slug: `t${i}` })));

    expect(html).toContain('<h2 class="c-calendar-day__jour">Samedi 10 octobre</h2>');
    expect(html).toContain(`<p class="c-calendar-day__nombre">${dit}</p>`);
    expect(compte(html, /<h[1-6]/g)).toBe(1);
  });
});

test.each([
  ['fr', '/contact?objet=tournoi', 'Aucun tournoi ce jour.', 'Organiser un tournoi'],
  ['en', '/en/contact?objet=tournoi', 'No tournament on this day.', 'Organise a tournament'],
] as const)('un jour vide propose d’organiser un tournoi (%s)', (langue, adresse, phrase, lien) => {
  const html = rendre([], { langue });

  expect(html).toContain(phrase);
  expect(html).toContain(`href="${adresse}">${lien}</a>`);
  expect(html).not.toContain('<ul');
});

describe('une carte', () => {
  test.each([
    [null, 'Salle fictive, Cotonou'],
    [{ participants: 'joueurs', titulaires: 1 }, 'Salle fictive, Cotonou 1v1'],
    [{ participants: 'teams', titulaires: 5 }, 'Salle fictive, Cotonou Teams de 5'],
    [{ participants: 'teams', titulaires: null }, 'Salle fictive, Cotonou Teams'],
  ] as const)('lieu et format %o', (format, attendu) => {
    expect(texte(detail(rendre([tournoi({ format })])))).toBe(attendu);
  });

  test('un lieu vide ne laisse aucun élément', () => {
    const html = rendre([tournoi({ lieu: '' })]);

    expect(detail(html)).toBe('<span>1v1</span>');
    expect(rendre([tournoi({ lieu: '', format: null })])).not.toContain('__detail');
  });

  test('plusieurs jours : la période est écrite', () => {
    expect(texte(detail(rendre([tournoi({ fin: '2026-10-12', format: null })])))).toBe(
      'Salle fictive, Cotonou 10 – 12 oct.',
    );
  });

  test('plusieurs jeux : code du premier, « + n », noms dits au lecteur d’écran', () => {
    const jeux = ['A', 'B', 'C'].map((code) => ({ slug: code, nom: `Jeu ${code}`, code }));
    const html = rendre([tournoi({ jeux })]);

    expect(html).toContain('<span class="c-calendar-day__code" aria-hidden="true">A +\u00a02</span>');
    expect(html).toContain('<span class="u-sr-only">Jeu A, Jeu B, Jeu C</span>');
  });

  test('sans jeu : ni boîte ni texte vide', () => {
    const html = rendre([tournoi({ jeux: [] })]);

    expect(html).not.toContain('__code');
    expect(html).not.toContain('u-sr-only');
  });

  test.each([
    ['a-venir', 'À venir'],
    ['en-cours', 'En cours'],
    ['termine', 'Terminé'],
    ['annule', 'Annulé'],
  ] as const)('statut %s en toutes lettres', (statut, dit) => {
    const html = rendre([tournoi({ statut })]);

    expect(html).toContain(`${dit}</span>`);
    expect(html).not.toContain('Inscriptions ouvertes');
    expect(html).not.toContain('En direct');
  });

  test('nom et lieu restés en français portent leur langue', () => {
    const anglais = rendre([tournoi()], { langue: 'en' });

    expect(anglais).toContain('<p class="c-calendar-day__nom" lang="fr">');
    expect(anglais).toContain('<span lang="fr">Salle fictive, Cotonou</span>');
    expect(rendre([tournoi()])).not.toContain('lang=');
  });

  test('un seul lien par carte, aucun sans adresse', () => {
    const deux = [tournoi(), tournoi({ slug: 'deux' })];

    expect(compte(rendre(deux), /<a /g)).toBe(2);
    expect(rendre(deux)).toContain('<a href="/t/open">Open fictif</a>');
    expect(rendre(deux, { adresse: () => undefined })).not.toContain('<a ');
  });
});

test('contact fermé : un jour vide ne mène nulle part', () => {
  const { disponible } = PAGES.contact;
  PAGES.contact.disponible = false;
  try {
    const html = rendre([]);

    expect(html).toContain('Aucun tournoi ce jour.');
    expect(html).not.toContain('<a ');
  } finally {
    PAGES.contact.disponible = disponible;
  }
});
