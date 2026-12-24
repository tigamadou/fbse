import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { lirePresentation, type Presentation } from '@/api/presentation';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { cleDepartement, Departements } from '@/composants/Departements/Departements';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { Timeline } from '@/composants/Timeline/Timeline';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import federationEn from '@/i18n/dictionnaires/federation.en';
import federationFr from '@/i18n/dictionnaires/federation.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './federation.scss';

type Proprietes = { params: Promise<{ langue: string }> };

// Rendue à chaque visite : les listes suivent la saisie
export const dynamic = 'force-dynamic';

const textesDe = (langue: Langue) => choisir(langue, { fr: federationFr, en: federationEn });

// Sans appel à l'API : le titre reste là en panne, et la page indexable
export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { nom, mission } = textesDe(langue);

  return metadonnees({ langue, chemin: '/federation', titre: nom, description: mission.phrase });
}

const ORDRE_CHIFFRES = ['joueurs', 'teams', 'tournois', 'departements', 'lieux'] as const;

/** Les chiffres à écrire, dans l'ordre : un chiffre absent ou nul est omis. */
function chiffresAffiches(chiffres: Presentation['chiffres'], langue: Langue) {
  return ORDRE_CHIFFRES.flatMap((cle) => {
    const valeur = chiffres.find((chiffre) => chiffre.cle === cle)?.valeur;
    if (!valeur) return [];
    const ecrit = formaterNombre(valeur, langue);
    return [{ cle, valeur: cle === 'departements' ? `${ecrit} / 12` : ecrit }];
  });
}

/** Départements dotés d'une ligue, et parmi eux ceux dont la ligue est active. */
function compter(ligues: Presentation['ligues']) {
  const connues = ligues.filter((ligue) => cleDepartement(ligue.departement));
  return { couverts: connues.length, actives: connues.filter((ligue) => ligue.etat === 'active').length };
}

export default async function Federation({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const lecture = await lirePresentation(langue);
  const { dates, chiffres, ligues } =
    lecture.etat === 'ok' ? lecture.presentation : { dates: [], chiffres: [], ligues: [] };
  const affiches = chiffresAffiches(chiffres, langue);
  const { couverts, actives } = compter(ligues);
  const { liens } = textes;
  const rubrique = [
    { libelle: liens.bureau, href: adresseDisponible('bureau', langue) },
    { libelle: liens.textes, href: adresseDisponible('textes', langue) },
    { libelle: liens.affiliation, href: '#affiliation' },
    { libelle: liens.selections, href: adresseDisponible('selections', langue) },
    { libelle: liens.partenaires, href: adresseDisponible('partenaires', langue) },
    { libelle: liens.contact, href: adresseDisponible('contact', langue) },
  ];

  return (
    <main className="p-federation">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane}
          etapes={[{ libelle: textes.accueil, href: localiser(langue, '/') }, { libelle: textes.nom }]}
        />
      </div>

      <header className="p-federation__entete">
        <div className="l-container">
          <p className="p-federation__sigle">FBSE</p>
          <h1 className="p-federation__titre">{textes.titre}</h1>
          <p className="p-federation__sous-titre">
            <span className="p-federation__sous-titre-debut">{textes.sousTitre.debut}</span>
            <span className="p-federation__sous-titre-suite">{textes.sousTitre.suite}</span>
          </p>
        </div>
      </header>

      <section className="p-federation__section l-container">
        <div className="p-federation__colonnes">
          <h2 className="p-federation__intertitre">{textes.mission.titre}</h2>
          <div className="p-federation__corps">
            <p className="p-federation__phrase">{textes.mission.phrase}</p>
            <p className="p-federation__texte">{textes.mission.texte}</p>
            <figure className="p-federation__citation">
              <blockquote>{textes.mission.citation}</blockquote>
              <figcaption>— {textes.mission.auteur}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {dates.length > 0 && (
        <section className="p-federation__section l-container">
          <div className="p-federation__colonnes">
            <h2 className="p-federation__intertitre">{textes.dates}</h2>
            <div className="p-federation__corps">
              {/* Une seule mention ; la frise marque les textes concernés */}
              {dates.some((date) => date.langue !== langue) && <LangNotice langue={langue} langueServie="fr" />}
              <Timeline dates={dates} langue={langue} />
            </div>
          </div>
        </section>
      )}

      {affiches.length > 0 && (
        <section className="p-federation__chiffres">
          <div className="l-container">
            <h2 className="u-sr-only">{textes.chiffres.titre}</h2>
            <dl className="p-federation__liste-chiffres">
              {affiches.map(({ cle, valeur }) => (
                <div key={cle} className="p-federation__chiffre">
                  <dt className="p-federation__libelle">{textes.chiffres.libelles[cle]}</dt>
                  <dd className="p-federation__valeur">{valeur}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section id="affiliation" className="p-federation__section p-federation__affiliation l-container">
        <div className="p-federation__encadre">
          <h2 className="p-federation__intertitre">{textes.affiliation.titre}</h2>
          <ul role="list" className="p-federation__noms">
            <li>{textes.affiliation.noms.mondiale}</li>
            <li>{textes.affiliation.noms.africaine}</li>
          </ul>
          <p className="p-federation__texte">{textes.affiliation.texte}</p>
        </div>
        <div className="p-federation__encadre">
          <h2 className="p-federation__intertitre">{textes.tutelle.titre}</h2>
          <ul role="list" className="p-federation__noms">
            <li>{textes.tutelle.nom}</li>
          </ul>
          <p className="p-federation__texte">{textes.tutelle.texte}</p>
        </div>
      </section>

      {ligues.length > 0 && (
        <section className="p-federation__section l-container">
          <Departements ligues={ligues} langue={langue}>
            <h2 className="p-federation__intertitre">{textes.implantation.titre}</h2>
            <p className="p-federation__phrase p-federation__phrase--implantation">
              {textes.implantation.phrase(couverts, actives)}
            </p>
          </Departements>
        </section>
      )}

      <nav className="p-federation__section p-federation__rubrique l-container" aria-label={liens.rubrique}>
        <ul role="list" className="p-federation__liens">
          {rubrique.map(
            ({ libelle, href }) =>
              href && (
                <li key={libelle}>
                  <a className="p-federation__lien" href={href}>
                    {libelle}
                    <span aria-hidden="true">→</span>
                  </a>
                </li>
              ),
          )}
        </ul>
      </nav>
    </main>
  );
}
