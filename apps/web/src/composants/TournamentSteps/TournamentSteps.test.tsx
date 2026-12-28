// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import type { Langue } from '@/i18n/langues';
import { TournamentSteps } from './TournamentSteps';

const etapes = (n: number): FicheTournoi['deroule'] =>
  Array.from({ length: n }, (_, i) => ({ titre: `Étape ${i + 1}`, phrase: 'Phrase.', horaire: '18 h 30' }));
const rendre = (liste: FicheTournoi['deroule'], lang?: Langue) =>
  new DOMParser().parseFromString(renderToStaticMarkup(<TournamentSteps etapes={liste} lang={lang} />), 'text/html')
    .body;

test('aucune étape : rien', () => {
  expect(renderToStaticMarkup(<TournamentSteps etapes={[]} />)).toBe('');
});

test('six étapes, dans l’ordre, numérotées pour l’œil, titrées en h3', () => {
  const page = rendre(etapes(6));

  expect(page.querySelectorAll('ol[role="list"] > li')).toHaveLength(6);
  expect([...page.querySelectorAll('h3')].map((h) => h.textContent)).toEqual(etapes(6).map((e) => e.titre));
  expect(
    [...page.querySelectorAll('.c-tournament-steps__numero')].map((n) => [
      n.getAttribute('aria-hidden'),
      n.textContent,
    ]),
  ).toEqual(['1', '2', '3', '4', '5', '6'].map((n) => ['true', n]));
});

test('la phrase et l’horaire vides sont omis ; l’horaire est écrit tel que reçu', () => {
  const page = rendre([
    { titre: 'Poules', phrase: '', horaire: '' },
    { titre: 'Finale', phrase: 'Cinq manches.', horaire: '14 h 00 – 18 h 00' },
  ]);

  expect([...page.querySelectorAll('li')].map((li) => [...li.querySelectorAll('p')].map((p) => p.textContent))).toEqual(
    [[], ['Cinq manches.', '14 h 00 – 18 h 00']],
  );
});

test('la langue des textes servis se pose sur la liste, ou pas', () => {
  expect(rendre(etapes(1), 'fr').querySelector('ol')!.getAttribute('lang')).toBe('fr');
  expect(rendre(etapes(1)).querySelector('[lang]')).toBeNull();
});
