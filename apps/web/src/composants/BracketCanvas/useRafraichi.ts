'use client';

/** Relecture d'une réponse de l'API par ETag. N'importe rien du tableau : la page la charge à toute largeur. */
import { useEffect, useRef, useState } from 'react';

const DELAI = 30_000;
/** Après un échec, puis après les suivants. */
const RALENTI = [60_000, 120_000];
const ABANDON = 10_000;

type Etat<T> = { source: string; donnees: T; retard: boolean };

export function useRafraichi<T>(initial: T, source: string, actif: boolean): { donnees: T; retard: boolean } {
  const [etat, setEtat] = useState<Etat<T>>({ source, donnees: initial, retard: false });
  // Seul un changement de source remet à zéro, pendant le rendu : l'ancienne n'est jamais affichée
  if (etat.source !== source) setEtat({ source, donnees: initial, retard: false });
  const empreinte = useRef<{ source: string; etag: string | null }>({ source, etag: null });

  useEffect(() => {
    if (!actif) return;
    if (empreinte.current.source !== source) empreinte.current = { source, etag: null };

    let minuterie: ReturnType<typeof setTimeout> | undefined;
    let requete: AbortController | null = null;
    let arrete = false;
    let echecs = 0;

    const programmer = () => {
      clearTimeout(minuterie);
      minuterie = setTimeout(demander, echecs ? RALENTI[Math.min(echecs, RALENTI.length) - 1] : DELAI);
    };
    const signaler = (retard: boolean) =>
      setEtat((avant) => (avant.retard === retard ? avant : { ...avant, retard }));

    async function demander() {
      clearTimeout(minuterie);
      // Onglet caché : le retour de l'onglet relancera la chaîne
      if (arrete || requete || document.visibilityState === 'hidden') return;

      const courante = (requete = new AbortController());
      const abandon = setTimeout(() => courante.abort(), ABANDON);
      try {
        const { etag } = empreinte.current;
        const reponse = await fetch(source, {
          cache: 'no-store',
          headers: etag ? { 'If-None-Match': etag } : {},
          signal: courante.signal,
        });
        if (arrete) return;
        // La page n'existe plus : ne rien laisser d'ancien à l'écran
        if (reponse.status === 404 || reponse.status === 410) {
          arrete = true;
          location.reload();
          return;
        }
        if (reponse.status === 304) signaler(false);
        else {
          if (!reponse.ok) throw new Error(`statut ${reponse.status}`);
          const donnees = (await reponse.json()) as T;
          if (arrete) return;
          empreinte.current = { source, etag: reponse.headers.get('ETag') };
          setEtat({ source, donnees, retard: false });
        }
        echecs = 0;
      } catch {
        if (arrete) return;
        echecs += 1;
        signaler(true);
      } finally {
        clearTimeout(abandon);
        requete = null;
      }
      programmer();
    }

    const auRetour = () => {
      if (document.visibilityState === 'visible') demander();
    };

    document.addEventListener('visibilitychange', auRetour);
    window.addEventListener('online', demander);
    programmer();

    return () => {
      arrete = true;
      clearTimeout(minuterie);
      requete?.abort();
      document.removeEventListener('visibilitychange', auRetour);
      window.removeEventListener('online', demander);
    };
  }, [source, actif]);

  return { donnees: etat.donnees, retard: etat.retard };
}
