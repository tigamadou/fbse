import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Qr } from '@/composants/Qr/Qr';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import qrEn from '@/i18n/dictionnaires/qr.en';
import qrFr from '@/i18n/dictionnaires/qr.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './demo-qr.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: qrFr, en: qrEn });

  return metadonnees({ langue, chemin: '/demo/composants/c-qr', titre, indexer: false });
}

const EXEMPLES = [
  { repere: '120', cle: 'minimum', taille: 120, code: 'otk3' },
  { repere: '200', cle: 'moyen', taille: 200, code: 'otk3' },
  { repere: '240', cle: 'grand', taille: 240, code: 'otk3' },
  { repere: 'sombre', cle: 'sombre', taille: 240, code: 'otk3' },
  // Le code le plus long, donc le QR le plus dense
  { repere: 'long', cle: 'long', taille: 240, code: 'abcdefghij-12345' },
] as const;

export default async function DemoQr({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, exemples, nom } = choisir(langue, { fr: qrFr, en: qrEn });

  return (
    <PageDemo titre={titre} langue={langue}>
      {EXEMPLES.map(({ repere, cle, taille, code }) => {
        const adresse = `${adresseSite()}/d/${code}`;
        const court = adresse.replace(/^https?:\/\//, '');

        return (
          <Exemple key={repere} titre={exemples[cle]} sombre={repere === 'sombre'}>
            <div data-exemple={repere}>
              <Qr adresse={adresse} taille={taille} nom={nom.replace('{adresse}', court)} />
              <p className="p-demo-qr__lien">{court}</p>
            </div>
          </Exemple>
        );
      })}
    </PageDemo>
  );
}
