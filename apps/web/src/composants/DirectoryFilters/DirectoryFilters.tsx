import { type ReactNode, useId } from 'react';
import type { Liste } from '@/api/annuaires';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { localiser } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { adresseAvec, type Parametres } from '../FilterChips/adresse';
import { SearchBox } from '../SearchBox/SearchBox';
import { lireTri, type Sens, type Tri } from '../Table/tri';
import { FermerVolets } from './FermerVolets';
import { FormulaireFiltres } from './FormulaireFiltres';
import './directory-filters.scss';

type Filtre = {
  parametre: string;
  libelle: string;
  tous: string;
  valeur: string;
  choix: { valeur: string; libelle: string }[];
};
/** `valeur` : « colonne:sens » */
type ChoixTri = { valeur: string; libelle: string };

type Proprietes = Liste & {
  recherche: { valeur: string; libelle: string };
  filtres: Filtre[];
  /** La première est le défaut */
  tris?: ChoixTri[];
  /** Filtres en liens, montrés avec les listes */
  puces?: ReactNode;
  /** Bascule vers une autre vue de la même liste : à droite de la rangée de tri */
  vues?: ReactNode;
};

const decouper = (valeur: string): Tri => {
  const [colonne, sens] = valeur.split(':');
  return { colonne: colonne!, sens: sens as Sens };
};

/** Le choix désigné par l'adresse, le premier sinon. */
function courant(parametres: Parametres, tris: ChoixTri[]): ChoixTri {
  const colonnes = tris.map(({ valeur }) => decouper(valeur).colonne);
  const { colonne, sens } = lireTri(parametres, colonnes, decouper(tris[0]!.valeur));
  return tris.find(({ valeur }) => valeur === `${colonne}:${sens}`) ?? tris[0]!;
}

/** Recherche, filtres et tri d'un annuaire : chaque état est un formulaire GET ou un lien. */
export function DirectoryFilters({
  langue,
  chemin,
  parametres,
  recherche,
  filtres,
  tris,
  puces,
  vues,
}: Proprietes): ReactNode {
  const id = useId();
  const textes = choisir(langue, { fr: annuairesFr, en: annuairesEn });
  const action = localiser(langue, chemin);
  const idVolet = `${id}-volet`;
  const idTri = `${id}-tri`;
  const idAide = `${id}-aide`;
  const triCourant = tris && courant(parametres, tris);

  // Ce qu'un formulaire doit garder de l'adresse : changer la recherche ou un filtre ramène à la première page
  const gardes = (...remplaces: string[]) =>
    Object.keys(parametres).filter((nom) => nom !== 'page' && !remplaces.includes(nom));

  return (
    <div className="c-directory-filters">
      <SearchBox
        action={action}
        libelle={recherche.libelle}
        bouton={textes.recherche.bouton}
        valeur={recherche.valeur}
        caches={Object.fromEntries(gardes('q').map((nom) => [nom, parametres[nom] ?? []]))}
      />
      {/* Un emplacement par format : l'ordre du clavier suit l'écran, la feuille n'en montre qu'un */}
      {puces && <div className="c-directory-filters__puces c-directory-filters__puces--etroit">{puces}</div>}
      {filtres.length > 0 && (
        <>
          <Button variante="tertiaire" className="c-directory-filters__bouton" popoverTarget={idVolet}>
            {textes.filtres.titre}
          </Button>
          <div id={idVolet} popover="auto" className="c-directory-filters__volet">
            <p className="c-directory-filters__titre">{textes.filtres.titre}</p>
            <FormulaireFiltres
              action={action}
              valeurs={Object.fromEntries(filtres.map(({ parametre, valeur }) => [parametre, valeur]))}
              aide={textes.filtres.immediat}
              idAide={idAide}
            >
              {gardes(...filtres.map(({ parametre }) => parametre)).flatMap((nom) =>
                [parametres[nom] ?? []]
                  .flat()
                  .map((valeur, rang) => <input key={`${nom}-${rang}`} type="hidden" name={nom} value={valeur} />),
              )}
              {filtres.map(({ parametre, libelle, tous, valeur, choix }) => (
                <div key={parametre} className="c-directory-filters__champ">
                  <label className="u-sr-only" htmlFor={`${id}-${parametre}`}>
                    {libelle}
                  </label>
                  <select
                    id={`${id}-${parametre}`}
                    className="c-directory-filters__liste"
                    name={parametre}
                    aria-describedby={idAide}
                    defaultValue={valeur}
                  >
                    <option value="">{tous}</option>
                    {choix.map((option) => (
                      <option key={option.valeur} value={option.valeur}>
                        {option.libelle}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              <div className="c-directory-filters__actions">
                <Button
                  variante="secondaire"
                  className="c-directory-filters__fermer"
                  popoverTarget={idVolet}
                  popoverTargetAction="hide"
                >
                  {textes.filtres.fermer}
                </Button>
                {/* Seul moyen d'envoyer les listes tant que le JavaScript n'est pas là ; ensuite la feuille le cache */}
                <Button type="submit" className="c-directory-filters__appliquer">
                  {textes.filtres.appliquer}
                </Button>
              </div>
            </FormulaireFiltres>
          </div>
        </>
      )}
      {puces && <div className="c-directory-filters__puces c-directory-filters__puces--large">{puces}</div>}
      {tris && triCourant && (
        <>
          <Button variante="tertiaire" className="c-directory-filters__bouton-tri" popoverTarget={idTri}>
            {textes.tri.bouton(triCourant.libelle)}
          </Button>
          <div id={idTri} popover="auto" className="c-directory-filters__tri">
            <p id={`${idTri}-titre`} className="c-directory-filters__titre-tri">
              {textes.tri.titre}
            </p>
            <ul role="list" className="c-directory-filters__choix" aria-labelledby={`${idTri}-titre`}>
              {tris.map(({ valeur, libelle }) => (
                <li key={valeur}>
                  <a
                    className="c-directory-filters__lien"
                    href={localiser(
                      langue,
                      adresseAvec(chemin, parametres, {
                        tri: decouper(valeur).colonne,
                        sens: decouper(valeur).sens,
                        page: null,
                      }),
                    )}
                    aria-current={valeur === triCourant.valeur ? 'true' : undefined}
                  >
                    {libelle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      {vues && <div className="c-directory-filters__vues">{vues}</div>}
      <FermerVolets />
    </div>
  );
}
