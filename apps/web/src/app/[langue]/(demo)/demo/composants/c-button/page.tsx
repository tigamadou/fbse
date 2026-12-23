import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/composants/Button/Button';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import demoEn from '@/i18n/dictionnaires/demo.en';
import demoFr from '@/i18n/dictionnaires/demo.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: demoFr, en: demoEn }).bouton;

  return metadonnees({ langue, chemin: '/demo/composants/c-button', titre, indexer: false });
}

const VARIANTES = ['principal', 'secondaire', 'tertiaire'] as const;
const TAILLES = [40, 44, 48] as const;

const Partage = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 10V2M5 4.5 8 1.5l3 3M3 8v6h10V8" />
  </svg>
);

export default async function DemoBouton({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, exemples, libelles } = choisir(langue, { fr: demoFr, en: demoEn }).bouton;
  const lien = localiser(langue, '/demo/composants');
  const mots = { principal: libelles.inscrire, secondaire: libelles.partager, tertiaire: libelles.calendrier };

  return (
    <PageDemo titre={titre} langue={langue}>
      {VARIANTES.map((variante) => (
        <Exemple key={variante} titre={exemples[variante]}>
          <div className="c-demo__rangee">
            {TAILLES.map((taille) => (
              <Button key={taille} variante={variante} taille={taille}>
                {mots[variante]}
              </Button>
            ))}
          </div>
        </Exemple>
      ))}
      <Exemple titre={exemples.pleineLargeur}>
        <Button taille={48} pleineLargeur>
          {libelles.inscrire}
        </Button>
      </Exemple>
      <Exemple titre={exemples.icone}>
        <div className="c-demo__rangee">
          {VARIANTES.map((variante) => (
            <Button key={variante} variante={variante} icone={<Partage />}>
              {libelles.partager}
            </Button>
          ))}
        </div>
      </Exemple>
      <Exemple titre={exemples.desactives}>
        <div className="c-demo__rangee">
          {VARIANTES.map((variante) => (
            <Button key={variante} variante={variante} disabled>
              {mots[variante]}
            </Button>
          ))}
        </div>
      </Exemple>
      <Exemple titre={exemples.enCours}>
        <div className="c-demo__rangee">
          {VARIANTES.map((variante) => (
            <Button key={variante} variante={variante} enCours>
              {libelles.envoyer}
            </Button>
          ))}
        </div>
      </Exemple>
      <Exemple titre={exemples.enLien}>
        <div className="c-demo__rangee">
          {VARIANTES.map((variante) => (
            <Button key={variante} variante={variante} href={lien}>
              {libelles.tournois}
            </Button>
          ))}
          <Button href={lien} disabled>
            {libelles.tournois}
          </Button>
        </div>
      </Exemple>
      <Exemple titre={exemples.libelleLong}>
        <div className="c-demo__rangee">
          <Button taille={40} variante="secondaire">
            {libelles.long}
          </Button>
          <Button taille={48}>{libelles.long}</Button>
        </div>
      </Exemple>
      <Exemple titre={exemples.sombre} sombre>
        <Button>{libelles.inscrire}</Button>
      </Exemple>
    </PageDemo>
  );
}
