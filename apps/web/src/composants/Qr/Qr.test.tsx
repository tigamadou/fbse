import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { qrSvg } from '@/qr/generer';
import { Qr } from './Qr';

const ADRESSE = 'https://fbse.bj/t/otk3';
const NOM = 'QR code vers fbse.bj/t/otk3';
const rendre = (taille: number) => renderToStaticMarkup(<Qr adresse={ADRESSE} taille={taille} nom={NOM} />);

test('porte le nom donné avec role="img"', () => {
  expect(rendre(240)).toContain(`<div class="c-qr" role="img" aria-label="${NOM}"`);
});

test("contient le QR de l'adresse", () => {
  expect(rendre(240)).toContain(qrSvg(ADRESSE));
});

test('applique la taille demandée', () => {
  expect(rendre(240)).toContain('style="--c-qr-taille:240px"');
});

test('ne descend pas sous 120 px', () => {
  expect(rendre(80)).toContain('style="--c-qr-taille:120px"');
});
