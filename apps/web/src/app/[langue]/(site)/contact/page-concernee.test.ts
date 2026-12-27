import { expect, test } from 'vitest';
import { OBJETS } from '@/composants/ContactForm/etat';
import { pageConcernee } from './page-concernee';

test.each([
  '/',
  '/communautes/tekken-cotonou',
  '/en/communautes/tekken-cotonou',
  '/j/pseudo?x=1#a',
  '/' + 'a'.repeat(299),
])('garde un chemin du site (%s)', (page) => {
  expect(pageConcernee('signalement', page)).toBe(page);
});

test.each([
  undefined,
  '',
  'communautes/x',
  'https://exemple.test/x',
  '//exemple.test',
  '/\\exemple.test',
  'javascript:alert(1)',
  '/a b',
  '/\t/exemple.test',
  '/a\n',
  '/a\u0000',
  '/a\u200b',
  '/' + 'a'.repeat(300),
  ['/a', '/b'],
])('ignore le reste (%j)', (page) => {
  expect(pageConcernee('signalement', page)).toBeUndefined();
});

test.each(OBJETS.filter((objet) => objet !== 'signalement'))('seulement pour un signalement (%s)', (objet) => {
  expect(pageConcernee(objet, '/communautes/x')).toBeUndefined();
});
