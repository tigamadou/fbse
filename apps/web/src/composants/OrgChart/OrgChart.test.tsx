// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import type { Bureau } from '@/api/bureau';
import { OrgChart } from './OrgChart';

type Commission = Bureau['commissions'][number];
type Proprietes = Parameters<typeof OrgChart>[0];

const commission = (nom: string, autres: Partial<Commission> = {}): Commission => ({
  nom,
  role: `Rôle ${nom}`,
  description: '',
  langue: 'fr',
  presidence: '',
  membres: 0,
  ...autres,
});
const TROIS = ['sportive', 'arbitrage', 'discipline'].map((nom) => commission(nom));

function rendre(autres: Partial<Proprietes> = {}): HTMLElement {
  const proprietes: Proprietes = {
    membres: 6,
    mandat: { debut: 2025, fin: 2029 },
    commissions: TROIS,
    departements: 12,
    langue: 'fr',
    ...autres,
  };
  document.body.innerHTML = renderToStaticMarkup(<OrgChart {...proprietes} />);
  return document.body.firstElementChild as HTMLElement;
}

const enfants = (element: Element, selecteur: string) => [...element.querySelectorAll(`:scope > ${selecteur}`)];
/** Texte des deux lignes d'un nœud, dans l'ordre du document. */
const noeud = (li: Element) => enfants(li, '.c-org-chart__noeud > span').map((s) => s.textContent);
/** Les éléments de la liste placée directement sous un élément. */
const sous = (li: Element) => enfants(li, 'ul > li');

test('liste imbriquée : assemblée, bureau, puis commissions et ligues', () => {
  const racine = rendre();

  expect(racine.tagName).toBe('UL');
  expect(racine.getAttribute('aria-label')).toBe('Organigramme');
  for (const liste of [racine, ...racine.querySelectorAll('ul')]) expect(liste.getAttribute('role')).toBe('list');
  const [assemblee, ...autres] = enfants(racine, 'li');
  expect(autres).toEqual([]);
  expect(noeud(assemblee!)).toEqual(['Organe souverain', 'Assemblée générale']);
  const [bureau, ...reste] = sous(assemblee!);
  expect(reste).toEqual([]);
  expect(noeud(bureau!)).toEqual(['6 membres élus · mandat 2025–2029', 'Bureau exécutif']);
  expect(sous(bureau!).map(noeud)).toEqual([
    ['sportive', 'Rôle sportive'],
    ['arbitrage', 'Rôle arbitrage'],
    ['discipline', 'Rôle discipline'],
    ['Ligues départementales', '12 départements'],
  ]);
  expect(racine.querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
});

test('singulier', () => {
  const racine = rendre({ membres: 1, departements: 1 });

  expect(racine.textContent).toContain('1 membre élu · mandat 2025–2029');
  expect(racine.textContent).toContain('1 département');
});

test('mandat absent : le compte seul, sans séparateur', () => {
  const racine = rendre({ mandat: null });

  expect(racine.textContent).toContain('6 membres élus');
  expect(racine.textContent).not.toContain('·');
  expect(racine.textContent).not.toContain('mandat');
});

test('sans membre, les branches passent sous l’assemblée', () => {
  const racine = rendre({ membres: 0 });
  const [assemblee] = enfants(racine, 'li');

  expect(racine.textContent).not.toContain('Bureau exécutif');
  expect(sous(assemblee!)).toHaveLength(4);
  expect(enfants(assemblee!, 'ul')[0]!.classList).toContain('c-org-chart__branches');
});

test('sans commission, les ligues seules', () => {
  const racine = rendre({ commissions: [] });
  const [bureau] = sous(enfants(racine, 'li')[0]!);

  expect(sous(bureau!).map(noeud)).toEqual([['Ligues départementales', '12 départements']]);
});

test('sans département, les commissions seules', () => {
  const racine = rendre({ departements: 0 });

  expect(racine.textContent).not.toContain('Ligues départementales');
  expect(racine.querySelectorAll('.c-org-chart__branches > li')).toHaveLength(3);
});

test('sans commission ni département : pas de liste de branches', () => {
  const racine = rendre({ commissions: [], departements: 0 });

  expect(racine.querySelector('.c-org-chart__branches')).toBeNull();
  expect(racine.querySelectorAll('li')).toHaveLength(2);
});

test('sans rien, l’assemblée seule, sans liste vide', () => {
  const racine = rendre({ membres: 0, commissions: [], departements: 0 });

  expect(racine.querySelectorAll('li')).toHaveLength(1);
  expect(racine.querySelector('ul')).toBeNull();
});

test.each([
  [3, false],
  [4, true],
])('au-delà de quatre branches, disposition en grille (%i commissions)', (nombre, grille) => {
  const racine = rendre({ commissions: Array.from({ length: nombre }, (_, i) => commission(`c${i}`)) });

  expect(racine.querySelector('.c-org-chart__branches')!.classList.contains('c-org-chart__branches--grille')).toBe(
    grille,
  );
});

test('rôle vide : absent', () => {
  const racine = rendre({ commissions: [commission('sportive', { role: '' })] });

  expect([...racine.querySelectorAll('.c-org-chart__branches > li')].map(noeud)[0]).toEqual(['sportive']);
});

test('rôle non traduit : lang="fr" sur le nom et le rôle', () => {
  const racine = rendre({ langue: 'en', commissions: [commission('sportive')] });
  const marques = [...racine.querySelectorAll('[lang="fr"]')].map((s) => s.textContent);

  expect(marques).toEqual(['sportive', 'Rôle sportive']);
});

test('libellés anglais', () => {
  const racine = rendre({ langue: 'en', commissions: [commission('Sports', { langue: 'en' })] });

  expect(racine.getAttribute('aria-label')).toBe('Organisation chart');
  for (const texte of [
    'Supreme body',
    'General assembly',
    '6 elected members · 2025–2029 term',
    'Executive board',
    'Departmental leagues',
    '12 departments',
  ])
    expect(racine.textContent).toContain(texte);
  expect(racine.querySelector('[lang]')).toBeNull();
});

test('deux commissions de même nom : les deux, sans clés en double', () => {
  const journal = vi.spyOn(console, 'error').mockImplementation(() => {});
  const jumelles = [commission('sportive'), commission('sportive')];

  const { container } = render(
    <OrgChart membres={6} mandat={null} commissions={jumelles} departements={0} langue="fr" />,
  );

  expect(container.querySelectorAll('.c-org-chart__branches > li')).toHaveLength(2);
  expect(journal).not.toHaveBeenCalled();
  journal.mockRestore();
  cleanup();
});
