import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { lireLien } from '@/api/liens';
import { ShareCard } from '@/composants/ShareCard/ShareCard';
import { textesDuPrefixe, textesPartage } from '@/composants/SharePanel/textes';
import { TournamentInfo } from '@/composants/TournamentInfo/TournamentInfo';
import { aUnReglement, TournamentRules } from '@/composants/TournamentRules/TournamentRules';
import { TournamentSteps } from '@/composants/TournamentSteps/TournamentSteps';
import { adresseDisponible } from '@/config/disponibilite';
import { adresseSite } from '@/config/site';
import { type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { Cadre, demander, Panne, textesDe } from './Cadre';
import { evenementStructure, jsonDansPage } from './evenement';

export const dynamic = 'force-dynamic';

type Proprietes = { params: Promise<{ langue: string; slug: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue, tournoi } = await demander(params);
  const t = textesDe(langue);
  // En panne, un titre quand même : la balise « noindex » vient de la page
  if (!tournoi) return { title: t.panne.indisponible };

  const { slug, nom, presentation, image } = tournoi;
  return metadonnees({
    langue,
    chemin: `/tournois/${slug}`,
    titre: t.titrePage(nom),
    description: presentation || t.description(nom),
    partage: { image: image?.partage ?? null, description: nom, langueContenu: tournoi.langue },
  });
}

/** Les adresses absolues de l'événement structuré. */
function adressesDe({ slug, image, organisateur }: FicheTournoi, langue: Langue) {
  const site = adresseSite();
  const absolue = (adresse: string) => new URL(adresse, site).href;
  const communaute = organisateur?.slug ? adresseDisponible('communautes', langue, organisateur.slug) : undefined;

  return {
    page: absolue(localiser(langue, `/tournois/${slug}`)),
    site,
    image: image ? absolue(image.partage) : undefined,
    organisateur: communaute && absolue(communaute),
  };
}

/** Un bloc de la page : son titre et son contenu. La page n'en écrit aucun sans contenu. */
function Bloc({ nom, titre, children }: { nom: string; titre: string; children: ReactNode }): ReactNode {
  return (
    <section className={`p-tournoi__${nom}`}>
      <h2 className="p-tournoi__titre">{titre}</h2>
      {children}
    </section>
  );
}

export default async function PageTournoi({ params }: Proprietes) {
  const { langue, slug, tournoi } = await demander(params);
  if (!tournoi) return <Panne langue={langue} chemin={`/tournois/${slug}`} />;

  const t = textesDe(langue);
  const { presentation, deroule, reglement, organisateur } = tournoi;
  const lecture = await lireLien(tournoi.lien.prefixe, tournoi.lien.code, langue);
  const lien = lecture.etat === 'ok' ? lecture.lien : null;
  // La langue des textes saisis, quand ce n'est pas celle de la page
  const lang = tournoi.langue === langue ? undefined : tournoi.langue;
  // Communauté non publiée (nom vide) : ni bloc, ni attribution à la FBSE
  const nomOrganisateur = organisateur === null ? 'FBSE' : organisateur.nom;
  const adresseOrganisateur = organisateur?.slug
    ? adresseDisponible('communautes', langue, organisateur.slug)
    : undefined;
  const contact = adresseDisponible('contact', langue);
  const cote = Boolean(lien || nomOrganisateur);

  return (
    <Cadre tournoi={tournoi} langue={langue} lien={lien} courant="presentation">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonDansPage(evenementStructure(tournoi, adressesDe(tournoi, langue))),
        }}
      />
      <div className={`l-container p-tournoi__blocs${cote ? '' : ' p-tournoi__blocs--une'}`}>
        <div className="p-tournoi__principal">
          {presentation && (
            <Bloc nom="presentation" titre={t.blocs.presentation}>
              <p className="p-tournoi__texte" lang={lang}>
                {presentation}
              </p>
            </Bloc>
          )}
          {deroule.length > 0 && (
            <Bloc nom="deroule" titre={t.blocs.deroule}>
              <TournamentSteps etapes={deroule} lang={lang} />
            </Bloc>
          )}
          {aUnReglement(reglement) && (
            <Bloc nom="reglement" titre={t.blocs.reglement}>
              <TournamentRules reglement={reglement} langue={langue} lang={lang} />
            </Bloc>
          )}
          <Bloc nom="informations" titre={t.blocs.informations}>
            <TournamentInfo tournoi={tournoi} langue={langue} />
          </Bloc>
        </div>
        {cote && (
          <div className="p-tournoi__cote">
            {lien && (
              <Bloc nom="partage" titre={textesDuPrefixe(textesPartage(langue), lien.prefixe).titre}>
                <ShareCard lien={lien} langue={langue} />
              </Bloc>
            )}
            {nomOrganisateur && (
              <Bloc nom="organisateur" titre={t.entete.organisateur}>
                <p className="p-tournoi__nom">
                  {adresseOrganisateur ? (
                    <a href={adresseOrganisateur} lang={lang}>
                      {nomOrganisateur}
                    </a>
                  ) : organisateur ? (
                    <span lang={lang}>{nomOrganisateur}</span>
                  ) : (
                    nomOrganisateur
                  )}
                </p>
                {contact && (
                  <a className="p-tournoi__contact" href={contact}>
                    {t.contacter}
                  </a>
                )}
              </Bloc>
            )}
          </div>
        )}
      </div>
    </Cadre>
  );
}
