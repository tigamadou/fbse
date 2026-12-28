import type { CleLegale } from '@/api/legal';

/**
 * Adresses dont le proxy lit l'état avant tout rendu. Une spec qui livre une fiche ajoute son entrée ici, et sa route
 * `/api/v1/etats/…` à l'API (204 : présent ; 404 : introuvable ; 410 : supprimé ; sans corps).
 */
export type Etat = 'present' | 'introuvable' | 'supprime' | 'indisponible';
export type Cible = { api: string } | { etat: Etat };

type Fiche = {
  /** Chemin sans préfixe de langue ; le groupe, s'il y en a un, capture l'identifiant. */
  motif: RegExp;
  /** Forme permise de l'identifiant, vérifiée avant l'appel : « .. » atteindrait une autre route de l'API. */
  identifiant?: RegExp;
  cible: (identifiant: string) => Cible;
};

const LEGAUX: CleLegale[] = ['mentions-legales', 'cgu', 'confidentialite', 'protection-des-mineurs'];

const FICHES: Fiche[] = [
  { motif: /^\/actualites$/, cible: () => ({ api: '/api/v1/etats/actualites' }) },
  {
    motif: /^\/actualites\/([^/]+)$/,
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/actualites/${slug}` }),
  },
  { motif: /^\/federation\/bureau$/, cible: () => ({ api: '/api/v1/etats/federation/bureau' }) },
  { motif: /^\/federation\/textes$/, cible: () => ({ api: '/api/v1/etats/federation/textes' }) },
  { motif: /^\/selections$/, cible: () => ({ api: '/api/v1/etats/selections' }) },
  {
    motif: /^\/selections\/([^/]+)$/,
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/selections/${slug}` }),
  },
  { motif: /^\/jeux$/, cible: () => ({ api: '/api/v1/etats/jeux' }) },
  {
    motif: /^\/jeux\/([^/]+)$/,
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/jeux/${slug}` }),
  },
  { motif: /^\/joueurs$/, cible: () => ({ api: '/api/v1/etats/joueurs' }) },
  {
    motif: /^\/joueurs\/([^/]+)$/,
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/joueurs/${slug}` }),
  },
  { motif: /^\/teams$/, cible: () => ({ api: '/api/v1/etats/teams' }) },
  {
    motif: /^\/teams\/([^/]+)$/,
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/teams/${slug}` }),
  },
  ...['lieux', 'communautes', 'associations'].flatMap((annuaire): Fiche[] => [
    { motif: new RegExp(`^/${annuaire}$`), cible: () => ({ api: `/api/v1/etats/${annuaire}` }) },
    {
      motif: new RegExp(`^/${annuaire}/([^/]+)$`),
      identifiant: /^[A-Za-z0-9_-]{1,200}$/,
      cible: (slug) => ({ api: `/api/v1/etats/${annuaire}/${slug}` }),
    },
  ]),
  { motif: /^\/tournois$/, cible: () => ({ api: '/api/v1/etats/tournois' }) },
  {
    motif: /^\/tournois\/([^/]+)$/,
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/tournois/${slug}` }),
  },
  {
    motif: /^\/tournois\/([^/]+)\/participants$/,
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/tournois/${slug}/participants` }),
  },
  ...['joueurs', 'teams'].map((annuaire): Fiche => ({
    motif: new RegExp(`^/${annuaire}/([^/]+)/tournois$`),
    identifiant: /^[A-Za-z0-9_-]{1,200}$/,
    cible: (slug) => ({ api: `/api/v1/etats/${annuaire}/${slug}/tournois` }),
  })),
  { motif: /^\/calendrier$/, cible: () => ({ api: '/api/v1/etats/calendrier' }) },
  { motif: /^\/partenaires$/, cible: () => ({ api: '/api/v1/etats/partenaires' }) },
  { motif: /^\/contact$/, cible: () => ({ api: '/api/v1/etats/contact' }) },
  ...LEGAUX.map((document): Fiche => ({
    motif: new RegExp(`^/${document}$`),
    cible: () => ({ api: `/api/v1/etats/legal/${document}` }),
  })),
  // L'API ne peut pas être arrêtée depuis les tests navigateur
  { motif: /^\/demo\/fiche\/panne$/, cible: () => ({ etat: 'indisponible' }) },
  {
    motif: /^\/demo\/fiche\/([^/]+)$/,
    identifiant: /^[A-Za-z0-9-]{2,16}$/,
    cible: (code) => ({ api: `/api/v1/liens/d/${code}` }),
  },
];

/** `chemin` sans préfixe de langue ; `null` : ce n'est pas une fiche. */
export function cibleFiche(chemin: string): Cible | null {
  for (const { motif, identifiant, cible } of FICHES) {
    const trouve = motif.exec(chemin);
    if (!trouve) continue;
    const valeur = trouve[1] ?? '';
    return identifiant && !identifiant.test(valeur) ? { etat: 'introuvable' } : cible(valeur);
  }
  return null;
}
