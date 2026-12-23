import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { compileString } from 'sass';
import { expect, test } from 'vitest';

const publique = path.join(import.meta.dirname, '../../public');
const css = compileString("@use 'base/fonts';", { loadPaths: [import.meta.dirname] }).css;

const polices = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, bloc = '']) => ({
  famille: bloc.match(/font-family: (\w+)/)?.[1],
  graisse: bloc.match(/font-weight: (\d+)/)?.[1],
  fichier: bloc.match(/url\(["']?([^"')]+)/)?.[1] ?? '',
}));

test('ne déclare que les graisses permises', () => {
  const graisses = new Set(polices.map(({ famille, graisse }) => `${famille} ${graisse}`));

  expect([...graisses].sort()).toEqual(['Geist 400', 'Geist 500', 'Geist 700', 'Rajdhani 600', 'Rajdhani 700']);
});

test("chaque police déclarée existe et aucun fichier woff2 n'est orphelin", () => {
  const declarees = polices.map(({ fichier }) => fichier).sort();
  const presentes = readdirSync(path.join(publique, 'fonts'))
    .filter((nom) => nom.endsWith('.woff2'))
    .map((nom) => `/fonts/${nom}`)
    .sort();

  expect(declarees).toEqual(presentes);
});

test('les polices hors « ext » tiennent sous 170 000 octets', () => {
  const poids = polices
    .filter(({ fichier }) => !fichier.includes('-ext'))
    .reduce((total, { fichier }) => total + statSync(path.join(publique, fichier)).size, 0);

  expect(poids).toBeLessThan(170_000);
});
