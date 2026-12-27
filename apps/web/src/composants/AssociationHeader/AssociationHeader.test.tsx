// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheAssociation } from '@/api/associations';
import type { Langue } from '@/i18n/langues';
import { AssociationHeader } from './AssociationHeader';

const logo = { adresse: '/logo.webp', largeur: 100, hauteur: 100, partage: '/logo.jpg', declinaisons: [] };
const fiche = (partiel: Partial<FicheAssociation> = {}): FicheAssociation => ({
  slug: 'club',
  nom: 'Club fictif',
  sigle: 'CF',
  logo: null,
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  presentation: 'Présentation fictive.',
  langue: 'fr',
  telephone: '+229 01 00 00 00',
  courriel: 'contact@club.example',
  site: 'https://club.example/',
  teams: [],
  ...partiel,
});

const rendre = (partiel: Partial<FicheAssociation> = {}, langue: Langue = 'fr') =>
  renderToStaticMarkup(<AssociationHeader association={fiche(partiel)} langue={langue} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const contacts = (html: string) =>
  [...lire(html).querySelectorAll('dl > div')].map((ligne) => [
    ligne.querySelector('dt')!.textContent,
    ligne.querySelector('dd a')?.getAttribute('href'),
  ]);

test('un seul titre de niveau 1 : le nom, le sigle hors du titre', () => {
  const page = lire(rendre());

  expect([...page.querySelectorAll('h1, h2, h3')].map((h) => h.textContent)).toEqual(['Club fictif']);
  expect(page.querySelector('.c-association-header__sigle')?.textContent).toBe('CF');
});

test('logo, ou sigle en repli, décoratifs', () => {
  const avec = lire(rendre({ logo })).querySelector('.c-association-header__logo')!;
  const sans = lire(rendre()).querySelector('.c-association-header__logo')!;

  expect(avec.getAttribute('aria-hidden')).toBe('true');
  expect(avec.querySelector('img')?.getAttribute('alt')).toBe('');
  expect(sans.getAttribute('aria-hidden')).toBe('true');
  expect(sans.querySelector('.c-association-header__repli')?.textContent).toBe('CF');
});

test('ville, département', () => {
  expect(lire(rendre()).querySelector('.c-association-header__lieu')?.textContent).toBe('Cotonou, Littoral');
});

test('téléphone, e-mail et site, dans une liste nommée', () => {
  const page = lire(rendre());
  const liste = page.querySelector('dl')!;

  expect(page.getElementById(liste.getAttribute('aria-labelledby')!)?.textContent).toBe('Contact de l’association');
  expect(contacts(rendre())).toEqual([
    ['Téléphone', 'tel:+22901000000'],
    ['E-mail', 'mailto:contact@club.example'],
    ['Site web', 'https://club.example/'],
  ]);
  const site = liste.querySelector('a[target="_blank"]')!;
  expect(site.getAttribute('rel')).toBe('noopener noreferrer');
  expect(site.textContent).toBe('club.example (nouvel onglet)');
  expect(site.querySelector('.u-sr-only')?.textContent).toBe(' (nouvel onglet)');
});

test('les libellés des contacts en anglais', () => {
  expect(contacts(rendre({}, 'en')).map(([libelle]) => libelle)).toEqual(['Phone', 'Email', 'Website']);
});

test.each(['javascript:alert(1)', 'data:text/html,x', '//club.example', 'ftp://x', ''])(
  'un site « %s » ne donne ni lien ni libellé',
  (site) => {
    const html = rendre({ site });

    expect(contacts(html).map(([libelle]) => libelle)).toEqual(['Téléphone', 'E-mail']);
    expect(html).not.toContain('Site web');
    expect(html).not.toContain('javascript:');
  },
);

test.each([
  [{ telephone: '' }, ['E-mail', 'Site web']],
  [{ courriel: '' }, ['Téléphone', 'Site web']],
  [{ site: '' }, ['Téléphone', 'E-mail']],
])('un contact absent (%j) ne laisse ni libellé ni ligne', (partiel, libelles) => {
  expect(contacts(rendre(partiel)).map(([libelle]) => libelle)).toEqual(libelles);
});

test('sans aucun contact, aucune liste ni son nom', () => {
  const html = rendre({ telephone: '', courriel: '', site: '' });

  expect(lire(html).querySelector('dl')).toBeNull();
  expect(html).not.toContain('Contact');
});

test('présentation vide : aucun paragraphe', () => {
  expect(rendre({ presentation: '' })).not.toContain('__presentation');
});

test('la langue de la présentation n’est dite que si elle diffère de celle de la page', () => {
  const presentation = (html: string) => lire(html).querySelector('.c-association-header__presentation')!;

  expect(presentation(rendre()).hasAttribute('lang')).toBe(false);
  expect(presentation(rendre({ langue: 'fr' }, 'en')).getAttribute('lang')).toBe('fr');
  expect(presentation(rendre({ langue: 'en' }, 'en')).hasAttribute('lang')).toBe(false);
});

test('ni partage ni QR', () => {
  const html = rendre({ logo });

  expect(html).not.toContain('c-share');
  expect(html).not.toContain('/qr/');
});
