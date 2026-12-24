import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Accordion } from '@/composants/Accordion/Accordion';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import contactEn from '@/i18n/dictionnaires/contact.en';
import contactFr from '@/i18n/dictionnaires/contact.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';

type Proprietes = { params: Promise<{ langue: string }> };

const textesDe = (langue: Langue) => choisir(langue, { fr: contactFr, en: contactEn }).demo.accordeon;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({
    langue,
    chemin: '/demo/composants/c-accordion',
    titre: textesDe(langue).titre,
    indexer: false,
  });
}

export default async function DemoAccordeon({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, questions, long, elements, elementLong } = textesDe(langue);

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={questions}>
        <Accordion nom="demo-questions" elements={elements} />
      </Exemple>
      <Exemple titre={long}>
        <Accordion nom="demo-long" elements={[elementLong]} />
      </Exemple>
    </PageDemo>
  );
}
