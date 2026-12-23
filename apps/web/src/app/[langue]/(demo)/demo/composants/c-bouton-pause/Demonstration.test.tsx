// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { installerSubstitutMatchMedia } from '@/defilement/substitut';
import { Demonstration } from './Demonstration';

let media: ReturnType<typeof installerSubstitutMatchMedia>;

const libelles = { pause: 'Pause', reprendre: 'Reprendre', precedent: 'Précédent', suivant: 'Suivant' };
const rendre = () => render(<Demonstration libelles={libelles} images={['Un', 'Deux', 'Trois']} />);
const annonce = () => screen.getByText(/^(Un|Deux|Trois)$/);
const cliquer = (nom: string) => fireEvent.click(screen.getByRole('button', { name: nom }));

beforeEach(() => {
  vi.useFakeTimers();
  media = installerSubstitutMatchMedia();
});

afterEach(() => {
  cleanup();
  media.retirer();
  vi.useRealTimers();
});

test("suivant change d'image et l'annonce ; précédent revient", () => {
  rendre();

  cliquer('Suivant');
  expect([annonce().textContent, annonce().getAttribute('aria-live')]).toEqual(['Deux', 'polite']);
  cliquer('Précédent');
  expect(annonce().textContent).toBe('Un');
});

test("l'avance automatique n'est pas annoncée", () => {
  rendre();

  act(() => vi.advanceTimersByTime(6500));

  expect([annonce().textContent, annonce().getAttribute('aria-live')]).toEqual(['Deux', 'off']);
});

test('le bouton pause arrête puis reprend le défilement', () => {
  rendre();

  cliquer('Pause');
  act(() => vi.advanceTimersByTime(20000));
  expect(annonce().textContent).toBe('Un');
  cliquer('Reprendre');
  act(() => vi.advanceTimersByTime(6500));
  expect(annonce().textContent).toBe('Deux');
});
