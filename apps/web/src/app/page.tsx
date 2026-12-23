import { lireSante } from '@/api/client';
import { EtatApi } from '@/composants/EtatApi/EtatApi';
import './page.scss';

// Rendue à chaque visite : elle affiche l'état du moment
export const dynamic = 'force-dynamic';

/** Page provisoire, remplacée par l'accueil au plan 1. */
export default async function Accueil() {
  const sante = await lireSante();
  return (
    <main className="l-section">
      <div className="l-container">
        <h1 className="p-provisoire__titre">FBSE</h1>
        <EtatApi sante={sante} />
      </div>
    </main>
  );
}
