import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { compileString } from 'sass';
import { expect, test } from 'vitest';

const publique = path.join(import.meta.dirname, '../../public');
const compiler = (source: string) => compileString(source, { loadPaths: [import.meta.dirname] }).css;
const css = compiler("@use 'base/fonts';");

const polices = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, bloc = '']) => ({
  famille: bloc.match(/font-family: ["']?([\w ]+)/)?.[1],
  graisse: bloc.match(/font-weight: ([\d ]+)/)?.[1],
  fichier: bloc.match(/url\(["']?([^"')]+)/)?.[1] ?? '',
  // « U+0100-02AF » → [0x100, 0x2af] ; sans « unicode-range », la police vaut pour tous les caractères
  plages: (bloc.match(/unicode-range:([^;]+)/)?.[1] ?? 'U+0-10FFFF').split(',').map((plage) => {
    const [debut = '', fin = debut] = plage.trim().slice(2).split('-');
    return [parseInt(debut, 16), parseInt(fin, 16)] as const;
  }),
}));

/** Fichiers que le navigateur demande quand une page contient ce caractère, pour ces familles. */
const demandes = (caractere: string, famille: RegExp) =>
  polices
    .filter((police) => famille.test(police.famille ?? ''))
    .filter(({ plages }) =>
      plages.some(([debut, fin]) => debut <= caractere.codePointAt(0)! && caractere.codePointAt(0)! <= fin),
    )
    .map(({ fichier }) => fichier);

test('ne déclare que les graisses permises', () => {
  const graisses = new Set(polices.map(({ famille, graisse }) => `${famille} ${graisse}`));

  expect([...graisses].sort()).toEqual([
    'Geist 400',
    'Geist 500',
    'Geist 700',
    'Noto Sans 400 700',
    'Rajdhani 600',
    'Rajdhani 700',
  ]);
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

test.each([...'ɖƉɔƆɛƐ'])('« %s » vient du repli, sans télécharger Rajdhani pour rien', (lettre) => {
  expect(demandes(lettre, /Noto Sans/)).toEqual(['/fonts/NotoSans-ext.woff2']);
  expect(demandes(lettre, /Rajdhani/)).toEqual([]);
});

test('le repli ne se charge pas pour un texte français ou anglais', () => {
  for (const caractere of 'aZ09 éèêëàâçîïôœùûüÿÉÀÇŒ«»’–—…€→') {
    expect(demandes(caractere, /Noto Sans/), caractere).toEqual([]);
  }
});

test('Rajdhani « ext » garde les autres lettres étendues', () => {
  for (const lettre of 'āŋńſƀƇƊƏƑɓɕɗəɚɜʯ') {
    expect(demandes(lettre, /Rajdhani/), lettre).toHaveLength(2);
  }
});

test('le repli passe avant les polices du système, en texte et en titre', () => {
  const variables = compiler("@use 'base/root';");

  expect(variables).toMatch(/--font-text: Geist, Noto Sans, system-ui/);
  expect(variables).toMatch(/--font-display: Rajdhani, Geist, Noto Sans, system-ui/);
});

test('chaque famille a sa licence à côté de ses fichiers', () => {
  const licences = readdirSync(path.join(publique, 'fonts')).filter((nom) => nom.startsWith('LICENSE-'));

  expect(licences.sort()).toEqual(['LICENSE-Geist.txt', 'LICENSE-NotoSans.txt', 'LICENSE-Rajdhani.txt']);
});
