import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Button } from '@/composants/Button/Button';
import { PageDemo } from '@/composants/Demo/Demo';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { Label } from '@/composants/Label/Label';
import { STATUTS, Status } from '@/composants/Status/Status';
import { choisir } from '@/i18n/dictionnaire';
import plancheEn from '@/i18n/dictionnaires/planche.en';
import plancheFr from '@/i18n/dictionnaires/planche.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './planche.scss';

type Proprietes = { params: Promise<{ langue: string }> };
type Textes = typeof plancheFr;

const CHEMIN = '/demo/composants/planche';
const textesDe = (langue: Langue): Textes => choisir(langue, { fr: plancheFr, en: plancheEn });

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({ langue, chemin: CHEMIN, titre: textesDe(langue).titre, indexer: false });
}

function Section({ id, titre, children }: { id: string; titre: string; children: ReactNode }) {
  return (
    <section className="p-planche__section" aria-labelledby={id}>
      <h2 id={id} className="p-planche__titre">
        {titre}
      </h2>
      {children}
    </section>
  );
}

const VARIANTES = ['principal', 'secondaire', 'tertiaire'] as const;
// « Survol » et « Focus » sont le bouton au repos : le test navigateur force leur pseudo-classe
const ETATS = ['repos', 'survol', 'focus', 'desactive'] as const;

function Boutons({ textes }: { textes: Textes['boutons'] }) {
  return (
    <div className="p-planche__boutons">
      <div className="p-planche__ligne p-planche__ligne--entete" aria-hidden="true">
        <span />
        {ETATS.map((etat) => (
          <span key={etat}>{textes.etats[etat]}</span>
        ))}
      </div>
      {VARIANTES.map((variante) => (
        <div key={variante} className="p-planche__ligne">
          <span className="p-planche__variante">{textes.variantes[variante].nom}</span>
          {ETATS.map((etat) => (
            <div key={etat} className="p-planche__cellule" data-etat={etat}>
              <span className="p-planche__etat">{textes.etats[etat]}</span>
              <Button variante={variante} taille={44} disabled={etat === 'desactive'}>
                {textes.variantes[variante].libelle}
              </Button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Badges({ langue, textes }: { langue: Langue; textes: Textes['boutons'] }) {
  const { jeu, departement } = textes;

  return (
    <div className="p-planche__badges">
      <div className="p-planche__rangee">
        {/* La planche ne montre pas « En cours » */}
        {STATUTS.filter((statut) => statut !== 'en-cours').map((statut) => (
          <Status key={statut} statut={statut} langue={langue} />
        ))}
      </div>
      <div className="p-planche__rangee">
        <Label type="officiel" langue={langue} />
        <Label type="communautaire" langue={langue} />
        <span className="p-planche__rangee">
          <Label type="officiel" langue={langue} dense />
          <span className="p-planche__note">{textes.dense}</span>
        </span>
      </div>
      <div className="p-planche__rangee">
        <FilterChips
          langue={langue}
          chemin={CHEMIN}
          parametres={{ jeu: jeu.valeur, departement: departement.valeur }}
          filtres={[
            { parametre: 'jeu', ...jeu },
            { parametre: 'departement', ...departement },
          ]}
        />
        <span className="p-planche__aide">{textes.puces}</span>
      </div>
    </div>
  );
}

/** Les sections 05 à 09 de la planche « Design System », avec les vrais composants et des données fictives. */
export default async function Planche({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <div className="p-planche" data-planche>
        <Section id="boutons" titre={textes.boutons.titre}>
          <div className="p-planche__duo">
            <Boutons textes={textes.boutons} />
            <Badges langue={langue} textes={textes.boutons} />
          </div>
        </Section>
      </div>
    </PageDemo>
  );
}
