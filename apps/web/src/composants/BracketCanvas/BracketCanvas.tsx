'use client';

import { type ReactNode, useRef, useState } from 'react';
import type { Bracket } from '@/api/bracket';
import { phraseMatch } from '@/api/bracket-tours';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import { Canevas } from './Canevas';
import { Panneau } from './Panneau';
import { useRafraichi } from './useRafraichi';
import './bracket-canvas.scss';

type Proprietes = {
  initial: Bracket | null;
  langue: Langue;
  /** Adresse de l'API, relue toutes les 30 secondes. */
  source: string;
  /** Adresse du tournoi, déjà localisée. */
  base: string;
};

const enCours = (bracket: Bracket | null) =>
  bracket?.tournoi.statut !== 'termine' && bracket?.tournoi.statut !== 'annule';
const phaseDe = (bracket: Bracket | null) => `${bracket?.jeu}-${bracket?.phase}`;

/** Le numéro du dernier match dont la phrase a changé. */
function change(avant: Bracket | null, apres: Bracket, langue: Langue): number | undefined {
  const phrases = new Map(avant?.matchs.map((m) => [m.numero, phraseMatch(m, langue)]));
  return apres.matchs.filter((m) => phrases.has(m.numero) && phrases.get(m.numero) !== phraseMatch(m, langue)).at(-1)
    ?.numero;
}

/** Le tableau interactif d'une phase à élimination, et le détail d'un match. */
export function BracketCanvas({ initial, langue, source, base }: Proprietes): ReactNode {
  const { canevas, panneau, rounds } = choisir(langue, { fr, en });
  const racine = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState(() => enCours(initial));
  const { donnees, retard } = useRafraichi(initial, source, actif);
  if (actif !== enCours(donnees)) setActif(enCours(donnees));

  const [selection, setSelection] = useState<number | null>(null);
  // Rien n'est copié : le match choisi et la phrase annoncée se relisent dans les données courantes
  const [suivi, setSuivi] = useState({ donnees, annonce: null as number | null });
  if (suivi.donnees !== donnees) {
    const memePhase = phaseDe(suivi.donnees) === phaseDe(donnees);
    const annonce = memePhase && donnees ? (change(suivi.donnees, donnees, langue) ?? suivi.annonce) : null;
    setSuivi({ donnees, annonce });
    if (!memePhase) setSelection(null);
  }

  const choisi = donnees?.matchs.find((m) => m.numero === selection && m.etat !== 'exempte');
  if (selection !== null && !choisi) setSelection(null);
  const annonce = donnees?.matchs.find((m) => m.numero === suivi.annonce);

  const fermer = () => {
    setSelection(null);
    racine.current!.querySelector<HTMLElement>(`[data-numero="${selection}"]`)!.focus({ preventScroll: true });
  };

  // Rien de lu encore : le dire, sans annoncer un tableau vide
  if (!donnees) return <p role="status">{retard ? canevas.retard : canevas.chargement}</p>;
  if (donnees.matchs.length === 0) return <p>{rounds.aucunMatch}</p>;

  return (
    <div
      className="c-bracket-canvas"
      ref={racine}
      onKeyDown={(evenement) => {
        if (evenement.key === 'Escape' && choisi) fermer();
      }}
    >
      <p className="c-bracket-canvas__retard" role="status">
        {retard ? canevas.retard : ''}
      </p>
      <p className="u-sr-only" aria-live="polite">
        {annonce ? phraseMatch(annonce, langue) : ''}
      </p>
      <div className="c-bracket-canvas__corps">
        <Canevas
          key={phaseDe(donnees)}
          bracket={donnees}
          langue={langue}
          textes={canevas}
          selection={selection}
          onChoisir={setSelection}
          lienAffichage={`${base}/bracket/affichage?jeu=${donnees.jeu}`}
        />
        {choisi && (
          <Panneau
            match={choisi}
            langue={langue}
            textes={panneau}
            adresse={`${base}/matchs/${choisi.numero}`}
            onFermer={fermer}
          />
        )}
      </div>
    </div>
  );
}
