import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Button } from '@/composants/Button/Button';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import interactionsEn from '@/i18n/dictionnaires/interactions.en';
import interactionsFr from '@/i18n/dictionnaires/interactions.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { Demonstration } from './Demonstration';

type Proprietes = { params: Promise<{ langue: string }> };

const textes = { fr: interactionsFr, en: interactionsEn };
const paragraphes = Array.from({ length: 30 }, (_, i) => i + 1);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, textes).demo.dialogue;

  return metadonnees({ langue, chemin: '/demo/composants/c-dialog', titre, indexer: false });
}

export default async function DemoDialogue({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { fermer, demo } = choisir(langue, textes);
  const { titre, exemples, court, long, titreLong, page } = demo.dialogue;
  const lien = localiser(langue, '/demo/composants');

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={exemples.court}>
        <Demonstration textes={{ ...court, fermer }}>
          <div className="c-demo__rangee">
            <p>{court.texte}</p>
            <a href={lien}>{court.lien}</a>
            <Button pleineLargeur>{court.bouton}</Button>
          </div>
        </Demonstration>
      </Exemple>
      <Exemple titre={exemples.long}>
        <Demonstration textes={{ ...long, fermer }}>
          {paragraphes.map((n) => (
            <p key={n}>
              {n}. {long.paragraphe}
            </p>
          ))}
          <a href={lien}>{long.lien}</a>
        </Demonstration>
      </Exemple>
      <Exemple titre={exemples.titreLong}>
        <Demonstration textes={{ ...titreLong, fermer }}>
          <p>{titreLong.texte}</p>
        </Demonstration>
      </Exemple>
      {/* De quoi faire défiler la page, même sur un grand écran */}
      {paragraphes.map((n) => (
        <p key={n}>{page}</p>
      ))}
    </PageDemo>
  );
}
