// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Adresse } from '@/api/annuaires';
import type { ParticipantsTournoi } from '@/api/fiche-tournoi';
import { joueurs, participants, teams } from '@/app/[langue]/(demo)/demo/composants/c-tournament-header/donnees';
import type { Langue } from '@/i18n/langues';
import { ParticipantList } from './ParticipantList';

const adresseJoueur: Adresse = (slug) => `/joueurs/${slug}`;
const adresseTeam: Adresse = (slug) => `/teams/${slug}`;
const AUCUNE: Adresse = () => undefined;

const html = (p: ParticipantsTournoi, langue: Langue = 'fr', sansLien = false) =>
  renderToStaticMarkup(
    <ParticipantList
      participants={p}
      langue={langue}
      adresseJoueur={sansLien ? AUCUNE : adresseJoueur}
      adresseTeam={sansLien ? AUCUNE : adresseTeam}
    />,
  );
const rendre = (p: ParticipantsTournoi, langue: Langue = 'fr', sansLien = false) =>
  new DOMParser().parseFromString(html(p, langue, sansLien), 'text/html').body;
const cartes = (page: HTMLElement) => [...page.querySelectorAll<HTMLElement>('.c-participant-list__carte')];
const noms = (page: HTMLElement) => cartes(page).map((c) => c.querySelector('.c-participant-list__nom')!.textContent);
const phrase = (page: HTMLElement) => page.querySelector('.c-participant-list__masques')?.textContent;

const enTeams = (partiel: Partial<ParticipantsTournoi> = {}) =>
  participants({ format: { participants: 'teams', titulaires: 5 }, joueurs: [], teams: teams(2), ...partiel });

test('48 joueurs, dans l’ordre reçu, sans numéro, images différées', () => {
  const liste = joueurs(48).reverse();
  const page = rendre(participants({ base: 48, total: 48, joueurs: liste }));
  const images = [...page.querySelectorAll('img')];

  expect(noms(page)).toEqual(liste.map((j) => j.pseudo));
  expect(page.querySelector('ol')).toBeNull();
  expect(page.querySelector('ul[role="list"]')!.children).toHaveLength(48);
  expect(images).toHaveLength(24);
  expect(images.every((i) => i.getAttribute('loading') === 'lazy' && i.getAttribute('alt') === '')).toBe(true);
  expect(images[0]!.getAttribute('sizes')).toBe('(min-width: 768px) 52px, 36px');
});

test('un joueur : initiales sans photo, pseudo, nom, département, team, avec leurs liens', () => {
  const [carte] = cartes(rendre(participants({ joueurs: [joueurs(2)[1]!] })));

  expect(carte!.querySelector('.c-participant-list__vignette')!.textContent).toBe('PS');
  expect(carte!.textContent).toBe('PSPseudo2Personne Fictive 2LittoralLes Fictifs FCT');
  expect([...carte!.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
    '/joueurs/joueur-2',
    '/teams/les-fictifs',
  ]);
});

test('les champs absents sont omis', () => {
  const nu = { ...joueurs(2)[1]!, nom: null, departement: null, teams: [] };

  expect(cartes(rendre(participants({ joueurs: [nu] })))[0]!.textContent).toBe('PSPseudo2');
});

test('sans page ouverte : aucun lien', () => {
  for (const p of [participants(), enTeams()]) {
    const page = rendre(p, 'fr', true);

    expect(cartes(page).length).toBeGreaterThan(0);
    expect(page.querySelector('a')).toBeNull();
  }
});

test('personne d’inscrit : rien', () => {
  expect(html(participants({ base: 0, total: 0, joueurs: [] }))).toBe('');
});

test('tous affichés : aucune phrase', () => {
  expect(phrase(rendre(participants()))).toBeUndefined();
});

test('les non affichés sont comptés après la liste, pareillement à chaque page', () => {
  for (const page of [1, 3]) {
    const rendu = rendre(participants({ base: 112, total: 109, page, non_affiches: 3 }));

    expect(phrase(rendu)).toBe('112\u00a0inscrits, dont 3\u00a0non affichés');
    expect(rendu.querySelector('ul + .c-participant-list__masques')).not.toBeNull();
  }
});

test('aucun affichable : la phrase seule, sans liste', () => {
  const page = rendre(participants({ base: 4, total: 0, non_affiches: 4, joueurs: [] }));

  expect(page.querySelector('ul')).toBeNull();
  expect(phrase(page)).toBe('4\u00a0inscrits, tous non affichés');
});

test('des teams non affichées se comptent en teams', () => {
  expect(phrase(rendre(enTeams({ base: 12, total: 11, non_affiches: 1 })))).toBe(
    '12\u00a0teams inscrites, dont 1\u00a0non affichée',
  );
});

test('rien ne dit pourquoi un inscrit n’est pas montré', () => {
  for (const langue of ['fr', 'en'] as const)
    for (const p of [participants({ base: 9, non_affiches: 3 }), enTeams({ base: 5, non_affiches: 3 })])
      expect(rendre(p, langue).textContent).not.toMatch(/mineur|âge|accord|jeunes|minor|consent|youth/i);
});

test('une team : logo ou tag, nom, tag et ses alignés liés', () => {
  const [avec, sans] = cartes(rendre(enTeams()));

  expect(avec!.querySelector('img')!.getAttribute('alt')).toBe('');
  expect(sans!.querySelector('.c-participant-list__vignette')!.textContent).toBe('TF2');
  expect(avec!.querySelector('.c-participant-list__nom a')!.getAttribute('href')).toBe('/teams/team-1');
  const alignes = avec!.querySelector('ul[aria-label="Joueurs alignés"]')!;
  expect([...alignes.querySelectorAll('a')].map((a) => a.textContent)).toEqual(
    [1, 2, 3, 4, 5].map((j) => `Aligne1x${j}`),
  );
});

test('un seul aligné affichable sur cinq : aucun nombre, ni titulaire ni remplaçant', () => {
  const equipe = {
    ...teams(2)[1]!,
    nom: 'Les Fictifs',
    tag: 'FCT',
    alignes: [{ slug: 'seul', pseudo: 'Seul', nom: 'Personne Seule' }],
  };
  const [carte] = cartes(rendre(enTeams({ teams: [equipe] })));

  expect(carte!.textContent).toBe('FCTLes FictifsFCTSeul Personne Seule');
  expect(carte!.textContent).not.toMatch(/\d|titulaire|remplaçant/i);
});

test('sans aligné affichable : aucune liste dans la carte, et rien à la place', () => {
  const [carte] = cartes(rendre(enTeams({ teams: [{ ...teams(2)[1]!, alignes: [] }] })));

  expect(carte!.querySelector('ul')).toBeNull();
  expect(carte!.textContent).toBe('TF2Team Fictive 2TF2');
});
