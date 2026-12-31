/** Comment s'écrivent une place et un camp dans les résultats. */
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/resultats.en';
import fr from '@/i18n/dictionnaires/resultats.fr';
import type { Langue } from '@/i18n/langues';
import type { Place } from '@/composants/Podium/Podium';
import type { Camp, PlaceFinale } from './resultats';

/** `court` se montre (« 3e–4e »), `long` se lit (« 3e à 4e place, partagée »). */
export function libellePlace(de: number, a: number, langue: Langue): { court: string; long: string } {
  const textes = choisir(langue, { fr, en });
  if (a <= de) return { court: textes.rang(de), long: textes.place(de) };
  return { court: `${textes.rang(de)}\u2013${textes.rang(a)}`, long: textes.partagee(de, a) };
}

/** `null` : un camp exempté ou en attente, qui n'a rien à écrire dans un résultat. */
export function nomCamp(camp: Camp, langue: Langue): string | null {
  switch (camp.genre) {
    case 'joueur':
    case 'team':
      return camp.nom;
    case 'masque':
      return choisir(langue, { fr, en }).masque;
    case 'exempt':
    case 'attente':
      return null;
  }
}

/** Les places de tête d'un classement, telles que `Podium` les attend. */
export function placesPodium(
  places: PlaceFinale[],
  langue: Langue,
  adresseCamp: (camp: Camp) => string | undefined,
): Place[] {
  return places.flatMap(({ de, a, camp }): Place[] => {
    const nom = nomCamp(camp, langue);
    if (de > 3 || nom === null) return [];
    const rang = { rang: de as 1 | 2 | 3, ...(a > de && { a }) };
    // Un camp masqué s'arrête ici : rien d'autre n'en est lu, et son adresse n'est pas demandée
    if (camp.genre !== 'joueur' && camp.genre !== 'team') return [{ ...rang, masque: true }];
    const { departement, image } = camp;
    return [
      {
        ...rang,
        nom,
        href: adresseCamp(camp),
        detail: departement?.nom,
        image: image
          ? {
              src: image.adresse,
              srcSet: image.declinaisons.map((d) => `${d.adresse} ${d.largeur}w`).join(', ') || undefined,
              sizes: '64px',
            }
          : undefined,
      },
    ];
  });
}
