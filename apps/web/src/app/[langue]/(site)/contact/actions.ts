'use server';

import { headers } from 'next/headers';
import type { EtatContact } from '@/composants/ContactForm/etat';
import { relayer } from './relayer';

/** Envoi du formulaire de contact. L'adresse du visiteur est celle que Caddy a posée sur la requête. */
export async function envoyerContact(precedent: EtatContact, donnees: FormData): Promise<EtatContact> {
  return relayer(precedent, donnees, (await headers()).get('x-forwarded-for'));
}
