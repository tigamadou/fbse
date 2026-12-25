import { expect, test } from 'vitest';
import { cibleFiche } from './registre';

const INTROUVABLE = { etat: 'introuvable' };

test.each([
  ['/actualites', { api: '/api/v1/etats/actualites' }],
  ['/actualites/finale-2026', { api: '/api/v1/etats/actualites/finale-2026' }],
  ['/actualites/A_b-9', { api: '/api/v1/etats/actualites/A_b-9' }],
  [`/actualites/${'a'.repeat(200)}`, { api: `/api/v1/etats/actualites/${'a'.repeat(200)}` }],
  [`/actualites/${'a'.repeat(201)}`, INTROUVABLE],
  ['/actualites/é', INTROUVABLE],
  ['/actualites/%2E%2E', INTROUVABLE],
  ['/actualites/..', INTROUVABLE],
  ['/actualites/x.png', INTROUVABLE],
  ['/demo/fiche/panne', { etat: 'indisponible' }],
  ['/demo/fiche/otk3', { api: '/api/v1/liens/d/otk3' }],
  ['/demo/fiche/ab', { api: '/api/v1/liens/d/ab' }],
  [`/demo/fiche/${'a'.repeat(16)}`, { api: `/api/v1/liens/d/${'a'.repeat(16)}` }],
  [`/demo/fiche/${'a'.repeat(17)}`, INTROUVABLE],
  ['/demo/fiche/a', INTROUVABLE],
  ['/demo/fiche/a_b', INTROUVABLE],
  ['/demo/fiche/..', INTROUVABLE],
  ['/federation/bureau', { api: '/api/v1/etats/federation/bureau' }],
  ['/federation/textes', { api: '/api/v1/etats/federation/textes' }],
  ['/selections', { api: '/api/v1/etats/selections' }],
  ['/selections/tekken-8-open', { api: '/api/v1/etats/selections/tekken-8-open' }],
  ['/selections/x.png', INTROUVABLE],
  ['/selections/..', INTROUVABLE],
  [`/selections/${'a'.repeat(201)}`, INTROUVABLE],
  ['/jeux', { api: '/api/v1/etats/jeux' }],
  ['/jeux/tekken-8', { api: '/api/v1/etats/jeux/tekken-8' }],
  ['/jeux/..', INTROUVABLE],
  ['/jeux/x.png', INTROUVABLE],
  [`/jeux/${'a'.repeat(201)}`, INTROUVABLE],
  ['/partenaires', { api: '/api/v1/etats/partenaires' }],
  ['/contact', { api: '/api/v1/etats/contact' }],
  ['/mentions-legales', { api: '/api/v1/etats/legal/mentions-legales' }],
  ['/cgu', { api: '/api/v1/etats/legal/cgu' }],
  ['/confidentialite', { api: '/api/v1/etats/legal/confidentialite' }],
  ['/protection-des-mineurs', { api: '/api/v1/etats/legal/protection-des-mineurs' }],
])('%s est une fiche', (chemin, cible) => {
  expect(cibleFiche(chemin)).toEqual(cible);
});

test.each([
  '/',
  '/federation',
  '/federation/bureau/x',
  '/federation/textes/x',
  '/partenaires/x',
  '/contact/x',
  '/cgu/x',
  '/cgu-x',
  '/x/cgu',
  '/legal/cgu',
  '/mentions-legales/',
  '/selections/',
  '/selections/a/b',
  '/actualites/',
  '/actualites/a/b',
  '/actualites-x',
  '/x/actualites',
  '/demo/fiche',
  '/demo/fiche/otk3/x',
  '/demo/composants',
  '/jeux/',
  '/jeux/a/b',
  '/jeux-x',
])('%s n’est pas une fiche', (chemin) => {
  expect(cibleFiche(chemin)).toBeNull();
});
