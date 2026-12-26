// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { FermerVolets } from './FermerVolets';

afterEach(cleanup);

/** jsdom ne connaît ni « popover » ni la mise en page : l'ouverture et la place du bouton sont simulées. */
function monter({ ouvert, boutonVisible }: { ouvert: boolean; boutonVisible: boolean }) {
  const rendu = render(
    <div>
      <button type="button" popoverTarget="volet">
        Filtres
      </button>
      <div id="volet" popover="auto" />
      <FermerVolets />
    </div>,
  );
  const volet = rendu.container.querySelector<HTMLElement>('#volet')!;
  const fermer = vi.fn();
  volet.hidePopover = fermer;
  volet.matches = (selecteur) => selecteur === ':popover-open' && ouvert;
  rendu.container.querySelector('button')!.getClientRects = () =>
    (boutonVisible ? [new DOMRect()] : []) as unknown as DOMRectList;
  return { fermer, rendu };
}

test('un volet ouvert dont le bouton disparaît au changement de largeur se ferme', () => {
  const { fermer } = monter({ ouvert: true, boutonVisible: false });

  window.dispatchEvent(new Event('resize'));

  expect(fermer).toHaveBeenCalledOnce();
});

test.each([
  ['le bouton reste à l’écran', { ouvert: true, boutonVisible: true }],
  ['le volet est fermé', { ouvert: false, boutonVisible: false }],
])('rien ne se ferme quand %s', (_cas, etat) => {
  const { fermer } = monter(etat);

  window.dispatchEvent(new Event('resize'));

  expect(fermer).not.toHaveBeenCalled();
});

test('un navigateur sans « popover » n’est pas interrogé sur son ouverture', () => {
  const { rendu } = monter({ ouvert: true, boutonVisible: false });
  const volet = rendu.container.querySelector<HTMLElement>('#volet')!;
  const interroger = vi.fn();
  Object.assign(volet, { hidePopover: undefined, matches: interroger });

  window.dispatchEvent(new Event('resize'));

  expect(interroger).not.toHaveBeenCalled();
});

test('l’écoute s’arrête au démontage', () => {
  const { fermer, rendu } = monter({ ouvert: true, boutonVisible: false });

  rendu.unmount();
  window.dispatchEvent(new Event('resize'));

  expect(fermer).not.toHaveBeenCalled();
});
