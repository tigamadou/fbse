/** Production tant que l'environnement ne dit pas « local » : même règle que LOCAL dans l'API. */
export function estProduction(): boolean {
  return process.env.FBSE_ENV !== 'local';
}

/** Adresse publique du site, sans barre finale. */
export function adresseSite(): string {
  const adresse = process.env.SITE_URL;
  if (!adresse) throw new Error("Variable d'environnement SITE_URL absente");
  return adresse.replace(/\/+$/, '');
}

/** Coordonnées du site, ici jusqu'à leur saisie dans l'administration. Sans adresse, un réseau est masqué.
 *  L'adresse de secours du contact est écrite ici : elle s'affiche quand la base est injoignable. */
export const SITE: {
  reseaux: { cle: string; nom: string; sigle: string; adresse: string | null }[];
  courrielSecours: string;
} = {
  courrielSecours: 'contact@fbse.bj',
  reseaux: [
    { cle: 'facebook', nom: 'Facebook', sigle: 'FB', adresse: null },
    { cle: 'x', nom: 'X', sigle: 'X', adresse: null },
    { cle: 'instagram', nom: 'Instagram', sigle: 'IG', adresse: null },
    { cle: 'tiktok', nom: 'TikTok', sigle: 'TT', adresse: null },
  ],
};
