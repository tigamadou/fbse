import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { JoinBenefits } from './JoinBenefits';

const rendre = renderToStaticMarkup;

test.each([
  [
    'fr',
    'Rejoindre la FBSE',
    'Pourquoi nous rejoindre',
    [
      'Compétitions officielles',
      'Classement national',
      'Sélection nationale',
      'Formation et encadrement',
      'Communauté',
      'Cadre équitable',
    ],
    'sur tous les jeux officiels.',
  ],
  [
    'en',
    'Join the FBSE',
    'Why join us',
    ['Official competitions', 'National ranking', 'National team', 'Training and coaching', 'Community', 'Fair play'],
    'on all official games.',
  ],
] as const)('six avantages dans les deux langues (%s)', (langue, surTitre, titre, avantages, jeux) => {
  const html = rendre(<JoinBenefits langue={langue} />);

  expect(html).toContain(`>${surTitre}</p>`);
  expect(html).toContain(`>${titre}</h2>`);
  expect([...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(([, texte]) => texte)).toEqual(avantages);
  expect(html.match(/<li /g)).toHaveLength(6);
  expect(html).toContain(jeux);
});

test.each(['fr', 'en'] as const)('ne nomme aucun nombre de jeux (%s)', (langue) => {
  expect(rendre(<JoinBenefits langue={langue} />)).not.toMatch(/\b(six|6) (jeux|titres|games|titles)\b/i);
});

test.each([
  [undefined, undefined, []],
  ['/inscription', undefined, ['/inscription']],
  [undefined, '/federation', ['/federation']],
  ['/inscription', '/federation', ['/inscription', '/federation']],
])("chaque bouton n'existe que si son adresse est fournie (%s, %s)", (rejoindre, enSavoirPlus, adresses) => {
  const html = rendre(<JoinBenefits langue="fr" rejoindre={rejoindre} enSavoirPlus={enSavoirPlus} />);

  expect([...html.matchAll(/<a [^>]*href="([^"]*)"/g)].map(([, adresse]) => adresse)).toEqual(adresses);
  expect(html.includes('c-join-benefits__actions')).toBe(adresses.length > 0);
});

test('écrit les boutons dans la langue : principal puis secondaire', () => {
  const html = rendre(<JoinBenefits langue="en" rejoindre="/a" enSavoirPlus="/b" />);

  expect(html).toMatch(/c-button--principal c-button--48[^>]*>Join us<\/a>/);
  expect(html).toMatch(/c-button--secondaire c-button--48 c-join-benefits__savoir[^>]*>Learn more<\/a>/);
});

test('icônes et numéros sont cachés aux lecteurs d’écran', () => {
  const html = rendre(<JoinBenefits langue="fr" />);

  expect(html.match(/<span class="c-join-benefits__icone" aria-hidden="true"><svg/g)).toHaveLength(6);
  expect(html).toContain('<span class="c-join-benefits__numero" aria-hidden="true">01</span>');
  expect(html).toContain('<span class="c-join-benefits__numero" aria-hidden="true">06</span>');
});
