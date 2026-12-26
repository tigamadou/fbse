// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { BoutonImpression } from './BoutonImpression';

const libelle = 'Imprimer ou enregistrer en PDF';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test('au rendu serveur, sa place est tenue sans bouton : pas de bouton mort', () => {
  const html = renderToStaticMarkup(<BoutonImpression libelle={libelle} />);

  expect(html).toBe(
    `<span class="c-button c-button--secondaire c-button--44 c-legal-layout__place" aria-hidden="true">${libelle}</span>`,
  );
});

test('dans le navigateur, un bouton secondaire nommé', () => {
  render(<BoutonImpression libelle={libelle} />);
  const bouton = screen.getByRole('button', { name: libelle });

  expect(bouton.getAttribute('type')).toBe('button');
  expect(bouton.className).toBe('c-button c-button--secondaire c-button--44 c-legal-layout__imprimer');
});

test('un clic ouvre l’impression', () => {
  const imprimer = vi.spyOn(window, 'print').mockImplementation(() => {});
  render(<BoutonImpression libelle={libelle} />);

  fireEvent.click(screen.getByRole('button'));

  expect(imprimer).toHaveBeenCalledOnce();
});
