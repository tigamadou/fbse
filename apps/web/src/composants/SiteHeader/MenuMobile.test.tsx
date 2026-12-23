// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { MenuMobile } from './MenuMobile';

// jsdom n'a ni l'API Popover ni défilement
const hidePopover = vi.fn();

beforeEach(() => {
  HTMLElement.prototype.hidePopover = hidePopover;
  vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => {
  cleanup();
  hidePopover.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (HTMLElement.prototype as Partial<HTMLElement>).hidePopover;
  document.documentElement.className = '';
  document.body.innerHTML = '';
});

function monter() {
  const rendu = render(
    <>
      <header>
        <a href="#accueil" data-testid="sigle">
          FBSE
        </a>
        <MenuMobile libelle="Menu">
          <a href="#jeux">Jeux</a>
          <p>Sans lien</p>
          <a href="#dernier">Dernier</a>
        </MenuMobile>
      </header>
      <main>Page</main>
    </>,
  );
  const bouton = rendu.getByRole('button', { name: 'Menu' });
  const panneau = document.getElementById(bouton.getAttribute('aria-controls')!)!;
  const basculer = (newState: 'open' | 'closed') =>
    act(() => {
      panneau.dispatchEvent(Object.assign(new Event('toggle'), { newState }));
    });
  const page = rendu.container.querySelector('main')!;
  return { ...rendu, bouton, panneau, basculer, page, sigle: rendu.getByTestId('sigle') };
}

const bloque = () => document.documentElement.classList.contains('is-menu-ouvert');

test('le bouton vise le panneau, fermé après hydratation', () => {
  const { bouton, panneau } = monter();

  expect(bouton.getAttribute('popovertarget')).toBe(panneau.id);
  expect(panneau.getAttribute('popover')).toBe('auto');
  expect(bouton.getAttribute('aria-expanded')).toBe('false');
});

test('à l’ouverture : aria-expanded true, défilement bloqué, page inerte', () => {
  const { bouton, basculer, page } = monter();

  basculer('open');

  expect(bouton.getAttribute('aria-expanded')).toBe('true');
  expect(bloque()).toBe(true);
  expect(page.hasAttribute('inert')).toBe(true);
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});

test('à la fermeture : tout est défait et le focus revient au bouton', () => {
  const { bouton, basculer, page } = monter();
  basculer('open');

  basculer('closed');

  expect(bouton.getAttribute('aria-expanded')).toBe('false');
  expect(bloque()).toBe(false);
  expect(page.hasAttribute('inert')).toBe(false);
  expect(document.activeElement).toBe(bouton);
});

test('un lien suivi ferme le menu, un clic ailleurs dans le panneau non', () => {
  const { getByText, basculer, page } = monter();
  basculer('open');

  fireEvent.click(getByText('Sans lien'));
  expect(hidePopover).not.toHaveBeenCalled();

  fireEvent.click(getByText('Jeux'));
  expect(hidePopover).toHaveBeenCalled();
  expect(page.hasAttribute('inert')).toBe(false);
  expect(bloque()).toBe(false);
});

test('un lien du panneau fermé n’appelle pas hidePopover', () => {
  const { getByText } = monter();

  fireEvent.click(getByText('Jeux'));

  expect(hidePopover).not.toHaveBeenCalled();
});

test('ferme quand le bouton disparaît au redimensionnement, focus sur le sigle', () => {
  const { bouton, basculer, sigle, page } = monter();
  basculer('open');

  fireEvent(window, new Event('resize'));
  expect(hidePopover).not.toHaveBeenCalled();

  bouton.style.display = 'none';
  fireEvent(window, new Event('resize'));

  expect(hidePopover).toHaveBeenCalled();
  expect(document.activeElement).toBe(sigle);
  expect(page.hasAttribute('inert')).toBe(false);
});

test('Tab depuis le dernier élément revient au premier, et Maj+Tab l’inverse', () => {
  const { getByText, basculer, sigle, bouton, panneau } = monter();
  basculer('open');
  // jsdom n'ouvre pas un popover : sans l'attribut, son contenu peut recevoir le focus
  panneau.removeAttribute('popover');
  const dernier = getByText('Dernier');

  dernier.focus();
  expect(fireEvent.keyDown(dernier, { key: 'Tab' })).toBe(false);
  expect(document.activeElement).toBe(sigle);

  expect(fireEvent.keyDown(sigle, { key: 'Tab', shiftKey: true })).toBe(false);
  expect(document.activeElement).toBe(dernier);

  // Au milieu, le navigateur fait son travail ; les autres touches aussi
  bouton.focus();
  expect(fireEvent.keyDown(bouton, { key: 'Tab' })).toBe(true);
  expect(fireEvent.keyDown(bouton, { key: 'Tab', shiftKey: true })).toBe(true);
  expect(fireEvent.keyDown(bouton, { key: 'a' })).toBe(true);
});

test('un focus sorti de l’en-tête y est ramené', () => {
  const { basculer, sigle } = monter();
  basculer('open');

  expect(fireEvent.keyDown(document.body, { key: 'Tab' })).toBe(false);
  expect(document.activeElement).toBe(sigle);
});

test('fermé, Tab n’est pas retenu', () => {
  const { getByText } = monter();

  expect(fireEvent.keyDown(getByText('Dernier'), { key: 'Tab' })).toBe(true);
});

test('reprend un menu ouvert avant l’hydratation', () => {
  const origine = Element.prototype.matches;
  vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selecteur) {
    return selecteur === ':popover-open' ? this.hasAttribute('popover') : origine.call(this, selecteur);
  });

  const { bouton, page } = monter();

  expect(bouton.getAttribute('aria-expanded')).toBe('true');
  expect(page.hasAttribute('inert')).toBe(true);
});

test('retiré ouvert, il libère la page', () => {
  const { basculer, unmount } = monter();
  basculer('open');

  unmount();

  expect(bloque()).toBe(false);
});
