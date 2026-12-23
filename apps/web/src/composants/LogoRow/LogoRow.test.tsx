import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { LogoRow } from './LogoRow';

const rendre = renderToStaticMarkup;
const image = { adresse: '/a.webp', largeur: 240, hauteur: 120, partage: '/a.jpg', declinaisons: [] };

test('un lien par logo qui a une adresse, aucun sinon', () => {
  const html = rendre(
    <LogoRow
      logos={[
        { nom: 'Alpha', repli: 'Alpha', image: null, href: 'https://exemple.test' },
        { nom: 'Bravo', repli: 'Bravo', image: null },
      ]}
    />,
  );

  expect(html.match(/<a /g)).toHaveLength(1);
  expect(html).toContain('<a class="c-logo-row__case" href="https://exemple.test">Alpha</a>');
  expect(html).toContain('<span class="c-logo-row__case">Bravo</span>');
  expect(html.match(/<li>/g)).toHaveLength(2);
});

test('la rangée est une liste atteignable au clavier', () => {
  expect(rendre(<LogoRow logos={[{ nom: 'Alpha', repli: 'A', image: null }]} />)).toMatch(
    /^<ul class="c-logo-row" tabindex="0">/i,
  );
});

test('avec image, le nom sert de description', () => {
  const html = rendre(<LogoRow logos={[{ nom: 'Alpha', repli: 'A', image }]} />);

  expect(html).toMatch(/<img [^>]*alt="Alpha"/);
  expect(html).toContain('loading="lazy"');
  expect(html).not.toContain('u-sr-only');
});

test('transmet la taille affichée aux déclinaisons', () => {
  const declinaisons = [{ largeur: 240, adresse: '/a-240.webp' }];
  const html = rendre(<LogoRow logos={[{ nom: 'Alpha', repli: 'A', image: { ...image, declinaisons } }]} />);

  expect(html).toContain('sizes="120px"');
});

test('sans image, montre le repli et fait lire le nom', () => {
  const html = rendre(<LogoRow logos={[{ nom: 'Association Alpha', repli: 'AA', image: null }]} />);

  expect(html).toContain('<span class="c-logo-row__case">AA<span class="u-sr-only">Association Alpha</span></span>');
});

test('repli égal au nom : écrit une seule fois', () => {
  const html = rendre(<LogoRow logos={[{ nom: 'Alpha', repli: 'Alpha', image: null }]} />);

  expect(html.match(/Alpha/g)).toHaveLength(1);
});

test('liste vide : rien', () => {
  expect(rendre(<LogoRow logos={[]} />)).toBe('');
});

test('le libellé, quand il est donné, nomme la liste', () => {
  const logos = [{ nom: 'Alpha', repli: 'A', image: null }];

  expect(rendre(<LogoRow logos={logos} libelle="Partenaires" />)).toMatch(/^<ul [^>]*aria-label="Partenaires"/);
  expect(rendre(<LogoRow logos={logos} />)).not.toContain('aria-label');
});
