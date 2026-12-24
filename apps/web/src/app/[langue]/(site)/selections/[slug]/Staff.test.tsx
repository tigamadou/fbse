import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Selection } from '@/api/selections';
import { Staff } from './Staff';

const MEMBRE: Selection['staff'][number] = { nom: 'Prénom Nom', role: 'Sélectionneur', langue: 'fr' };
const rendre = (staff: Selection['staff'], langue: 'fr' | 'en' = 'fr') =>
  renderToStaticMarkup(<Staff staff={staff} langue={langue} />);

test('titre, puis un rond décoratif, le nom et le rôle de chaque membre', () => {
  const html = rendre([MEMBRE, { ...MEMBRE, role: 'Coach' }]);

  expect(html).toMatch(/^<section class="p-selection__staff"><h2 class="p-selection__intertitre">Staff<\/h2>/);
  expect(html.match(/<li class="p-selection__membre">/g)).toHaveLength(2);
  expect(html).toContain('<span class="p-selection__rond" aria-hidden="true"></span>');
  expect(html).toContain('<strong class="p-selection__nom">Prénom Nom</strong>');
  expect(html).toContain('<span class="p-selection__fonction">Sélectionneur</span>');
  expect(html).not.toContain('lang="');
});

test('rôle français sur page anglaise : lang="fr" sur le rôle seul', () => {
  const html = rendre([MEMBRE], 'en');

  expect(html).toContain('<span class="p-selection__fonction" lang="fr">Sélectionneur</span>');
  expect(html.match(/lang="/g)).toHaveLength(1);
});

test('staff vide : rien', () => {
  expect(rendre([])).toBe('');
});
