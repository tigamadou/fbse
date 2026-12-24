import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { type Bureau, lireBureau } from '@/api/bureau';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { MemberCard } from '@/composants/MemberCard/MemberCard';
import { OrgChart } from '@/composants/OrgChart/OrgChart';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import bureauEn from '@/i18n/dictionnaires/bureau.en';
import bureauFr from '@/i18n/dictionnaires/bureau.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './bureau.scss';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/federation/bureau';
const textesDe = (langue: Langue) => choisir(langue, { fr: bureauFr, en: bureauEn });

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue);

  return metadonnees({ langue, chemin: CHEMIN, titre, description });
}

function Commission({ commission, langue }: { commission: Bureau['commissions'][number]; langue: Langue }): ReactNode {
  const textes = textesDe(langue);
  const { nom, description, presidence, membres } = commission;
  // Texte non traduit : marqué pour les lecteurs d'écran
  const lang = commission.langue === langue ? undefined : commission.langue;

  return (
    <li className="p-bureau__commission">
      <h3 className="p-bureau__nom" lang={lang}>
        {nom}
      </h3>
      {description && (
        <p className="p-bureau__description" lang={lang}>
          {description}
        </p>
      )}
      {(presidence || membres > 0) && (
        <p className="p-bureau__pied">
          {presidence && (
            <>
              <span className="p-bureau__presidence">{textes.presidence}</span> <strong>{presidence}</strong>
            </>
          )}
          {presidence && membres > 0 && ' · '}
          {membres > 0 && textes.membres(membres)}
        </p>
      )}
    </li>
  );
}

/** La couleur seule ne dit rien : une ligue en création l'écrit toujours. */
function etatLigue({ etat, responsable, role }: Bureau['ligues'][number], langue: Langue): string {
  const { ligues } = textesDe(langue);
  const enCreation = etat === 'en-creation';
  if (!responsable) return enCreation ? ligues.enCreation : ligues.active;
  const nom = role === 'correspondant' ? ligues.correspondant(responsable) : responsable;
  return enCreation ? `${ligues.enCreationCourt} · ${nom}` : nom;
}

/** Organigramme, bureau, commissions et ligues : seul ce qui existe est montré. */
function Organisation({ bureau, langue }: { bureau: Bureau; langue: Langue }): ReactNode {
  const textes = textesDe(langue);
  const { mandat, membres, commissions, ligues } = bureau;
  // Une seule mention par page ; seul le français sert de repli
  const nonTraduit = [...membres, ...commissions].some((element) => element.langue !== langue);

  return (
    <>
      {nonTraduit && <LangNotice langue={langue} langueServie="fr" />}
      <section className="p-bureau__organigramme">
        <h2 className="u-sr-only">{textes.organigramme}</h2>
        <OrgChart
          membres={membres.length}
          mandat={mandat}
          commissions={commissions}
          departements={ligues.length}
          langue={langue}
        />
      </section>
      {(membres.length > 0 || commissions.length > 0 || ligues.length > 0) && (
        <div className="p-bureau__corps">
          {membres.length > 0 && (
            <section className="p-bureau__membres">
              <h2 className="p-bureau__titre-section">{textes.bureau}</h2>
              <ul role="list" className="p-bureau__liste-membres">
                {membres.map((membre, rang) => (
                  <li key={rang}>
                    <MemberCard membre={membre} langue={langue} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {commissions.length > 0 && (
            <section className="p-bureau__commissions">
              <h2 className="p-bureau__titre-section">{textes.commissions}</h2>
              <ul role="list" className="p-bureau__liste-commissions">
                {commissions.map((commission) => (
                  <Commission key={commission.nom} commission={commission} langue={langue} />
                ))}
              </ul>
            </section>
          )}
          {ligues.length > 0 && (
            <section className="p-bureau__ligues">
              <h2 className="p-bureau__titre-section">{textes.ligues.titre}</h2>
              <ul role="list" className="p-bureau__liste-ligues">
                {ligues.map((ligue) => (
                  <li key={ligue.departement} className="p-bureau__ligue">
                    <span className="p-bureau__departement">{ligue.departement}</span>
                    <span
                      className={
                        ligue.etat === 'en-creation' ? 'p-bureau__etat p-bureau__etat--en-creation' : 'p-bureau__etat'
                      }
                    >
                      {etatLigue(ligue, langue)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}

export default async function PageBureau({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const lecture = await lireBureau(langue);

  return (
    <main className="p-bureau">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane}
          etapes={[
            { libelle: textes.federation, href: adresseDisponible('federation', langue) },
            { libelle: textes.titre },
          ]}
        />
        <h1 className="p-bureau__titre">{textes.titre}</h1>
        {lecture.etat === 'ok' ? (
          <Organisation bureau={lecture.bureau} langue={langue} />
        ) : (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={{}}
              titre={textes.panne.titre}
              explication={textes.panne.explication}
            />
          </>
        )}
      </div>
    </main>
  );
}
