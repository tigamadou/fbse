// `nombre` arrive déjà formaté par `formaterNombre` ; `n` ne sert qu'à l'accord
const accorder = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);
const compter = (nombre: string, n: number, un: string) => `${nombre}\u00a0${accorder(n, un, `${un}s`)}`;

const associations = {
  titre: 'Associations',
  affilier: 'Affilier mon association',
  description: 'Les associations d’esport affiliées à la Fédération Béninoise des Sports Électroniques.',
  total: (nombre: string, n: number, departements: string, d: number) => {
    const base = compter(nombre, n, 'association');
    return d === 0 ? base : `${base} · ${compter(departements, d, 'département')}`;
  },
  teams: (nombre: string, n: number) => compter(nombre, n, 'team'),
  nomTotal: (n: number) => accorder(n, 'association', 'associations'),
  recherche: 'Nom ou sigle',
  legende: 'Annuaire des associations',
  aucun: 'Aucune association trouvée',
  aucunPour: (recherche: string) => `Aucune association trouvée pour «\u00a0${recherche}\u00a0»`,
  vide: { titre: 'Aucune association pour le moment', explication: 'L’annuaire des associations est encore vide.' },
  panne: { titre: 'Annuaire indisponible', explication: 'L’annuaire des associations n’a pas pu être chargé.' },
  fiche: {
    titrePage: (nom: string) => `${nom} — Associations`,
    description: (nom: string) => `La page de l’association ${nom}\u00a0: contact et teams.`,
    panne: {
      titre: 'Association',
      indisponible: 'Page de l’association indisponible',
      explication: 'La page de cette association n’a pas pu être chargée.',
    },
    teams: 'Teams du club',
    contact: 'Contact de l’association',
    telephone: 'Téléphone',
    courriel: 'E-mail',
    site: 'Site web',
    nouvelOnglet: '(nouvel onglet)',
  },
  demo: {
    annuaire: {
      titre: 'Annuaire des associations',
      cas: { complet: 'Associations affiliées', sansLien: 'Pages pas encore ouvertes', long: 'Textes longs' },
      villeLongue: 'Ville fictive au nom particulièrement long de Test-sur-Lagune',
    },
    enTete: {
      titre: 'En-tête d’une association',
      cas: { complet: 'Association complète', logo: 'Avec un logo', minimal: 'Sans contact', long: 'Textes longs' },
      nom: 'Club fictif du Lac',
      presentation: 'Club fictif ouvert aux joueuses et joueurs de tous niveaux\u00a0: entraînements et tournois.',
      nomLong: 'Association fictive des joueuses et joueurs du littoral 2026',
      villeLongue: 'Ville fictive au nom particulièrement long de Test-sur-Lagune',
    },
    teams: {
      titre: 'Teams d’un club',
      cas: { plusieurs: 'Plusieurs teams', une: 'Une seule team', long: 'Textes longs', sansLien: 'Pages fermées' },
      villeLongue: 'Ville fictive au nom particulièrement long de Test-sur-Lagune',
    },
  },
};

export default associations;
