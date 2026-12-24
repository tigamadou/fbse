const accorder = (n: number, mot: string) => (n > 1 ? `${n} ${mot}s` : `${n} ${mot}`);

const ficheSelection = {
  filAriane: 'Fil d’Ariane',
  federation: 'La Fédération',
  selections: 'Équipes nationales',
  surtitre: 'Sélection nationale',
  surtitrePays: 'du Bénin',
  saison: (saison: string) => `Saison ${saison}`,
  titulaires: (n: number) => accorder(n, 'joueur'),
  remplacants: (n: number) => accorder(n, 'remplaçant'),
  prochaine: 'Prochaine échéance :',
  effectif: 'Effectif',
  staff: 'Staff',
  calendrier: 'Calendrier international',
  palmares: 'Palmarès',
  titulaire: 'Titulaire',
  remplacant: 'Remplaçant',
  capitaine: 'capitaine',
  nbSelections: (n: number) => accorder(n, 'sélection'),
  rang: (n: number) => (n === 1 ? '1er national' : `${n}e national`),
  photo: (titre: string) => `Photo de la sélection ${titre}`,
  description: (titre: string, saison: string) => `Sélection nationale du Bénin : ${titre}, saison ${saison}.`,
  methode: 'Méthode de sélection',
  titrePage: (titre: string) => `${titre} — Sélection nationale`,
  panne: {
    titre: 'Sélection nationale',
    indisponible: 'Sélection indisponible',
    explication: 'La sélection n’a pas pu être chargée.',
  },
  demo: {
    titre: 'Méthode de sélection',
    cas: { trois: 'Trois étapes', une: 'Une étape', cinq: 'Cinq étapes longues', anglais: 'Texte servi en français' },
  },
};

export default ficheSelection;
