// @vitest-environment jsdom
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LangSwitch } from './LangSwitch';

const adresse = vi.hoisted(() => ({ chemin: '/', requete: '' }));

vi.mock('next/navigation', () => ({
  usePathname: () => adresse.chemin,
  useSearchParams: () => new URLSearchParams(adresse.requete),
}));

beforeEach(() => {
  adresse.chemin = '/';
  adresse.requete = '';
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

const rendre = (sombre?: boolean) => {
  const racine = document.createElement('div');
  racine.innerHTML = renderToString(<LangSwitch libelle="Langue" sombre={sombre} />);
  return racine;
};
const liens = (racine: Element) => Array.from(racine.querySelectorAll('a'));
const adresses = (racine: Element) => liens(racine).map((lien) => lien.getAttribute('href'));

test('garde la page et ses paramètres dans l’autre langue', () => {
  adresse.chemin = '/contact';
  adresse.requete = 'a=1&b=x%20y';

  expect(adresses(rendre())).toEqual(['/contact?a=1&b=x+y', '/en/contact?a=1&b=x+y']);
});

test('rend les mêmes adresses pour /fr/contact (serveur) et /contact (navigateur)', () => {
  adresse.chemin = '/fr/contact';
  const serveur = adresses(rendre());
  adresse.chemin = '/contact';

  expect(adresses(rendre())).toEqual(serveur);
  expect(serveur).toEqual(['/contact', '/en/contact']);
});

test('depuis /en, le lien français mène à /', () => {
  adresse.chemin = '/en';

  expect(adresses(rendre())).toEqual(['/', '/en']);
});

test('marque la langue courante et nomme le groupe et les liens', () => {
  adresse.chemin = '/en/contact';
  const racine = rendre();
  const [francais, anglais] = liens(racine) as [HTMLAnchorElement, HTMLAnchorElement];

  expect(racine.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Langue');
  expect(francais.hasAttribute('aria-current')).toBe(false);
  expect(anglais.getAttribute('aria-current')).toBe('true');
  expect([francais, anglais].map((l) => [l.lang, l.hreflang, l.getAttribute('aria-label'), l.textContent])).toEqual([
    ['fr', 'fr', 'FR – Français', 'FR'],
    ['en', 'en', 'EN – English', 'EN'],
  ]);
});

test('a une variante sombre', () => {
  expect(rendre().querySelector('.c-lang-switch--sombre')).toBeNull();
  expect(rendre(true).querySelector('.c-lang-switch--sombre')).not.toBeNull();
});

test('une page servie sous une autre adresse garde les liens du serveur, sans erreur', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const erreurs = vi.spyOn(console, 'error');
  adresse.chemin = '/fr/lien-supprime';
  const racine = rendre();
  document.body.append(racine);

  adresse.chemin = '/d/retire';
  const recuperables: unknown[] = [];
  await act(async () => {
    hydrateRoot(racine, <LangSwitch libelle="Langue" />, { onRecoverableError: (e) => recuperables.push(e) });
  });

  expect(adresses(racine)).toEqual(['/lien-supprime', '/en/lien-supprime']);
  expect(erreurs).not.toHaveBeenCalled();
  expect(recuperables).toEqual([]);
});
