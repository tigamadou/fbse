import { Fragment, type ReactNode } from 'react';
import type { Adresse } from '@/api/annuaires';
import type { Camp, FilResultats, PlaceFinale } from '@/api/resultats';
import { libellePlace, nomCamp } from '@/api/resultats-places';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/resultats.en';
import fr from '@/i18n/dictionnaires/resultats.fr';
import tournoisEn from '@/i18n/dictionnaires/tournois.en';
import tournoisFr from '@/i18n/dictionnaires/tournois.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './result-feed.scss';

type Ligne = FilResultats['lignes'][number];

type Proprietes = {
  /** Du plus récent au plus ancien : l'ordre reçu est gardé */
  lignes: Ligne[];
  langue: Langue;
  /** Adresse de la page d'un tournoi */
  adresse: Adresse;
  /** Au contrat ; une ligne du fil est un seul lien, aucun n'est posé sur les noms */
  adresseCamp: (camp: Camp) => string | undefined;
  /** Premier ou dernier jour coupé par la pagination : son décompte serait faux */
  bords?: { avant: boolean; apres: boolean };
};

const METAUX: Record<number, string> = { 1: 'or', 2: 'argent', 3: 'bronze' };
const NOMS_MONTRES = 4;
const LOCALES: Record<Langue, string> = { fr: 'fr-FR', en: 'en-GB' };

/** « Samedi 4 octobre 2099 ». Bâti et lu en UTC : le jour ne glisse jamais. */
function formaterJour(jour: string, langue: Langue): string {
  const texte = new Intl.DateTimeFormat(LOCALES[langue], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${jour}T00:00:00Z`));
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/** Les lignes consécutives d'un même jour, sans rien retrier. */
function parJour(lignes: Ligne[]): { jour: string; lignes: Ligne[] }[] {
  const jours: { jour: string; lignes: Ligne[] }[] = [];
  for (const ligne of lignes) {
    const dernier = jours.at(-1);
    if (dernier?.jour === ligne.tournoi.fin) dernier.lignes.push(ligne);
    else jours.push({ jour: ligne.tournoi.fin, lignes: [ligne] });
  }
  return jours;
}

/** Les trois premières places, une entrée par couple (`de`, `a`). */
function grouper(podium: PlaceFinale[], langue: Langue) {
  const places = new Map<string, { de: number; a: number; noms: { nom: string; masque: boolean }[] }>();
  for (const { de, a, camp } of podium) {
    const nom = nomCamp(camp, langue);
    if (de > 3 || nom === null) continue;
    const cle = `${de}-${a}`;
    const groupe = places.get(cle) ?? { de, a, noms: [] };
    groupe.noms.push({ nom, masque: camp.genre === 'masque' });
    places.set(cle, groupe);
  }
  return [...places.values()];
}

/** Le mot qui suit le nombre d'inscrits : le format du tournoi, sinon ce que le podium laisse voir. */
function motInscrits({ tournoi, podium }: Ligne) {
  if (tournoi.format) return tournoi.format.participants;
  if (podium.some(({ camp }) => camp.genre === 'team')) return 'teams';
  return podium.some(({ camp }) => camp.genre === 'joueur') ? 'joueurs' : 'participants';
}

/** Les tournois terminés, par jour, sans titre ; rien sans ligne. */
export function ResultFeed({ lignes, langue, adresse, bords }: Proprietes): ReactNode {
  if (lignes.length === 0) return null;
  const textes = choisir(langue, { fr, en });
  const tournois = choisir(langue, { fr: tournoisFr, en: tournoisEn });
  const jours = parJour(lignes);

  const article = (ligne: Ligne) => {
    const { tournoi, jeu, participants, podium } = ligne;
    const lien = adresse(tournoi.slug);
    const autreLangue = tournoi.langue === langue ? undefined : tournoi.langue;
    const places = grouper(podium, langue);

    return (
      <article className="c-result-feed__ligne">
        <span className="c-result-feed__code" aria-hidden="true">
          {jeu.code}
        </span>
        <h3 className="c-result-feed__nom">
          {lien ? (
            <a className="c-result-feed__lien" href={lien} lang={autreLangue}>
              {tournoi.nom}
            </a>
          ) : (
            <span lang={autreLangue}>{tournoi.nom}</span>
          )}
        </h3>
        <p className="c-result-feed__meta">
          {tournoi.en_ligne ? <span>{tournois.enLigne}</span> : <span lang={autreLangue}>{tournoi.lieu}</span>}{' '}
          <span>{textes[motInscrits(ligne)](formaterNombre(participants, langue), participants)}</span>{' '}
          <span>{tournois.labels[tournoi.label]}</span>{' '}
          <span className={tournoi.jeux.length > 1 ? undefined : 'u-sr-only'}>{jeu.nom}</span>
        </p>
        {places.length > 0 && (
          <ol className="c-result-feed__podium" role="list">
            {places.map(({ de, a, noms }) => {
              const { court, long } = libellePlace(de, a, langue);
              return (
                <li
                  key={`${de}-${a}`}
                  className={
                    de === 1 && a === 1
                      ? 'c-result-feed__place c-result-feed__place--vainqueur'
                      : 'c-result-feed__place'
                  }
                >
                  <span
                    className={`c-result-feed__pastille c-result-feed__pastille--${METAUX[de]}`}
                    aria-hidden="true"
                  />
                  <span className="c-result-feed__rang">
                    <span aria-hidden="true">{court}</span>
                    <span className="u-sr-only">{long}</span>
                  </span>
                  <span className="c-result-feed__noms">
                    {noms.slice(0, NOMS_MONTRES).map(({ nom, masque }, position) => (
                      // La position : aucun identifiant de camp, et les noms ne sont jamais réordonnés
                      <Fragment key={position}>
                        {position > 0 && textes.entreNoms}
                        <span
                          className={
                            masque
                              ? 'c-result-feed__nom-camp c-result-feed__nom-camp--masque'
                              : 'c-result-feed__nom-camp'
                          }
                        >
                          {nom}
                        </span>
                      </Fragment>
                    ))}
                    {noms.length > NOMS_MONTRES && ` ${textes.autres(noms.length - NOMS_MONTRES)}`}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </article>
    );
  };

  return (
    <div className="c-result-feed" role="group" aria-label={textes.fil}>
      {jours.map(({ jour, lignes: duJour }, rang) => {
        // La pagination peut couper le premier et le dernier jour
        const coupe = (bords?.avant && rang === 0) || (bords?.apres && rang === jours.length - 1);
        const nombre = new Set(duJour.map(({ tournoi }) => tournoi.slug)).size;

        return (
          <section key={jour} className="c-result-feed__jour">
            <header className="c-result-feed__entete">
              <h2 className="c-result-feed__date">
                <time dateTime={jour}>{formaterJour(jour, langue)}</time>
              </h2>
              {!coupe && (
                <p className="c-result-feed__total">{textes.tournois(formaterNombre(nombre, langue), nombre)}</p>
              )}
            </header>
            <ul className="c-result-feed__lignes" role="list">
              {duJour.map((ligne) => (
                <li key={`${ligne.tournoi.slug} ${ligne.jeu.slug}`}>{article(ligne)}</li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
