import { expect, test } from 'vitest';
import { adresseItineraire } from './itineraire';

const DEBUT = 'https://www.google.com/maps/dir/?api=1&destination=';
const lieu = {
  nom: 'Cyber & Co #1 ?',
  adresse: 'Rue 1.024, Sègbèya',
  ville: 'Cotonou',
  latitude: null,
  longitude: null,
};
const destination = (url: string) => new URL(url).searchParams.get('destination');

test('avec les deux coordonnées, elles sont la destination', () => {
  expect(adresseItineraire({ ...lieu, latitude: 6.3604, longitude: 2.4632 })).toBe(`${DEBUT}6.3604%2C2.4632`);
});

test('des coordonnées nulles sont des coordonnées', () => {
  expect(destination(adresseItineraire({ ...lieu, latitude: 0, longitude: 0 }))).toBe('0,0');
});

test('sans coordonnées : nom, adresse, ville, Bénin, encodés', () => {
  const url = adresseItineraire(lieu);

  expect(destination(url)).toBe('Cyber & Co #1 ?, Rue 1.024, Sègbèya, Cotonou, Bénin');
  expect(url.startsWith(DEBUT)).toBe(true);
  expect(url).not.toMatch(/[ #]/);
  expect(url.match(/&/g)).toEqual(['&']);
  expect([...new URL(url).searchParams.keys()]).toEqual(['api', 'destination']);
});

test('une adresse vide est omise', () => {
  expect(destination(adresseItineraire({ ...lieu, nom: 'Nom', adresse: '' }))).toBe('Nom, Cotonou, Bénin');
});

test.each([
  [6.3604, null],
  [null, 2.4632],
])('une seule coordonnée (%s, %s) : la destination est le texte', (latitude, longitude) => {
  const url = adresseItineraire({ ...lieu, nom: 'Nom', latitude, longitude });

  expect(destination(url)).toBe('Nom, Rue 1.024, Sègbèya, Cotonou, Bénin');
});
