import type { Calendrier, CriteresCalendrier } from '@/api/calendrier';
import { adresseAvec, type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { type Langue, localiser } from '@/i18n/langues';

export type Demande = CriteresCalendrier & { jour?: number };

const MOIS = /^20\d{2}-(0[1-9]|1[0-2])$/;
const JOUR = /^([1-9]|[12]\d|3[01])$/;
const CLE = /^[A-Za-z0-9_-]{1,200}$/;

/** Ne juge que la forme : l'API dit ensuite ce qui existe. */
export function lireDemande(parametres: Parametres): Demande {
  const lire = (nom: string, forme: RegExp) => {
    const valeur = premiere(parametres, nom);
    return valeur && forme.test(valeur) ? valeur : undefined;
  };
  const mois = lire('mois', MOIS);
  // Un jour sans son mois n'a pas de sens : écarté avec un mois refusé
  const jour = premiere(parametres, 'mois') && !mois ? undefined : lire('jour', JOUR);
  const jeu = lire('jeu', CLE);
  const departement = lire('departement', CLE);
  return {
    ...(mois && { mois }),
    ...(jour && { jour: Number(jour) }),
    ...(jeu && { jeu }),
    ...(departement && { departement }),
  };
}

/** Les filtres que l'API connaît : une valeur inconnue n'est reprise par aucun lien. */
export function filtresAppliques({ jeu, departement }: Demande, c: Calendrier): { jeu?: string; departement?: string } {
  const jeuConnu = c.filtres.jeux.some(({ slug }) => slug === jeu);
  const departementConnu = departement === 'en-ligne' || c.filtres.departements.some(({ cle }) => cle === departement);
  return { ...(jeuConnu && { jeu }), ...(departementConnu && { departement }) };
}

const joursDuMois = (c: Calendrier) => c.jours.filter(({ jour }) => jour.startsWith(c.mois));

/** AAAA-MM-JJ, toujours dans le mois affiché. */
export function jourChoisi({ mois, jour }: Demande, c: Calendrier): string {
  const [annee, rang] = c.mois.split('-').map(Number) as [number, number];
  // Le jour 0 du mois suivant est le dernier de celui-ci
  const longueur = new Date(Date.UTC(annee, rang, 0)).getUTCDate();
  if (jour && jour <= longueur && (!mois || mois === c.mois)) return `${c.mois}-${String(jour).padStart(2, '0')}`;
  if (c.aujourdhui.startsWith(c.mois)) return c.aujourdhui;
  return joursDuMois(c).find(({ tournois }) => tournois.length > 0)?.jour ?? `${c.mois}-01`;
}

/** `jour` en AAAA-MM-JJ : écrit par son numéro, avec son propre mois. */
export function adresseCalendrier(
  langue: Langue,
  p: { mois?: string | null; jour?: string; jeu?: string; departement?: string },
): string {
  const mois = p.jour ? p.jour.slice(0, 7) : p.mois;
  const parametres = {
    mois: mois || undefined,
    jour: p.jour && String(Number(p.jour.slice(8))),
    jeu: p.jeu,
    departement: p.departement,
  };
  return localiser(langue, adresseAvec('/calendrier', parametres));
}

/** Premier jour de l'agenda : aujourd'hui pour le mois en cours, sinon le 1er. */
export const depuisDe = (c: Calendrier): string => (c.aujourdhui.startsWith(c.mois) ? c.aujourdhui : `${c.mois}-01`);

/** Tournois distincts des jours du mois, à partir de `depuis`. */
export function nombreDuMois(c: Calendrier, depuis = ''): number {
  const jours = joursDuMois(c).filter(({ jour }) => jour >= depuis);
  return new Set(jours.flatMap(({ tournois }) => tournois)).size;
}
