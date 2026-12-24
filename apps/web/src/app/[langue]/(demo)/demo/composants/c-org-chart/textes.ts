import type { Traduction } from '@/i18n/dictionnaire';

export const fr = {
  titre: 'Organigramme',
  exemples: { complet: 'Complet', sans: 'Sans commission', cinq: 'Cinq commissions', long: 'Noms très longs' },
  commissions: [
    { nom: 'Commission sportive', role: 'Calendrier, homologation' },
    { nom: 'Commission d’arbitrage', role: 'Formation des arbitres' },
    { nom: 'Commission de discipline', role: 'Sanctions, recours' },
    { nom: 'Commission médicale', role: 'Santé des joueurs' },
    { nom: 'Commission des ligues', role: 'Développement territorial' },
  ],
  longue: {
    nom: 'Commission de la protection des mineurs et de la prévention des conduites à risque',
    role: 'Signalements, formation des encadrants, sensibilisation des familles',
  },
};

export const en: Traduction<typeof fr> = {
  titre: 'Organisation chart',
  exemples: { complet: 'Complete', sans: 'Without committees', cinq: 'Five committees', long: 'Very long names' },
  commissions: [
    { nom: 'Sports committee', role: 'Calendar, approval' },
    { nom: 'Refereeing committee', role: 'Referee training' },
    { nom: 'Disciplinary committee', role: 'Sanctions, appeals' },
    { nom: 'Medical committee', role: 'Player health' },
    { nom: 'Leagues committee', role: 'Regional development' },
  ],
  longue: {
    nom: 'Committee for the protection of minors and the prevention of risky behaviour',
    role: 'Reports, training of supervisors, awareness among families',
  },
};
