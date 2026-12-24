import { type Envoi, envoyerMessage } from '@/api/contact';
import { CHAMPS, ETAT_CONTACT, type EtatContact } from '@/composants/ContactForm/etat';
import { accepter, type ErreurChamp, lireValeurs, refuser } from '@/composants/Form/etat';
import { choisir } from '@/i18n/dictionnaire';
import contactEn from '@/i18n/dictionnaires/contact.en';
import contactFr from '@/i18n/dictionnaires/contact.fr';
import { estLangue, type Langue, LANGUE_DEFAUT } from '@/i18n/langues';

type Messages = Record<string, string | undefined>;

/** Une erreur par champ connu, son premier code traduit, dans l'ordre du formulaire. */
function traduire(champs: Record<string, string[]>, langue: Langue): ErreurChamp[] {
  const { defaut, champs: propres } = choisir(langue, { fr: contactFr, en: contactEn }).erreurs;

  return CHAMPS.filter((champ) => Object.hasOwn(champs, champ)).map((champ) => {
    const code = champs[champ]?.[0] ?? '';
    const connu = Object.hasOwn(defaut, code) ? code : 'invalide';
    const message = (propres as Record<string, Messages>)[champ]?.[connu] ?? (defaut as Messages)[connu];
    return { champ, message: message! };
  });
}

/**
 * Relaie le formulaire à l'API sans rien juger : elle seule valide. La saisie est rendue après tout ce qui n'est pas
 * un succès, et n'entre dans aucun journal.
 */
export async function relayer(
  precedent: EtatContact,
  donnees: FormData,
  visiteur: string | null,
  client?: Parameters<typeof envoyerMessage>[2],
): Promise<EtatContact> {
  const valeurs = lireValeurs(donnees, [...CHAMPS, 'site_web', 'langue']);
  const { site_web, langue: saisie, ...conservees } = valeurs;
  const langue = estLangue(saisie!) ? saisie : LANGUE_DEFAUT;
  const resultat = await envoyerMessage(
    {
      ...(conservees as Record<(typeof CHAMPS)[number], string>),
      objet: conservees.objet as Envoi['objet'],
      accord: conservees.accord === 'on',
      langue,
      site_web,
    },
    visiteur,
    client,
  );

  if (resultat.etat === 'envoye') {
    return { ...ETAT_CONTACT, ...accepter(precedent), reference: resultat.reference, courriel: conservees.courriel! };
  }
  const erreurs = resultat.etat === 'refuse' ? traduire(resultat.champs, langue) : [];
  let blocage: EtatContact['blocage'] = null;
  if (resultat.etat === 'limite') blocage = 'limite';
  // Un refus qu'aucun champ ne porte ne se corrige pas : c'est une panne
  else if (erreurs.length === 0) blocage = 'panne';

  return { ...ETAT_CONTACT, ...refuser(precedent, erreurs, conservees), blocage };
}
