// @vitest-environment jsdom
import { act, cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Bracket } from '@/api/bracket';
import { phraseMatch } from '@/api/bracket-tours';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { Canevas } from './Canevas';
import { avec, doubleElimination, eliminationSimple } from './fabrique';

const CADRE = { largeur: 800, hauteur: 600 };
const onChoisir = vi.fn();
const capturer = vi.fn();

/** jsdom ne mesure rien : le cadre reçoit une taille. */
beforeEach(() => {
  // jsdom refuse de capturer un pointeur qu'il n'a pas émis lui-même
  Element.prototype.setPointerCapture = capturer;
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(CADRE.largeur);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(CADRE.hauteur);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  onChoisir.mockReset();
});

const enDirect = avec(doubleElimination(13), { 9: { etat: 'en-direct', vainqueur: null } });

const rendre = (bracket: Bracket = enDirect, selection: number | null = null, langue: 'fr' | 'en' = 'fr') =>
  render(
    <Canevas
      bracket={bracket}
      langue={langue}
      textes={langue === 'fr' ? fr.canevas : en.canevas}
      selection={selection}
      onChoisir={onChoisir}
      lienAffichage="/tournois/otk/bracket/affichage?jeu=tekken-8"
    />,
  );

const boutons = () => Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-numero]'));
const bouton = (numero: number) => document.querySelector<HTMLButtonElement>(`button[data-numero="${numero}"]`)!;
const tabulables = () => boutons().filter((b) => b.tabIndex === 0);
const cadre = () => document.querySelector<HTMLElement>('.c-bracket-canvas__cadre')!;
const couche = () => document.querySelector<HTMLElement>('.c-bracket-canvas__couche')!;
const transformation = () => couche().style.transform;
const zoom = () => document.querySelector('output')!.textContent;
const touche = (key: string, options = {}) => fireEvent.keyDown(document.activeElement!, { key, ...options });
const pointeur = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', cible: Element, x: number, y = 0, id = 1) => {
  const evenement = createEvent[type](cible, { button: 0, buttons: 1 });
  // jsdom ne porte pas les coordonnées d'un PointerEvent
  Object.defineProperties(evenement, { clientX: { value: x }, clientY: { value: y }, pointerId: { value: id } });
  fireEvent(cible, evenement);
};

test('un bouton par match non exempté, nommé par la phrase', () => {
  rendre();
  const jouables = enDirect.matchs.filter((m) => m.etat !== 'exempte');

  expect(boutons()).toHaveLength(jouables.length);
  for (const m of jouables) expect(bouton(m.numero).getAttribute('aria-label')).toBe(phraseMatch(m, 'fr'));
  expect(document.querySelectorAll('.c-bracket-match')).toHaveLength(enDirect.matchs.length);
});

test('les nœuds sont groupés par tableau et tour, nommés', () => {
  rendre();

  expect(screen.getByRole('group', { name: 'Finale gagnants' }).querySelectorAll('button')).toHaveLength(1);
  expect(screen.getByRole('group', { name: 'Perdants, tour 2' })).toBeTruthy();
  expect(screen.getByRole('group', { name: fr.canevas.tableau }).getAttribute('aria-describedby')).toBeTruthy();
  expect(couche().textContent).toContain('Tableau des perdants');
});

test('une élimination simple ne nomme pas de tableau des gagnants', () => {
  rendre(eliminationSimple(4));

  expect(couche().textContent).not.toContain('Tableau des gagnants');
  expect(couche().textContent).toContain('Demi-finales');
});

test.each([
  ['en direct', enDirect, 9],
  ['premier à venir', doubleElimination(13), 31],
  ['dernier', eliminationSimple(4), 3],
])('un seul tabindex 0 : le match %s', (_, bracket, numero) => {
  rendre(bracket);

  expect(tabulables().map((b) => Number(b.dataset.numero))).toEqual([numero]);
});

test('les flèches déplacent le focus, Origine et Fin vont aux bouts de la colonne', () => {
  rendre();
  bouton(9).focus();

  touche('ArrowDown');
  expect(document.activeElement).toBe(bouton(10));
  expect(tabulables()).toEqual([bouton(10)]);
  touche('Home');
  expect(document.activeElement).toBe(bouton(9));
  touche('ArrowRight');
  expect(document.activeElement).toBe(bouton(13));
});

test('un modificateur tenu rend la touche au navigateur', () => {
  rendre();
  bouton(9).focus();

  for (const options of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { shiftKey: true }]) {
    touche('ArrowDown', options);
  }
  touche('a');
  expect(document.activeElement).toBe(bouton(9));
});

test('le focus amène le match à l’écran sans défilement natif', () => {
  rendre();
  const focus = vi.spyOn(HTMLElement.prototype, 'focus');
  bouton(9).focus();
  const avant = transformation();

  for (let i = 0; i < 6; i += 1) touche('ArrowRight');
  expect(transformation()).not.toBe(avant);
  expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });

  cadre().scrollLeft = 40;
  cadre().scrollTop = 30;
  fireEvent.scroll(cadre());
  expect([cadre().scrollLeft, cadre().scrollTop]).toEqual([0, 0]);
});

test('Entrée choisit : le clic d’un bouton', () => {
  rendre();

  // Entrée et Espace sur un bouton natif produisent un clic sans position
  fireEvent.click(bouton(10), { detail: 0 });
  expect(onChoisir).toHaveBeenCalledWith(10);
  expect(tabulables()).toEqual([bouton(10)]);
  fireEvent.click(cadre());
  expect(onChoisir).toHaveBeenCalledTimes(1);
});

test('le match choisi est marqué', () => {
  rendre(enDirect, 10);

  expect(bouton(10).getAttribute('aria-current')).toBe('true');
  expect(bouton(9).getAttribute('aria-current')).toBeNull();
});

test('le match choisi reste à l’écran quand le panneau rétrécit le cadre', () => {
  const vue = rendre();
  const avant = transformation();
  const [largeur] = [CADRE.largeur];
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(largeur / 2);

  vue.rerender(
    <Canevas
      bracket={enDirect}
      langue="fr"
      textes={fr.canevas}
      selection={9}
      onChoisir={onChoisir}
      lienAffichage="/affichage"
    />,
  );

  expect(transformation()).not.toBe(avant);
  const [, x, z] = transformation().match(/translate\((-?[\d.]+)px.*scale\((.*)\)/)!;
  const gauche = parseFloat(bouton(9).parentElement!.style.left) * Number(z) + Number(x);
  expect(gauche).toBeGreaterThanOrEqual(0);
  expect(gauche + 196).toBeLessThanOrEqual(largeur / 2);
});

test('un glissement déplace et ne choisit pas', () => {
  rendre();
  const avant = transformation();

  pointeur('pointerDown', bouton(10), 100, 100);
  pointeur('pointerMove', bouton(10), 102, 101);
  expect(transformation()).toBe(avant);
  pointeur('pointerMove', bouton(10), 60, 70);
  pointeur('pointerUp', cadre(), 60, 70);
  fireEvent.click(bouton(10), { detail: 1 });

  expect(capturer).toHaveBeenCalledWith(1);
  expect(transformation()).not.toBe(avant);
  expect(couche().className).not.toContain('is-anime');
  expect(onChoisir).not.toHaveBeenCalled();

  // Un clic franc ensuite choisit
  pointeur('pointerDown', bouton(10), 100, 100);
  pointeur('pointerUp', bouton(10), 100, 100);
  fireEvent.click(bouton(10), { detail: 1 });
  expect(onChoisir).toHaveBeenCalledWith(10);
});

test('un pointeur sorti avant de glisser est oublié ; le bouton droit est ignoré', () => {
  rendre();
  const avant = transformation();

  pointeur('pointerDown', cadre(), 100, 100);
  fireEvent.pointerOut(cadre());
  fireEvent.pointerLeave(cadre(), { pointerId: 0 });
  pointeur('pointerUp', cadre(), 100, 100);
  fireEvent.pointerDown(cadre(), { button: 2 });
  pointeur('pointerMove', cadre(), 10, 10);
  expect(transformation()).toBe(avant);
});

test('deux doigts écartés zooment', () => {
  rendre();

  pointeur('pointerDown', cadre(), 300, 300, 1);
  pointeur('pointerDown', cadre(), 400, 300, 2);
  pointeur('pointerMove', cadre(), 500, 300, 2);
  expect(zoom()).toBe('160\u00a0%');
  pointeur('pointerUp', cadre(), 500, 300, 2);
  pointeur('pointerUp', cadre(), 300, 300, 1);
});

test('boutons de zoom et pourcentage', () => {
  rendre();

  expect(zoom()).toBe('100\u00a0%');
  fireEvent.click(screen.getByRole('button', { name: 'Agrandir' }));
  expect(zoom()).toBe('125\u00a0%');
  expect(couche().className).toContain('is-anime');
  fireEvent.click(screen.getByRole('button', { name: 'Réduire' }));
  expect(zoom()).toBe('100\u00a0%');
});

test('en anglais, le pourcentage sans espace', () => {
  rendre(enDirect, null, 'en');

  expect(zoom()).toBe('100%');
});

test('+, - et 0 au clavier', () => {
  rendre();
  bouton(9).focus();

  touche('+', { shiftKey: true });
  expect(zoom()).toBe('125\u00a0%');
  touche('-');
  touche('-');
  expect(zoom()).toBe('80\u00a0%');
  touche('=');
  expect(zoom()).toBe('100\u00a0%');
  touche('0', { shiftKey: true });
  expect(zoom()).not.toBe('100\u00a0%');
});

test('« Ajuster » montre tout le tableau', () => {
  rendre(doubleElimination(13));

  fireEvent.click(screen.getByRole('button', { name: 'Ajuster' }));
  const z = Number(transformation().match(/scale\((.*)\)/)![1]);
  expect(z * parseFloat(couche().style.width)).toBeLessThanOrEqual(CADRE.largeur + 0.001);
  expect(z * parseFloat(couche().style.height)).toBeLessThanOrEqual(CADRE.hauteur + 0.001);
});

test('la molette zoome, et en butée n’est pas retenue', () => {
  rendre();
  const molette = (deltaY: number, deltaMode = 0) => {
    const evenement = new WheelEvent('wheel', { deltaY, deltaMode, cancelable: true, bubbles: true });
    fireEvent(cadre(), evenement);
    return evenement.defaultPrevented;
  };

  expect(molette(-100)).toBe(true);
  expect(zoom()).toBe('116\u00a0%');
  expect(molette(-9999)).toBe(true);
  expect(zoom()).toBe('160\u00a0%');
  expect(molette(-100)).toBe(false);
  expect(molette(3, 1)).toBe(true);
  expect(zoom()).toBe('149\u00a0%');
});

test('la mini-carte recentre, au clic et au glissement', () => {
  rendre();
  const mini = document.querySelector<SVGSVGElement>('.c-bracket-canvas__mini svg')!;
  mini.getBoundingClientRect = () => new DOMRect(0, 0, 172, 124);

  expect(mini.closest('[aria-hidden="true"]')).not.toBeNull();
  expect(mini.querySelectorAll('.is-direct')).toHaveLength(1);
  const avant = transformation();
  pointeur('pointerDown', mini, 150, 100);
  const apres = transformation();
  expect(apres).not.toBe(avant);
  pointeur('pointerMove', mini, 20, 20);
  expect(transformation()).not.toBe(apres);
});

test('la mini-carte marque le match choisi', () => {
  rendre(enDirect, 10);

  expect(document.querySelectorAll('.c-bracket-canvas__mini .is-choisi')).toHaveLength(1);
});

test('« Plein écran » absent sans l’API', () => {
  rendre();

  expect(screen.queryByRole('button', { name: 'Plein écran' })).toBeNull();
});

test('plein écran : entre et sort', () => {
  let plein: Element | null = null;
  const demander = vi.fn(() => {
    plein = document.body;
    document.dispatchEvent(new Event('fullscreenchange'));
    return Promise.resolve();
  });
  Object.defineProperties(document, {
    fullscreenEnabled: { configurable: true, value: true },
    fullscreenElement: { configurable: true, get: () => plein },
    exitFullscreen: {
      configurable: true,
      value: () => {
        plein = null;
        document.dispatchEvent(new Event('fullscreenchange'));
        return Promise.resolve();
      },
    },
  });
  HTMLElement.prototype.requestFullscreen = demander;
  rendre();

  fireEvent.click(screen.getByRole('button', { name: 'Plein écran' }));
  expect(demander).toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Quitter le plein écran' }));
  expect(screen.getByRole('button', { name: 'Plein écran' })).toBeTruthy();

  delete (HTMLElement.prototype as Partial<HTMLElement>).requestFullscreen;
  Reflect.deleteProperty(document, 'fullscreenEnabled');
  Reflect.deleteProperty(document, 'fullscreenElement');
  Reflect.deleteProperty(document, 'exitFullscreen');
});

test('lien « Mode affichage »', () => {
  rendre();

  expect(screen.getByRole('link', { name: 'Mode affichage' }).getAttribute('href')).toBe(
    '/tournois/otk/bracket/affichage?jeu=tekken-8',
  );
});

test('des cartes agrandies écartent les matchs', () => {
  const observer = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private rappel: () => void) {}
      observe = (element: Element) => {
        observer(element);
        this.rappel();
      };
      disconnect = vi.fn();
    },
  );
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(190);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(172);
  rendre();

  const cartes = Array.from(document.querySelectorAll<HTMLElement>('.c-bracket-canvas__noeud'));
  const colonne = cartes.filter((c) => c.style.left === '0px').map((c) => parseFloat(c.style.top));
  expect(colonne[1]! - colonne[0]!).toBeGreaterThanOrEqual(190);
  expect(observer).toHaveBeenCalled();

  // La mini-carte ne recouvre pas le match qui prend le focus
  bouton(9).focus();
  touche('ArrowDown');
  expect(document.activeElement).toBe(bouton(10));
});

test('sans match, un tableau vide', () => {
  rendre({ ...enDirect, matchs: [] });

  expect(boutons()).toHaveLength(0);
});

/** La position à l'écran du haut d'une carte, d'après la transformation. */
const hautAEcran = (numero: number) => {
  const [, y = '0', z] = transformation().match(/translate\(-?[\d.]+px(?:, (-?[\d.]+)px)?\) scale\((.*)\)/)!;
  return parseFloat(bouton(numero).parentElement!.style.top) * Number(z) + Number(y);
};

/** Un observateur de tailles que le test déclenche lui-même. */
function observateur() {
  const rappels: (() => void)[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(rappel: () => void) {
        rappels.push(rappel);
      }
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  return () => act(() => rappels.forEach((rappel) => rappel()));
}

const bas = avec(doubleElimination(13), { 29: { etat: 'en-direct', vainqueur: null } });

test('des cartes mesurées plus hautes gardent le match de départ à l’écran', () => {
  const mesurer = observateur();
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(190);
  rendre(bas);

  mesurer();
  expect(hautAEcran(29)).toBeGreaterThanOrEqual(0);
  expect(hautAEcran(29) + 190).toBeLessThanOrEqual(CADRE.hauteur);
  // Sans transition : la carte ne doit pas paraître bouger
  expect(couche().className).not.toContain('is-anime');
});

test('une vue déplacée par le lecteur n’est plus ramenée sur le départ', () => {
  const mesurer = observateur();
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(190);
  rendre(bas);
  // Loin du départ, M29, qui est en bas du tableau
  pointeur('pointerDown', cadre(), 100, 100);
  pointeur('pointerMove', cadre(), 600, 500);
  pointeur('pointerUp', cadre(), 600, 500);
  const regarde = auCentre();
  const place = hautAEcran(regarde);

  mesurer();
  expect(hautAEcran(regarde)).toBeCloseTo(place);
  expect(hautAEcran(29)).toBeGreaterThan(CADRE.hauteur);
});

test('le cadre de la mini-carte montre la part du tableau visible, bornée à son dessin', () => {
  const mesurer = observateur();
  rendre(eliminationSimple(4));
  mesurer();
  const champ = () => {
    const rectangle = document.querySelector('.c-bracket-canvas__mini .c-bracket-canvas__champ')!;
    return ['x', 'y', 'width', 'height'].map((nom) => Number(rectangle.getAttribute(nom)));
  };

  // Le tableau, de 496 × 220, tient dans le cadre : tout est visible
  expect(champ()).toEqual([0, 0, 496, 220]);

  // Poussé de 40 px à gauche et de 30 px en haut, autant sort du cadre
  pointeur('pointerDown', cadre(), 100, 100);
  pointeur('pointerMove', cadre(), 60, 70);
  pointeur('pointerUp', cadre(), 60, 70);
  expect(champ()).toEqual([40, 30, 456, 190]);
});

/** La translation et le zoom lus dans la transformation ; jsdom tait une ordonnée nulle. */
const vueLue = () => {
  const [, x, y = '0', z] = transformation().match(/translate\((-?[\d.]+)px(?:, (-?[\d.]+)px)?\) scale\((.*)\)/)!;
  return [Number(x), Number(y), Number(z)];
};

test('la vue suit le glissement, dans son sens et de sa longueur', () => {
  rendre();
  const [x, y, z] = vueLue();

  pointeur('pointerDown', cadre(), 100, 100);
  pointeur('pointerMove', cadre(), 60, 70);
  pointeur('pointerUp', cadre(), 60, 70);

  expect(vueLue()).toEqual([x! - 40, y! - 30, z]);
});

// Quatre joueurs : un tableau de 496 × 220 ; le centrer sur son coin haut gauche met ce coin au milieu du cadre
test.each([
  ['bandes en haut et en bas', new DOMRect(10, 20, 248, 124), 10, 27],
  ['bandes à gauche et à droite', new DOMRect(10, 20, 620, 110), 196, 20],
])('la mini-carte centre le point visé : %s', (_, boite, x, y) => {
  rendre(eliminationSimple(4));
  const mini = document.querySelector<SVGSVGElement>('.c-bracket-canvas__mini svg')!;
  mini.getBoundingClientRect = () => boite;
  expect(mini.getAttribute('viewBox')).toBe('0 0 496 220');

  pointeur('pointerDown', mini, x, y);

  expect(vueLue()).toEqual([400, 300, 1]);
});

test('deux doigts rapprochés réduisent, et leur milieu déplace la vue', () => {
  rendre(eliminationSimple(4));
  expect(vueLue()).toEqual([0, 0, 1]);

  pointeur('pointerDown', cadre(), 300, 300, 1);
  pointeur('pointerDown', cadre(), 500, 300, 2);
  // L'écart passe de 200 à 150, le milieu de 400 à 375 : zoom autour de 375, puis 25 px vers la gauche
  pointeur('pointerMove', cadre(), 450, 300, 2);

  expect(zoom()).toBe('75\u00a0%');
  expect(vueLue()).toEqual([68.75, 75, 0.75]);
});

test.each(['ctrlKey', 'metaKey'])('%s avec +, - ou 0 reste au navigateur', (modificateur) => {
  rendre();
  bouton(9).focus();

  for (const key of ['+', '-', '0']) {
    // « true » : l'action par défaut n'a pas été empêchée
    expect(fireEvent.keyDown(bouton(9), { key, [modificateur]: true }), key).toBe(true);
    expect(zoom(), key).toBe('100\u00a0%');
  }
});

test('au montage, sans focus ni clic, le match de départ est entier dans un petit cadre', () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200);
  rendre(bas);

  const [x, y, z] = vueLue();
  const carte = bouton(29).parentElement!.style;
  const [gauche, haut] = [parseFloat(carte.left) * z! + x!, parseFloat(carte.top) * z! + y!];
  expect(document.activeElement).toBe(document.body);
  expect(gauche).toBeGreaterThanOrEqual(0);
  expect(gauche + 196).toBeLessThanOrEqual(300);
  expect(haut).toBeGreaterThanOrEqual(0);
  expect(haut + 80).toBeLessThanOrEqual(200);
});

test('un focus reçu sous un pointeur posé ne bouge pas la vue', () => {
  rendre();
  const avant = transformation();

  pointeur('pointerDown', cadre(), 100, 100);
  act(() => bouton(31).focus());
  expect(transformation()).toBe(avant);

  // Le pointeur levé, le même match vient à l'écran
  pointeur('pointerUp', cadre(), 100, 100);
  act(() => bouton(9).focus());
  act(() => bouton(31).focus());
  expect(transformation()).not.toBe(avant);
});

test('en anglais, les outils', () => {
  rendre(enDirect, null, 'en');

  for (const nom of ['Zoom in', 'Zoom out', 'Fit']) expect(screen.getByRole('button', { name: nom })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Display mode' })).toBeTruthy();
});

/** La carte dont le centre est le plus près de celui du cadre : ce que le lecteur regarde. */
const auCentre = (): number => {
  const [, x = '0', y = '0', z] = transformation().match(/translate\((-?[\d.]+)px(?:, (-?[\d.]+)px)?\) scale\((.*)\)/)!;
  const ecart = (b: HTMLButtonElement) => {
    const { left, top } = b.parentElement!.style;
    const dx = (parseFloat(left) + 98) * Number(z) + Number(x) - cadre().clientWidth / 2;
    const dy = (parseFloat(top) + 40) * Number(z) + Number(y) - cadre().clientHeight / 2;
    return Math.hypot(dx, dy);
  };
  return Number(boutons().sort((a, b) => ecart(a) - ecart(b))[0]!.dataset.numero);
};

/** Le match visible dont la rangée est la plus éloignée de celle du match donné. */
const autreRangee = (numero: number): number => {
  const haut = (n: number) => parseFloat(bouton(n).parentElement!.style.top);
  const [, x = '0', , z] = transformation().match(/translate\((-?[\d.]+)px(?:, (-?[\d.]+)px)?\) scale\((.*)\)/)!;
  const [choisi] = boutons()
    .map((b) => Number(b.dataset.numero))
    .filter((n) => {
      const gauche = parseFloat(bouton(n).parentElement!.style.left) * Number(z) + Number(x);
      const dessus = hautAEcran(n);
      return gauche + 196 > 0 && gauche < CADRE.largeur && dessus + 80 > 0 && dessus < CADRE.hauteur;
    })
    .sort((a, b) => Math.abs(haut(b) - haut(numero)) - Math.abs(haut(a) - haut(numero)));
  expect(haut(choisi!)).not.toBe(haut(numero));
  return choisi!;
};

/** 128 joueurs, des cartes dont le test change la hauteur ; la vue est descendue loin du haut. */
function loinDuHaut(selection: number | null = null) {
  const mesurer = observateur();
  const carte = { hauteur: 80 };
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => carte.hauteur);
  const vue = rendre(doubleElimination(128), selection);
  mesurer();
  // Vers les premiers tours, où les matchs sont serrés : le cadre en montre plusieurs rangées
  pointeur('pointerDown', cadre(), 600, 500);
  pointeur('pointerMove', cadre(), 3100, -500);
  pointeur('pointerUp', cadre(), 3100, -500);
  const changer = (hauteur: number) => {
    carte.hauteur = hauteur;
    mesurer();
  };
  return { vue, changer };
}

test('le pas change : le match au centre de la vue garde sa place, sans transition', () => {
  const { changer } = loinDuHaut();
  const regarde = auCentre();
  const place = hautAEcran(regarde);
  const focus = vi.spyOn(HTMLElement.prototype, 'focus');

  changer(98);
  expect(hautAEcran(regarde)).toBeCloseTo(place);
  expect(couche().className).not.toContain('is-anime');
  changer(80);
  expect(hautAEcran(regarde)).toBeCloseTo(place);
  expect(focus).not.toHaveBeenCalled();
});

test('le pas change : le match qui a le focus garde sa place, même loin du centre', () => {
  const { changer } = loinDuHaut();
  const voisin = autreRangee(auCentre());
  act(() => bouton(voisin).focus());
  const place = hautAEcran(voisin);

  changer(98);
  expect(hautAEcran(voisin)).toBeCloseTo(place);
});

/** Choisit un match de l’extérieur, comme le fait le bracket. */
const selectionner = (vue: ReturnType<typeof rendre>, numero: number) =>
  vue.rerender(
    <Canevas
      bracket={doubleElimination(128)}
      langue="fr"
      textes={fr.canevas}
      selection={numero}
      onChoisir={onChoisir}
      lienAffichage="/affichage"
    />,
  );
const rangee = (numero: number) => bouton(numero).parentElement!.style.top;
/** Au moins en partie dans le cadre, en hauteur. */
const dansLeCadre = (numero: number) => {
  const zoomCourant = vueLue()[2]!;
  return hautAEcran(numero) + 80 * zoomCourant > 0 && hautAEcran(numero) < CADRE.hauteur;
};

test('le pas change : le match choisi, à l’écran, garde sa place', () => {
  const { vue, changer } = loinDuHaut();
  const choisi = autreRangee(auCentre());
  selectionner(vue, choisi);
  // Entier à l’écran, et sur une autre rangée que le match du centre
  const place = hautAEcran(choisi);
  expect(place).toBeGreaterThanOrEqual(0);
  expect(place + 80).toBeLessThanOrEqual(CADRE.hauteur);
  expect(rangee(auCentre())).not.toBe(rangee(choisi));

  changer(98);
  expect(hautAEcran(choisi)).toBeCloseTo(place);
});

test('le pas change à 125 % : le match au centre de la vue garde sa place', () => {
  const { changer } = loinDuHaut();
  fireEvent.click(screen.getByRole('button', { name: 'Agrandir' }));
  expect(zoom()).toBe('125\u00a0%');
  const regarde = auCentre();
  const place = hautAEcran(regarde);

  changer(98);
  expect(hautAEcran(regarde)).toBeCloseTo(place);
});

test.each([
  ['qui a le focus', (_: ReturnType<typeof rendre>, numero: number) => act(() => bouton(numero).focus())],
  ['choisi', selectionner],
])('le pas change : un match %s mais sorti du cadre n’est plus suivi', (_, designer) => {
  const { vue, changer } = loinDuHaut();
  const sorti = autreRangee(auCentre());
  designer(vue, sorti);
  pointeur('pointerDown', cadre(), 600, 500);
  pointeur('pointerMove', cadre(), 600, -200);
  pointeur('pointerUp', cadre(), 600, -200);
  const regarde = auCentre();
  expect(dansLeCadre(sorti)).toBe(false);
  expect(dansLeCadre(regarde)).toBe(true);
  expect(rangee(regarde)).not.toBe(rangee(sorti));
  const place = hautAEcran(regarde);

  changer(98);
  expect(hautAEcran(regarde)).toBeCloseTo(place);
});

test('le pas change : le match qui a le focus passe avant le match choisi', () => {
  const { vue, changer } = loinDuHaut();
  const choisi = auCentre();
  const actif = autreRangee(choisi);
  act(() => bouton(actif).focus());
  selectionner(vue, choisi);
  expect(document.activeElement).toBe(bouton(actif));
  expect([dansLeCadre(actif), dansLeCadre(choisi)]).toEqual([true, true]);
  expect(rangee(actif)).not.toBe(rangee(choisi));
  const place = hautAEcran(actif);

  changer(98);
  expect(hautAEcran(actif)).toBeCloseTo(place);
});

test('à l’ouverture aussi, le pas qui change laisse le match de départ à sa place', () => {
  const mesurer = observateur();
  const carte = { hauteur: 98 };
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => carte.hauteur);
  // M64, dernier du premier tour : le centre du cadre est plusieurs rangées plus haut
  rendre(avec(doubleElimination(128), { 64: { etat: 'en-direct', vainqueur: null } }));
  mesurer();
  const place = hautAEcran(64);

  carte.hauteur = 80;
  mesurer();
  expect(hautAEcran(64)).toBeCloseTo(place);
});

test('le pas change : un match du cadre est suivi avant un match plus central mais dehors', () => {
  const mesurer = observateur();
  const carte = { hauteur: 80 };
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => carte.hauteur);
  // Un cadre très large et très plat : M5 y est, loin sur le côté ; la finale, plus proche du centre, est juste dessous
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(10_000);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(20);
  rendre(eliminationSimple(8));
  const glisser = (dy: number) => {
    pointeur('pointerDown', cadre(), 0, 0);
    pointeur('pointerMove', cadre(), 0, dy);
    pointeur('pointerUp', cadre(), 0, dy);
  };
  glisser(5000);
  glisser(-74);
  expect(auCentre()).toBe(7);
  expect(hautAEcran(7)).toBeGreaterThan(20);
  const place = hautAEcran(5);

  carte.hauteur = 98;
  mesurer();
  expect(hautAEcran(5)).toBeCloseTo(place);
});
