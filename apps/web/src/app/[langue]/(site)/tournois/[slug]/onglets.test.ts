import { expect, test } from 'vitest';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { ongletsDe } from './onglets';

const tournoi = (inscrits: number) => ({ slug: 'coupe', inscrits }) as FicheTournoi;

test('sans inscrit, la présentation seule', () => {
  expect(ongletsDe(tournoi(0), 'fr')).toEqual([
    { cle: 'presentation', libelle: 'Présentation', adresse: '/tournois/coupe' },
  ]);
});

test.each([
  ['fr', '/tournois/coupe', 'Présentation', '1\u202f112'],
  ['en', '/en/tournois/coupe', 'Overview', '1,112'],
] as const)('avec des inscrits (%s) : deux onglets, compteur formaté', (langue, adresse, presentation, compteur) => {
  expect(ongletsDe(tournoi(1112), langue)).toEqual([
    { cle: 'presentation', libelle: presentation, adresse },
    { cle: 'participants', libelle: 'Participants', adresse: `${adresse}/participants`, compteur },
  ]);
});
