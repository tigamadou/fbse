// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Responsable } from '@/api/lieux';
import { VenueContact } from './VenueContact';

const TOUT: Responsable = {
  nom: 'Personne Fictive',
  telephone: '+229 01 00 00 00 00',
  courriel: 'contact@lieu.example',
};
const VIDE: Responsable = { nom: '', telephone: '', courriel: '' };

const rendre = (partiel: Partial<Responsable>) =>
  renderToStaticMarkup(<VenueContact responsable={{ ...TOUT, ...partiel }} langue="fr" />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const contenu = (html: string) =>
  [...lire(html).querySelectorAll('address > *')].map((e) => [e.textContent, e.getAttribute('href')]);

test('le nom, puis le téléphone et le courriel cliquables', () => {
  expect(contenu(rendre({}))).toEqual([
    ['Personne Fictive', null],
    ['+229 01 00 00 00 00', 'tel:+2290100000000'],
    ['contact@lieu.example', 'mailto:contact@lieu.example'],
  ]);
});

test('l’adresse « tel: » ne garde que les chiffres et « + »', () => {
  expect(contenu(rendre({ nom: '', courriel: '', telephone: '+229 01-00.00 (00) 00' }))).toEqual([
    ['+229 01-00.00 (00) 00', 'tel:+2290100000000'],
  ]);
});

test.each(['nom', 'telephone', 'courriel'] as const)('« %s » seul : les autres sont omis', (champ) => {
  const html = rendre({ ...VIDE, [champ]: TOUT[champ] });

  expect(contenu(html).map(([texte]) => texte)).toEqual([TOUT[champ]]);
});

test('les trois champs vides : rien', () => {
  expect(rendre(VIDE)).toBe('');
});
