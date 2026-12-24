import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

const SOURCES = path.join(import.meta.dirname, '..');

const estComposantClient = (code: string) => /^(\s|\/\/.*\n|\/\*[\s\S]*?\*\/)*['"]use client['"]/.test(code);
/** Import du générateur, de ses bibliothèques ou du composant `Qr`, par alias ou par chemin relatif. */
const importeLeQr = (code: string) =>
  /(from|import)\s*\(?\s*['"](uqr|sharp|(@|\.[./]*)\/([^'"]*\/)?(qr\/|composants\/Qr\b|Qr\/)[^'"]*)['"]/.test(code);

// Lues au chargement du module : l'attente du disque grandit avec les sources et ne compte pas dans le délai du test
const CLIENTS = readdirSync(SOURCES, { recursive: true, encoding: 'utf8' })
  .filter((fichier) => /\.tsx?$/.test(fichier))
  .map((fichier) => ({ fichier, code: readFileSync(path.join(SOURCES, fichier), 'utf8') }))
  .filter(({ code }) => estComposantClient(code));

test.each([
  "import { qrSvg } from '@/qr/generer';",
  "import { qrSvg } from '../../qr/generer';",
  "import { Qr } from '@/composants/Qr/Qr';",
  "import { Qr } from '../Qr/Qr';",
  "import { encode } from 'uqr';",
  "const sharp = await import('sharp');",
])('reconnaît %s', (ligne) => {
  expect(importeLeQr(ligne)).toBe(true);
});

test('aucun composant client n’embarque le générateur', () => {
  expect(estComposantClient("// en-tête\n'use client';\n")).toBe(true);
  // Témoin : sans composant client lu, la liste vide ci-dessous ne prouverait rien
  expect(CLIENTS.length).toBeGreaterThan(0);
  expect(CLIENTS.filter(({ code }) => importeLeQr(code)).map(({ fichier }) => fichier)).toEqual([]);
});
