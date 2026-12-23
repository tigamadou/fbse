import type { Traduction } from '@/i18n/dictionnaire';
import type formulaires from '@/i18n/dictionnaires/formulaires.fr';

type Dictionnaire = Traduction<typeof formulaires>;

/** Ce que `FormulaireDemo` affiche, et rien d'autre : ces textes partent vers le navigateur. */
export type TextesDemo = Pick<Dictionnaire, 'champ' | 'formulaire'> & {
  demo: { form: Pick<Dictionnaire['demo']['form'], 'libelles' | 'aides' | 'invite' | 'options'> };
};

/** Extrait côté serveur, d'un dictionnaire `formulaires`, les textes à passer à `FormulaireDemo`. */
export function textesDemo({ champ, formulaire, demo }: Dictionnaire): TextesDemo {
  const { libelles, aides, invite, options } = demo.form;
  return { champ, formulaire, demo: { form: { libelles, aides, invite, options } } };
}
