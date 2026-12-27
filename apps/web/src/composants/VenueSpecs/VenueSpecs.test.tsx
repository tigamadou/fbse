// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheLieu } from '@/api/lieux';
import type { Langue } from '@/i18n/langues';
import { fiche } from '@/app/[langue]/(demo)/demo/composants/c-venue-directory/donnees';
import { aDesCaracteristiques, VenueSpecs } from './VenueSpecs';

const VIDE: Partial<FicheLieu> = {
  capacite: null,
  postes: null,
  detail_postes: '',
  equipements: [],
  precision_equipements: '',
  connexion: '',
  accessibilite: '',
  horaires: '',
  tournois: { nombre: 0, a_venir: [], passes: [] },
};
const vide = (partiel: Partial<FicheLieu> = {}) => fiche({ ...VIDE, ...partiel });

const rendre = (lieu: FicheLieu, langue: Langue = 'fr') =>
  renderToStaticMarkup(<VenueSpecs lieu={lieu} langue={langue} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const lignes = (lieu: FicheLieu, langue: Langue = 'fr') =>
  [...lire(rendre(lieu, langue)).querySelectorAll('dl > div')].map((div) => [
    div.querySelector('dt')!.textContent,
    div.querySelector('dd')!.textContent,
  ]);

test('tout rempli : sept lignes dans l’ordre', () => {
  expect(lignes(fiche({ capacite: 2000 }))).toEqual([
    ['Capacité', '2\u202f000\u00a0personnes'],
    ['Postes', '24 · 16 consoles, 8 PC'],
    ['Équipement', 'Écrans 144 Hz, Sticks arcade, Vidéoprojecteur · sticks sur demande'],
    ['Connexion', 'Fibre 200 Mb/s · secours mobile'],
    ['Accessibilité', 'Rez-de-chaussée, accès fauteuil'],
    ['Horaires', 'Lun.–sam. 9 h – 23 h · dim. 14 h – 22 h'],
    ['Tournois accueillis', '3'],
  ]);
  expect(aDesCaracteristiques(fiche())).toBe(true);
});

test('rien de rempli : ni liste ni titre à écrire', () => {
  expect(rendre(vide())).toBe('');
  expect(aDesCaracteristiques(vide())).toBe(false);
});

test.each<[string, Partial<FicheLieu>, string]>([
  ['la capacité', { capacite: 1 }, '1\u00a0personne'],
  ['le nombre de postes', { postes: 24 }, '24'],
  ['le détail des postes', { detail_postes: '8 PC' }, '8 PC'],
  ['les équipements', { equipements: ['scene', 'pc'] }, 'Scène, PC'],
  ['la précision', { precision_equipements: 'Casques' }, 'Casques'],
  ['la connexion', { connexion: 'Fibre' }, 'Fibre'],
  ['l’accessibilité', { accessibilite: 'Plain-pied' }, 'Plain-pied'],
  ['les horaires', { horaires: '10 h' }, '10 h'],
  ['les tournois', { tournois: { nombre: 1200, a_venir: [], passes: [] } }, '1\u202f200'],
])('%s seul(e) : une seule ligne', (_nom, partiel, valeur) => {
  expect(lignes(vide(partiel)).map(([, v]) => v)).toEqual([valeur]);
  expect(aDesCaracteristiques(vide(partiel))).toBe(true);
});

test('des nombres nuls ne font pas de ligne', () => {
  expect(rendre(vide({ capacite: 0, postes: 0 }))).toBe('');
  expect(aDesCaracteristiques(vide({ capacite: 0, postes: 0 }))).toBe(false);
  expect(lignes(vide({ postes: 0, detail_postes: '8 PC' }))).toEqual([['Postes', '8 PC']]);
});

test('une clé d’équipement inconnue est ignorée, sans ligne vide', () => {
  expect(lignes(vide({ equipements: ['inconnu', 'pc', 'toString'] }))).toEqual([['Équipement', 'PC']]);
  expect(rendre(vide({ equipements: ['inconnu'] }))).toBe('');
  expect(aDesCaracteristiques(vide({ equipements: ['inconnu'] }))).toBe(false);
});

test('en anglais, les textes saisis en français le disent, et eux seuls', () => {
  const page = lire(rendre(fiche(), 'en'));

  expect([...page.querySelectorAll('[lang="fr"]')].map((e) => e.textContent)).toEqual([
    '16 consoles, 8 PC',
    'sticks sur demande',
    'Fibre 200 Mb/s · secours mobile',
    'Rez-de-chaussée, accès fauteuil',
    'Lun.–sam. 9 h – 23 h · dim. 14 h – 22 h',
  ]);
  expect(page.querySelector('dt')!.textContent).toBe('Capacity');
  expect(page.body.textContent).toContain('144 Hz screens, Arcade sticks, Projector · ');
  expect(lire(rendre(fiche({ langue: 'en' }), 'en')).querySelector('[lang]')).toBeNull();
  expect(lire(rendre(fiche())).querySelector('[lang]')).toBeNull();
});
