'use client';

import Link from 'next/link';
import { type ReactNode, useEffect, useId, useRef } from 'react';
import type { Bracket, Camp } from '@/api/bracket';
import { nomCamp, nomTour } from '@/api/bracket-tours';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir, type Traduction } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { formaterDate, formaterHeure } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './panneau.scss';

export type TextesPanneau = Traduction<typeof fr>['panneau'];

type Proprietes = {
  match: Bracket['matchs'][number];
  langue: Langue;
  textes: TextesPanneau;
  /** Adresse déjà localisée de la fiche du match. */
  adresse: string;
  onFermer: () => void;
};

const majuscule = (texte: string) => texte.charAt(0).toUpperCase() + texte.slice(1);
const rempli = (texte: string) => texte || '–';

/** Le détail d'un match, à côté du tableau : non modal. */
export function Panneau({ match, langue, textes, adresse, onFermer }: Proprietes): ReactNode {
  const id = useId();
  const titre = useRef<HTMLHeadingElement>(null);
  const { phrase, formats } = choisir(langue, { fr, en });
  const direct = match.etat === 'en-direct';
  const etat = {
    'a-venir': textes.etat.aVenir,
    'en-direct': textes.etat.enDirect,
    termine: textes.etat.termine,
    annule: textes.etat.annule,
    exempte: textes.etat.termine,
  }[match.etat];
  const score = (direct || match.etat === 'termine') && match.score;
  const personnages = match.detail.some((manche) => manche.personnages.some(Boolean));
  const [nomA, nomB] = [nomCamp(match.a, langue), nomCamp(match.b, langue)];
  const forfait =
    match.forfait === 'double'
      ? phrase.doubleForfait
      : match.forfait && phrase.forfait(match.forfait === 'a' ? nomA : nomB);

  useEffect(() => {
    titre.current!.focus();
  }, [match.numero]);

  const camp = (cote: 'a' | 'b') => {
    const c: Camp = match[cote];
    const nomme = c.genre === 'joueur' || c.genre === 'team' ? c : null;
    // Les pages d'un autre lot : liées seulement si elles sont ouvertes
    const profil = nomme && adresseDisponible(nomme.genre === 'joueur' ? 'joueurs' : 'teams', langue, nomme.slug);
    const nom = majuscule(nomCamp(c, langue));
    const gagne = match.vainqueur === cote;

    return (
      <div className={gagne ? 'c-bracket-canvas__camp is-winner' : 'c-bracket-canvas__camp'}>
        <span className="c-bracket-canvas__portrait">{nomme?.image && <Photo image={nomme.image} sizes="36px" />}</span>
        <span className="c-bracket-canvas__identite">
          {profil ? (
            <Link className="c-bracket-canvas__nom" href={profil} prefetch={false}>
              {nom}
            </Link>
          ) : (
            <span className="c-bracket-canvas__nom">{nom}</span>
          )}
          {nomme?.tete != null && <span className="c-bracket-canvas__tete">{textes.tete(nomme.tete)}</span>}
          {gagne && <span className="c-bracket-canvas__vainqueur">{textes.vainqueur}</span>}
        </span>
        {score && <span className="c-bracket-canvas__score">{score[cote === 'a' ? 0 : 1]}</span>}
      </div>
    );
  };

  const infos = [
    match.horaire && {
      libelle: textes.heure,
      valeur: `${formaterDate(new Date(match.horaire), langue)} · ${formaterHeure(new Date(match.horaire), langue)}`,
    },
    match.poste && { libelle: textes.poste, valeur: match.poste },
    { libelle: textes.format, valeur: `${formats[match.format]} · BO${match.manches}` },
  ].filter((info) => !!info);

  return (
    <aside
      className="c-bracket-canvas__panneau"
      aria-labelledby={id}
      onKeyDown={(evenement) => {
        if (evenement.key !== 'Escape') return;
        evenement.stopPropagation();
        onFermer();
      }}
    >
      <div className="c-bracket-canvas__entete">
        <p className="c-bracket-canvas__reference">{`M${match.numero} · BO${match.manches}`}</p>
        <h2 className="c-bracket-canvas__intitule" id={id} ref={titre} tabIndex={-1}>
          {nomTour(match, langue)}
        </h2>
        <p className={direct ? 'c-bracket-canvas__statut is-direct' : 'c-bracket-canvas__statut'}>{etat}</p>
        <button type="button" className="c-bracket-canvas__fermer" aria-label={textes.fermer} onClick={onFermer}>
          ×
        </button>
      </div>

      <div className="c-bracket-canvas__camps">
        {camp('a')}
        {camp('b')}
        {forfait && <p className="c-bracket-canvas__forfait">{majuscule(forfait)}</p>}
      </div>

      {match.detail.length > 0 && (
        // Le bloc porte le filet : un tableau n'a pas de retrait intérieur
        <div className="c-bracket-canvas__detail">
          <table className="c-bracket-canvas__manches">
            <caption>{textes.manches}</caption>
            <thead>
              <tr>
                {[textes.manche, ...(personnages ? [textes.personnages] : []), nomA, nomB].map((entete, i) => (
                  <th key={i} scope="col">
                    <span className="u-sr-only">{entete}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {match.detail.map((manche) => {
                const numero = textes.numeroManche(manche.ordre);
                return (
                  <tr key={manche.ordre}>
                    <th scope="row">{direct && !manche.vainqueur ? textes.enCours(numero) : numero}</th>
                    {personnages && (
                      <td>{manche.personnages.some(Boolean) ? manche.personnages.map(rempli).join(' / ') : '–'}</td>
                    )}
                    {(['a', 'b'] as const).map((cote, i) => (
                      <td key={cote} className={manche.vainqueur === cote ? 'is-winner' : undefined}>
                        {manche.score ? manche.score[i] : '–'}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <dl className="c-bracket-canvas__infos">
        {infos.map(({ libelle, valeur }) => (
          <div key={libelle}>
            <dt>{libelle}</dt>
            <dd>{valeur}</dd>
          </div>
        ))}
      </dl>

      <Link className="c-bracket-canvas__fiche" href={adresse} prefetch={false}>
        {textes.fiche}
      </Link>
    </aside>
  );
}
