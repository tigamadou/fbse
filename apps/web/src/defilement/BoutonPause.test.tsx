// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { BoutonPause } from './BoutonPause';

const libelles = { pause: 'Pause', reprendre: 'Reprendre' };

afterEach(cleanup);

test("nomme l'action possible", () => {
  const { rerender } = render(<BoutonPause enPause={false} onBascule={() => {}} libelles={libelles} />);
  const bouton = screen.getByRole('button', { name: 'Pause' });
  const barres = bouton.innerHTML;
  expect(bouton.getAttribute('type')).toBe('button');
  expect(bouton.hasAttribute('aria-pressed')).toBe(false);
  expect(bouton.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');

  rerender(<BoutonPause enPause onBascule={() => {}} libelles={libelles} />);

  expect(screen.getByRole('button', { name: 'Reprendre' }).innerHTML).not.toBe(barres);
});

test('un clic bascule', () => {
  const onBascule = vi.fn();
  render(<BoutonPause enPause={false} onBascule={onBascule} libelles={libelles} />);

  fireEvent.click(screen.getByRole('button'));

  expect(onBascule).toHaveBeenCalledOnce();
});

test('rien au rendu serveur', () => {
  expect(renderToStaticMarkup(<BoutonPause enPause={false} onBascule={() => {}} libelles={libelles} />)).toBe('');
});
