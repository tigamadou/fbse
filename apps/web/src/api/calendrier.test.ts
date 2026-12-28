import { expect, test } from 'vitest';
import { type Calendrier, type TournoiCalendrier, tournoisDuJour } from './calendrier';

const tournoi = (slug: string): TournoiCalendrier => ({
  slug,
  nom: `Tournoi ${slug}`,
  langue: 'fr',
  debut: '2026-10-10',
  fin: '2026-10-10',
  statut: 'a-venir',
  jeux: [],
  format: null,
  en_ligne: true,
  lieu: 'En ligne',
});

const calendrier: Calendrier = {
  mois: '2026-10',
  precedent: null,
  suivant: null,
  aujourdhui: '2026-10-06',
  jours: [{ jour: '2026-10-10', tournois: ['b', 'inconnu', 'a'] }],
  tournois: { a: tournoi('a'), b: tournoi('b') },
  filtres: { jeux: [], departements: [] },
};

test('les tournois d’un jour, dans l’ordre reçu, sans les slugs inconnus', () => {
  expect(tournoisDuJour(calendrier, '2026-10-10').map((t) => t.slug)).toEqual(['b', 'a']);
});

test('un jour absent n’a aucun tournoi', () => {
  expect(tournoisDuJour(calendrier, '2026-11-10')).toEqual([]);
});

test('le calendrier ne connaît pas « Inscriptions ouvertes »', () => {
  // @ts-expect-error statut absent du contrat du calendrier
  const refuse: TournoiCalendrier = { ...tournoi('a'), statut: 'inscriptions-ouvertes' };

  expect(refuse.slug).toBe('a');
});
