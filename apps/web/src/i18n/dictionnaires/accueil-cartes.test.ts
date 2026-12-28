import { expect, test } from 'vitest';
import cartesEn from './accueil-cartes.en';
import cartesFr from './accueil-cartes.fr';
import accueilEn from './accueil.en';
import accueilFr from './accueil.fr';

test.each([
  ['fr', cartesFr, accueilFr],
  ['en', cartesEn, accueilEn],
])('le chiffre des lieux de la démonstration porte le libellé de l’accueil (%s)', (_langue, cartes, accueil) => {
  expect(cartes.demo.chiffre.lieux).toBe(accueil.chiffres.libelles.lieux);
});
