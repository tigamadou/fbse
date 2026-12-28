/** Téléchargements du QR, hors langue : « /qr/t/otk3.svg » et « .png ». */
import { lireLien } from '@/api/liens';
import { type Format, refuser, servir } from '../../fichier';

export async function GET(
  _requete: Request,
  { params }: { params: Promise<{ prefixe: string; code: string }> },
): Promise<Response> {
  // Le dernier segment est le nom du fichier : « otk3.svg »
  const { prefixe, code: fichier } = await params;
  const [, code, format] = /^([A-Za-z0-9-]{2,16})\.(svg|png)$/.exec(fichier) ?? [];
  if (!code || !/^[A-Za-z]$/.test(prefixe)) return refuser('introuvable');

  return servir(await lireLien(prefixe, code, 'fr'), format as Format);
}
