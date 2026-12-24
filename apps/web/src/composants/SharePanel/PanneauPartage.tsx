'use client';

import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Button } from '@/composants/Button/Button';
import { Dialog } from '@/composants/Dialog/Dialog';
import type { Canal } from './canaux';
import './share-panel.scss';

/** Durée d'affichage de « Copié ». */
const DUREE_COPIE = 2000;

type Libelles = {
  bouton: string;
  fermer: string;
  copier: string;
  copie: string;
  annonceCopie: string;
  annonceSelection: string;
  lien: string;
  canaux: string;
  telecharger: string;
  pleinEcran: string;
  autresOptions: string;
};

type Proprietes = {
  adresse: string;
  affichage: string;
  titre: string;
  sousTitre: ReactNode;
  libelles: Libelles;
  canaux: Canal[];
  telechargements: { png: string; svg: string };
  pleinEcran: string;
  qr: ReactNode;
  /** « compact » : deux dessins, l’un sous 1280 px, l’autre au-delà */
  declencheur?: 'bouton' | 'compact';
};

const sansAbonnement = () => () => {};

/** Partie cliente de `SharePanel` : ouverture du dialogue et copie. */
export function PanneauPartage({
  adresse,
  affichage,
  titre,
  sousTitre,
  libelles,
  canaux,
  telechargements,
  pleinEcran,
  qr,
  declencheur = 'bouton',
}: Proprietes) {
  const [ouvert, setOuvert] = useState(false);
  const [copie, setCopie] = useState(false);
  const [annonce, setAnnonce] = useState('');
  const champ = useRef<HTMLInputElement>(null);
  const minuterie = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Change à chaque fermeture : une réponse tardive du presse-papiers est alors ignorée
  const session = useRef(0);
  const idTelecharger = useId();
  // Avant hydratation, « Partager » n'est qu'un lien : il n'annonce pas de dialogue
  const hydrate = useSyncExternalStore(
    sansAbonnement,
    () => true,
    () => false,
  );

  function abandonner() {
    session.current += 1;
    clearTimeout(minuterie.current);
  }

  useEffect(() => abandonner, []);

  function ouvrir(evenement: MouseEvent) {
    const { button, ctrlKey, metaKey, shiftKey, altKey } = evenement;
    // Nouvel onglet, nouvelle fenêtre ou enregistrement : le lien garde son effet
    if (button !== 0 || ctrlKey || metaKey || shiftKey || altKey) return;
    evenement.preventDefault();
    setOuvert(true);
  }

  function fermer() {
    abandonner();
    setOuvert(false);
    setCopie(false);
    setAnnonce('');
    champ.current!.value = affichage;
  }

  /** Repli sans presse-papiers : l'adresse complète, sélectionnée, prête à copier. */
  function selectionner() {
    const saisie = champ.current!;
    saisie.value = adresse;
    saisie.focus();
    saisie.select();
    setAnnonce(libelles.annonceSelection);
  }

  function confirmer() {
    setCopie(true);
    setAnnonce(libelles.annonceCopie);
    clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => {
      setCopie(false);
      setAnnonce('');
    }, DUREE_COPIE);
  }

  async function copier() {
    const depart = session.current;
    let reussie = true;
    try {
      // Absent hors contexte sûr : l'erreur mène au même repli qu'un refus
      await navigator.clipboard.writeText(adresse);
    } catch {
      reussie = false;
    }
    if (depart !== session.current) return;
    if (reussie) confirmer();
    else selectionner();
  }

  return (
    <>
      {declencheur === 'compact' ? (
        <a
          className="c-share-panel__declencheur c-share-panel__declencheur--compact"
          href={pleinEcran}
          aria-label={libelles.autresOptions}
          aria-haspopup={hydrate ? 'dialog' : undefined}
          onClick={ouvrir}
        >
          <span className="c-share-panel__options" aria-hidden="true">
            ⋯
          </span>
          <svg
            className="c-share-panel__qr-icone"
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 20h1" />
          </svg>
        </a>
      ) : (
        <Button
          className="c-share-panel__declencheur"
          variante="secondaire"
          href={pleinEcran}
          aria-haspopup={hydrate ? 'dialog' : undefined}
          onClick={ouvrir}
          icone={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6" />
            </svg>
          }
        >
          {libelles.bouton}
        </Button>
      )}
      <Dialog ouvert={ouvert} onFermer={fermer} titre={titre} sousTitre={sousTitre} libelleFermer={libelles.fermer}>
        <div className="c-share-panel">
          <div className="c-share-panel__qr">{qr}</div>
          <div className="c-share-panel__copie">
            <input
              ref={champ}
              className="c-share-panel__champ"
              aria-label={libelles.lien}
              defaultValue={affichage}
              readOnly
              // Sa base de largeur : sans la place voulue, « Copier » passe dessous
              style={{ '--c-share-panel-longueur': affichage.length } as CSSProperties}
            />
            <Button
              className="c-share-panel__copier"
              data-autre={copie ? libelles.copier : libelles.copie}
              onClick={copier}
            >
              {copie ? libelles.copie : libelles.copier}
            </Button>
          </div>
          <p className="u-sr-only" role="status">
            {annonce}
          </p>
          <ul className="c-share-panel__canaux" role="list" aria-label={libelles.canaux}>
            {canaux.map(({ cle, sigle, nom, href }) => (
              <li key={cle}>
                <a
                  className="c-share-panel__canal"
                  href={href}
                  {...(cle !== 'email' && { target: '_blank', rel: 'noopener noreferrer' })}
                >
                  <span className="c-share-panel__pastille" aria-hidden="true">
                    {sigle}
                  </span>
                  {nom}
                </a>
              </li>
            ))}
          </ul>
          <div className="c-share-panel__bas">
            <div className="c-share-panel__telecharger" role="group" aria-labelledby={idTelecharger}>
              <span id={idTelecharger}>{libelles.telecharger}</span>
              <a className="c-share-panel__format" href={telechargements.png} download>
                PNG
              </a>
              <a className="c-share-panel__format" href={telechargements.svg} download>
                SVG
              </a>
            </div>
            <a className="c-share-panel__plein" href={pleinEcran}>
              {libelles.pleinEcran}
            </a>
          </div>
        </div>
      </Dialog>
    </>
  );
}
