import type { Traduction } from '../dictionnaire';
import type fr from './associations.fr';

const accorder = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);
const compter = (nombre: string, n: number, un: string) => `${nombre}\u00a0${accorder(n, un, `${un}s`)}`;

const associations: Traduction<typeof fr> = {
  titre: 'Associations',
  affilier: 'Affiliate my association',
  description: 'Esports associations affiliated with the Benin Esports Federation.',
  total: (nombre, n, departements, d) => {
    const base = compter(nombre, n, 'association');
    return d === 0 ? base : `${base} · ${compter(departements, d, 'department')}`;
  },
  teams: (nombre, n) => compter(nombre, n, 'team'),
  nomTotal: (n) => accorder(n, 'association', 'associations'),
  recherche: 'Name or acronym',
  legende: 'Association directory',
  aucun: 'No association found',
  aucunPour: (recherche) => `No association found for “${recherche}”`,
  vide: { titre: 'No association yet', explication: 'The association directory is still empty.' },
  panne: { titre: 'Directory unavailable', explication: 'The association directory could not be loaded.' },
  fiche: {
    titrePage: (nom) => `${nom} — Associations`,
    description: (nom) => `${nom} association page: contact and teams.`,
    panne: {
      titre: 'Association',
      indisponible: 'Association page unavailable',
      explication: 'This association page could not be loaded.',
    },
    teams: 'Club teams',
    contact: 'Association contact',
    telephone: 'Phone',
    courriel: 'Email',
    site: 'Website',
    nouvelOnglet: '(new tab)',
  },
  demo: {
    annuaire: {
      titre: 'Association directory',
      cas: { complet: 'Affiliated associations', sansLien: 'Pages not open yet', long: 'Long texts' },
      villeLongue: 'Fictitious town with a particularly long name, Test-on-Lagoon',
    },
    enTete: {
      titre: 'Association header',
      cas: { complet: 'Full association', logo: 'With a logo', minimal: 'No contact', long: 'Long texts' },
      nom: 'Fictitious Lake Club',
      presentation: 'A fictitious club open to players of every level: training sessions and tournaments.',
      nomLong: 'Fictitious association of players from the coastal region 2026',
      villeLongue: 'Fictitious town with a particularly long name, Test-on-Lagoon',
    },
    teams: {
      titre: 'Teams of a club',
      cas: { plusieurs: 'Several teams', une: 'A single team', long: 'Long texts', sansLien: 'Pages closed' },
      villeLongue: 'Fictitious town with a particularly long name, Test-on-Lagoon',
    },
  },
};

export default associations;
