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
};

export default calendrier;
