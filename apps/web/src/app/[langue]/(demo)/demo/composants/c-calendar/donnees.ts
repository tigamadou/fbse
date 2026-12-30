import type { Calendrier, TournoiCalendrier } from '@/api/calendrier';

/** Données fictives, aux dates fixes, partagées par les démonstrations et les tests des trois composants. */
const JOUR = 86_400_000;

const lireJour = (jour: string) => Date.parse(`${jour}T00:00:00Z`);
const ecrireJour = (instant: number) => new Date(instant).toISOString().slice(0, 10);

export const tournoi = (partiel: Partial<TournoiCalendrier> = {}): TournoiCalendrier => ({
  slug: 'open',
  nom: 'Open fictif',
  langue: 'fr',
  debut: '2026-10-10',
  fin: partiel.debut ?? '2026-10-10',
  statut: 'a-venir',
  jeux: [{ slug: 'combat', nom: 'Jeu de combat', code: 'JC' }],
  format: { participants: 'joueurs', titulaires: null },
  en_ligne: false,
  lieu: 'Salle fictive, Cotonou',
  ...partiel,
});

/** Chaque tournoi à chacun de ses jours, dans l'ordre donné. */
export function parJour(tournois: TournoiCalendrier[]): Record<string, TournoiCalendrier[]> {
  const jours: Record<string, TournoiCalendrier[]> = {};
  for (const t of tournois) {
    for (let instant = lireJour(t.debut); instant <= lireJour(t.fin); instant += JOUR) {
      (jours[ecrireJour(instant)] ??= []).push(t);
    }
  }
  return jours;
}

/** Un mois « AAAA-MM » en semaines entières, du lundi au dimanche. */
export function mois(
  aaaaMm: string,
  tournoisParJour: Record<string, TournoiCalendrier[]> = {},
  partiel: Partial<Calendrier> = {},
): Calendrier {
  const premier = lireJour(`${aaaaMm}-01`);
  const [annee = 0, numero = 0] = aaaaMm.split('-').map(Number);
  const dernier = Date.UTC(annee, numero, 0);
  // getUTCDay : 0 le dimanche ; le lundi ouvre la semaine
  const debut = premier - ((new Date(premier).getUTCDay() + 6) % 7) * JOUR;
  const fin = dernier + ((7 - new Date(dernier).getUTCDay()) % 7) * JOUR;

  const jours: Calendrier['jours'] = [];
  const tournois: Calendrier['tournois'] = {};
  for (let instant = debut; instant <= fin; instant += JOUR) {
    const jour = ecrireJour(instant);
    const duJour = tournoisParJour[jour] ?? [];
    for (const t of duJour) tournois[t.slug] = t;
    jours.push({ jour, tournois: duJour.map((t) => t.slug) });
  }

  return {
    mois: aaaaMm,
    precedent: null,
    suivant: null,
    aujourdhui: `${aaaaMm}-06`,
    jours,
    tournois,
    filtres: { jeux: [], departements: [] },
    ...partiel,
  };
}

const combat = { slug: 'combat', nom: 'Jeu de combat', code: 'JC' };
const football = { slug: 'football', nom: 'Jeu de football', code: 'JF' };
const strategie = { slug: 'strategie', nom: 'Jeu de stratégie', code: 'JS' };

const ligue = tournoi({
  slug: 'ligue',
  nom: 'Ligue fictive',
  debut: '2026-10-03',
  statut: 'termine',
  jeux: [football],
});
const etape = tournoi({ slug: 'etape', nom: 'Open fictif, étape 3', statut: 'en-cours' });
const scrims = tournoi({
  slug: 'scrims',
  nom: 'Scrims fictifs du samedi',
  statut: 'en-cours',
  jeux: [strategie],
  format: { participants: 'teams', titulaires: 5 },
  en_ligne: true,
  lieu: 'En ligne',
});
const coupe = tournoi({
  slug: 'coupe',
  nom: 'Coupe fictive des Collines',
  debut: '2026-10-16',
  fin: '2026-10-18',
  jeux: [football, combat, strategie],
  lieu: 'Maison des Jeunes, Dassa-Zoumè',
});
const nuit = tournoi({ slug: 'nuit', nom: 'Nuit fictive des combattants', debut: '2026-10-24' });
const championnat = tournoi({
  slug: 'championnat',
  nom: 'Championnat fictif',
  debut: '2026-11-01',
  jeux: [strategie],
  format: { participants: 'teams', titulaires: null },
});

/** Le mois de la maquette, vu le 6 octobre. */
export const OCTOBRE = mois('2026-10', parJour([ligue, etape, scrims, coupe, nuit, championnat]));

const hiver = tournoi({
  slug: 'hiver',
  nom: 'Ligue fictive d’hiver',
  debut: '2026-12-14',
  fin: '2027-01-03',
  statut: 'en-cours',
  format: null,
});

/** Décembre : la grille va jusqu'au 3 janvier 2027. */
export const DECEMBRE = mois(
  '2026-12',
  parJour([hiver, tournoi({ slug: 'reveillon', nom: 'Tournoi fictif du réveillon', debut: '2026-12-31' })]),
  { aujourdhui: '2026-12-28' },
);

/** Cinq tournois le même jour : trois sont nommés. */
export const CHARGE = mois(
  '2026-10',
  parJour([1, 2, 3, 4, 5].map((n) => tournoi({ slug: `charge-${n}`, nom: `Tournoi fictif n° ${n}` }))),
);

const NOM_LONG = 'Troisième étape de l’Open national fictif des jeux de combat à Abomey-Calavi, 2026';

/** Noms de 80 caractères et plus, et un mot qui ne se coupe pas. */
export const LONGS = mois(
  '2026-10',
  parJour([
    tournoi({ slug: 'long', nom: NOM_LONG, debut: '2026-10-09', fin: '2026-10-11' }),
    tournoi({ slug: 'mot', nom: 'MotSansEspace'.repeat(8), lieu: 'LieuSansEspace'.repeat(8) }),
    tournoi({ slug: 'jeux', nom: NOM_LONG, jeux: [combat, football, strategie] }),
  ]),
);

/** Un tournoi dont la page n'est pas ouverte. */
export const SANS_LIEN = mois('2026-10', parJour([etape, scrims]));
