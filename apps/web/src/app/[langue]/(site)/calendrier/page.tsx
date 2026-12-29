import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache, type ReactNode } from 'react';
import { type Calendrier, type CriteresCalendrier, lireCalendrier, tournoisDuJour } from '@/api/calendrier';
import { Agenda } from '@/composants/Agenda/Agenda';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { Button } from '@/composants/Button/Button';
import { Calendar } from '@/composants/Calendar/Calendar';
import { formaterMoisEntier } from '@/composants/Calendar/dates';
import { CalendarDay } from '@/composants/CalendarDay/CalendarDay';
import { FormulaireFiltres } from '@/composants/DirectoryFilters/FormulaireFiltres';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { TournamentViewSwitch } from '@/composants/TournamentViewSwitch/TournamentViewSwitch';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import calendrierEn from '@/i18n/dictionnaires/calendrier.en';
import calendrierFr from '@/i18n/dictionnaires/calendrier.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import {
  adresseCalendrier,
  type Demande,
  depuisDe,
  filtresAppliques,
  jourChoisi,
  lireDemande,
  nombreDuMois,
} from './criteres';
import './calendrier.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/calendrier';
const textesDe = (langue: Langue) => ({
  calendrier: choisir(langue, { fr: calendrierFr, en: calendrierEn }),
  annuaires: choisir(langue, { fr: annuairesFr, en: annuairesEn }),
});

// Une seule lecture pour les métadonnées et la page d'une même requête : la clé est la demande écrite, sans le jour
const lire = cache((criteres: string, langue: Langue) =>
  lireCalendrier(JSON.parse(criteres) as CriteresCalendrier, langue),
);
const lireMois = ({ mois, jeu, departement }: Demande, langue: Langue) =>
  lire(JSON.stringify({ mois, jeu, departement }), langue);

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { calendrier: textes } = textesDe(langue);
  const demande = lireDemande(await searchParams);
  let chemin = CHEMIN;
  let titre = textes.titre;
  let indexer = true;

  // La page nue, ou avec son seul jour, s'écrit sans rien demander
  if (demande.mois || demande.jeu || demande.departement) {
    const lecture = await lireMois(demande, langue);
    // En panne : le titre et l'adresse nus, le « noindex » est dans la page
    if (lecture.etat === 'ok') {
      const { calendrier } = lecture;
      const filtres = filtresAppliques(demande, calendrier);
      const courant = calendrier.aujourdhui.startsWith(calendrier.mois);
      // En français, l'adresse n'a pas de préfixe : « metadonnees » pose celui de la langue
      chemin = adresseCalendrier('fr', { mois: courant ? null : calendrier.mois, ...filtres });
      if (!courant) titre = textes.page.titreMois(formaterMoisEntier(calendrier.mois, langue));
      indexer = !(filtres.jeu || filtres.departement) && (courant || nombreDuMois(calendrier) > 0);
    }
  }

  return metadonnees({
    langue,
    chemin,
    titre,
    description: textes.description,
    indexer,
    partage: { image: null, description: titre, langueContenu: langue },
  });
}

type Contenu = { calendrier: Calendrier; demande: Demande; langue: Langue };

/** Le mois affiché et ses voisins. Une borne garde son bouton, annoncé sans adresse. */
function Mois({ calendrier, demande, langue }: Contenu): ReactNode {
  const { calendrier: textes } = textesDe(langue);
  const filtres = filtresAppliques(demande, calendrier);
  const fleche = (mois: string | null, nom: string, signe: string) => (
    <Button
      variante="tertiaire"
      className="p-calendrier__fleche"
      href={adresseCalendrier(langue, { mois, ...filtres })}
      disabled={!mois}
      aria-label={nom}
    >
      <span aria-hidden="true">{signe}</span>
    </Button>
  );

  return (
    <nav className="p-calendrier__mois" aria-label={textes.page.mois}>
      {fleche(calendrier.precedent, textes.precedent, '←')}
      <h2 className="p-calendrier__titre-mois">{formaterMoisEntier(calendrier.mois, langue)}</h2>
      {fleche(calendrier.suivant, textes.suivant, '→')}
      <Button variante="tertiaire" href={adresseCalendrier(langue, filtres)}>
        {textes.aujourdhui}
      </Button>
    </nav>
  );
}

/** Envoi ordinaire sans JavaScript. Pas de « jour » : changer un filtre rend le jour par défaut. */
function Filtres({ calendrier, demande, langue }: Contenu): ReactNode {
  const { calendrier: textes, annuaires } = textesDe(langue);
  const { jeux, departements } = calendrier.filtres;
  const { jeu = '', departement = '' } = filtresAppliques(demande, calendrier);
  const idAide = 'calendrier-filtres-aide';
  const listes = [
    {
      nom: 'jeu',
      libelle: annuaires.filtres.jeu,
      tous: annuaires.filtres.tousJeux,
      valeur: jeu,
      choix: jeux.map(({ slug, nom }) => [slug, nom] as const),
    },
    {
      nom: 'departement',
      libelle: annuaires.filtres.departement,
      tous: annuaires.filtres.tousDepartements,
      valeur: departement,
      choix: [...departements.map(({ cle, nom }) => [cle, nom] as const), ['en-ligne', textes.page.enLigne] as const],
    },
  ];

  return (
    <div className="p-calendrier__filtres">
      <FormulaireFiltres
        action={localiser(langue, CHEMIN)}
        valeurs={{ jeu, departement }}
        aide={annuaires.filtres.immediat}
        idAide={idAide}
      >
        {!calendrier.aujourdhui.startsWith(calendrier.mois) && (
          <input type="hidden" name="mois" value={calendrier.mois} />
        )}
        {listes.map(({ nom, libelle, tous, valeur, choix }) => (
          <label key={nom} className="p-calendrier__champ">
            <span className="u-sr-only">{libelle}</span>
            <select className="p-calendrier__liste" name={nom} defaultValue={valeur} aria-describedby={idAide}>
              <option value="">{tous}</option>
              {choix.map(([cle, texte]) => (
                <option key={cle} value={cle}>
                  {texte}
                </option>
              ))}
            </select>
          </label>
        ))}
        <Button type="submit" variante="secondaire" className="p-calendrier__appliquer">
          {annuaires.filtres.appliquer}
        </Button>
      </FormulaireFiltres>
    </div>
  );
}

/** Ce que l'agenda dit quand il n'a aucun jour à montrer. */
function MoisVide({ calendrier, demande, langue }: Contenu): ReactNode {
  const { calendrier: textes } = textesDe(langue);
  const filtres = filtresAppliques(demande, calendrier);

  const aucun = nombreDuMois(calendrier) === 0;
  // Filtré ou non, un mois dont les tournois sont passés n’est pas un mois sans résultat : la grille les montre
  if (aucun && (filtres.jeu || filtres.departement)) {
    const mois = calendrier.aujourdhui.startsWith(calendrier.mois) ? null : calendrier.mois;
    return (
      <EmptyState
        {...textes.page.videFiltre}
        action={{ libelle: textes.page.effacer, href: adresseCalendrier(langue, { mois }) }}
      />
    );
  }
  const { suivant } = calendrier;
  return (
    <EmptyState
      {...(aucun ? textes.page.vide : textes.page.reste)}
      action={
        suivant
          ? { libelle: textes.suivant, href: adresseCalendrier(langue, { mois: suivant, ...filtres }) }
          : undefined
      }
    />
  );
}

/** Grille et panneau à partir de `lg`, agenda en dessous : la feuille n'en montre jamais qu'un. */
function Jours(p: Contenu): ReactNode {
  const { calendrier, demande, langue } = p;
  const filtres = filtresAppliques(demande, calendrier);
  const jour = jourChoisi(demande, calendrier);
  const tournois = tournoisDuJour(calendrier, jour);
  const depuis = depuisDe(calendrier);
  const adresse = (slug: string) => adresseDisponible('tournois', langue, slug);
  const contact = adresseDisponible('contact', langue);

  return (
    <>
      <div className="p-calendrier__grille">
        <Calendar
          langue={langue}
          calendrier={calendrier}
          jour={jour}
          adresse={adresse}
          adresseJour={(autre) => adresseCalendrier(langue, { jour: autre, ...filtres })}
        />
        <CalendarDay langue={langue} jour={jour} tournois={tournois} adresse={adresse} />
      </div>
      <div className="p-calendrier__agenda">
        {nombreDuMois(calendrier, depuis) === 0 ? (
          <MoisVide {...p} />
        ) : (
          <Agenda langue={langue} calendrier={calendrier} depuis={depuis} adresse={adresse} />
        )}
      </div>
      {contact && (
        // Le panneau d'un jour vide porte déjà ce lien
        <p className={`p-calendrier__liens${tournois.length === 0 ? ' p-calendrier__liens--etroit' : ''}`}>
          <Link href={`${contact}?objet=tournoi`} prefetch={false}>
            {textesDe(langue).calendrier.organiser}
          </Link>
        </p>
      )}
    </>
  );
}

export default async function PageCalendrier({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { calendrier: textes, annuaires } = textesDe(langue);
  const demande = lireDemande(await searchParams);
  const lecture = await lireMois(demande, langue);
  const calendrier = lecture.etat === 'ok' ? lecture.calendrier : null;

  return (
    <main className="p-calendrier">
      <div className="l-container">
        <Breadcrumb
          libelle={annuaires.filAriane}
          etapes={[{ libelle: annuaires.accueil, href: localiser(langue, '/') }, { libelle: textes.titre }]}
        />
        <div className="p-calendrier__tete">
          <h1 className="p-calendrier__titre">{textes.titre}</h1>
          {calendrier && <Mois calendrier={calendrier} demande={demande} langue={langue} />}
          {calendrier && (
            <div className="p-calendrier__outils">
              <Filtres calendrier={calendrier} demande={demande} langue={langue} />
              <TournamentViewSwitch
                langue={langue}
                vue="calendrier"
                parametres={filtresAppliques(demande, calendrier)}
              />
            </div>
          )}
        </div>
        {/* Toujours présent : une zone créée avec son texte n'est pas annoncée */}
        <p className="u-sr-only" role="status">
          {calendrier && `${formaterMoisEntier(calendrier.mois, langue)}, ${textes.nombre(nombreDuMois(calendrier))}`}
        </p>
        {calendrier ? (
          <Jours calendrier={calendrier} demande={demande} langue={langue} />
        ) : (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={{ ...demande, jour: demande.jour?.toString() }}
              titre={textes.panne.titre}
              explication={textes.panne.explication}
            />
          </>
        )}
      </div>
    </main>
  );
}
