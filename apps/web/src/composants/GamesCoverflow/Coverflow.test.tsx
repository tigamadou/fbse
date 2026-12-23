// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installerSubstitutMatchMedia } from '@/defilement/substitut';
import { IMAGE, jeux } from './fabrique';
import { GamesCoverflow } from './GamesCoverflow';

let media: ReturnType<typeof installerSubstitutMatchMedia>;

beforeEach(() => {
  vi.useFakeTimers();
  media = installerSubstitutMatchMedia();
});

afterEach(() => {
  cleanup();
  media.retirer();
  vi.useRealTimers();
});

const rendre = (p: Partial<Parameters<typeof GamesCoverflow>[0]> = {}) =>
  render(<GamesCoverflow jeux={jeux(6)} langue="fr" adresses={jeux(6).map((j) => `/${j.slug}`)} {...p} />).container;

const section = () => document.querySelector('section')!;
const panneaux = () => [...document.querySelectorAll<HTMLElement>('.c-games-coverflow__panneau')];
const actif = () => document.querySelector('.c-games-coverflow__panneau.is-actif h3')?.textContent;
const annonce = () => document.querySelector('[aria-live="polite"]')!.textContent;
const cliquer = (nom: string) => fireEvent.click(screen.getByRole('button', { name: nom }));
const attendre = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('Coverflow', () => {
  test('passe en perspective quand le mouvement est permis', () => {
    rendre();

    expect(section().classList).toContain('is-perspective');
    expect(section().getAttribute('aria-roledescription')).toBe('carrousel');
    expect(panneaux()).toHaveLength(6);
    expect(document.querySelectorAll('.is-actif.c-games-coverflow__panneau')).toHaveLength(1);
    expect(actif()).toBe('Jeu Alpha');
    expect(screen.queryByRole('region', { name: 'Jeux officiels' })).toBeNull();
    const groupe = screen.getByRole('group', { name: 'Jeu Alpha, 1 sur 6' });
    expect(groupe.getAttribute('aria-roledescription')).toBe('diapositive');
    expect(panneaux()[5]!.style.getPropertyValue('--place')).toBe('-1');
    expect(panneaux()[5]!.style.getPropertyValue('--sens')).toBe('-1');
  });

  test('en mouvement réduit, reste une rangée sans commandes', () => {
    media.changer(true);
    rendre();

    expect(section().classList).toContain('is-rangee');
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('region', { name: 'Jeux officiels' })).toBeTruthy();
    attendre(10000);
    expect(panneaux()[0]!.classList).not.toContain('is-actif');
  });

  test('avance toutes les 3,8 s et boucle', () => {
    rendre();

    attendre(3799);
    expect(actif()).toBe('Jeu Alpha');
    attendre(1);
    expect(actif()).toBe('Jeu Bravo');
    for (let pas = 0; pas < 5; pas += 1) attendre(3800);
    expect(actif()).toBe('Jeu Alpha');
  });

  test('un élément qui change de bord le fait sans transition', () => {
    rendre();

    cliquer('Jeu suivant');

    expect(panneaux().map((p) => p.classList.contains('is-saut'))).toEqual([false, false, false, false, true, false]);
  });

  test('la section dit si le défilement court', () => {
    rendre();

    expect(section().dataset.anime).toBe('true');
    expect(panneaux()[0]!.querySelector('.c-games-coverflow__marque')?.getAttribute('data-code')).toBe('ALP');
    cliquer('Mettre le défilement en pause');
    expect(section().dataset.anime).toBe('false');
  });

  test('la pause garde la perspective et tient jusqu’à la relance', () => {
    rendre();

    cliquer('Mettre le défilement en pause');
    attendre(20000);
    expect([actif(), section().classList.contains('is-perspective')]).toEqual(['Jeu Alpha', true]);
    cliquer('Relancer le défilement');
    attendre(3800);
    expect(actif()).toBe('Jeu Bravo');
  });

  test('le survol de la section et le focus suspendent le défilement', () => {
    rendre();

    fireEvent.pointerEnter(section(), { pointerType: 'mouse' });
    attendre(20000);
    expect(actif()).toBe('Jeu Alpha');
    fireEvent.pointerLeave(section());

    const suivant = screen.getByRole('button', { name: 'Jeu suivant' });
    // jsdom ne connaît pas le focus visible
    const matches = vi.spyOn(suivant, 'matches').mockReturnValue(true);
    fireEvent.focus(suivant);
    attendre(20000);
    expect(actif()).toBe('Jeu Alpha');
    fireEvent.blur(suivant);
    matches.mockRestore();
    attendre(3800);
    expect(actif()).toBe('Jeu Bravo');
  });

  test('flèches, points et panneau latéral changent le jeu actif', () => {
    rendre();

    cliquer('Jeu précédent');
    expect(actif()).toBe('Jeu Foxtrot');
    cliquer('Jeu suivant');
    expect(actif()).toBe('Jeu Alpha');

    const point = screen.getByRole('button', { name: 'Afficher Jeu Delta' });
    fireEvent.click(point);
    expect([actif(), point.getAttribute('aria-current')]).toEqual(['Jeu Delta', 'true']);
    expect(screen.getByRole('group', { name: 'Choisir un jeu' }).querySelectorAll('[aria-current]')).toHaveLength(1);

    fireEvent.click(panneaux()[4]!.querySelector('button')!);
    expect(actif()).toBe('Jeu Echo');
  });

  test("un panneau latéral est masqué aux lecteurs d'écran et hors de l'ordre de tabulation", () => {
    rendre();
    const [central, ...lateraux] = panneaux() as [HTMLElement, ...HTMLElement[]];

    expect(central.getAttribute('aria-hidden')).toBeNull();
    expect(central.querySelector('a')?.getAttribute('href')).toBe('/jeu-alpha');
    expect(central.querySelector('button')).toBeNull();
    for (const lateral of lateraux) {
      expect(lateral.getAttribute('aria-hidden')).toBe('true');
      expect(lateral.querySelector('button')?.getAttribute('tabindex')).toBe('-1');
      expect(lateral.querySelector('a')).toBeNull();
    }
  });

  test('annonce le jeu seulement après un geste', () => {
    rendre();

    attendre(3800);
    expect(annonce()).toBe('');
    cliquer('Jeu précédent');
    cliquer('Jeu suivant');
    expect(annonce()).toBe('Jeu Bravo, 2 sur 6');
    attendre(3800);
    expect(annonce()).toBe('');
  });

  test('le fond flouté suit le jeu actif et manque sans image', () => {
    const avec = jeux(6, IMAGE);
    avec[1]!.image = null;
    rendre({ jeux: avec });
    const fonds = () => [...document.querySelectorAll('.c-games-coverflow__fond')];
    const allumes = () => fonds().map((f) => f.classList.contains('is-actif'));

    expect(fonds()).toHaveLength(5);
    expect(allumes()).toEqual([true, false, false, false, false]);
    expect(fonds()[0]!.getAttribute('aria-hidden')).toBe('true');
    cliquer('Jeu suivant');
    expect(allumes()).toEqual([false, false, false, false, false]);
    cliquer('Jeu suivant');
    expect(allumes()).toEqual([false, true, false, false, false]);
  });
});

describe('au doigt et à la souris', () => {
  const scene = () => document.querySelector('.c-games-coverflow__scene')!;
  const glisser = (pointerType: string, dx: number, fin: 'pointerUp' | 'pointerCancel' = 'pointerUp') => {
    fireEvent.pointerDown(scene(), { pointerType, clientX: 200, clientY: 100 });
    fireEvent[fin](scene(), { pointerType, clientX: 200 + dx, clientY: 100 });
  };

  test('un glissé au doigt change de jeu, pas un glissé à la souris', () => {
    rendre();

    glisser('mouse', -80);
    expect(actif()).toBe('Jeu Alpha');
    glisser('touch', -80);
    expect(actif()).toBe('Jeu Bravo');
    glisser('pen', 80);
    expect(actif()).toBe('Jeu Alpha');
    glisser('touch', -10);
    expect(actif()).toBe('Jeu Alpha');
    glisser('touch', -80, 'pointerCancel');
    fireEvent.pointerUp(scene(), { pointerType: 'touch', clientX: 100, clientY: 100 });
    expect(actif()).toBe('Jeu Alpha');
  });

  test('le clic qui suit un balayage est ignoré, pas les suivants', () => {
    rendre();

    glisser('touch', -80);
    const lateral = () => panneaux()[2]!.querySelector('button')!;
    expect(fireEvent.click(lateral(), { detail: 1 })).toBe(false);
    expect(actif()).toBe('Jeu Bravo');
    fireEvent.pointerDown(scene(), { pointerType: 'touch', clientX: 0, clientY: 0 });
    fireEvent.click(lateral(), { detail: 1 });
    expect(actif()).toBe('Jeu Charlie');
    // Au clavier (detail 0), jamais ignoré
    glisser('touch', -80);
    fireEvent.click(panneaux()[0]!.querySelector('button')!);
    expect(actif()).toBe('Jeu Alpha');
  });

  test('hors perspective, un glissé ne fait rien', () => {
    rendre({ jeux: jeux(2) });

    glisser('touch', -80);

    expect(panneaux()[0]!.classList).not.toContain('is-actif');
  });

  test('le panneau actif s’incline à la souris et se redresse à la sortie, jamais au doigt', () => {
    rendre();
    const panneau = panneaux()[0]!;
    vi.spyOn(panneau, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    const bouger = (cible: HTMLElement, pointerType: string) =>
      fireEvent.pointerMove(cible, { pointerType, clientX: 200, clientY: 0 });

    bouger(panneau, 'touch');
    expect(panneau.classList).not.toContain('is-incline');
    bouger(panneaux()[1]!, 'mouse');
    expect(panneaux()[1]!.classList).not.toContain('is-incline');
    bouger(panneau, 'mouse');
    expect(panneau.classList).toContain('is-incline');
    expect([panneau.style.getPropertyValue('--rx'), panneau.style.getPropertyValue('--ry')]).toEqual(['4deg', '5deg']);
    fireEvent.pointerLeave(panneau, { pointerType: 'mouse' });
    expect(panneau.classList).not.toContain('is-incline');

    // Un changement de jeu le redresse, et il revient droit
    bouger(panneau, 'mouse');
    cliquer('Jeu suivant');
    expect(panneau.classList).not.toContain('is-incline');
    cliquer('Jeu précédent');
    expect(panneau.classList).not.toContain('is-incline');
  });

  test('aucune inclinaison hors perspective', () => {
    rendre({ jeux: jeux(2) });

    fireEvent.pointerMove(panneaux()[0]!, { pointerType: 'mouse', clientX: 1, clientY: 1 });

    expect(panneaux()[0]!.classList).not.toContain('is-incline');
  });
});
