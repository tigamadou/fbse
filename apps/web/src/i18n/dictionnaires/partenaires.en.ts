import type { Traduction } from '../dictionnaire';
import type fr from './partenaires.fr';

const partenaires: Traduction<typeof fr> = {
  titre: 'Partners',
  chapo: 'They make free competitions possible, open to everyone, across the whole country.',
  filAriane: 'Breadcrumb',
  federation: 'The Federation',
  niveaux: {
    institutions: 'Supervisory authority and institutions',
    federations: 'International federations',
    officiels: 'Official partners',
    locaux: 'Local partners',
  },
  siteOfficiel: 'Official website',
  devenir: {
    titre: 'Become a partner',
    texte:
      'Support the growth of esports in Benin: national competitions, national teams, equipment for venues across the regions.',
    action: 'Contact us',
  },
  panne: { titre: 'Partners unavailable', explication: 'The service is not responding. Try again shortly.' },
};

export default partenaires;
