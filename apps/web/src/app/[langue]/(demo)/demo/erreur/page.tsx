import { notFound } from 'next/navigation';
import { estLangue } from '@/i18n/langues';

// Rendue à la requête : l'erreur ne doit pas casser la compilation
export const dynamic = 'force-dynamic';

/**
 * Lève une erreur à l'affichage, pour voir la page d'erreur du site au navigateur. Fermée en production par la porte
 * de `/demo…` ; absente de la liste des composants, qui n'en est pas un.
 */
export default async function DemoErreur({ params }: { params: Promise<{ langue: string }> }): Promise<never> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  // Ce message ne doit jamais s'afficher : le test navigateur le cherche
  throw new Error('SECRET-DE-DEMONSTRATION');
}
