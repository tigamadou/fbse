import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { adresseArticle } from './lien-article';

test('ne rend une adresse que si la fiche existe', () => {
  const fiche = path.join(import.meta.dirname, '[slug]/page.tsx');

  expect(adresseArticle('fr', 'x') !== undefined).toBe(existsSync(fiche));
});
