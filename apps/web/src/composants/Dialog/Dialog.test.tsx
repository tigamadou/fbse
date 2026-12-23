// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Dialog } from './Dialog';
import { installerSubstitutDialog } from './substitut';

let retirer: () => void;

beforeEach(() => {
  retirer = installerSubstitutDialog();
});

afterEach(() => {
  cleanup();
  retirer();
});

const onFermer = vi.fn();

const dialogue = (ouvert: boolean, sousTitre?: ReactNode) => (
  <Dialog ouvert={ouvert} onFermer={onFermer} titre="Partager" sousTitre={sousTitre} libelleFermer="Fermer">
    <p>Contenu</p>
  </Dialog>
);

const element = () => document.querySelector('dialog')!;
const texteDe = (attribut: string) =>
  document.getElementById(element().getAttribute(attribut) ?? '')?.textContent ?? null;

beforeEach(() => {
  onFermer.mockClear();
});

test('nomme et décrit le dialogue', () => {
  render(dialogue(true, 'Open National'));

  expect(texteDe('aria-labelledby')).toBe('Partager');
  expect(texteDe('aria-describedby')).toBe('Open National');
});

test("sans sous-titre, pas d'aria-describedby", () => {
  render(dialogue(true));

  expect(element().hasAttribute('aria-describedby')).toBe(false);
  expect(element().querySelector('.c-dialog__sous-titre')).toBeNull();
});

test("s'ouvre et se ferme avec la propriété ouvert", () => {
  const { rerender } = render(dialogue(false));
  expect(element().open).toBe(false);

  rerender(dialogue(true));
  expect(element().open).toBe(true);

  rerender(dialogue(false));
  expect(element().open).toBe(false);
});

test('une fermeture native appelle onFermer une fois', () => {
  render(dialogue(true));

  act(() => element().close());

  expect(onFermer).toHaveBeenCalledTimes(1);
});

test('une fermeture demandée par le parent ne rappelle pas onFermer', () => {
  const { rerender } = render(dialogue(true));

  rerender(dialogue(false));

  expect(onFermer).not.toHaveBeenCalled();
});

test('un événement close en retard, dialogue rouvert entre-temps, est ignoré', () => {
  render(dialogue(true));

  // Le navigateur émet « close » en différé : le parent peut avoir rouvert avant son arrivée
  fireEvent(element(), new Event('close'));

  expect(onFermer).not.toHaveBeenCalled();
});

test('le bouton appelle onFermer une fois et laisse le parent fermer', () => {
  render(dialogue(true));

  fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));

  expect(onFermer).toHaveBeenCalledTimes(1);
  expect(element().open).toBe(true);
});

test('un clic sur le voile appelle onFermer une fois', () => {
  render(dialogue(true));

  fireEvent.pointerDown(element());
  fireEvent.pointerUp(element());
  fireEvent.click(element());

  expect(onFermer).toHaveBeenCalledTimes(1);
});

test('un clic dans le cadre, ou un glissé parti du cadre, ne ferme pas', () => {
  render(dialogue(true));
  const contenu = screen.getByText('Contenu');

  fireEvent.pointerDown(contenu);
  fireEvent.click(contenu);
  // Glissé du cadre vers le voile : le navigateur émet le clic sur leur ancêtre commun, le dialogue
  fireEvent.pointerDown(contenu);
  fireEvent.click(element());

  expect(onFermer).not.toHaveBeenCalled();
});

test('un appui sur le voile relâché dans le cadre ne ferme pas', () => {
  render(dialogue(true));

  fireEvent.pointerDown(element());
  fireEvent.pointerUp(screen.getByText('Contenu'));
  // Le navigateur émet le clic sur leur ancêtre commun, le dialogue
  fireEvent.click(element());

  expect(onFermer).not.toHaveBeenCalled();
});

test('un sous-titre fait de blocs reste dans un conteneur qui les admet', () => {
  render(
    dialogue(
      true,
      <ul>
        <li>Étape 3</li>
      </ul>,
    ),
  );

  expect(element().querySelector('.c-dialog__sous-titre')?.tagName).toBe('DIV');
  expect(texteDe('aria-describedby')).toBe('Étape 3');
});
