import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { Photo } from './Photo';
import type { ImageServie } from '@/api/images';

const IMAGE: ImageServie = {
  adresse: '/a-1200.webp',
  largeur: 1200,
  hauteur: 675,
  partage: '/a-partage.jpg',
  declinaisons: [
    { largeur: 480, adresse: '/a-480.webp' },
    { largeur: 768, adresse: '/a-768.webp' },
  ],
};

// React peut ajouter un <link rel="preload"> devant une image non différée : on ne lit que la balise <img>
const balise = (html: string) => html.match(/<img [^>]*>/)?.[0] ?? '';
const rendre = (p: Partial<Parameters<typeof Photo>[0]> = {}) =>
  balise(renderToStaticMarkup(<Photo image={IMAGE} sizes="100vw" {...p} />));

describe('Photo', () => {
  test('compose srcset et réserve la place', () => {
    const img = rendre({ description: 'Stage' });

    expect(img).toMatch(/srcset="\/a-480\.webp 480w, \/a-768\.webp 768w"/i);
    expect(img).toContain('src="/a-1200.webp"');
    expect(img).toContain('class="c-photo"');
    expect(img).toContain('sizes="100vw"');
    expect(img).toContain('width="1200"');
    expect(img).toContain('height="675"');
    expect(img).toContain('alt="Stage"');
    expect(img).toContain('decoding="async"');
  });

  test('différée sauf si prioritaire', () => {
    const differee = rendre();
    const prioritaire = rendre({ prioritaire: true });

    expect(differee).toContain('loading="lazy"');
    expect(differee).not.toMatch(/fetchpriority/i);
    expect(prioritaire).toContain('loading="eager"');
    expect(prioritaire).toMatch(/fetchpriority="high"/i);
  });

  test("sans description, l'image est décorative", () => {
    expect(rendre()).toContain('alt=""');
  });

  test('sans déclinaison, ni srcset ni sizes', () => {
    const img = rendre({ image: { ...IMAGE, declinaisons: [] } });

    expect(img).not.toMatch(/srcset|sizes/i);
  });
});
