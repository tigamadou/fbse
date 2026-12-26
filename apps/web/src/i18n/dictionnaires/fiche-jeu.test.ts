import { describe, expect, test } from 'vitest';
import en from './fiche-jeu.en';
import fr from './fiche-jeu.fr';

const cles = (objet: object, prefixe = ''): string[] =>
  Object.entries(objet).flatMap(([cle, valeur]) =>
    typeof valeur === 'object' ? cles(valeur as object, `${prefixe}${cle}.`) : [`${prefixe}${cle}`],
  );

test('le dictionnaire fiche-jeu a les mêmes clés en fr et en en', () => {
  expect(cles(en)).toEqual(cles(fr));
});

describe('accords', () => {
  test.each([
    ['fr', fr, ['0 membre', 'tournoi organisé', 'communauté']],
    ['en', en, ['0 members', 'tournaments held', 'communities']],
  ])('à 0 (%s)', (_langue, t, attendus) => {
    expect([t.membres('0', 0), t.chiffres.tournois(0), t.chiffres.communautes(0)]).toEqual(attendus);
  });

  test.each([
    ['fr', fr, ['tournoi organisé', 'tournois organisés'], ['communauté', 'communautés'], ['1 membre', '2 membres']],
    ['en', en, ['tournament held', 'tournaments held'], ['community', 'communities'], ['1 member', '2 members']],
  ])('à 1 et à 2 (%s)', (_langue, t, tournois, communautes, membres) => {
    expect([t.chiffres.tournois(1), t.chiffres.tournois(2)]).toEqual(tournois);
    expect([t.chiffres.communautes(1), t.chiffres.communautes(2)]).toEqual(communautes);
    expect([t.membres('1', 1), t.membres('2', 2)]).toEqual(membres);
  });
});

test.each([
  [
    'fr',
    fr,
    {
      titreOfficiel: 'Titre officiel FBSE',
      horsTitres: 'Ce jeu ne fait plus partie des titres officiels.',
      pegi: 'PEGI 12',
      reglement: 'Règlement fédéral · PDF',
      titrePage: 'Tekken 8 — Jeux',
      description: 'Tekken 8 au Bénin : la page du jeu à la Fédération Béninoise des Sports Électroniques.',
      image: 'Visuel du jeu Tekken 8',
    },
  ],
  [
    'en',
    en,
    {
      titreOfficiel: 'Official FBSE title',
      horsTitres: 'This game is no longer an official title.',
      pegi: 'PEGI 12',
      reglement: 'Federation rules · PDF',
      titrePage: 'Tekken 8 — Games',
      description: 'Tekken 8 in Benin: the game page of the Benin Esports Federation.',
      image: 'Tekken 8 key art',
    },
  ],
])('les textes de la page (%s)', (_langue, t, attendus) => {
  expect({
    titreOfficiel: t.titreOfficiel,
    horsTitres: t.horsTitres,
    pegi: t.pegi(12),
    reglement: t.reglement('PDF'),
    titrePage: t.titrePage('Tekken 8'),
    description: t.description('Tekken 8'),
    image: t.image('Tekken 8'),
  }).toEqual(attendus);
});

test('le titre du bloc des teams', () => {
  expect([fr.teams, en.teams]).toEqual(['Teams actives', 'Active teams']);
});

test.each([
  ['fr', fr, ['joueur', 'joueur', 'joueurs'], ['team', 'team', 'teams']],
  ['en', en, ['players', 'player', 'players'], ['teams', 'team', 'teams']],
])('les chiffres des joueurs et des teams à 0, 1 et 2 (%s)', (_langue, t, joueurs, teams) => {
  expect([0, 1, 2].map((n) => t.chiffres.joueurs(n))).toEqual(joueurs);
  expect([0, 1, 2].map((n) => t.chiffres.teams(n))).toEqual(teams);
});
