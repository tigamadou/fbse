import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';
import { ENCRE, FOND } from './couleurs';

const tokens = readFileSync(path.join(import.meta.dirname, '../styles/abstracts/_tokens.scss'), 'utf8');
const token = (nom: string) => new RegExp(`^\\$${nom}:\\s*(#[0-9a-f]+);`, 'm').exec(tokens)?.[1];
/** « #fff » et « #ffffff » désignent la même couleur. */
const developper = (couleur?: string) => couleur?.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3');

test("l'encre est $color-ink", () => {
  expect(ENCRE).toBe(developper(token('color-ink')));
});

test('le fond est $color-surface', () => {
  expect(FOND).toBe(developper(token('color-surface')));
});
