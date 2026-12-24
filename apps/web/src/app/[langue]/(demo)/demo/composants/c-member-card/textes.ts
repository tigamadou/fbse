import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Carte de membre',
  exemples: { photo: 'Avec photo', sans: 'Sans photo', long: 'Textes très longs' },
  nom: 'Prénom Nom',
  fonction: 'Vice-présidente',
  presentation: 'Chargée du développement territorial et des ligues.',
  nomLong: 'Prénom-Composé Nom-de-Famille-Particulièrement-Long',
  fonctionLongue: 'Chargée de la protection des mineurs et de la prévention',
  presentationLongue:
    'Référente pour la protection de l’enfance et la prévention, elle suit les signalements, forme les arbitres et les organisateurs, et rend compte au bureau exécutif avant chaque compétition nationale.',
};

export const en: Traduction<typeof fr> = {
  titre: 'Member card',
  exemples: { photo: 'With a photo', sans: 'Without a photo', long: 'Very long texts' },
  nom: 'Prénom Nom',
  fonction: 'Vice-president',
  presentation: 'In charge of regional development and of the leagues.',
  nomLong: 'Prénom-Composé Nom-de-Famille-Particulièrement-Long',
  fonctionLongue: 'Officer for the protection of minors and for prevention',
  presentationLongue:
    'Safeguarding and prevention officer, she follows up reports, trains referees and organisers, and reports to the executive board before every national competition.',
};
