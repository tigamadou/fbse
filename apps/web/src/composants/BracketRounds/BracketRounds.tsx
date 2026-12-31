import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Bracket, Tableau } from '@/api/bracket';
import { titreTour } from '@/api/bracket-tours';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import { BracketMatch } from '../BracketMatch/BracketMatch';
import './bracket-rounds.scss';

type Proprietes = {
  bracket: Bracket;
  langue: Langue;
  tableau: Tableau;
  tour: number;
  adresseTour: (tableau: Tableau, tour: number) => string;
  adresseMatch: (numero: number) => string;
};

/** Les vues possibles, dans l'ordre du sélecteur ; la petite finale se montre sous la finale. */
const VUES = ['gagnants', 'perdants', 'grande-finale', 'poule'] as const;
const LIBELLES = { gagnants: 'gagnants', perdants: 'perdants', 'grande-finale': 'grandeFinale' } as const;

const toursDe = (matchs: Bracket['matchs']) => [...new Set(matchs.map(({ tour }) => tour))].sort((a, b) => a - b);

/** Le bracket tour par tour : tout en liens, utilisable sans JavaScript. */
export function BracketRounds({
  bracket,
  langue,
  tableau,
  tour,
  adresseTour,
  adresseMatch,
}: Proprietes): ReactNode {
  const textes = choisir(langue, { fr, en }).rounds;
  const textesGroupe = choisir(langue, { fr, en }).groupe;
  const matchsDe = (vue: Tableau) => bracket.matchs.filter((match) => match.tableau === vue);
  const vues = VUES.filter((vue) => matchsDe(vue).length > 0);
  const petiteDemandee = tableau === 'petite-finale';
  const demandee = petiteDemandee ? 'gagnants' : tableau;
  const courante = vues.find((vue) => vue === demandee) ?? vues[0];

  if (!courante) return <p className="c-bracket-rounds__vide-texte">{textes.aucunMatch}</p>;

  const duTableau = matchsDe(courante);
  const tours = toursDe(duTableau);
  // Hors bornes : le premier ou le dernier tour
  const trouve = petiteDemandee ? -1 : tours.findIndex((numero) => !(numero < tour));
  const rang = trouve < 0 ? tours.length - 1 : trouve;
  const duTour = duTableau
    .filter((match) => match.tour === tours[rang])
    .sort((a, b) => (a.groupe ?? 0) - (b.groupe ?? 0) || a.position - b.position);
  const petite = courante === 'gagnants' && rang === tours.length - 1 ? matchsDe('petite-finale') : [];
  const championnat = bracket.phases.some(({ ordre, format }) => ordre === bracket.phase && format === 'championnat');
  const selecteur = vues.filter((vue) => vue !== 'poule');

  const liste = (matchs: Bracket['matchs'], cle?: string | number) => (
    <ol key={cle} className="c-bracket-rounds__matchs" role="list">
      {matchs.map((match) => (
        <li key={match.numero}>
          <BracketMatch
            match={match}
            langue={langue}
            // Un bye ne se consulte pas : aucune adresse n'est demandée
            adresse={match.etat === 'exempte' ? undefined : adresseMatch(match.numero)}
          />
        </li>
      ))}
    </ol>
  );

  const fleche = (voisin: number | undefined, signe: string, nom: string) =>
    voisin === undefined ? (
      <span className="c-bracket-rounds__vide" aria-hidden="true" />
    ) : (
      <Link className="c-bracket-rounds__fleche" href={adresseTour(courante, voisin)} prefetch={false}>
        <span aria-hidden="true">{signe}</span>
        <span className="u-sr-only">{nom}</span>
      </Link>
    );

  return (
    <div className="c-bracket-rounds">
      {selecteur.length > 1 && (
        <nav className="c-bracket-rounds__tableaux" aria-label={textes.tableaux}>
          {selecteur.map((vue) => (
            <Link
              key={vue}
              className={vue === courante ? 'c-bracket-rounds__tableau is-actif' : 'c-bracket-rounds__tableau'}
              aria-current={vue === courante ? 'true' : undefined}
              href={adresseTour(vue, toursDe(matchsDe(vue))[0]!)}
              prefetch={false}
            >
              {textes[LIBELLES[vue]]}
            </Link>
          ))}
        </nav>
      )}
      <nav className="c-bracket-rounds__tours" aria-label={textes.tours}>
        {fleche(tours[rang - 1], '←', textes.precedent)}
        <div className="c-bracket-rounds__repere">
          {/* En poules, le titre vaut pour toutes les poules : il n'en nomme aucune */}
          <h2 className="c-bracket-rounds__titre">{titreTour({ ...duTour[0]!, groupe: null }, langue)}</h2>
          <p className="u-sr-only">{textes.position(rang + 1, tours.length)}</p>
          <span className="c-bracket-rounds__points" aria-hidden="true">
            {tours.map((numero, i) => (
              <span
                key={numero}
                className={i === rang ? 'c-bracket-rounds__point is-courant' : 'c-bracket-rounds__point'}
              />
            ))}
          </span>
        </div>
        {fleche(tours[rang + 1], '→', textes.suivant)}
      </nav>
      {courante === 'poule' && !championnat
        ? [...new Set(duTour.map(({ groupe }) => groupe!))].map((groupe) => (
            <section key={groupe}>
              <h3 className="c-bracket-rounds__sous-titre">{textesGroupe.titre(groupe)}</h3>
              {liste(duTour.filter((match) => match.groupe === groupe))}
            </section>
          ))
        : liste(duTour)}
      {petite.length > 0 && (
        <section>
          <h3 className="c-bracket-rounds__sous-titre">{titreTour(petite[0]!, langue)}</h3>
          {liste(petite)}
        </section>
      )}
    </div>
  );
}
