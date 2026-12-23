/** Téléchargements du QR, hors langue : « /qr/t/otk3.svg » et « .png ». */
import { lireLien } from '@/api/liens';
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

function refuser(etat: keyof typeof REFUS): Response {
  const [status, message] = REFUS[etat];
  return new Response(message, { status, headers: { ...ENTETES, 'Content-Type': 'text/plain; charset=utf-8' } });
}

export async function GET(
  _requete: Request,
  { params }: { params: Promise<{ prefixe: string; fichier: string }> },
): Promise<Response> {
  const { prefixe, fichier } = await params;
  const [, code, extension] = /^([A-Za-z0-9-]{2,16})\.(svg|png)$/.exec(fichier) ?? [];
  if (!code || !/^[A-Za-z]$/.test(prefixe)) return refuser('introuvable');

  const lecture = await lireLien(prefixe, code, 'fr');
  if (lecture.etat !== 'ok') return refuser(lecture.etat);

  const { lien } = lecture;
  const format = extension as keyof typeof TYPES;
  const adresse = adresseComplete(lien);
  const corps = format === 'svg' ? qrSvg(adresse) : new Uint8Array(await qrPng(adresse, COTE_PNG));
  const nom = `fbse-${lien.prefixe}-${lien.code}.${format}`.toLowerCase();

  return new Response(corps, {
    headers: { ...ENTETES, 'Content-Type': TYPES[format], 'Content-Disposition': `attachment; filename="${nom}"` },
  });
}
