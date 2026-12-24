// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { ImageServie } from '@/api/images';
import { Photo } from './Photo';
import { PhotoALApproche } from './PhotoALApproche';

const IMAGE: ImageServie = {
  adresse: '/a-1200.webp',
  largeur: 1200,
  hauteur: 675,
  partage: '/a-partage.jpg',
  declinaisons: [{ largeur: 480, adresse: '/a-480.webp' }],
};
const PROPRIETES = { image: IMAGE, sizes: '100vw', description: 'Stage' };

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
  signaler(isIntersecting: boolean) {
    act(() => this.rappel([{ isIntersecting } as IntersectionObserverEntry], this as never));
  }
}

beforeEach(() => {
  observateurs = [];
  vi.stubGlobal('IntersectionObserver', Observateur);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const attributs = (element: Element) =>
  Object.fromEntries(element.getAttributeNames().map((nom) => [nom, element.getAttribute(nom)]));

const photo = renderToStaticMarkup(<Photo {...PROPRIETES} />);

test('le serveur rend la même photo, dans un noscript seulement', () => {
  const html = renderToStaticMarkup(<PhotoALApproche {...PROPRIETES} />);

  expect(html).toBe(`<noscript>${photo}</noscript><span class="c-photo__attente"></span>`);
});

test('ne demande la photo qu’à son entrée dans l’écran, sans avance, puis la garde', () => {
  const { container } = render(<PhotoALApproche {...PROPRIETES} />);
  const observateur = observateurs[0]!;

  expect(observateur.options).toEqual({ rootMargin: '0px' });
  expect(observateur.cible).toBe(container.querySelector('.c-photo__attente'));
  observateur.signaler(false);
  expect(container.querySelector('img')).toBeNull();

  observateur.signaler(true);

  // Mêmes attributs, description et `srcset` compris, que ceux de `Photo` ; leur ordre diffère entre serveur et client
  expect(attributs(container.querySelector('img')!)).toEqual(
    attributs(new DOMParser().parseFromString(photo, 'text/html').querySelector('img')!),
  );
  // « loading » précède toujours les adresses : sinon le navigateur les demanderait avant de le lire
  expect(container.querySelector('img')!.getAttributeNames()[1]).toBe('loading');
  expect(container.querySelector('.c-photo__attente')).toBeNull();
  expect(observateur.debranche).toBe(true);
});

test('cesse d’observer quand la carte disparaît', () => {
  const { unmount } = render(<PhotoALApproche {...PROPRIETES} />);

  unmount();

  expect(observateurs.every(({ debranche }) => debranche)).toBe(true);
});

test('sans IntersectionObserver, la photo est rendue aussitôt', () => {
  vi.stubGlobal('IntersectionObserver', undefined);

  const { container } = render(<PhotoALApproche {...PROPRIETES} />);

  expect(container.querySelector('img.c-photo')!.getAttribute('src')).toBe(IMAGE.adresse);
});

describe('hydratation', () => {
  test('reprend le rendu du serveur sans écart', async () => {
    const erreurs = vi.spyOn(console, 'error');
    const ecart = vi.fn();
    const conteneur = document.createElement('div');
    conteneur.innerHTML = renderToString(<PhotoALApproche {...PROPRIETES} />);
    document.body.append(conteneur);

    const racine = await act(async () =>
      hydrateRoot(conteneur, <PhotoALApproche {...PROPRIETES} />, { onRecoverableError: ecart }),
    );

    expect(ecart).not.toHaveBeenCalled();
    expect(erreurs).not.toHaveBeenCalled();
    act(() => racine.unmount());
    conteneur.remove();
  });
});
