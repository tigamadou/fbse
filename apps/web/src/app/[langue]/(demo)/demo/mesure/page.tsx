import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { textesPartage } from '@/composants/SharePanel/textes';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import formulairesEn from '@/i18n/dictionnaires/formulaires.en';
import formulairesFr from '@/i18n/dictionnaires/formulaires.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import Habillage from '../../../(site)/layout';
import { FormulaireDemo } from '../composants/c-form/FormulaireDemo';
import { textesDemo } from '../composants/c-form/textes';

type Proprietes = { params: Promise<{ langue: string }> };

const textes = (langue: Langue) =>
  choisir(langue, {
    fr: { titre: 'Mesure du poids', formulaire: 'Formulaire', partage: 'Partage' },
    en: { titre: 'Page weight', formulaire: 'Form', partage: 'Sharing' },
  });

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({ langue, chemin: '/demo/mesure', titre: textes(langue).titre, indexer: false });
}

/**
 * Page mesurée par « make poids » : l'habillage du site, un formulaire et le panneau Partager, sans API, pour peser ce
 * qu'une page courante enverra.
 */
export default async function PageMesure({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const t = textes(langue);
  const { nom, surtitre } = textesPartage(langue).demo;

  return Habillage({
    params,
    children: (
      <PageDemo titre={t.titre} langue={langue}>
        <Exemple titre={t.formulaire}>
          <FormulaireDemo
            langue={langue}
            textes={textesDemo(choisir(langue, { fr: formulairesFr, en: formulairesEn }))}
          />
        </Exemple>
        <Exemple titre={t.partage}>
          <SharePanel
            langue={langue}
            lien={{
              prefixe: 'd',
              code: 'otk3',
              adresse_courte: `${adresseSite()}/d/otk3`,
              page: '/demo/composants',
              titre: nom,
              surtitre,
              langue,
            }}
          />
        </Exemple>
      </PageDemo>
    ),
  });
}
