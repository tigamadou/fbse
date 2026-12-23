import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { lireLien } from '@/api/liens';
import { Qr } from '@/composants/Qr/Qr';
import { adresseComplete, cheminQr, sansSchema } from '@/composants/SharePanel/adresses';
import { textesDuPrefixe, textesPartage } from '@/composants/SharePanel/textes';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './qr-plein-ecran.scss';

type Proprietes = { params: Promise<{ langue: string; prefixe: string; code: string }> };

// Métadonnées et page lisent le même lien : un seul appel à l'API
const lire = cache(lireLien);

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue, prefixe, code } = await params;
  if (!estLangue(langue)) notFound();
  const lecture = await lire(prefixe, code, langue);

  if (lecture.etat !== 'ok') {
    return { title: textesPartage(langue).general.titre, robots: { index: false, follow: false } };
  }
  const { lien } = lecture;
  return metadonnees({ langue, chemin: cheminQr(lien), titre: lien.titre, indexer: false });
}

/** QR plein écran, à montrer ou à afficher sur un second écran. */
export default async function PageQr({ params }: Proprietes) {
  const { langue, prefixe, code } = await params;
  if (!estLangue(langue)) notFound();
  const t = textesPartage(langue);
  const lecture = await lire(prefixe, code, langue);

  if (lecture.etat === 'indisponible') {
    return (
      <main className="p-qr">
        <h1 className="p-qr__message">{t.indisponible}</h1>
        <a className="p-qr__reessayer" href={localiser(langue, cheminQr({ prefixe, code }))}>
          {t.reessayer}
        </a>
      </main>
    );
  }
  // Une page Next ne répond pas 410 : le lien court donne le bon statut et la bonne page
  if (lecture.etat !== 'ok') redirect(`/${encodeURIComponent(prefixe)}/${encodeURIComponent(code)}`);

  const { lien } = lecture;
  const adresse = adresseComplete(lien);
  const affichage = sansSchema(adresse);
  const contenu = (texte: string) => (lien.langue === langue ? texte : <span lang={lien.langue}>{texte}</span>);

  return (
    <main className="p-qr">
      <a className="p-qr__fermer" href={localiser(langue, lien.page)} aria-label={t.fermer}>
        <span aria-hidden="true">×</span>
      </a>
      <div className="p-qr__corps">
        {lien.surtitre && <p className="p-qr__surtitre">{contenu(lien.surtitre)}</p>}
        <h1 className="p-qr__titre">{contenu(lien.titre)}</h1>
        <div className="p-qr__code">
          <Qr adresse={adresse} taille={320} nom={t.nomQr(affichage)} />
        </div>
        <p className="p-qr__invitation">{textesDuPrefixe(t, lien.prefixe).invitation}</p>
        <p className="p-qr__lien">{affichage}</p>
      </div>
      <p className="p-qr__sigle">FBSE</p>
    </main>
  );
}
