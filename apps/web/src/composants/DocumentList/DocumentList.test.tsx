import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Document, Textes } from '@/api/textes';
import { DocumentList } from './DocumentList';

const document = (changements: Partial<Document> = {}): Document => ({
  famille: 'statuts',
  titre: 'Statuts de la FBSE',
  langue: 'fr',
  version: '2.0',
  adopte_le: '2025-03-14',
  format: 'PDF',
  taille: 412_000,
  langue_fichier: 'fr',
  adresse: '/media/fbse-statuts.pdf',
  ...changements,
});

const FAMILLES: Textes['familles'] = [
  { cle: 'assemblees', total: 1 },
  { cle: 'statuts', total: 2 },
  { cle: 'politiques', total: 0 },
];

type Options = Partial<Parameters<typeof DocumentList>[0]>;

const rendre = (options: Options = {}) =>
  renderToStaticMarkup(
    <DocumentList langue="fr" chemin="/federation/textes" documents={[document()]} familles={FAMILLES} {...options} />,
  );

const texte = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const attribut = (attributs: string, nom: string) =>
  new RegExp(` ${nom}="([^"]*)"`, 'i').exec(` ${attributs}`)?.[1]?.replaceAll('&amp;', '&');
const liens = (html: string) =>
  [...html.matchAll(/<a ([^>]*)>(.*?)<\/a>/g)].map(([, attributs, contenu]) => ({
    attributs: attributs!,
    href: attribut(attributs!, 'href'),
    contenu: texte(contenu!),
  }));
const familles = (html: string) => liens(/<nav[^>]*>(.*?)<\/nav>/.exec(html)![1]!);
const documentsDe = (html: string) => liens(html).filter((l) => l.attributs.includes('c-document-list__lien'));

test('les familles gardent la recherche et montrent leur compteur', () => {
  const html = rendre({ famille: 'statuts', q: 'fbse' });

  expect(html).toContain('<nav class="c-document-list__familles" aria-label="Familles de textes">');
  expect(familles(html).map(({ href, contenu }) => [contenu, href])).toEqual([
    ['Tous les textes 3', '/federation/textes?q=fbse'],
    ['Statuts 2', '/federation/textes?famille=statuts&q=fbse'],
    ['Assemblées générales 1', '/federation/textes?famille=assemblees&q=fbse'],
  ]);
  expect(familles(html).map(({ attributs }) => attribut(attributs, 'aria-current'))).toEqual([
    undefined,
    'true',
    undefined,
  ]);
});

test('sans critère, « Tous les textes » est actif et les adresses sont localisées', () => {
  const html = rendre({ langue: 'en' });

  expect(familles(html)[0]).toMatchObject({ href: '/en/federation/textes', contenu: 'All documents 3' });
  expect(attribut(familles(html)[0]!.attributs, 'aria-current')).toBe('true');
});

test('une famille à zéro est masquée, sauf si elle est active', () => {
  expect(rendre()).not.toContain('Politiques');

  const html = rendre({ famille: 'politiques', documents: [] });

  expect(familles(html).map(({ contenu }) => contenu)).toContain('Politiques 0');
});

test('la recherche garde la famille', () => {
  expect(rendre({ famille: 'statuts', q: 'fbse' })).toContain('<input type="hidden" name="famille" value="statuts"/>');
  expect(rendre({ q: 'fbse' })).not.toContain('type="hidden"');
  expect(rendre({ q: 'fbse' })).toContain('value="fbse"');
  expect(rendre({ langue: 'en' })).toContain('action="/en/federation/textes"');
});

test('les groupes suivent l’ordre des familles et gardent l’ordre de l’API', () => {
  const html = rendre({
    documents: [
      document({ famille: 'assemblees', titre: 'Compte-rendu' }),
      document({ titre: 'Zèbre' }),
      document({ titre: 'Abeille' }),
    ],
  });

  expect([...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(([, titre]) => titre)).toEqual([
    'Statuts',
    'Assemblées générales',
  ]);
  expect([...html.matchAll(/class="c-document-list__titre">([^<]*)</g)].map(([, titre]) => titre)).toEqual([
    'Zèbre',
    'Abeille',
    'Compte-rendu',
  ]);
});

test('chaque document est un lien à télécharger qui dit format et taille', () => {
  const [lien, ...autres] = documentsDe(rendre());

  expect(autres).toEqual([]);
  expect(lien!.href).toBe('/media/fbse-statuts.pdf');
  expect(attribut(lien!.attributs, 'download')).toBe('');
  expect(attribut(lien!.attributs, 'hrefLang')).toBe('fr');
  expect(lien!.contenu).toBe(
    'PDF Statuts de la FBSE v2.0 Adopté le ven. 14 mars 2025 412\u00a0Ko Télécharger'.replace(/\s+/g, ' '),
  );
  expect(rendre()).toContain('<time dateTime="2025-03-14">');
});

test('une version vide n’est pas écrite', () => {
  expect(rendre({ documents: [document({ version: '' })] })).not.toContain('c-document-list__version');
});

test('la langue du fichier n’est indiquée que sous /en', () => {
  expect(rendre()).not.toContain('c-document-list__langue');
  expect(documentsDe(rendre({ langue: 'en' }))[0]!.contenu).toContain('File in French');
  expect(documentsDe(rendre({ langue: 'en', documents: [document({ langue_fichier: 'en' })] }))[0]!.contenu).toContain(
    'File in English',
  );
});

test('des titres non traduits : lang="fr" sur eux et une seule mention', () => {
  const html = rendre({
    langue: 'en',
    documents: [document(), document({ titre: 'Récépissé' }), document({ titre: 'FBSE statutes', langue: 'en' })],
  });

  expect(html.match(/class="c-lang-notice"/g)).toHaveLength(1);
  expect(html.match(/ lang="fr"/g)).toHaveLength(2);
  expect(html).toContain('<span class="c-document-list__titre">FBSE statutes</span>');
  expect(rendre()).not.toContain('c-lang-notice');
});

test.each([
  [{ q: 'xyz' }, 'Aucun texte ne correspond à « xyz »'],
  [{ famille: 'politiques' as const, q: 'xyz' }, 'Aucun texte ne correspond à « xyz »'],
  [{ famille: 'politiques' as const }, 'Aucun texte dans cette famille'],
])('aucun résultat avec critère %o : état vide et effacement', (criteres, titre) => {
  const html = rendre({ ...criteres, documents: [] });

  expect(html).toContain(titre);
  expect(html).toContain('role="search"');
  expect(liens(html).find((l) => l.contenu === 'Effacer le filtre et la recherche')!.href).toBe('/federation/textes');
});

test('aucun texte publié : ni recherche ni familles', () => {
  const html = rendre({ documents: [], familles: [] });

  expect(html).toContain('Aucun texte publié pour le moment');
  expect(html).not.toContain('<form');
  expect(html).not.toContain('<nav');
});
