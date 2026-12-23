// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test } from 'vitest';
import { TabsPanneaux } from './TabsPanneaux';

const ONGLETS = [
  { cle: 'a', libelle: 'Premier', contenu: <p>Contenu un</p> },
  { cle: 'b', libelle: 'Deuxième', compteur: '12', contenu: <p>Contenu deux</p> },
  { cle: 'c', libelle: 'Troisième', contenu: <p>Contenu trois</p> },
];

afterEach(cleanup);

const onglets = () => screen.getAllByRole<HTMLButtonElement>('tab');
const panneaux = () => Array.from(document.querySelectorAll<HTMLElement>('[role="tabpanel"]'));

/** L'onglet n° `rang` est sélectionné, seul atteignable par Tab, et son panneau seul visible. */
function attendreSelection(rang: number) {
  expect(onglets().map((o) => o.getAttribute('aria-selected'))).toEqual([0, 1, 2].map((i) => String(i === rang)));
  expect(onglets().map((o) => o.tabIndex)).toEqual([0, 1, 2].map((i) => (i === rang ? 0 : -1)));
  expect(panneaux().map((p) => p.hidden)).toEqual([0, 1, 2].map((i) => i !== rang));
}

test('sans JavaScript, tous les panneaux sont visibles à la suite', () => {
  const racine = document.createElement('div');
  racine.innerHTML = renderToStaticMarkup(<TabsPanneaux libelle="Sections" onglets={ONGLETS} />);

  expect(racine.querySelector('nav')?.getAttribute('aria-label')).toBe('Sections');
  expect(racine.textContent).toContain('Contenu un');
  expect(racine.textContent).toContain('Contenu deux');
  expect(racine.textContent).toContain('Contenu trois');
  expect(Array.from(racine.querySelectorAll('h2'), (h) => h.textContent)).toEqual(['Premier', 'Deuxième', 'Troisième']);
  expect(racine.querySelector('[hidden], [role="tab"], [role="tabpanel"], [role="tablist"]')).toBeNull();
  const ancres = Array.from(racine.querySelectorAll('a'), (a) => a.getAttribute('href'));
  expect(ancres).toEqual(Array.from(racine.querySelectorAll('section'), (s) => `#${s.id}`));
});

test('sans JavaScript, le niveau des titres suit la propriété', () => {
  const html = renderToStaticMarkup(<TabsPanneaux libelle="Sections" onglets={ONGLETS} niveau={3} />);

  expect(html.match(/<h3 /g)).toHaveLength(3);
  expect(html).not.toContain('<h2');
});

test('hydraté, seul le panneau initial est visible', () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} />);

  expect(screen.getByRole('tablist', { name: 'Sections' })).toBeTruthy();
  expect(screen.queryByRole('heading')).toBeNull();
  attendreSelection(0);
  const montres = panneaux();
  expect(montres).toHaveLength(3);
  onglets().forEach((onglet, i) => {
    const panneau = montres[i]!;
    expect(onglet.getAttribute('aria-controls')).toBe(panneau.id);
    expect(panneau.getAttribute('aria-labelledby')).toBe(onglet.id);
    expect(panneau.tabIndex).toBe(0);
  });
});

test('la propriété initial choisit le panneau montré', () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} initial="c" />);

  attendreSelection(2);
});

test('une clé initiale inconnue retombe sur le premier', () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} initial="z" />);

  attendreSelection(0);
});

test("un clic sélectionne l'onglet et montre son panneau", () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} />);

  fireEvent.click(onglets()[1]!);

  attendreSelection(1);
});

test('la flèche droite passe au suivant et boucle au premier', () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} />);

  for (const [depart, arrivee] of [
    [0, 1],
    [1, 2],
    [2, 0],
  ] as const) {
    expect(fireEvent.keyDown(onglets()[depart]!, { key: 'ArrowRight' })).toBe(false);
    expect(document.activeElement).toBe(onglets()[arrivee]);
    attendreSelection(arrivee);
  }
});

test('la flèche gauche boucle au dernier', () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} />);

  expect(fireEvent.keyDown(onglets()[0]!, { key: 'ArrowLeft' })).toBe(false);

  expect(document.activeElement).toBe(onglets()[2]);
  attendreSelection(2);
});

test('Début et Fin vont au premier et au dernier', () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} initial="b" />);

  expect(fireEvent.keyDown(onglets()[1]!, { key: 'End' })).toBe(false);
  expect(document.activeElement).toBe(onglets()[2]);
  attendreSelection(2);

  expect(fireEvent.keyDown(onglets()[2]!, { key: 'Home' })).toBe(false);
  expect(document.activeElement).toBe(onglets()[0]);
  attendreSelection(0);
});

test('les autres touches gardent leur effet', () => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} />);

  expect(fireEvent.keyDown(onglets()[0]!, { key: 'ArrowDown' })).toBe(true);

  attendreSelection(0);
});

test.each(['altKey', 'ctrlKey', 'metaKey'])('avec %s, la touche reste au navigateur', (modificateur) => {
  render(<TabsPanneaux libelle="Sections" onglets={ONGLETS} initial="b" />);

  for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) {
    expect(fireEvent.keyDown(onglets()[1]!, { key, [modificateur]: true })).toBe(true);
    attendreSelection(1);
  }
});
