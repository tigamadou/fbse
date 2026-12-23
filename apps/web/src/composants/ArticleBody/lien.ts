import { decomposer, type Langue, localiser } from '@/i18n/langues';

export type Adresse = { href: string; externe: boolean };

// Un navigateur retire ces caractères d'une adresse : « /\t/hôte » deviendrait « //hôte »
// eslint-disable-next-line no-control-regex
const CONTROLE = /[\u0000-\u001f\u007f]/;
const EXTERNE = /^(https?:\/\/|mailto:)./i;
// Fichiers et liens courts n'ont pas de version par langue (voir src/proxy.ts)
const SANS_LANGUE = /\.[a-z0-9]+$|^\/[a-z]\/[^/]+$/i;

/** Seul endroit qui décide si un lien d'article est permis et où il mène ; `null` : lien refusé. */
export function adresseDeLien(lien: string, langue: Langue): Adresse | null {
  if (CONTROLE.test(lien) || lien !== lien.trim()) return null;
  if (EXTERNE.test(lien)) return { href: lien, externe: true };

  const chemin = lien.split(/[?#]/, 1)[0]!;
  // Un navigateur lit « \ » comme « / » : « /\hôte » désignerait un autre site
  if (!chemin.startsWith('/') || chemin.startsWith('//') || chemin.includes('\\')) return null;
  // « /en//hôte » : une fois le préfixe retiré, l'adresse désignerait un autre site
  if (decomposer(chemin).chemin.startsWith('//')) return null;
  if (SANS_LANGUE.test(chemin)) return { href: lien, externe: false };

  return { href: localiser(langue, decomposer(lien).chemin), externe: false };
}
