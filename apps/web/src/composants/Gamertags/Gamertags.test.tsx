// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Gamertags } from './Gamertags';

const rendre = (gamertags: { plateforme: string; identifiant: string }[]) =>
  renderToStaticMarkup(<Gamertags gamertags={gamertags} langue="fr" />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');

test('aucun gamertag : rien', () => {
  expect(rendre([])).toBe('');
});

test('plateforme et identifiant, dans l’ordre reçu', () => {
  const page = lire(
    rendre([
      { plateforme: 'Zeta', identifiant: 'z_1' },
      { plateforme: 'Alpha', identifiant: 'a_2' },
    ]),
  );

  expect([...page.querySelectorAll('dt')].map((e) => e.textContent)).toEqual(['Zeta', 'Alpha']);
  expect([...page.querySelectorAll('dd')].map((e) => e.textContent)).toEqual(['z_1', 'a_2']);
  expect([...page.querySelectorAll('dd')].map((e) => e.getAttribute('translate'))).toEqual(['no', 'no']);
});

test('des textes libres, recopiés échappés, sans aucun lien', () => {
  const html = rendre([{ plateforme: '<b>', identifiant: 'https://exemple.test/x' }]);

  expect(html).toContain('&lt;b&gt;');
  expect(lire(html).querySelector('a, b')).toBeNull();
  expect(lire(html).querySelector('dd')?.textContent).toBe('https://exemple.test/x');
});
