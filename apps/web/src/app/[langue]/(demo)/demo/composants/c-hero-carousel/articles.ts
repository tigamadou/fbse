import type { ArticleResume, Categorie } from '@/api/contenus';
import type { ImageServie } from '@/api/images';
import type { Langue } from '@/i18n/langues';
import { imageDemo } from '../c-photo/images';

export const CAS = ['cinq', 'un', 'aucun', 'sans-photo', 'longs', 'sans-lien'] as const;
export type Cas = (typeof CAS)[number];

type Texte = { categorie: Categorie; fr: [titre: string, chapo: string]; en: [titre: string, chapo: string] };

const TEXTES: Texte[] = [
  {
    categorie: 'competition',
    fr: ['Open national Tekken 8 : la finale à Cotonou', 'Seize joueurs, une seule place en sélection nationale.'],
    en: ['Tekken 8 national open: the final in Cotonou', 'Sixteen players, a single spot in the national team.'],
  },
  {
    categorie: 'selection',
    fr: ['La sélection Tekken dévoilée', 'Cinq joueurs représenteront le Bénin aux championnats d’Afrique.'],
    en: ['Tekken national team unveiled', 'Five players will represent Benin at the African championships.'],
  },
  {
    categorie: 'institution',
    fr: ['Assemblée générale : le règlement adopté', 'Les associations affiliées ont voté le règlement sportif.'],
    en: ['General assembly: rulebook adopted', 'Affiliated associations voted in the sporting rulebook.'],
  },
  {
    categorie: 'communaute',
    fr: ['Le Borgou ouvre sa ligue', 'Une ligue départementale pour les joueurs du nord.'],
    en: ['Borgou opens its league', 'A regional league for players in the north.'],
  },
  {
    categorie: 'competition',
    fr: ['Coupe du Bénin : les inscriptions', 'Le tableau sera tiré au sort à la fin du mois.'],
    en: ['Benin Cup: registration', 'The bracket will be drawn at the end of the month.'],
  },
];

// Les plus longs qu'on attende, anglais compris (+30 %) : ils doivent être coupés à trois lignes
const LONG: Texte = {
  categorie: 'selection',
  fr: [
    'La sélection nationale béninoise de sports électroniques dévoile sa liste définitive pour les championnats d’Afrique des nations',
    'Après trois mois de qualifications disputées dans les douze départements, la commission technique a retenu les joueurs et les joueuses qui porteront les couleurs du Bénin. Le stage de préparation commencera à Cotonou, avant le départ de la délégation, avec ses entraîneurs et son encadrement médical au complet.',
  ],
  en: [
    'The Benin national esports team unveils its final list of players for the upcoming African Nations Championships season',
    'After three months of qualifiers held across all twelve departments, the technical committee has picked the players who will wear the colours of Benin. The training camp will start in Cotonou, before the delegation leaves with its coaches and its full medical staff for the opening ceremony of the tournament.',
  ],
};

/** Une adresse par article : les motifs de `public/demo/` sont moins nombreux que les articles. */
function photo(numero: 1 | 2 | 3 | 4 | 5): ImageServie {
  const image = imageDemo(numero);
  const distincte = (adresse: string) => `${adresse}?s=${numero}`;

  return {
    ...image,
    adresse: distincte(image.adresse),
    declinaisons: image.declinaisons.map((d) => ({ ...d, adresse: distincte(d.adresse) })),
  };
}

export function articlesDemo(cas: Cas, langue: Langue): ArticleResume[] {
  if (cas === 'aucun') return [];
  const articles = TEXTES.map((texte, rang): ArticleResume => {
    const source = cas === 'longs' ? LONG : texte;
    const [titre, chapo] = source[langue];
    return {
      slug: `demo-${rang + 1}`,
      categorie: source.categorie,
      titre,
      chapo,
      langue,
      publie_le: `2026-12-${String(20 - rang).padStart(2, '0')}T10:00:00Z`,
      minutes: 3,
      image: cas === 'sans-photo' ? null : photo((rang + 1) as 1 | 2 | 3 | 4 | 5),
    };
  });
  return cas === 'un' ? articles.slice(0, 1) : articles;
}
