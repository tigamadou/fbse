// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { installerSubstitutDialog } from '@/composants/Dialog/substitut';
import { Demonstration } from './Demonstration';

let retirer: () => void;

beforeEach(() => {
  retirer = installerSubstitutDialog();
});

afterEach(() => {
  cleanup();
  retirer();
});

test('le déclencheur ouvre le dialogue, le bouton Fermer le referme', () => {
  render(
    <Demonstration textes={{ declencheur: 'Partager', titre: 'Partager ce tournoi', fermer: 'Fermer' }}>
      <p>Contenu</p>
    </Demonstration>,
  );
  const dialogue = document.querySelector('dialog')!;
  expect(dialogue.open).toBe(false);

  fireEvent.click(screen.getByRole('button', { name: 'Partager' }));
  expect(dialogue.open).toBe(true);

  fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
  expect(dialogue.open).toBe(false);

  fireEvent.click(screen.getByRole('button', { name: 'Partager' }));
  expect(dialogue.open).toBe(true);
});
