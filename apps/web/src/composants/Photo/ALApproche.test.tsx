// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { ALApproche } from './ALApproche';

// eslint-disable-next-line @next/next/no-img-element -- image quelconque, fournie par l'appelant
const image = <img src="/a.webp" alt="" loading="lazy" />;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('le serveur rend son enfant dans un noscript, suivi de l’attente', () => {
  expect(renderToStaticMarkup(<ALApproche>{image}</ALApproche>)).toBe(
    `<noscript>${renderToStaticMarkup(image)}</noscript><span class="c-photo__attente"></span>`,
  );
});

test('rend son enfant à l’entrée dans l’écran seulement', () => {
  // Sans « IntersectionObserver », l'entrée est immédiate : le détail de l'observation est testé avec PhotoALApproche
  vi.stubGlobal('IntersectionObserver', undefined);

  const { container } = render(<ALApproche>{image}</ALApproche>);

  expect(container.innerHTML).toBe('<img alt="" loading="lazy" src="/a.webp">');
});
