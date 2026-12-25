import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Blocage } from '@/composants/Form/Blocage';
import { ResumeErreurs } from '@/composants/Form/ResumeErreurs';
import { Succes } from '@/composants/Form/Succes';
import { choisir } from '@/i18n/dictionnaire';
import formulairesEn from '@/i18n/dictionnaires/formulaires.en';
import formulairesFr from '@/i18n/dictionnaires/formulaires.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { FormulaireDemo } from './FormulaireDemo';
import { textesDemo } from './textes';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: formulairesFr, en: formulairesEn }).demo.form;

  return metadonnees({ langue, chemin: '/demo/composants/c-form', titre, indexer: false });
}

export default async function DemoFormulaire({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr: formulairesFr, en: formulairesEn });
  const { titre, exemples, long } = textes.demo.form;
  const { titreResume, titreSucces, titrePanne, panne } = textes.formulaire;

  return (
    <PageDemo titre={titre} langue={langue}>
      <Exemple titre={exemples.formulaire}>
        <FormulaireDemo langue={langue} textes={textesDemo(textes)} />
      </Exemple>
      <Exemple titre={exemples.resume}>
        <ResumeErreurs
          titre={titreResume}
          erreurs={[
            { champ: 'email', message: textes.erreurs.email },
            { champ: 'piece', message: long.erreur },
          ]}
        />
      </Exemple>
      <Exemple titre={exemples.panne}>
        <Blocage titre={titrePanne}>
          <p>{panne}</p>
        </Blocage>
      </Exemple>
      <Exemple titre={exemples.succes}>
        <Succes titre={titreSucces}>
          <p>{long.succes}</p>
        </Succes>
      </Exemple>
    </PageDemo>
  );
}
