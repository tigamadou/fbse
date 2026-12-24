'use server';

import { notFound } from 'next/navigation';
import createClient from 'openapi-fetch';
import { relayer } from '@/app/[langue]/(site)/contact/relayer';
import type { paths } from '@/api/schema';
import { ETAT_CONTACT, type EtatContact } from '@/composants/ContactForm/etat';
import { accepter } from '@/composants/Form/etat';
import { estProduction } from '@/config/site';

/** La porte du proxy ne juge que l'adresse : une action se poste aussi ailleurs que sur /demo. */
function refuserEnProduction(): void {
  if (estProduction()) notFound();
}

/** Référence fictive : rien n'est envoyé ni enregistré. */
export async function envoyerSucces(precedent: EtatContact, donnees: FormData): Promise<EtatContact> {
  refuserEnProduction();
  const courriel = String(donnees.get('courriel') ?? '');

  return { ...ETAT_CONTACT, ...accepter(precedent), reference: 'FBSE-2612-DEMO00', courriel };
}

/** Le vrai relais devant une connexion refusée : rien n'écoute sur ce port, l'API n'est pas arrêtée. */
export async function envoyerPanne(precedent: EtatContact, donnees: FormData): Promise<EtatContact> {
  refuserEnProduction();

  return relayer(precedent, donnees, null, createClient<paths>({ baseUrl: 'http://127.0.0.1:2' }));
}

/** Le vrai relais devant une réponse 429. */
export async function envoyerLimite(precedent: EtatContact, donnees: FormData): Promise<EtatContact> {
  refuserEnProduction();
  const fetch = async () => new Response(null, { status: 429 });

  return relayer(precedent, donnees, null, createClient<paths>({ baseUrl: 'http://limite', fetch }));
}
