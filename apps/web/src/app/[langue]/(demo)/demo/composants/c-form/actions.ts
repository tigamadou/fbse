'use server';

import { notFound } from 'next/navigation';
import { accepter, type EtatFormulaire, lireValeurs, refuser } from '@/composants/Form/etat';
import { estProduction } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import formulairesEn from '@/i18n/dictionnaires/formulaires.en';
import formulairesFr from '@/i18n/dictionnaires/formulaires.fr';
import { estLangue, LANGUE_DEFAUT } from '@/i18n/langues';
import { CONSERVABLES, valider } from './validation';

/** Valide et répond, sans rien enregistrer, transmettre ni journaliser. */
export async function envoyerDemo(precedent: EtatFormulaire, donnees: FormData): Promise<EtatFormulaire> {
  // La porte du proxy ne juge que l'adresse : une action se poste aussi ailleurs que sur /demo
  if (estProduction()) notFound();

  const saisie = String(donnees.get('langue'));
  const langue = estLangue(saisie) ? saisie : LANGUE_DEFAUT;
  const erreurs = valider(donnees, choisir(langue, { fr: formulairesFr, en: formulairesEn }).erreurs);

  if (erreurs.length === 0) return accepter(precedent);
  return refuser(precedent, erreurs, lireValeurs(donnees, CONSERVABLES));
}
