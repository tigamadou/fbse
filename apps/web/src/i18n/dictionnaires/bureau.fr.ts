const bureau = {
  titre: 'Bureau et organisation',
  description:
    'Le bureau exécutif, les commissions et les ligues départementales de la Fédération Béninoise des Sports Électroniques.',
  federation: 'La Fédération',
  filAriane: 'Fil d’Ariane',
  organigramme: 'Organigramme',
  souverain: 'Organe souverain',
  assemblee: 'Assemblée générale',
  bureau: 'Bureau exécutif',
  elus: (n: number) => (n > 1 ? `${n} membres élus` : `${n} membre élu`),
  mandat: (debut: number, fin: number) => `mandat ${debut}–${fin}`,
  departements: (n: number) => (n > 1 ? `${n} départements` : `${n} département`),
  commissions: 'Commissions',
  presidence: 'Président·e :',
  membres: (n: number) => (n > 1 ? `${n} membres` : `${n} membre`),
  ligues: {
    titre: 'Ligues départementales',
    active: 'Ligue active',
    enCreation: 'Ligue en création',
    enCreationCourt: 'En création',
    correspondant: (nom: string) => `Correspondant : ${nom}`,
  },
  panne: { titre: 'Organisation indisponible', explication: 'Le service ne répond pas. Réessayez dans un instant.' },
};

export default bureau;
