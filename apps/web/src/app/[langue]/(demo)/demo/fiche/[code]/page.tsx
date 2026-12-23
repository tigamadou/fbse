import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { lireLien } from '@/api/liens';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { choisir } from '@/i18n/dictionnaire';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import Habillage from '../../../../(site)/layout';

type Proprietes = { params: Promise<{ langue: string; code: string }> };

const titre = (langue: Langue) => choisir(langue, { fr: 'Fiche de démonstration', en: 'Demonstration record' });

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue, code } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({ langue, chemin: `/demo/fiche/${code}`, titre: titre(langue), indexer: false });
}

/**
 * Fiche témoin, sur les liens `d` : le proxy a déjà répondu 404, 410 ou 503 pour un contenu qui n'est pas là, la page
 * ne traite que le contenu présent.
 */
export default async function FicheDemo({ params }: Proprietes) {
  const { langue, code } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lireLien('d', code, langue);
  // Course rare : le contenu a disparu entre la lecture de l'état par le proxy et celle de la page
  if (lecture.etat !== 'ok') notFound();
  const { surtitre, titre: nom } = lecture.lien;

  return Habillage({
    params,
    children: (
      <PageDemo titre={titre(langue)} langue={langue}>
        <Exemple titre={surtitre}>
          <p>{nom}</p>
        </Exemple>
      </PageDemo>
    ),
  });
}
