/** Réponses communes aux téléchargements du QR, à deux et à trois parties. */
import type { LectureLien } from '@/api/liens';
import { adresseComplete } from '@/composants/SharePanel/adresses';
import { qrPng, qrSvg } from '@/qr/generer';

/** Côté du PNG, en pixels. */
const COTE_PNG = 1024;

const TYPES = { svg: 'image/svg+xml; charset=utf-8', png: 'image/png' } as const;

const ENTETES = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

const REFUS = {
  introuvable: [404, 'Introuvable'],
  supprime: [410, "Ce contenu n'existe plus"],
  indisponible: [503, 'Momentanément indisponible'],
} as const;

export type Format = keyof typeof TYPES;

export function refuser(etat: keyof typeof REFUS): Response {
  const [status, message] = REFUS[etat];
  return new Response(message, { status, headers: { ...ENTETES, 'Content-Type': 'text/plain; charset=utf-8' } });
}

/** Le refus ou le fichier ; son nom est tiré du lien lu, pas de l'adresse demandée. */
export async function servir(lecture: LectureLien, format: Format): Promise<Response> {
  if (lecture.etat !== 'ok') return refuser(lecture.etat);

  const { lien } = lecture;
  const adresse = adresseComplete(lien);
  const corps = format === 'svg' ? qrSvg(adresse) : new Uint8Array(await qrPng(adresse, COTE_PNG));
  const parties = ['fbse', lien.prefixe, lien.code, ...(lien.service ? [lien.service.cle] : [])];
  const nom = `${parties.join('-')}.${format}`.toLowerCase();

  return new Response(corps, {
    headers: { ...ENTETES, 'Content-Type': TYPES[format], 'Content-Disposition': `attachment; filename="${nom}"` },
  });
}
