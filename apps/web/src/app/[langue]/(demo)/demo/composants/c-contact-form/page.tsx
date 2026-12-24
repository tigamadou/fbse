import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ContactForm } from '@/composants/ContactForm/ContactForm';
import { textesContactForm } from '@/composants/ContactForm/textes';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { SITE } from '@/config/site';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { envoyerLimite, envoyerPanne, envoyerSucces } from './actions';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const TITRE = 'c-contact-form';
const ACTIONS = { succes: envoyerSucces, panne: envoyerPanne, limite: envoyerLimite };

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({ langue, chemin: `/demo/composants/${TITRE}`, titre: TITRE, indexer: false });
}

/** Un seul formulaire par page, pour des identifiants uniques : `?cas=succes|panne|limite`. */
export default async function DemoContact({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { cas } = await searchParams;
  const choisi = typeof cas === 'string' && Object.hasOwn(ACTIONS, cas) ? (cas as keyof typeof ACTIONS) : 'succes';

  return (
    <PageDemo titre={TITRE} langue={langue}>
      <Exemple titre={choisi}>
        <ContactForm
          action={ACTIONS[choisi]}
          langue={langue}
          objetInitial="general"
          courrielSecours={SITE.courrielSecours}
          textes={textesContactForm(langue)}
        />
      </Exemple>
    </PageDemo>
  );
}
