import type { Selection } from '@/api/selections';
import type { Traduction } from '@/i18n/dictionnaire';

type Methode = Omit<NonNullable<Selection['methode']>, 'langue'>;

export const fr = {
  accroche: 'Une sélection fondée sur le classement national.',
  classement: {
    titre: 'Classement national',
    texte: 'Les quatre premiers du classement à la date de clôture sont retenus d’office.',
  },
  choix: {
    titre: 'Choix du sélectionneur',
    texte: 'Le remplaçant est désigné parmi les rangs 5 à 8, sur critères sportifs publiés.',
  },
  validation: { titre: 'Validation', texte: 'La commission sportive valide la liste et la publie avant l’échéance.' },
  stage: {
    titre: 'Stage de préparation et d’évaluation collective',
    texte: 'Les présélectionnés suivent un stage de plusieurs jours, avec des rencontres observées par l’encadrement.',
  },
  recours: {
    titre: 'Recours',
    texte: 'Un recours motivé reste possible pendant sept jours auprès de la commission-indépendante-des-recours.',
  },
};

export const en: Traduction<typeof fr> = {
  accroche: 'A selection built on the national ranking.',
  classement: {
    titre: 'National ranking',
    texte: 'The top four of the ranking on the closing date are selected automatically.',
  },
  choix: {
    titre: 'Coach’s choice',
    texte: 'The substitute is picked from ranks 5 to 8, on published sporting criteria.',
  },
  validation: { titre: 'Approval', texte: 'The sports committee approves and publishes the list before the event.' },
  stage: {
    titre: 'Preparation camp and collective assessment',
    texte: 'Shortlisted players attend a camp of several days, with matches watched by the coaching staff.',
  },
  recours: {
    titre: 'Appeals',
    texte: 'A reasoned appeal can be lodged within seven days with the independent-appeals-committee.',
  },
};

export function methodes(t: Traduction<typeof fr>): Record<'trois' | 'une' | 'cinq', Methode> {
  const { accroche, classement, choix, validation, stage, recours } = t;
  return {
    trois: { accroche, etapes: [classement, choix, validation] },
    une: { accroche, etapes: [classement] },
    cinq: { accroche, etapes: [classement, stage, choix, validation, recours] },
  };
}
