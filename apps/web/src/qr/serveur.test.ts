import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from 'vitest';

const SOURCES = path.join(import.meta.dirname, '..');

const estComposantClient = (code: string) => /^(\s|\/\/.*\n|\/\*[\s\S]*?\*\/)*['"]use client['"]/.test(code);
/** Import du générateur, de ses bibliothèques ou du composant `Qr`, par alias ou par chemin relatif. */
const importeLeQr = (code: string) =>
  /(from|import)\s*\(?\s*['"](uqr|sharp|(@|\.[./]*)\/([^'"]*\/)?(qr\/|composants\/Qr\b|Qr\/)[^'"]*)['"]/.test(code);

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
  const clients = readdirSync(SOURCES, { recursive: true, encoding: 'utf8' })
    .filter((fichier) => /\.tsx?$/.test(fichier))
    .map((fichier) => ({ fichier, code: readFileSync(path.join(SOURCES, fichier), 'utf8') }))
    .filter(({ code }) => estComposantClient(code));

  expect(estComposantClient("// en-tête\n'use client';\n")).toBe(true);
  expect(clients.filter(({ code }) => importeLeQr(code)).map(({ fichier }) => fichier)).toEqual([]);
});
