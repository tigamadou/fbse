import type { AnnuaireTournois, CriteresTournois } from '@/api/tournois';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';

const ADRESSE = /^[A-Za-z0-9_-]{1,200}$/;
const JEUX_AU_PLUS = 20;

/** La valeur, si elle est l'une de celles que l'API connaît. */
const parmi = <T extends string>(valeur: string | undefined, choix: readonly T[]): T | undefined =>
  choix.find((connu) => connu === valeur);

/** Critères de l'annuaire lus dans l'adresse. Une valeur mal formée est écartée : jamais d'erreur. */
export function lireCriteres(parametres: Parametres): CriteresTournois {
  const lire = (nom: string, forme: RegExp) => {
    const valeur = premiere(parametres, nom) ?? '';
    return forme.test(valeur) ? valeur : undefined;
  };
  // Comptés en caractères entiers, comme l'API ; elle retire aussi le caractère nul
  const q = Array.from((premiere(parametres, 'q') ?? '').replaceAll('\u0000', '').trim())
    .slice(0, 100)
    .join('')
    .trimEnd();
  const jeux = [parametres.jeu ?? []].flat().filter((valeur) => ADRESSE.test(valeur));
  const jeu = [...new Set(jeux)].slice(0, JEUX_AU_PLUS);
  // La date est le tri par défaut ; chaque autre colonne n'a qu'un sens, jamais lu dans l'adresse
  const tri = parmi(premiere(parametres, 'tri'), ['participants', 'nom']);
  const numero = Number(lire('page', /^\d+$/) ?? 1);

  return {
    q: q || undefined,
    jeu: jeu.length ? jeu : undefined,
    statut: parmi(premiere(parametres, 'statut'), ['a-venir', 'en-cours', 'termine', 'annule']),
    label: parmi(premiere(parametres, 'label'), ['officiel', 'communautaire']),
    categorie: parmi(premiere(parametres, 'categorie'), ['open', 'feminin', 'jeunes', 'veterans']),
    departement: lire('departement', ADRESSE),
    periode: parmi(premiere(parametres, 'periode'), ['30-jours', '3-mois', 'saison']),
    lieu: lire('lieu', ADRESSE),
    communaute: lire('communaute', ADRESSE),
    tri,
    sens: tri && (tri === 'participants' ? 'desc' : 'asc'),
    page: Number.isSafeInteger(numero) && numero >= 2 ? numero : undefined,
  };
}

/** Ce que l'API a appliqué : elle ne dit pas ce qu'elle ignore, mais `filtres` porte les choix et ce qu'elle retient. */
export function criteresAppliques(criteres: CriteresTournois, annuaire: AnnuaireTournois): CriteresTournois {
  const { jeux, departements, lieu, communaute } = annuaire.filtres;
  const jeu = criteres.jeu?.filter((slug) => jeux.some((connu) => connu.slug === slug));
  const departement = criteres.departement;

  return {
    ...criteres,
    jeu: jeu?.length ? jeu : undefined,
    departement:
      departement === 'en-ligne' || departements.some(({ cle }) => cle === departement) ? departement : undefined,
    lieu: lieu?.slug === criteres.lieu ? criteres.lieu : undefined,
    communaute: communaute?.slug === criteres.communaute ? criteres.communaute : undefined,
    page: annuaire.page > 1 ? annuaire.page : undefined,
  };
}

/** Les paramètres de l'adresse, dans leur ordre ; le sens va avec le tri et ne s'écrit pas. */
export function parametresDe(criteres: CriteresTournois): Record<string, string | string[]> {
  const { q, jeu, statut, label, categorie, departement, periode, lieu, communaute, tri, page } = criteres;
  const ordonnes = { q, jeu, statut, label, categorie, departement, periode, lieu, communaute, tri, page };

  return Object.fromEntries(
    Object.entries(ordonnes).flatMap(([nom, v]) => (v?.toString() ? [[nom, Array.isArray(v) ? v : String(v)]] : [])),
  );
}

export function estFiltre(criteres: CriteresTournois): boolean {
  const { q, jeu, statut, label, categorie, departement, periode, lieu, communaute } = criteres;
  return Boolean(q || jeu?.length || statut || label || categorie || departement || periode || lieu || communaute);
}
