/** Rendu et métadonnées communs aux pages de QR plein écran, à deux et à trois parties. */
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { LectureLien } from '@/api/liens';
import { Qr } from '@/composants/Qr/Qr';
import { adresseComplete, cheminQr, sansSchema } from '@/composants/SharePanel/adresses';
import { textesDuPrefixe, textesPartage } from '@/composants/SharePanel/textes';
import { type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './[prefixe]/[code]/qr-plein-ecran.scss';

/** Les segments demandés ; le service seulement pour un lien à trois parties. */
type Demande = { prefixe: string; code: string; service?: string };

export function metadonneesQr(langue: Langue, lecture: LectureLien): Metadata {
  if (lecture.etat !== 'ok') {
    return { title: textesPartage(langue).general.titre, robots: { index: false, follow: false } };
  }
  const { lien } = lecture;
  return metadonnees({ langue, chemin: cheminQr(lien), titre: lien.titre, indexer: false });
}

/** QR plein écran, à montrer ou à afficher sur un second écran. */
export function PleinEcran({ langue, demande, lecture }: { langue: Langue; demande: Demande; lecture: LectureLien }) {
  const t = textesPartage(langue);
  const { prefixe, code, service } = demande;

  if (lecture.etat === 'indisponible') {
    const chemin = cheminQr({ prefixe, code, service: service ? { cle: service } : undefined });
    return (
      <main className="p-qr">
        <h1 className="p-qr__message">{t.indisponible}</h1>
        <a className="p-qr__reessayer" href={localiser(langue, chemin)}>
          {t.reessayer}
        </a>
      </main>
    );
  }
  // Une page Next ne répond pas 410 : le lien court donne le bon statut et la bonne page
  if (lecture.etat !== 'ok') {
    const segments = [prefixe, code, ...(service ? [service] : [])];
    redirect(`/${segments.map(encodeURIComponent).join('/')}`);
  }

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
        <p className="p-qr__invitation">
          {lien.service ? t.invitationService : textesDuPrefixe(t, lien.prefixe).invitation}
        </p>
        <p className="p-qr__lien">{affichage}</p>
      </div>
      <p className="p-qr__sigle">FBSE</p>
    </main>
  );
}
