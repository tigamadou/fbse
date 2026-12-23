import { type NextRequest, NextResponse } from 'next/server';
import { estProduction } from '@/config/site';
import { LANGUE_DEFAUT, decomposer } from '@/i18n/langues';

/** Le français n'a pas de préfixe : « /x » est servi par la route « /fr/x », et « /fr/x » redirige vers « /x ». */
export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  // Porte des démonstrations, avant tout rendu : un notFound() de mise en page laisse la page partir dans la réponse
  if (estProduction() && /^\/demo([/.]|$)/.test(decomposer(pathname).chemin)) {
    return new NextResponse(null, { status: 404 });
  }
  const url = request.nextUrl.clone();

  if (/^\/fr(\/|$)/.test(pathname)) {
    // Une seule barre en tête : « //hôte » désignerait un autre site
    url.pathname = decomposer(pathname).chemin.replace(/^\/+/, '/');
    return NextResponse.redirect(url, 308);
  }
  // Un fichier (/qr/t/otk3.svg, /fonts/…) et l'anglais ont déjà leur route
  if (/\.[a-z0-9]+$/i.test(pathname) || /^\/en(\/|$)/.test(pathname)) return NextResponse.next();

  url.pathname = `/${LANGUE_DEFAUT}${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ['/((?!_next/|api/|media/|_proxy).*)'] };
