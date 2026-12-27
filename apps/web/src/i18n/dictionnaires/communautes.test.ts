import { expect, test } from 'vitest';
import en from './communautes.en';
import fr from './communautes.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('le dictionnaire communautes a les mêmes clés en fr et en en', () => {
  expect(cles(en)).toEqual(cles(fr));
});

test.each([
  [1, 'communauté', 'membre déclaré', 'département', 'membre', 'résultat'],
  [2, 'communautés', 'membres déclarés', 'départements', 'membres', 'résultats'],
])('accorde en français, à %i', (n, communaute, declare, departement, membre, resultat) => {
  expect(fr.totaux.communautes(String(n), n)).toBe(`${n}\u00a0${communaute}`);
  expect(fr.totaux.membres(String(n), n)).toBe(`${n}\u00a0${declare}`);
  expect(fr.totaux.departements(String(n), n)).toBe(`${n}\u00a0${departement}`);
  expect(fr.membres(String(n), n)).toBe(`${n}\u00a0${membre}`);
  expect(fr.resultats(String(n), n)).toBe(`${n}\u00a0${resultat}`);
});

test.each([
  [1, 'community', 'declared member', 'department', 'member', 'result'],
  [2, 'communities', 'declared members', 'departments', 'members', 'results'],
])('accorde en anglais, à %i', (n, communaute, declare, departement, membre, resultat) => {
  expect(en.totaux.communautes(String(n), n)).toBe(`${n}\u00a0${communaute}`);
  expect(en.totaux.membres(String(n), n)).toBe(`${n}\u00a0${declare}`);
  expect(en.totaux.departements(String(n), n)).toBe(`${n}\u00a0${departement}`);
  expect(en.membres(String(n), n)).toBe(`${n}\u00a0${membre}`);
  expect(en.resultats(String(n), n)).toBe(`${n}\u00a0${resultat}`);
});

test('zéro : singulier en français, pluriel en anglais ; le nombre reçu formaté est repris tel quel', () => {
  expect(fr.membres('0', 0)).toBe('0\u00a0membre');
  expect(en.membres('0', 0)).toBe('0\u00a0members');
  expect(fr.totaux.membres('3\u202f240', 3240)).toBe('3\u202f240\u00a0membres déclarés');
  expect([fr.nomTotal(1), fr.nomTotal(2)]).toEqual(['communauté', 'communautés']);
  expect([en.nomTotal(1), en.nomTotal(2)]).toEqual(['community', 'communities']);
});

test('écrit les phrases à paramètre', () => {
  expect([fr.rejoindre('WhatsApp'), en.rejoindre('WhatsApp')]).toEqual(['Rejoindre · WhatsApp', 'Join · WhatsApp']);
  expect(fr.aucunPour('x')).toBe('Aucune communauté trouvée pour «\u00a0x\u00a0»');
  expect(en.aucunPour('x')).toBe('No community found for “x”');
  expect([fr.titrePage('Alpha'), en.titrePage('Alpha')]).toEqual(['Alpha — Communautés', 'Alpha — Communities']);
  expect(fr.descriptionFiche('Alpha')).toBe(
    'La communauté Alpha\u00a0: jeux, liens pour la rejoindre et tournois.',
  );
  expect(en.descriptionFiche('Alpha')).toBe('The Alpha community: games, links to join and tournaments.');
  expect([fr.qr.ouvrir('Alpha'), en.qr.ouvrir('Alpha')]).toEqual([
    'Afficher le QR de Alpha',
    'Show the QR code for Alpha',
  ]);
  expect([fr.qr.consigne('Discord'), en.qr.consigne('Discord')]).toEqual([
    'Scannez pour rejoindre le groupe Discord',
    'Scan to join the Discord group',
  ]);
  expect([fr.qr.image('fbse.bj/k/a/dc'), en.qr.image('fbse.bj/k/a/dc')]).toEqual([
    'QR code vers fbse.bj/k/a/dc',
    'QR code to fbse.bj/k/a/dc',
  ]);
  expect(fr.liensVerifies('12 oct. 2026')).toBe(
    'Liens vérifiés par la FBSE · dernier contrôle le 12 oct. 2026',
  );
  expect(en.liensVerifies('12 Oct 2026')).toBe('Links checked by FBSE · last check on 12 Oct 2026');
});
