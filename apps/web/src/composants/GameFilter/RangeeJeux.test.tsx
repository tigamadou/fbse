// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { RangeeJeux } from './RangeeJeux';

afterEach(cleanup);

test('le lien qui prend le focus est amené à l’écran, au plus près', () => {
  render(
    <RangeeJeux titre="Filtrer par jeu">
      <li>
        <a href="?jeu=a">Jeu A</a>
      </li>
    </RangeeJeux>,
  );
  const lien = screen.getByRole('link');
  // jsdom n'a pas de mise en page : le défilement est simulé
  const defiler = vi.fn();
  lien.scrollIntoView = defiler;

  fireEvent.focus(lien);

  expect(screen.getByRole('list', { name: 'Filtrer par jeu' }).className).toBe('c-game-filter');
  expect(defiler).toHaveBeenCalledExactlyOnceWith({ block: 'nearest', inline: 'nearest' });
});
