// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { formaterNombre } from '@/i18n/formats';
import { Compteur } from './Compteur';

let images: Map<number, FrameRequestCallback>;
let numero: number;
let reduit: boolean;
let observateurs: Observateur[];

class Observateur {
  cible?: Element;
  debranche = false;
  constructor(
    readonly rappel: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    observateurs.push(this);
  }
  observe(cible: Element) {
    this.cible = cible;
  }
  disconnect() {
    this.debranche = true;
  }
  /** Comme le navigateur : plus rien après `disconnect` */
  signaler(isIntersecting: boolean) {
    if (this.debranche) return;
    act(() => this.rappel([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver));
  }
}

/** Joue l'image en attente à l'instant donné. */
function image(instant: number) {
  const enAttente = [...images.values()];
  images.clear();
  act(() => enAttente.forEach((rappel) => rappel(instant)));
}

const VALEUR = 4812;
const finale = formaterNombre(VALEUR, 'fr');
const visible = (racine: HTMLElement) => racine.querySelector('[aria-hidden="true"]')!.textContent;
const lu = (racine: HTMLElement) => racine.querySelector('.u-sr-only')!.textContent;

beforeEach(() => {
  images = new Map();
  numero = 0;
  reduit = false;
  observateurs = [];
  vi.stubGlobal('IntersectionObserver', Observateur);
  vi.stubGlobal('matchMedia', (requete: string) => ({
    matches: reduit && requete === '(prefers-reduced-motion: reduce)',
  }));
  vi.stubGlobal('requestAnimationFrame', (rappel: FrameRequestCallback) => {
    images.set(++numero, rappel);
    return numero;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => void images.delete(id));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Compteur', () => {
  test("compte de zéro à la valeur à l'entrée dans l'écran", () => {
    const { container } = render(<Compteur valeur={VALEUR} langue="fr" />);
    const [observateur] = observateurs;
    expect(observateur!.cible).toBe(container.querySelector('[aria-hidden="true"]'));
    expect(observateur!.options).toEqual({ threshold: 0 });

    observateur!.signaler(true);
    image(5000);
    expect(visible(container)).toBe('0');
    image(5900);
    expect(visible(container)).toBe(formaterNombre(Math.round(VALEUR * 0.875), 'fr'));
    image(6800);
    expect(visible(container)).toBe(finale);
    expect(images.size).toBe(0);
  });

  test('borne le temps à la durée', () => {
    const { container } = render(<Compteur valeur={VALEUR} langue="fr" />);
    observateurs[0]!.signaler(true);
    image(0);
    image(10_000);

    expect(visible(container)).toBe(finale);
  });

  test('ne recompte pas à une seconde entrée', () => {
    render(<Compteur valeur={VALEUR} langue="fr" />);
    observateurs[0]!.signaler(true);
    image(0);
    image(1800);
    observateurs[0]!.signaler(true);

    expect(observateurs[0]!.debranche).toBe(true);
    expect(images.size).toBe(0);
  });

  test("hors écran, garde la valeur finale", () => {
    const { container } = render(<Compteur valeur={VALEUR} langue="fr" />);
    observateurs[0]!.signaler(false);

    expect(images.size).toBe(0);
    expect(visible(container)).toBe(finale);
  });

  test('mouvement réduit : aucune animation', () => {
    reduit = true;
    const { container } = render(<Compteur valeur={VALEUR} langue="fr" />);

    expect(observateurs).toHaveLength(0);
    expect(visible(container)).toBe(finale);
  });

  test('sans IntersectionObserver : valeur finale', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { container } = render(<Compteur valeur={VALEUR} langue="fr" />);

    expect(visible(container)).toBe(finale);
  });

  test("au démontage, annule l'image en attente", () => {
    const { unmount } = render(<Compteur valeur={VALEUR} langue="fr" />);
    observateurs[0]!.signaler(true);
    expect(images.size).toBe(1);
    unmount();

    expect(images.size).toBe(0);
    expect(observateurs[0]!.debranche).toBe(true);
  });

  test('le texte lu reste la valeur finale pendant le compte', () => {
    const { container } = render(<Compteur valeur={VALEUR} langue="fr" />);
    observateurs[0]!.signaler(true);
    image(0);

    expect(visible(container)).toBe('0');
    expect(lu(container)).toBe(finale);
  });

  test('une nouvelle valeur remplace le compte précédent', () => {
    const { container, rerender } = render(<Compteur valeur={VALEUR} langue="fr" />);
    observateurs[0]!.signaler(true);
    image(0);
    rerender(<Compteur valeur={7} langue="fr" />);

    expect(visible(container)).toBe('7');
    expect(images.size).toBe(0);
  });
});
