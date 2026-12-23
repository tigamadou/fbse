import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { type Place, Podium } from './Podium';

const rendre = renderToStaticMarkup;
const or: Place = { rang: 1, nom: 'Kpakpato' };
const argent: Place = { rang: 2, nom: 'Zangbéto' };
const bronze: Place = { rang: 3, nom: 'Ayaba' };

const rangs = (html: string) => [...html.matchAll(/c-podium__rang--(\d)/g)].map(([, rang]) => Number(rang));

test('rend les rangs dans l’ordre 1, 2, 3 quel que soit l’ordre reçu', () => {
  const html = rendre(<Podium langue="fr" places={[bronze, or, argent]} />);

  expect(html).toMatch(/^<ol class="c-podium" role="list" aria-label="Podium">/);
  expect(rangs(html)).toEqual([1, 2, 3]);
  expect(html.indexOf('Kpakpato')).toBeLessThan(html.indexOf('Zangbéto'));
  expect(html.indexOf('Zangbéto')).toBeLessThan(html.indexOf('Ayaba'));
  expect(html).not.toContain('ex æquo');
});

test('regroupe les ex æquo et le dit en toutes lettres', () => {
  const html = rendre(<Podium langue="fr" places={[bronze, or, { rang: 1, nom: 'Sèna' }]} />);

  expect(rangs(html)).toEqual([1, 3]);
  expect(html.match(/>ex æquo</g)).toHaveLength(1);
  expect(html).toContain('Kpakpato');
  expect(html).toContain('Sèna');
  expect(rendre(<Podium langue="en" places={[or, { rang: 1, nom: 'Sèna' }]} />)).toContain('>tied<');
});

test.each([[[or]], [[or, argent]], [[or, argent, bronze]]])('accepte un, deux ou trois rangs', (places) => {
  expect(rangs(rendre(<Podium langue="fr" places={places} />))).toEqual(places.map(({ rang }) => rang));
});

test.each([
  ['fr', ['1er', '2e', '3e']],
  ['en', ['1st', '2nd', '3rd']],
] as const)('annonce le rang ordinal en %s, le chiffre restant décoratif', (langue, ordinaux) => {
  const html = rendre(<Podium langue={langue} places={[or, argent, bronze]} />);

  ordinaux.forEach((ordinal, index) => {
    expect(html).toContain(`<span aria-hidden="true">${index + 1}</span><span class="u-sr-only">${ordinal}</span>`);
  });
});

test('ne rend rien sans concurrent', () => {
  expect(rendre(<Podium langue="fr" places={[]} />)).toBe('');
});

test('lie le nom seulement si href', () => {
  const html = rendre(<Podium langue="fr" places={[{ ...or, href: '/joueurs/kp' }, argent]} />);

  expect(html).toContain('<a class="c-podium__nom" href="/joueurs/kp">Kpakpato</a>');
  expect(html).toContain('<span class="c-podium__nom">Zangbéto</span>');
});

test('montre l’image décorative ou les initiales, et le détail s’il existe', () => {
  const html = rendre(
    <Podium
      langue="fr"
      places={[
        { ...or, image: { src: '/a.png' } },
        { ...argent, detail: 'Ouémé' },
      ]}
    />,
  );

  expect(html).toMatch(/<img [^>]*src="\/a\.png"[^>]*alt=""/);
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('<span class="c-podium__avatar" aria-hidden="true">ZA</span>');
  expect(html.match(/c-podium__detail/g)).toHaveLength(1);
  expect(html).toContain('>Ouémé<');
});

test('transmet srcSet et sizes à l’image, décodée sans bloquer', () => {
  const image = { src: '/a.png', srcSet: '/a.png 1x, /b.png 2x', sizes: '64px' };
  const html = rendre(<Podium langue="fr" places={[{ ...or, image }]} />);

  expect(html).toContain('srcSet="/a.png 1x, /b.png 2x"');
  expect(html).toContain('sizes="64px"');
  expect(html).toContain('decoding="async"');
});
