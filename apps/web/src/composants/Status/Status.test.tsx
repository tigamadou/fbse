import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { STATUTS, Status } from './Status';

const rendre = renderToStaticMarkup;

test.each([
  ['a-venir', 'À venir', 'Upcoming'],
  ['inscriptions-ouvertes', 'Inscriptions ouvertes', 'Registration open'],
  ['en-cours', 'En cours', 'In progress'],
  ['en-direct', 'En direct', 'Live'],
  ['termine', 'Terminé', 'Finished'],
  ['annule', 'Annulé', 'Cancelled'],
] as const)('écrit le statut %s en toutes lettres en français et en anglais', (statut, fr, en) => {
  expect(rendre(<Status statut={statut} langue="fr" />)).toContain(`</span>${fr}</span>`);
  expect(rendre(<Status statut={statut} langue="en" />)).toContain(`</span>${en}</span>`);
});

test('les six statuts sont énumérés', () => {
  expect(STATUTS).toEqual(['a-venir', 'inscriptions-ouvertes', 'en-cours', 'en-direct', 'termine', 'annule']);
});

test("la pastille est cachée aux lecteurs d'écran", () => {
  expect(rendre(<Status statut="en-cours" langue="fr" />)).toBe(
    '<span class="c-status c-status--en-cours"><span class="c-status__point" aria-hidden="true"></span>En cours</span>',
  );
});

test('la version sur photo ajoute son modificateur et garde le libellé', () => {
  const html = rendre(<Status statut="en-direct" langue="fr" surPhoto />);

  expect(html).toContain('class="c-status c-status--en-direct c-status--sur-photo"');
  expect(html).toContain('En direct');
});
