import { type NextRequest, NextResponse } from 'next/server';
import { estProduction } from '@/config/site';
import { lireEtat } from '@/fiches/etat';
import { type Etat, cibleFiche } from '@/fiches/registre';
import { LANGUE_DEFAUT, decomposer } from '@/i18n/langues';

/** Langue de l'adresse, pour la page 404 globale, qui n'a pas de paramètre de route. */
export const ENTETE_LANGUE = 'x-fbse-langue';

/** Adresse demandée, sans préfixe de langue, pour le « Réessayer » de la page indisponible. */
export const ENTETE_CHEMIN = 'x-fbse-chemin';

// Une fiche absente est réécrite avec son statut : le serveur rend la page, le navigateur garde l'adresse demandée.
// « _fiche-introuvable » n'a pas de route (un dossier « _x » n'est jamais routé) : la 404 globale rend le document.
const ABSENTES: Record<Exclude<Etat, 'present'>, { page: string; status: number }> = {
  introuvable: { page: '_fiche-introuvable', status: 404 },
  supprime: { page: 'lien-supprime', status: 410 },
  indisponible: { page: 'indisponible', status: 503 },
};

// Les fichiers servis à la racine ; proxy.test.ts échoue si « public/ » ou « src/app/ » en gagne un autre
const FICHIERS_RACINE = ['/icon.svg'];

/** Le français n'a pas de préfixe : « /x » est servi par la route « /fr/x », et « /fr/x » redirige vers « /x ». */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const enFrancaisPrefixe = /^\/fr(\/|$)/.test(pathname);
  // Un fichier (/qr/t/otk3.svg, /fonts/…) et l'anglais ont déjà leur route
  const telQuel = /\.[a-z0-9]+$/i.test(pathname) || /^\/en(\/|$)/.test(pathname);

  // Porte des démonstrations, avant tout rendu : un notFound() de mise en page laisse la page partir dans la réponse.
  // Sans réécriture sous /fr, le premier segment, quel qu'il soit, devient [langue].
  const demonstration = enFrancaisPrefixe || telQuel ? /^(\/[^/]+)?\/demo([/.]|$)/ : /^\/demo([/.]|$)/;
  if (estProduction() && demonstration.test(pathname)) return new NextResponse(null, { status: 404 });

  const url = request.nextUrl.clone();
  if (enFrancaisPrefixe) {
    // Une seule barre en tête : « //hôte » désignerait un autre site
    url.pathname = decomposer(pathname).chemin.replace(/^\/+/, '/');
    return NextResponse.redirect(url, 308);
  }
  // Toute valeur envoyée par le client est écrasée ou effacée
  const headers = new Headers(request.headers);
  const { langue, chemin } = decomposer(pathname);
  headers.set(ENTETE_LANGUE, langue);
  headers.delete(ENTETE_CHEMIN);

  // Avant la règle des extensions : « /actualites/inconnu.png » est aussi une fiche
  const cible = cibleFiche(chemin);
  // L'envoi d'un formulaire est un POST à l'adresse de la page, avec ou sans JavaScript : la méthode est leur seul signe
  // commun. L'état n'est alors pas lu, pour que la page garde la saisie ; elle interroge l'API et appelle notFound()
  // au besoin. Un identifiant refusé reste 404 : c'est la forme de l'adresse qui est refusée, pas l'état de la page.
  const envoi = request.method === 'POST';
  let etat: Etat = 'present';
  if (cible && 'api' in cible) {
    if (!envoi) etat = await lireEtat(cible.api);
  } else if (cible && (!envoi || cible.etat === 'introuvable')) {
    etat = cible.etat;
  } else if (/^\/[^/]*\.[a-z0-9]+$/i.test(pathname) && !FICHIERS_RACINE.includes(pathname)) {
    // Seule sur son segment, « /inconnu.png » serait prise pour [langue], sans document à rendre
    etat = 'introuvable';
  }
  if (etat !== 'present') {
    const { page, status } = ABSENTES[etat];
    if (etat === 'indisponible') headers.set(ENTETE_CHEMIN, chemin + url.search);
    url.pathname = `/${langue}/${page}`;
    return NextResponse.rewrite(url, { status, request: { headers } });
  }
  if (telQuel) return NextResponse.next({ request: { headers } });

  url.pathname = `/${LANGUE_DEFAUT}${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url, { request: { headers } });
}

// La seconde règle reprend les démonstrations sous les préfixes écartés par la première
export const config = { matcher: ['/((?!_next/|api/|media/|_proxy$).*)', '/(_next|api|media)/demo(.*)'] };
