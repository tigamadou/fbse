// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { tournoi } from '@/app/[langue]/(demo)/demo/composants/c-tournament-header/donnees';
import type { Langue } from '@/i18n/langues';
import { adresseItineraire } from '../VenueHeader/itineraire';
import { TournamentInfo } from './TournamentInfo';

const rendre = (fiche: FicheTournoi, langue: Langue = 'fr') =>
  new DOMParser().parseFromString(renderToStaticMarkup(<TournamentInfo tournoi={fiche} langue={langue} />), 'text/html')
    .body;
const lignes = (fiche: FicheTournoi, langue: Langue = 'fr') =>
  [...rendre(fiche, langue).querySelectorAll('dl > div')].map((div) => [
    div.querySelector('dt')!.textContent,
    div.querySelector('dd')!.textContent,
  ]);
const valeur = (fiche: FicheTournoi, libelle: string, langue: Langue = 'fr') =>
  Object.fromEntries(lignes(fiche, langue))[libelle];

test('tout rempli : les lignes dans l’ordre', () => {
  expect(lignes(tournoi())).toEqual([
    ['Accueil et pointage', '9 h 00 – 9 h 45'],
    ['Matériel', '24 postes fournis'],
    ['Spectateurs', 'Entrée libre et gratuite'],
    ['Âge minimum', '13\u00a0ans'],
    ['Participation', 'Gratuite'],
    ['Clôture des inscriptions', 'ven. 9 oct. 2026 · 23\u00a0h\u00a059'],
  ]);
});

test('textes vides : l’âge et la participation seuls, jamais rien', () => {
  const vide = tournoi({ accueil: '', materiel: '', spectateurs: '', cloture: null, lieu_accueil: null });

  expect(lignes(vide).map(([libelle]) => libelle)).toEqual(['Âge minimum', 'Participation']);
});

test('une participation payante, en francs CFA', () => {
  expect(valeur(tournoi({ participation: 2000 }), 'Participation')).toBe('2\u202f000\u00a0F\u00a0CFA');
  expect(valeur(tournoi({ participation: 2000 }), 'Entry fee', 'en')).toBe('CFA\u00a0F\u00a02,000');
  expect(valeur(tournoi(), 'Entry fee', 'en')).toBe('Free');
});

test('la clôture à l’heure du Bénin, dite en anglais', () => {
  expect(valeur(tournoi(), 'Registration closes', 'en')).toBe('Fri, 9 Oct 2026 · 23\u00a0h\u00a059 Benin time');
});

test.each(['en-cours', 'termine', 'annule'] as const)('au statut « %s », plus de clôture', (statut) => {
  expect(lignes(tournoi({ statut })).map(([libelle]) => libelle)).not.toContain('Clôture des inscriptions');
});

test('avec coordonnées : le lieu, son adresse et l’itinéraire dans un nouvel onglet', () => {
  const fiche = tournoi();
  const page = rendre(fiche);
  const lien = page.querySelector('a')!;

  expect(page.querySelector('.c-tournament-info__lieu')!.textContent).toContain(
    'Cyber LaguneRue fictive 12, quartier Exemple, Cotonou',
  );
  expect(lien.getAttribute('href')).toBe(adresseItineraire(fiche.lieu_accueil!));
  expect([lien.getAttribute('target'), lien.getAttribute('rel')]).toEqual(['_blank', 'noopener noreferrer']);
  expect(lien.textContent).toBe('Itinéraire (nouvel onglet)');
  expect(lien.querySelector('.u-sr-only')!.textContent).toBe(' (nouvel onglet)');
  expect(page.textContent).not.toContain('6.3604');
});

test('sans coordonnées ni adresse : l’itinéraire vient du nom et de la ville', () => {
  const lieu_accueil = { ...tournoi().lieu_accueil!, adresse: '', latitude: null, longitude: null };
  const page = rendre(tournoi({ lieu_accueil }));

  expect(page.querySelector('a')!.getAttribute('href')).toBe(adresseItineraire(lieu_accueil));
  expect(page.querySelector('.c-tournament-info__lieu')!.textContent).toContain('Cyber LaguneCotonou');
});

test('sans lieu de l’annuaire : aucun lien ni « Itinéraire »', () => {
  const page = rendre(tournoi({ lieu_accueil: null }));

  expect(page.querySelector('a')).toBeNull();
  expect(page.textContent).not.toContain('Itinéraire');
});

test('les textes saisis en français le disent en page anglaise, et eux seuls', () => {
  expect([...rendre(tournoi(), 'en').querySelectorAll('[lang="fr"]')].map((e) => e.textContent)).toEqual([
    '9 h 00 – 9 h 45',
    '24 postes fournis',
    'Entrée libre et gratuite',
  ]);
  expect(rendre(tournoi()).querySelector('[lang]')).toBeNull();
  expect(rendre(tournoi({ langue: 'en' }), 'en').querySelector('[lang]')).toBeNull();
});
