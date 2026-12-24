import { choisir, type Traduction } from '@/i18n/dictionnaire';
import contactEn from '@/i18n/dictionnaires/contact.en';
import contactFr from '@/i18n/dictionnaires/contact.fr';
import formulairesEn from '@/i18n/dictionnaires/formulaires.en';
import formulairesFr from '@/i18n/dictionnaires/formulaires.fr';
import type { Langue } from '@/i18n/langues';

/** Ce que `ContactForm` affiche, en chaînes seules : ces textes partent vers le navigateur. */
export type TextesContactForm = Traduction<typeof contactFr>['formulaire'] & {
  champ: { obligatoire: string; facultatif: string };
  titreResume: string;
};

/** À appeler côté serveur : les dictionnaires ne suivent pas dans le navigateur. */
export function textesContactForm(langue: Langue): TextesContactForm {
  const { champ, formulaire } = choisir(langue, { fr: formulairesFr, en: formulairesEn });

  return {
    ...choisir(langue, { fr: contactFr, en: contactEn }).formulaire,
    champ,
    titreResume: formulaire.titreResume,
  };
}
