// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installerSubstitutMatchMedia } from './substitut';
import { useDefilement } from './useDefilement';

type Etat = ReturnType<typeof useDefilement>;

let media: ReturnType<typeof installerSubstitutMatchMedia>;
let etat: Etat;

function Essai({ nombre = 3 }: { nombre?: number }) {
  const defilement = useDefilement({ nombre, duree: 6500 });
  const { zone, courant, anime, automatique } = defilement;
  useEffect(() => {
    etat = defilement;
  });

  return (
    <>
      <div data-testid="zone" {...zone}>
        <button type="button">a</button>
        <button type="button">b</button>
        <output>{`${courant} ${automatique} ${anime}`}</output>
      </div>
      <button type="button">dehors</button>
    </>
  );
}

const attendre = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const bouton = (nom: string) => screen.getByRole('button', { name: nom });
const zone = () => screen.getByTestId('zone');
const donnerFocus = (nom: string) => act(() => bouton(nom).focus());
const souris = { pointerType: 'mouse' };
const rendreOnglet = (visibilite: DocumentVisibilityState) => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(visibilite);
  act(() => void document.dispatchEvent(new Event('visibilitychange')));
};

beforeEach(() => {
  vi.useFakeTimers();
  media = installerSubstitutMatchMedia();
});

afterEach(() => {
  cleanup();
  media.retirer();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('useDefilement', () => {
  test('avance après la durée et boucle', () => {
    const { result } = renderHook(() => useDefilement({ nombre: 3, duree: 6500 }));

    attendre(6499);
    expect(result.current.courant).toBe(0);
    attendre(1);
    expect(result.current.courant).toBe(1);
    attendre(6500);
    expect(result.current.courant).toBe(2);
    attendre(6500);
    expect(result.current.courant).toBe(0);
    expect(result.current.parVisiteur).toBe(false);
  });

  test('le survol suspend et la sortie relance pour une durée entière', () => {
    render(<Essai />);

    attendre(4000);
    fireEvent.pointerEnter(zone(), souris);
    attendre(20000);
    expect([etat.courant, etat.anime]).toEqual([0, false]);
    fireEvent.pointerLeave(zone(), souris);
    attendre(6499);
    expect(etat.courant).toBe(0);
    attendre(1);
    expect(etat.courant).toBe(1);
  });

  test("le focus suspend ; passer d'un élément à l'autre dans la zone ne relance pas ; en sortir relance", () => {
    render(<Essai />);

    donnerFocus('a');
    expect(etat.anime).toBe(false);
    donnerFocus('b');
    attendre(20000);
    expect(etat.courant).toBe(0);
    donnerFocus('dehors');
    attendre(6500);
    expect(etat.courant).toBe(1);
  });

  test('un focus non visible ne suspend pas', () => {
    render(<Essai />);
    const origine = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selecteur: string) {
      return selecteur !== ':focus-visible' && origine.call(this, selecteur);
    });

    donnerFocus('a');
    attendre(6500);

    expect(etat.courant).toBe(1);
  });

  test('un onglet caché suspend', () => {
    render(<Essai />);

    rendreOnglet('hidden');
    attendre(20000);
    expect([etat.courant, etat.anime, etat.automatique]).toEqual([0, false, true]);
    rendreOnglet('visible');
    attendre(6500);
    expect(etat.courant).toBe(1);
  });

  test('en mouvement réduit rien n’avance, et le réglage changé en cours de route est suivi', () => {
    media.changer(true);
    render(<Essai />);

    attendre(20000);
    expect([etat.courant, etat.automatique, etat.anime]).toEqual([0, false, false]);
    act(() => media.changer(false));
    attendre(6500);
    expect(etat.courant).toBe(1);
    act(() => media.changer(true));
    attendre(20000);
    expect([etat.courant, etat.automatique]).toEqual([1, false]);
  });

  test('la pause du bouton tient après la sortie du survol et du focus, jusqu’à la relance', () => {
    render(<Essai />);

    fireEvent.pointerEnter(zone(), souris);
    donnerFocus('a');
    act(() => etat.basculerPause());
    fireEvent.pointerLeave(zone(), souris);
    donnerFocus('dehors');
    attendre(20000);
    expect([etat.courant, etat.enPause, etat.anime]).toEqual([0, true, false]);
    act(() => etat.basculerPause());
    attendre(6500);
    expect([etat.courant, etat.enPause]).toEqual([1, false]);
  });

  test('le survol ne change ni enPause ni automatique ; la pause ne change pas automatique', () => {
    render(<Essai />);

    fireEvent.pointerEnter(zone(), souris);
    expect([etat.enPause, etat.automatique]).toEqual([false, true]);
    act(() => etat.basculerPause());
    expect(etat.automatique).toBe(true);
  });

  test('un toucher ne vaut pas un survol', () => {
    render(<Essai />);

    fireEvent.pointerEnter(zone(), { pointerType: 'touch' });
    attendre(6500);

    expect(etat.courant).toBe(1);
  });

  test('aller, suivant, précédent bouclent et marquent le visiteur ; la durée repart de zéro', () => {
    render(<Essai />);

    act(() => etat.aller(-1));
    expect([etat.courant, etat.parVisiteur]).toEqual([2, true]);
    act(() => etat.suivant());
    expect(etat.courant).toBe(0);
    act(() => etat.precedent());
    expect(etat.courant).toBe(2);
    attendre(4000);
    // Vers l'image déjà affichée : la durée repart quand même
    act(() => etat.aller(2));
    attendre(6499);
    expect([etat.courant, etat.parVisiteur]).toEqual([2, true]);
    attendre(1);
    expect([etat.courant, etat.parVisiteur]).toEqual([0, false]);
  });

  test.each([0, 1])('%s image : rien ne défile, courant reste 0', (nombre) => {
    render(<Essai nombre={nombre} />);

    act(() => etat.suivant());
    act(() => etat.precedent());

    expect([etat.courant, etat.automatique, etat.anime]).toEqual([0, false, false]);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('moins d’images : courant revient dans les bornes', () => {
    const { rerender } = render(<Essai nombre={3} />);
    act(() => etat.aller(2));

    rerender(<Essai nombre={2} />);
    expect(etat.courant).toBe(0);
    rerender(<Essai nombre={3} />);
    expect(etat.courant).toBe(0);
  });

  test('au rendu serveur, automatique et anime sont faux', () => {
    expect(renderToStaticMarkup(<Essai />)).toContain('<output>0 false false</output>');
  });

  test('au démontage, minuteur et écouteurs sont retirés', () => {
    const duReglage = vi.spyOn(window.matchMedia('(prefers-reduced-motion: reduce)'), 'removeEventListener');
    const duDocument = vi.spyOn(document, 'removeEventListener');
    const { unmount } = render(<Essai />);
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
    expect(duReglage).toHaveBeenCalledWith('change', expect.any(Function));
    expect(duDocument).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
  });
});
