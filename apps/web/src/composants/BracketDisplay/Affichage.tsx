'use client';

import { type ReactNode, useEffect, useState } from 'react';
import type { Bracket, MatchServi } from '@/api/bracket';
import { nomTour, titreTour } from '@/api/bracket-tours';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import { useRafraichi } from '../BracketCanvas/useRafraichi';
import { BracketMatch } from '../BracketMatch/BracketMatch';
import { GroupTable } from '../GroupTable/GroupTable';
import { type Ecran, ecrans } from './ecrans';

type Proprietes = {
  initial: Bracket;
  langue: Langue;
  source: string;
  /** Le bloc du QR, écrit par le serveur. */
  acces: ReactNode;
};

const RELAIS = 15_000;
const VEDETTES = 2;

const enCours = ({ tournoi }: Bracket) => tournoi.statut !== 'termine' && tournoi.statut !== 'annule';
const reste = (n: number, total: number) => ((n % total) + total) % total;
const heure = (m: MatchServi) => (m.horaire ? Date.parse(m.horaire) : Number.MAX_SAFE_INTEGER);

/** Les matchs à montrer en grand : ceux en direct, sinon le prochain, sinon la finale. */
function vedettes(matchs: MatchServi[]): MatchServi[] {
  const directs = matchs.filter((m) => m.etat === 'en-direct');
  if (directs.length > 0) return directs;
  const [prochain] = matchs
    .filter((m) => m.etat === 'a-venir')
    .sort((a, b) => heure(a) - heure(b) || a.numero - b.numero);
  if (prochain) return [prochain];
  const joue = (tableau: string) => matchs.findLast((m) => m.tableau === tableau && m.etat === 'termine');
  const finale = joue('grande-finale') ?? joue('gagnants');
  return finale ? [finale] : [];
}

export function Affichage({ initial, langue, source, acces }: Proprietes): ReactNode {
  const dictionnaire = choisir(langue, { fr, en });
  const { affichage: textes, canevas, rounds, formats, match: etats, tour } = dictionnaire;
  const [actif, setActif] = useState(() => enCours(initial));
  const { donnees, retard } = useRafraichi(initial, source, actif);
  if (actif !== enCours(donnees)) setActif(enCours(donnees));

  const [rang, setRang] = useState(0);
  const [pause, setPause] = useState(false);
  // Une autre phase commence à son premier écran
  const [phase, setPhase] = useState(donnees.phase);
  if (phase !== donnees.phase) {
    setPhase(donnees.phase);
    setRang(0);
  }

  useEffect(() => {
    if (pause) return;
    const minuterie = setInterval(() => {
      if (document.visibilityState !== 'hidden') setRang((n) => n + 1);
    }, RELAIS);
    return () => clearInterval(minuterie);
  }, [pause]);

  useEffect(() => {
    const auClavier = (evenement: KeyboardEvent) => {
      const { key, ctrlKey, metaKey, altKey, shiftKey } = evenement;
      const cible = evenement.target as Element;
      // Un bouton reçoit déjà Espace ; un tableau trop large défile aux flèches
      if (ctrlKey || metaKey || altKey || shiftKey || cible.closest('.c-table')) return;
      if (key === ' ' && !cible.closest('button, a, input')) {
        evenement.preventDefault();
        setPause((avant) => !avant);
      } else if (key === 'ArrowRight') setRang((n) => n + 1);
      else if (key === 'ArrowLeft') setRang((n) => n - 1);
    };
    window.addEventListener('keydown', auClavier);
    return () => window.removeEventListener('keydown', auClavier);
  }, []);

  const liste = ecrans(donnees);
  const courant = liste.length > 0 ? reste(rang, liste.length) : 0;
  const ecran: Ecran | undefined = liste[courant];
  const grands = vedettes(donnees.matchs);
  const page = reste(rang, Math.max(1, Math.ceil(grands.length / VEDETTES)));
  const direct = donnees.matchs.find((m) => m.etat === 'en-direct');
  const format = donnees.phases.find((p) => p.ordre === donnees.phase)?.format;
  const double = donnees.matchs.some((m) => m.tableau === 'perdants');

  const titre = (tableau: string) => {
    if (tableau === 'grande-finale') return rounds.grandeFinale;
    if (tableau === 'petite-finale') return tour.petiteFinale;
    if (!double) return null;
    return tableau === 'perdants' ? canevas.perdants : canevas.gagnants;
  };

  const contenu = () => {
    if (!ecran) return <p>{rounds.aucunMatch}</p>;
    if (ecran.genre === 'groupe') {
      const { qualifies } = donnees.groupes.find((g) => g.numero === ecran.numero)!;
      return (
        <GroupTable
          groupe={{ numero: ecran.numero, qualifies, lignes: ecran.lignes }}
          format={format!}
          langue={langue}
          adresseCamp={() => undefined}
        />
      );
    }
    const intitule = titre(ecran.tableau);
    return (
      <>
        {intitule && <h2 className="c-bracket-display__titre">{intitule}</h2>}
        <div className="c-bracket-display__colonnes">
          {ecran.matchs.map((matchs) => (
            <div key={matchs[0]!.numero} className="c-bracket-display__colonne">
              {/* La petite finale est déjà nommée par son tableau */}
              {ecran.tableau !== 'petite-finale' && ecran.tableau !== 'grande-finale' && (
                <h3 className="c-bracket-display__tour">{titreTour(matchs[0]!, langue)}</h3>
              )}
              <div className="c-bracket-display__matchs">
                {matchs.map((m) => (
                  <BracketMatch key={m.numero} match={m} langue={langue} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="c-bracket-display">
      <div className="c-bracket-display__interieur">
        <div className="c-bracket-display__bandeau">
          <h1 className="c-bracket-display__nom" lang={donnees.tournoi.langue}>
            {donnees.tournoi.nom}
          </h1>
          {format && <p className="c-bracket-display__format">{formats[format]}</p>}
          {liste.length > 1 && <p className="c-bracket-display__compteur">{textes.ecran(courant + 1, liste.length)}</p>}
          <p className="c-bracket-display__retard" role="status">
            {retard ? canevas.retard : ''}
          </p>
          {direct && <p className="c-bracket-display__direct">{`${etats.enDirect} · ${nomTour(direct, langue)}`}</p>}
          <button
            type="button"
            className={pause ? 'c-bracket-display__pause is-en-pause' : 'c-bracket-display__pause'}
            onClick={() => setPause(!pause)}
          >
            {pause ? textes.reprendre : textes.pause}
          </button>
        </div>
        <div className="c-bracket-display__ecran">{contenu()}</div>
        <div className="c-bracket-display__cote">
          <div className="c-bracket-display__vedettes">
            {grands.slice(page * VEDETTES, (page + 1) * VEDETTES).map((m) => (
              <BracketMatch key={m.numero} match={m} langue={langue} />
            ))}
          </div>
          {acces}
        </div>
      </div>
    </div>
  );
}
