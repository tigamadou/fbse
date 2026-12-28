import type { Traduction } from '../dictionnaire';
import type accueilFr from './accueil.fr';

const accueil: Traduction<typeof accueilFr> = {
  panne: 'News and competitions are not available right now. Please try again shortly.',
  actualites: { surtitre: 'From the federation', titre: 'News', tout: 'All news' },
  chiffres: {
    surtitre: 'The federation in figures',
    titre: 'Key figures',
    libelles: {
      joueurs: 'registered players',
      teams: 'teams',
      tournois: 'tournaments held',
      matchs: 'matches played',
      lieux: 'listed venues',
    },
  },
  tournois: { surtitre: 'Official calendar', titre: 'Upcoming competitions', tout: 'All tournaments' },
  communautes: {
    surtitre: 'Near you',
    titre: 'Find a community',
    intro: 'Join a local group to practise, follow tournaments and find a team.',
    tout: 'Community directory',
  },
  associations: {
    surtitre: 'Federation network',
    titre: 'Affiliated associations',
    intro:
      'Clubs, student associations and local organisations that keep esports alive in Benin alongside the federation.',
    action: 'Affiliate my association',
    tout: 'All associations',
  },
  partenaires: { surtitre: 'They support us', titre: 'Our partners', action: 'Become a partner' },
};

export default accueil;
