import type { Bloc } from '@/api/contenus';
import type { VersionLegale } from '@/api/legal';
import type { Langue } from '@/i18n/langues';

export const ETATS = ['provisoire', 'validee', 'non-traduite', 'longue', 'article-unique'] as const;
export type Etat = (typeof ETATS)[number];

const paragraphe = (texte: string): Bloc => ({ type: 'paragraphe', texte: [{ texte }] });
const liste = (...elements: string[]): Bloc => ({
  type: 'liste',
  numerotee: false,
  elements: elements.map((texte) => [{ texte }]),
});

// Un mot et une adresse sans coupure possible : rien ne doit déborder à 375 px
const MOT = 'anticonstitutionnellementanticonstitutionnellementanticonstitutionnellement';
const ADRESSE_LONGUE = `https://exemple.test/${'reglement-interieur-'.repeat(4)}annexe`;

// Textes inventés pour la démonstration : ils ne sont ceux d'aucun document de la fédération
const fr = {
  titre: 'Gabarit des pages légales',
  choix: 'État montré',
  etats: {
    provisoire: 'Provisoire',
    validee: 'Validée',
    'non-traduite': 'Non traduite',
    longue: 'Longue',
    'article-unique': 'Un seul article',
  } satisfies Record<Etat, string>,
  introduction: 'Ce document de démonstration décrit des garanties inventées pour les joueurs de moins de 18 ans.',
  articles: [
    {
      cle: 'age-minimum',
      titre: 'Âge minimum',
      corps: [paragraphe('La création d’un compte fictif est possible à partir de 13 ans.')],
    },
    {
      cle: 'accord-parental',
      titre: 'Accord parental',
      corps: [
        paragraphe('Avant 18 ans, un responsable légal donne son accord par écrit.'),
        paragraphe('Le responsable peut retirer cet accord à tout moment.'),
      ],
    },
    {
      cle: 'affichage-public',
      titre: 'Affichage public',
      corps: [
        paragraphe('Pour un mineur, seuls ces éléments sont publics :'),
        liste('le pseudo ;', 'le département ;', 'les résultats.'),
      ],
    },
    {
      cle: 'evenements',
      titre: 'Encadrement des événements',
      corps: [paragraphe('Un référent est présent pendant toute la durée. Hébergeur : [à compléter : nom].')],
    },
    {
      cle: 'signalement',
      titre: 'Signalement',
      corps: [
        {
          type: 'paragraphe',
          texte: [
            { texte: 'Tout comportement inapproprié se signale par le ' },
            { texte: 'formulaire de signalement', lien: '/contact' },
            { texte: '.' },
          ],
        } satisfies Bloc,
      ],
    },
  ],
  longue: {
    introduction: `Conditions de démonstration, volontairement longues. Référence : ${ADRESSE_LONGUE}`,
    titre: (rang: number) => `Obligations réciproques des participants aux rencontres de démonstration n° ${rang}`,
    paragraphe:
      'Chaque participant fictif respecte le calendrier annoncé, prévient en cas d’absence et accepte la décision de ' +
      'l’arbitre. Ces phrases ne servent qu’à remplir la page pour éprouver le sommaire et la lecture.',
    mot: `Un mot sans coupure : ${MOT}.`,
  },
};

const en: typeof fr = {
  titre: 'Legal page template',
  choix: 'State shown',
  etats: {
    provisoire: 'Provisional',
    validee: 'Approved',
    'non-traduite': 'Not translated',
    longue: 'Long',
    'article-unique': 'Single article',
  },
  introduction: 'This demonstration document describes made-up safeguards for players under 18.',
  articles: [
    {
      cle: 'age-minimum',
      titre: 'Minimum age',
      corps: [paragraphe('A fictitious account can be created from the age of 13.')],
    },
    {
      cle: 'accord-parental',
      titre: 'Parental consent',
      corps: [
        paragraphe('Under 18, a legal guardian gives consent in writing.'),
        paragraphe('The guardian may withdraw this consent at any time.'),
      ],
    },
    {
      cle: 'affichage-public',
      titre: 'Public display',
      corps: [
        paragraphe('For a minor, only the following is public:'),
        liste('the nickname;', 'the department;', 'the results.'),
      ],
    },
    {
      cle: 'evenements',
      titre: 'Supervision of events',
      corps: [paragraphe('An officer is present throughout. Host: [à compléter : name].')],
    },
    {
      cle: 'signalement',
      titre: 'Reporting',
      corps: [
        {
          type: 'paragraphe',
          texte: [
            { texte: 'Any inappropriate behaviour can be reported through the ' },
            { texte: 'reporting form', lien: '/contact' },
            { texte: '.' },
          ],
        },
      ],
    },
  ],
  longue: {
    introduction: `Demonstration terms, deliberately long. Reference: ${ADRESSE_LONGUE}`,
    titre: (rang: number) => `Mutual obligations of participants in demonstration fixtures no. ${rang}`,
    paragraphe:
      'Each fictitious participant keeps to the announced schedule, gives notice when absent and accepts the ' +
      'referee’s decision. These sentences only fill the page to put the contents list and the reading to the test.',
    mot: `A word that cannot break: ${MOT}.`,
  },
};

export const TEXTES = { fr, en };

/** La version montrée par un état, dans la langue de la page (sauf la version non traduite). */
export function versionDemo(etat: Etat, langue: Langue): VersionLegale {
  const servie = etat === 'non-traduite' ? 'fr' : langue;
  const textes = TEXTES[servie];
  const version: VersionLegale = {
    document: 'protection-des-mineurs',
    numero: '0.1',
    mis_a_jour_le: '2026-06-01',
    provisoire: true,
    langue: servie,
    introduction: textes.introduction,
    articles: textes.articles,
  };

  if (etat === 'validee') return { ...version, numero: '1.0', provisoire: false };
  if (etat === 'article-unique') return { ...version, articles: textes.articles.slice(0, 1) };
  if (etat !== 'longue') return version;

  const { introduction, titre, paragraphe: phrase, mot } = textes.longue;
  return {
    ...version,
    document: 'cgu',
    introduction,
    articles: Array.from({ length: 12 }, (_, rang) => ({
      cle: `article-${rang + 1}`,
      titre: titre(rang + 1),
      corps: [paragraphe(phrase), paragraphe(rang === 0 ? mot : phrase), paragraphe(phrase)],
    })),
  };
}
