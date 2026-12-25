// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Sommaire } from './Sommaire';

const articles = [
  { cle: 'donnees', titre: 'Les données' },
  { cle: 'droits', titre: 'Vos droits' },
];
const sommaire = <Sommaire titre="Sommaire" resume="Sommaire · 2 articles" articles={articles} />;

// jsdom n'a pas de mise en page : les positions et les images sont posées ici
const hauts: Record<string, number> = {};
let images: Array<FrameRequestCallback | undefined> = [];

/** Joue les images demandées, comme le ferait le navigateur. */
const peindre = () =>
  act(() => {
    const demandees = images;
    images = [];
    demandees.forEach((image) => image?.(0));
  });

beforeEach(() => {
  Object.assign(hauts, { donnees: 40, droits: 600 });
  vi.stubGlobal('innerHeight', 900);
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal('requestAnimationFrame', (image: FrameRequestCallback) => images.push(image));
  vi.stubGlobal('cancelAnimationFrame', (numero: number) => {
    images[numero - 1] = undefined;
  });
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(3000);
  for (const { cle } of articles) {
    const section = document.body.appendChild(document.createElement('section'));
    section.id = cle;
    section.getBoundingClientRect = () => ({ top: hauts[cle] }) as DOMRect;
  }
});

afterEach(() => {
  cleanup();
  images = [];
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  history.replaceState(null, '', '/');
});

const marques = () =>
  [...document.querySelectorAll('[aria-current="location"]')].map((lien) => lien.getAttribute('href'));

test('le serveur rend une navigation, deux listes aux mêmes liens numérotés, sans marque', () => {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(sommaire), 'text/html');
  const listes = [...page.querySelectorAll('ol[role="list"]')];
  const liens = (liste: Element) =>
    [...liste.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.textContent]);

  expect(page.querySelectorAll('nav')).toHaveLength(1);
  expect(page.querySelector('nav')!.getAttribute('aria-label')).toBe('Sommaire');
  expect(page.querySelector('details > summary')!.textContent).toBe('Sommaire · 2 articles');
  expect(listes).toHaveLength(2);
  expect(listes.map(liens)).toEqual(
    Array(2).fill([
      ['#donnees', '1Les données'],
      ['#droits', '2Vos droits'],
    ]),
  );
  expect(page.querySelector('[aria-current]')).toBeNull();
  expect(page.querySelector('[lang]')).toBeNull();
});

test('les titres d’une autre langue sont marqués', () => {
  const html = renderToStaticMarkup(<Sommaire titre="Contents" resume="Contents" articles={articles} lang="fr" />);

  expect(html.match(/<ol [^>]*lang="fr"/g)).toHaveLength(2);
  expect(html.match(/lang=/g)).toHaveLength(2);
});

test('la marque suit le défilement, dans les deux listes, une image à la fois', () => {
  render(sommaire);
  expect(marques()).toEqual(['#donnees', '#donnees']);

  Object.assign(hauts, { donnees: -500, droits: 100 });
  act(() => {
    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
  });
  expect(images).toHaveLength(1);
  peindre();
  expect(marques()).toEqual(['#droits', '#droits']);

  Object.assign(hauts, { donnees: 500, droits: 900 });
  act(() => void window.dispatchEvent(new Event('scroll')));
  peindre();
  expect(marques()).toEqual([]);
});

test('en bas de page, le dernier article ; l’ancre visée l’emporte tant qu’elle est à l’écran', () => {
  Object.assign(hauts, { donnees: 400, droits: 700 });
  vi.stubGlobal('scrollY', 2100);
  render(sommaire);
  expect(marques()).toEqual(['#droits', '#droits']);

  history.replaceState(null, '', '#donnees');
  act(() => void window.dispatchEvent(new Event('hashchange')));
  peindre();
  expect(marques()).toEqual(['#donnees', '#donnees']);
});

test('un article absent de la page est ignoré', () => {
  document.getElementById('droits')!.remove();
  vi.stubGlobal('scrollY', 2100);
  render(sommaire);

  expect(marques()).toEqual(['#donnees', '#donnees']);
});

test('au démontage, l’image en attente et les écouteurs sont retirés', () => {
  const { unmount } = render(sommaire);
  act(() => void window.dispatchEvent(new Event('scroll')));
  unmount();
  expect(images.filter(Boolean)).toEqual([]);

  images = [];
  for (const type of ['scroll', 'resize', 'hashchange']) window.dispatchEvent(new Event(type));
  expect(images).toEqual([]);
});
