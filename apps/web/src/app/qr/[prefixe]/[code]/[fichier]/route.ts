/** Téléchargements du QR d'un lien à trois parties : « /qr/k/tkc/wa.svg » et « .png ». */
import { lireLienService } from '@/api/liens';
import { type Format, refuser, servir } from '../../../fichier';

export async function GET(
  _requete: Request,
  { params }: { params: Promise<{ prefixe: string; code: string; fichier: string }> },
): Promise<Response> {
  const { prefixe, code, fichier } = await params;
  const [, service, format] = /^([A-Za-z]{2})\.(svg|png)$/.exec(fichier) ?? [];
  if (!service || !/^[A-Za-z]$/.test(prefixe) || !/^[A-Za-z0-9-]{2,16}$/.test(code)) return refuser('introuvable');

  return servir(await lireLienService(prefixe, code, service, 'fr'), format as Format);
}
