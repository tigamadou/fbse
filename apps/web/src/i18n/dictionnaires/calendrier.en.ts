import type { Traduction } from '../dictionnaire';
import type fr from './calendrier.fr';

const calendrier: Traduction<typeof fr> = {
  titre: 'Calendar',
  description: 'Esports tournaments in Benin, month by month.',
  precedent: 'Previous month',
  suivant: 'Next month',
  aujourdhui: 'Today',
  aujourdhuiCourt: 'Today',
  jourAffiche: 'day shown',
  jours: [
    { court: 'Mon', long: 'Monday' },
    { court: 'Tue', long: 'Tuesday' },
    { court: 'Wed', long: 'Wednesday' },
    { court: 'Thu', long: 'Thursday' },
    { court: 'Fri', long: 'Friday' },
    { court: 'Sat', long: 'Saturday' },
    { court: 'Sun', long: 'Sunday' },
  ],
  nombre: (n) => (n === 0 ? 'no tournament' : `${n}\u00a0${n > 1 ? 'tournaments' : 'tournament'}`),
  plus: (n) => `+\u00a0${n}`,
  autres: (n, jour) => `${n}\u00a0${n > 1 ? 'more tournaments' : 'more tournament'} on ${jour}`,
  du: (debut, fin) => `from ${debut} to ${fin}`,
  format: {
    joueurs: '1v1',
    teams: 'Teams',
    teamsDe: (n) => `Teams of ${n}`,
  },
  jourVide: 'No tournament on this day.',
  organiser: 'Organise a tournament',
  panne: {
    titre: 'Calendar unavailable',
    explication: 'The calendar could not be loaded.',
  },
  page: {
    titreMois: (mois) => `Calendar — ${mois}`,
    mois: 'Month',
    enLigne: 'Online',
    effacer: 'Clear filters',
    vide: { titre: 'No tournament this month', explication: 'No tournament is announced for this month.' },
    reste: { titre: 'No more tournaments this month', explication: 'This month’s tournaments are over.' },
    videFiltre: { titre: 'No tournament with these filters', explication: 'Clear the filters or change month.' },
  },
  demo: {
    calendar: {
      titre: 'Calendar grid',
      mention: 'Shown from 1024 px: below that, the agenda takes its place.',
      octobre: 'October 2026',
      decembre: 'December 2026, up to 3 January',
      charge: 'Five tournaments on the same day',
      longs: 'Long names',
      sansLien: 'Tournament page not open',
    },
    day: {
      titre: 'Day panel',
      mention: 'Shown from 1024 px: below that, the agenda takes its place.',
      deux: 'Two tournaments',
      vide: 'Day without a tournament',
      charge: 'Eight tournaments with long texts',
    },
    agenda: {
      titre: 'Calendar agenda',
      mention: 'Shown below 1024 px: from there on, the grid and its panel take its place.',
      octobre: 'October from the 10th',
      decembre: 'December 2026',
      ensemble: 'Grid, panel and agenda together',
    },
  },
};

export default calendrier;
