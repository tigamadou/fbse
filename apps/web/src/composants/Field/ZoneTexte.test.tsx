// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { ZoneTexte } from './ZoneTexte';

afterEach(cleanup);

test('le compteur suit la saisie', () => {
  render(<ZoneTexte attributs={{ defaultValue: 'abc' }} maxLength={20} />);
  expect(screen.getByText('3 / 20')).toBeDefined();

  fireEvent.input(screen.getByRole('textbox'), { target: { value: 'abcdef' } });

  expect(screen.getByText('6 / 20')).toBeDefined();
});

test('sans valeur initiale, il part de zéro', () => {
  render(<ZoneTexte attributs={{}} maxLength={20} />);

  expect(screen.getByText('0 / 20')).toBeDefined();
});

test('un gestionnaire de saisie transmis reste appelé', () => {
  let saisie = '';
  render(<ZoneTexte attributs={{ onInput: (e) => (saisie = e.currentTarget.value) }} maxLength={20} />);

  fireEvent.input(screen.getByRole('textbox'), { target: { value: 'ok' } });

  expect(saisie).toBe('ok');
});
