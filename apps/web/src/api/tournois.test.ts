import { expect, test } from 'vitest';
import type { AnnuaireTournois, LigneTournoi, StatutTournoi } from './tournois';

const complete = {
  slug: 'open-fictif',
  nom: 'Open fictif',
  langue: 'fr',
  debut: '2099-10-10',
  fin: '2099-10-12',
  statut: 'a-venir',
  label: 'homologue',
  categorie: 'open',
  jeux: [{ slug: 'jeu-fictif', nom: 'Jeu fictif', code: 'JF' }],
  format: { participants: 'teams', titulaires: 5 },
  en_ligne: false,
  lieu: 'Salle fictive, Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 96,
  places: 128,
  ouverture: '2099-09-01',
} satisfies LigneTournoi;

test('le contrat accepte une ligne complète et une ligne aux champs absents', () => {
  const absente = {
    ...complete,
    format: null,
    departement: null,
    places: null,
    ouverture: null,
  } satisfies LigneTournoi;
  const annuaire = {
    base: 2,
    total: 2,
    page: 1,
    par_page: 20,
    tournois: [complete, absente],
    filtres: { jeux: complete.jeux, departements: [complete.departement], lieu: null, communaute: null },
  } satisfies AnnuaireTournois;

  expect(annuaire.tournois).toHaveLength(2);
});

test('un tournoi n’a pas de statut « inscriptions ouvertes »', () => {
  // @ts-expect-error : le contrat ne connaît que quatre statuts
  const statut: StatutTournoi = 'inscriptions-ouvertes';

  expect(statut).toBeTruthy();
});
