import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Segment } from '@/api/contenus';
import type { Langue } from '@/i18n/langues';
import { TexteRiche } from './TexteRiche';

const rendre = (segments: Segment[], langue: Langue = 'fr') =>
  renderToStaticMarkup(<TexteRiche segments={segments} langue={langue} />);

test('gras, italique et les deux, sans espace ajouté', () => {
  expect(
    rendre([
      { texte: 'a', gras: true },
      { texte: 'b', italique: true },
      { texte: 'c', gras: true, italique: true },
    ]),
  ).toBe('<strong>a</strong><em>b</em><strong><em>c</em></strong>');
});

test('lien interne localisé, sans rel', () => {
  expect(rendre([{ texte: 'ici', lien: '/contact' }], 'en')).toBe(
    '<a class="c-article-body__lien" href="/en/contact">ici</a>',
  );
});

test('lien externe : rel, sans target', () => {
  expect(rendre([{ texte: 'site', lien: 'https://example.com' }])).toBe(
    '<a class="c-article-body__lien" href="https://example.com" rel="noopener noreferrer">site</a>',
  );
});

test('mailto : sans rel', () => {
  expect(rendre([{ texte: 'écrire', lien: 'mailto:contact@example.com' }])).toBe(
    '<a class="c-article-body__lien" href="mailto:contact@example.com">écrire</a>',
  );
});

test('les segments voisins de même lien forment un seul lien', () => {
  expect(
    rendre([
      { texte: 'lire ', lien: '/x' },
      { texte: 'le règlement', gras: true, lien: '/x' },
    ]),
  ).toBe('<a class="c-article-body__lien" href="/x">lire <strong>le règlement</strong></a>');
});

test.each<[string, Segment[]]>([
  [
    'deux liens différents',
    [
      { texte: 'a', lien: '/x' },
      { texte: 'b', lien: '/y' },
    ],
  ],
  [
    'même lien séparé par un segment sans lien',
    [{ texte: 'a', lien: '/x' }, { texte: ' ' }, { texte: 'b', lien: '/x' }],
  ],
])('%s : deux liens', (_, segments) => {
  expect(rendre(segments).match(/<a /g)).toHaveLength(2);
});

test('un lien interdit garde son texte et son gras, sans lien', () => {
  expect(rendre([{ texte: 'clic', gras: true, lien: 'javascript:alert(1)' }])).toBe('<strong>clic</strong>');
});

test('les balises du texte sont échappées', () => {
  expect(rendre([{ texte: '<script>x</script>' }])).toBe('&lt;script&gt;x&lt;/script&gt;');
});
