/** Noms des tours, des camps et phrase d'un match. Lu aussi côté client : aucun client d'API ici. */
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import type { Camp, MatchServi } from './bracket';

type Tour = Pick<MatchServi, 'format' | 'tableau' | 'tour' | 'tours' | 'journee' | 'groupe'>;

function nommer(m: Tour, langue: Langue, pluriel: boolean): string {
  const textes = choisir(langue, { fr, en }).tour;
  const reste = m.tours - m.tour;
  switch (m.tableau) {
    case 'gagnants': {
      if (reste === 0) return m.format === 'double' ? textes.finaleGagnants : textes.finale;
      const noms = textes.elimination[reste - 1];
      return noms ? noms[pluriel ? 1 : 0]! : textes.numero(m.tour);
    }
    case 'perdants':
      return reste === 0 ? textes.finalePerdants : textes.perdants(m.tour);
    case 'grande-finale':
      return m.tour > 1 ? textes.secondMatch : textes.grandeFinale;
    case 'petite-finale':
      return textes.petiteFinale;
    case 'poule': {
      const parties = [
        m.format !== 'championnat' && m.groupe !== null ? textes.poule(m.groupe) : null,
        m.journee !== null ? textes.journee(m.journee) : null,
      ].filter(Boolean);
      return parties.join(', ') || textes.numero(m.tour);
    }
  }
}

/** « Quart de finale » : le tour d'un match. */
export const nomTour = (m: Tour, langue: Langue): string => nommer(m, langue, false);

/** « Quarts de finale » : le titre d'un tour entier. */
export const titreTour = (m: Tour, langue: Langue): string => nommer(m, langue, true);

export function nomCamp(camp: Camp, langue: Langue): string {
  const textes = choisir(langue, { fr, en }).camp;
  switch (camp.genre) {
    case 'joueur':
    case 'team':
      return camp.nom;
    case 'masque':
      return textes.masque;
    case 'exempt':
      return textes.exempt;
    case 'attente':
      return camp.issue && camp.match !== null ? textes[camp.issue](camp.match) : textes.inconnu;
  }
}

function suiteDePhrase(match: MatchServi, langue: Langue): string[] {
  const textes = choisir(langue, { fr, en }).phrase;
  const [a, b] = [nomCamp(match.a, langue), nomCamp(match.b, langue)];
  const affiche = textes.contre(a, b);
  const scores = match.score ? [`${a} ${match.score[0]}`, `${b} ${match.score[1]}`] : [affiche];
  const vainqueur = match.vainqueur ? [textes.vainqueur(match.vainqueur === 'a' ? a : b)] : [];

  if (match.etat === 'exempte') {
    // Le camp exempté n’est pas répété ; quand les deux le sont, aucun n’est nommé
    const presents = [match.a, match.b].filter(({ genre }) => genre !== 'exempt');
    return [...presents.map((camp) => nomCamp(camp, langue)), textes.exempte];
  }
  if (match.etat === 'annule') return [affiche, textes.annule];
  if (match.forfait === 'double') return [affiche, textes.doubleForfait];
  if (match.forfait) return [affiche, textes.forfait(match.forfait === 'a' ? a : b), ...vainqueur];
  if (match.etat === 'en-direct') return [...scores, textes.enDirect];
  if (match.etat === 'a-venir') return [affiche, textes.aVenir];
  if (match.vainqueur) return [...scores, ...vainqueur];
  return [...scores, textes.nul];
}

/** « M12, quart de finale, Kpakpato 2, Ayaba 1, vainqueur Kpakpato » */
export function phraseMatch(match: MatchServi, langue: Langue): string {
  const tour = nomTour(match, langue);
  const debut = [`M${match.numero}`, tour.charAt(0).toLowerCase() + tour.slice(1)];
  return [...debut, ...suiteDePhrase(match, langue)].join(', ');
}
