import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { CleLegale, VersionLegale } from '@/api/legal';
import type { Langue } from '@/i18n/langues';
import { LegalLayout } from './LegalLayout';

const TITRE = "Conditions générales d'utilisation";
const documents = (['mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'] as CleLegale[]).map(
  (cle) => ({ cle, href: `/${cle}` }),
);

const version = (changements: Partial<VersionLegale> = {}): VersionLegale => ({
  document: 'cgu',
  numero: '0.1',
  mis_a_jour_le: '2026-06-01',
  provisoire: true,
  langue: 'fr',
  introduction: 'Ce que vous acceptez.',
  articles: [
    {
      cle: 'objet',
      titre: 'Objet',
      corps: [{ type: 'paragraphe', texte: [{ texte: 'Écrivez-nous', lien: '/contact' }] }],
    },
    {
      cle: 'vos-droits',
      titre: 'Vos droits',
      corps: [{ type: 'liste', numerotee: false, elements: [[{ texte: '[à compléter : hébergeur]' }]] }],
    },
  ],
  ...changements,
});

function rendre(
  changements: Partial<VersionLegale> = {},
  { langue = 'fr', contact }: { langue?: Langue; contact?: string } = { contact: '/contact' },
) {
  const html = renderToStaticMarkup(
    <LegalLayout
      langue={langue}
      version={version(changements)}
      documents={documents}
      adresse="https://fbse.bj/cgu"
      contact={contact}
    />,
  );
  return { html, page: html.replaceAll('&#x27;', "'") };
}

test('un titre, un intertitre numéroté et ancré par article, pas de main', () => {
  const { page } = rendre();

  expect(page.match(/<h1[ >]/g)).toHaveLength(1);
  expect(page).toContain(`<h1 class="c-legal-layout__titre">${TITRE}</h1>`);
  expect(page.match(/<h2[ >]/g)).toHaveLength(2);
  expect(page).not.toContain('<main');
  expect(page).toContain('<section class="c-legal-layout__article" id="vos-droits">');
  expect(page).toContain('<span class="c-legal-layout__numero">Art. 2</span> <span>Vos droits</span>');
  expect(page).toContain('[à compléter : hébergeur]');
});

test('dans l’ordre de la spec', () => {
  const { page } = rendre();
  const rangs = [
    'class="c-breadcrumb"',
    'class="c-category-filter"',
    '<h1',
    '<time dateTime="2026-06-01">1er juin 2026</time>',
    'c-legal-layout__provisoire',
    'class="c-legal-layout__sommaire"',
    'c-legal-layout__introduction',
    'id="objet"',
    'id="vos-droits"',
    'c-legal-layout__contact',
  ].map((repere) => page.indexOf(repere));

  expect(rangs).not.toContain(-1);
  expect(rangs).toEqual([...rangs].sort((a, b) => a - b));
  expect(page).toContain('version 0.1');
});

test('le fil d’Ariane et le sélecteur situent le document', () => {
  const { page } = rendre();
  const selecteur = /<nav class="c-category-filter"[\s\S]*?<\/nav>/.exec(page)![0];

  expect(page).toContain('<span class="c-breadcrumb__texte">Légal</span>');
  expect(page).toContain(`aria-current="page">${TITRE}</span>`);
  expect(selecteur).toContain('aria-label="Documents légaux"');
  expect([...selecteur.matchAll(/href="([^"]*)"/g)].map((lien) => lien[1])).toEqual(documents.map(({ href }) => href));
  expect(selecteur.match(/aria-current/g)).toHaveLength(1);
  expect(selecteur).toMatch(/aria-current="true" href="\/cgu"/);
});

test('le bandeau suit « provisoire »', () => {
  expect(rendre().page).toContain("Document provisoire. Ce texte n'a pas encore été validé par un juriste.");
  expect(rendre({ provisoire: false }).page).not.toContain('c-legal-layout__provisoire');
});

test('en français : ni mention de traduction, ni mention de langue, ni attribut lang', () => {
  const { page } = rendre();

  expect(page).not.toContain('c-legal-layout__traduction');
  expect(page).not.toContain('c-lang-notice');
  expect(page).not.toContain('lang=');
});

test('une version anglaise le dit : la version française fait foi', () => {
  const { page } = rendre({ langue: 'en' }, { langue: 'en' });

  expect(page).toContain('English translation for information only. The French version prevails.');
  expect(page).not.toContain('c-lang-notice');
  expect(page).not.toContain('lang=');
});

test('une version non traduite : mention de langue, texte et sommaire marqués en français', () => {
  const { page } = rendre({}, { langue: 'en' });

  expect(page).toContain('<p class="c-lang-notice">Available in French only</p>');
  expect(page).not.toContain('c-legal-layout__traduction');
  expect(page).toContain('<div class="c-legal-layout__texte" lang="fr">');
  expect(page.match(/<ol role="list" class="c-legal-layout__liste" lang="fr">/g)).toHaveLength(2);
});

test('les liens d’un article suivent la langue de la page', () => {
  expect(rendre({}, { langue: 'en' }).page).toContain('href="/en/contact"');
});

test('sans adresse de contact, pas d’encadré', () => {
  expect(rendre().page).toContain('<a href="/contact">formulaire de contact</a>.</p>');
  expect(rendre({}, {}).page).not.toContain('c-legal-layout__contact');
});

test('le sigle et l’adresse de la page sont là pour l’impression', () => {
  const { page } = rendre();

  expect(page).toContain('<p class="c-legal-layout__sigle">FBSE</p>');
  expect(page).toContain('<p class="c-legal-layout__adresse">https://fbse.bj/cgu</p>');
});

test('un seul article s’écrit au singulier', () => {
  expect(rendre({ articles: version().articles.slice(0, 1) }).page).toContain('Sommaire · 1 article</summary>');
});
