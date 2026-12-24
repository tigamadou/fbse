import type { Etat } from './registre';

/**
 * État d'une fiche lu dans l'API avant le rendu. `fetch` direct : ces routes ne sont pas dans le schéma du client typé.
 * Tout ce qui n'est pas une réponse claire (redirection, erreur, silence) vaut « indisponible ».
 */
export async function lireEtat(api: string, delai = 3000): Promise<Etat> {
  const base = process.env.API_URL;
  if (!base) throw new Error("Variable d'environnement API_URL absente");

  try {
    const reponse = await fetch(base + api, {
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(delai),
    });
    // Seul le statut compte : libérer la connexion sans lire le corps
    await reponse.body?.cancel();
    if (reponse.ok) return 'present';
    if (reponse.status === 404) return 'introuvable';
    if (reponse.status === 410) return 'supprime';
    // Seul le chemin demandé à l'API est écrit : rien de la requête du visiteur
    console.error(`Fiche indisponible : ${api} : statut ${reponse.status}`);
    return 'indisponible';
  } catch (erreur) {
    console.error(`Fiche indisponible : ${api} :`, erreur);
    return 'indisponible';
  }
}
