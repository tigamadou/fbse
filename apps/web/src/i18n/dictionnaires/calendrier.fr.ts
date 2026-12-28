const nombre = (n: number) => (n === 0 ? 'aucun tournoi' : `${n}\u00a0${n > 1 ? 'tournois' : 'tournoi'}`);

const calendrier = {
  titre: 'Calendrier',
  description: 'Les tournois d’esport au Bénin, mois par mois.',
  precedent: 'Mois précédent',
  suivant: 'Mois suivant',
  aujourdhui: 'Aujourd’hui',
  aujourdhuiCourt: 'Auj.',
  jourAffiche: 'jour affiché',
  // Du lundi au dimanche
  jours: [
    { court: 'Lun', long: 'lundi' },
    { court: 'Mar', long: 'mardi' },
    { court: 'Mer', long: 'mercredi' },
    { court: 'Jeu', long: 'jeudi' },
    { court: 'Ven', long: 'vendredi' },
    { court: 'Sam', long: 'samedi' },
    { court: 'Dim', long: 'dimanche' },
  ],
  nombre,
  plus: (n: number) => `+\u00a0${n}`,
  autres: (n: number, jour: string) => `${n}\u00a0${n > 1 ? 'autres tournois' : 'autre tournoi'} le ${jour}`,
  du: (debut: string, fin: string) => `du ${debut} au ${fin}`,
  format: {
    joueurs: '1v1',
    teams: 'Teams',
    teamsDe: (n: number) => `Teams de ${n}`,
  },
  jourVide: 'Aucun tournoi ce jour.',
  organiser: 'Organiser un tournoi',
  panne: {
    titre: 'Calendrier indisponible',
    explication: 'Le calendrier n’a pas pu être chargé.',
  },
  page: {
    titreMois: (mois: string) => `Calendrier — ${mois}`,
    mois: 'Mois',
    enLigne: 'En ligne',
    effacer: 'Effacer les filtres',
    vide: { titre: 'Aucun tournoi ce mois-ci', explication: 'Aucun tournoi n’est annoncé pour ce mois.' },
    reste: { titre: 'Plus de tournoi ce mois-ci', explication: 'Les tournois de ce mois sont passés.' },
    videFiltre: { titre: 'Aucun tournoi avec ces filtres', explication: 'Effacez les filtres ou changez de mois.' },
  },
  demo: {
    calendar: {
      titre: 'Grille du calendrier',
      mention: 'Visible à partir de 1024 px : en dessous, l’agenda la remplace.',
      octobre: 'Octobre 2026',
      decembre: 'Décembre 2026, jusqu’au 3 janvier',
      charge: 'Cinq tournois le même jour',
      longs: 'Noms longs',
      sansLien: 'Page d’un tournoi fermée',
    },
    day: {
      titre: 'Panneau du jour',
      mention: 'Visible à partir de 1024 px : en dessous, l’agenda le remplace.',
      deux: 'Deux tournois',
      vide: 'Jour sans tournoi',
      charge: 'Huit tournois aux textes longs',
    },
    agenda: {
      titre: 'Agenda du calendrier',
      mention: 'Visible sous 1024 px : au-delà, la grille et son panneau le remplacent.',
      octobre: 'Octobre à partir du 10',
      decembre: 'Décembre 2026',
      ensemble: 'La grille, le panneau et l’agenda ensemble',
    },
  },
};

export default calendrier;
