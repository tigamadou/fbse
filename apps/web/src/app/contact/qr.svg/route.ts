/** Téléchargement du QR de la page de contact, hors langue. */
import { adresseSite } from '@/config/site';
import { qrSvg } from '@/qr/generer';

export function GET(): Response {
  return new Response(qrSvg(`${adresseSite()}/contact`), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Content-Disposition': 'attachment; filename="fbse-contact.svg"',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
