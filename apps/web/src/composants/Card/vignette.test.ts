import { expect, test } from 'vitest';
import { vignette } from './vignette';

const image = { adresse: '/a.jpg', largeur: 800, hauteur: 800, partage: '/p.jpg', declinaisons: [] };

test('sans image, rien', () => {
  expect(vignette(null, '52px')).toBeUndefined();
});

test('sans déclinaison, l’adresse seule', () => {
  expect(vignette(image, '52px')).toEqual({ src: '/a.jpg', sizes: '52px' });
});

test('avec des déclinaisons, la première et un « srcSet » par largeur', () => {
  const declinaisons = [
    { largeur: 96, adresse: '/a-96.webp' },
    { largeur: 192, adresse: '/a-192.webp' },
  ];

  expect(vignette({ ...image, declinaisons }, '36px')).toEqual({
    src: '/a-96.webp',
    srcSet: '/a-96.webp 96w, /a-192.webp 192w',
    sizes: '36px',
  });
});
