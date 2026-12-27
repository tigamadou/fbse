import { expect, test } from 'vitest';
import type { FicheLieu, Responsable } from './lieux';

const complete = {
  slug: 'lieu-fictif',
  nom: 'Lieu fictif',
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  capacite: 120,
  postes: 24,
  adresse: 'Rue 1',
  latitude: 6.3604,
  longitude: 2.4632,
  homologue: true,
  detail_postes: '16 consoles, 8 PC',
  equipements: ['pc'],
  precision_equipements: 'Casques',
  connexion: 'Fibre',
  accessibilite: 'Plain-pied',
  horaires: '10 h – 22 h',
  langue: 'fr',
  photos: [],
  responsable: { nom: 'Personne fictive', telephone: '+229 01 00 00 00 00', courriel: 'lieu@example.example' },
  accueille_tournois: true,
  tournois: { nombre: 1, a_venir: [], passes: [] },
  lien: { prefixe: 'l', code: 'fictif' },
} satisfies FicheLieu;

const depouillee = {
  ...complete,
  capacite: null,
  postes: null,
  adresse: '',
  latitude: null,
  longitude: null,
  detail_postes: '',
  equipements: [],
  precision_equipements: '',
  connexion: '',
  accessibilite: '',
  horaires: '',
  photos: [],
  responsable: null,
} satisfies FicheLieu;

test('une fiche complète et une fiche aux champs absents respectent le contrat', () => {
  const responsable: Responsable | null = complete.responsable;

  expect(responsable?.courriel).toBe('lieu@example.example');
  expect(depouillee.responsable).toBeNull();
});

test('la forme d’une ligne d’annuaire n’est pas celle d’une fiche', () => {
  // @ts-expect-error : « photo » appartient à la ligne ; « make typecheck » échoue si le type cesse de protéger
  const avecPhoto = { ...complete, photo: null } satisfies FicheLieu;
  // @ts-expect-error : dans une fiche, « tournois » n'est pas un nombre
  const avecNombre = { ...complete, tournois: 3 } satisfies FicheLieu;

  expect([avecPhoto.photo, avecNombre.tournois]).toEqual([null, 3]);
});
