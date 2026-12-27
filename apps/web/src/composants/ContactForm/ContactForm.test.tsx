// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { notFound } from 'next/navigation';
import { Component, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { accepter, refuser } from '@/composants/Form/etat';
import { ContactForm } from './ContactForm';
import { ETAT_CONTACT, type EtatContact, type Objet, OBJETS } from './etat';
import { textesContactForm } from './textes';

afterEach(cleanup);

type Action = (precedent: EtatContact, donnees: FormData) => Promise<EtatContact>;

const SECOURS = 'secours@example.org';
const textes = textesContactForm('fr');
const SAISIE = {
  objet: 'presse',
  media: 'La Nation',
  page_concernee: '',
  nom: 'Afi',
  courriel: 'afi@example.org',
  message: 'Un message assez long pour passer.',
  accord: 'on',
};

const succes: Action = async (precedent) => ({
  ...ETAT_CONTACT,
  ...accepter(precedent),
  reference: 'FBSE-2612-K7M3PQ',
  courriel: 'afi@example.org',
});
const bloque =
  (blocage: 'panne' | 'limite'): Action =>
  async (precedent) => ({ ...ETAT_CONTACT, ...refuser(precedent, [], SAISIE), blocage });
const refus: Action = async (precedent) => ({
  ...ETAT_CONTACT,
  ...refuser(precedent, [{ champ: 'nom', message: 'Indiquez votre nom' }], SAISIE),
});

const reponses: Promise<EtatContact>[] = [];

function formulaire(
  action: Action,
  autres: { objet?: Objet; confidentialite?: string; langue?: 'fr' | 'en'; pageInitiale?: string } = {},
) {
  const suivie: Action = (precedent, donnees) => {
    const reponse = action(precedent, donnees);
    reponses.push(reponse);
    return reponse;
  };
  return (
    <ContactForm
      action={suivie}
      langue={autres.langue ?? 'fr'}
      objetInitial={autres.objet ?? 'general'}
      courrielSecours={SECOURS}
      confidentialite={autres.confidentialite}
      pageInitiale={autres.pageInitiale}
      textes={textesContactForm(autres.langue ?? 'fr')}
    />
  );
}

const champ = <T extends HTMLElement = HTMLInputElement>(nom: string) => document.getElementById(`champ-${nom}`) as T;
const champs = () => document.querySelector('[data-objet]')!;
const envoyer = () =>
  act(async () => {
    fireEvent.submit(document.querySelector('form')!);
    // Un appel rejeté est l'affaire du composant, pas de l'attente
    await reponses.at(-1)?.catch(() => {});
  });

test('affiche les sept objets et préremplit objetInitial', () => {
  render(formulaire(succes, { objet: 'partenariat' }));

  const liste = champ<HTMLSelectElement>('objet');
  expect([...liste.options].map((o) => o.value)).toEqual([...OBJETS]);
  expect([...liste.options].map((o) => o.textContent)).toEqual(OBJETS.map((objet) => textes.objets[objet]));
  expect(liste.value).toBe('partenariat');
  expect(champs().getAttribute('data-objet')).toBe('partenariat');
});

test.each([
  ['fr', 'Référencer une communauté ou un lieu'],
  ['en', 'List a community or venue'],
] as const)('propose le référencement dans les deux langues (%s)', (langue, libelle) => {
  render(formulaire(succes, { langue, objet: 'referencement' }));

  const choisie = champ<HTMLSelectElement>('objet').selectedOptions[0]!;
  expect([choisie.value, choisie.textContent]).toEqual(['referencement', libelle]);
  expect(champs().getAttribute('data-objet')).toBe('referencement');
});

test('reflète l’objet choisi dans data-objet', () => {
  render(formulaire(succes));

  fireEvent.change(champ('objet'), { target: { value: 'signalement' } });
  expect(champs().getAttribute('data-objet')).toBe('signalement');

  // Une frappe ailleurs ne le change pas
  fireEvent.change(champ('nom'), { target: { value: 'Afi' } });
  expect(champs().getAttribute('data-objet')).toBe('signalement');
});

test('relit la liste si l’objet a changé avant l’hydratation', async () => {
  const hote = document.body.appendChild(document.createElement('div'));
  hote.innerHTML = renderToString(formulaire(succes));
  champ<HTMLSelectElement>('objet').value = 'presse';

  render(formulaire(succes), { container: hote, hydrate: true });

  expect(champs().getAttribute('data-objet')).toBe('presse');
  hote.remove();
});

test('affiche la référence et l’adresse au succès', async () => {
  render(formulaire(succes, { langue: 'en' }));
  await envoyer();

  const bloc = screen.getByRole('group', { name: 'Message sent' });
  expect(document.activeElement).toBe(bloc);
  expect(bloc.querySelector('strong')?.textContent).toBe('FBSE-2612-K7M3PQ');
  expect(bloc.textContent).toContain('We reply within 5 working days to afi@example.org.');
  expect(screen.getByRole('link', { name: 'New message' }).getAttribute('href')).toBe('/en/contact');
  expect(document.querySelector('form')).toBeNull();
});

test('garde la saisie et propose l’adresse de secours en panne', async () => {
  render(formulaire(bloque('panne')));
  await envoyer();

  const bloc = screen.getByRole('group', { name: 'Envoi non confirmé' });
  expect(document.activeElement).toBe(bloc);
  expect(screen.getByRole('link', { name: SECOURS }).getAttribute('href')).toBe(`mailto:${SECOURS}`);
  expect(screen.queryByText(textes.succes.titre)).toBeNull();
  expect(champ<HTMLSelectElement>('objet').value).toBe('presse');
  expect(champs().getAttribute('data-objet')).toBe('presse');
  for (const nom of ['media', 'nom', 'courriel', 'message'] as const) expect(champ(nom).value).toBe(SAISIE[nom]);
  expect(champ('accord').checked).toBe(true);

  // Un second envoi remet le message sous les yeux
  await envoyer();
  expect(document.activeElement).toBe(screen.getByRole('group', { name: 'Envoi non confirmé' }));
});

// Seule la confirmation peut manquer : dire « non envoyé » pousserait à créer un doublon
test.each([
  [
    'fr',
    'Envoi non confirmé',
    'L’envoi de votre message n’a pas été confirmé. Votre saisie est conservée. Si vous n’avez pas reçu d’accusé de réception, réessayez dans un instant, ou écrivez à',
  ],
  [
    'en',
    'Sending not confirmed',
    'We could not confirm that your message was sent. What you typed is kept. If you have not received an acknowledgement, try again in a moment, or write to',
  ],
] as const)('en panne, l’envoi est dit non confirmé, pas échoué (%s)', async (langue, titre, texte) => {
  render(formulaire(bloque('panne'), { langue }));
  await envoyer();

  expect(screen.getByRole('group', { name: titre }).textContent).toContain(texte);
});

test('en anglais, la limite garde son titre', async () => {
  render(formulaire(bloque('limite'), { langue: 'en' }));
  await envoyer();

  expect(screen.getByRole('group', { name: 'Message not sent' })).toBeDefined();
});

test('la limite ne montre ni succès ni adresse de secours', async () => {
  render(formulaire(bloque('limite')));
  await envoyer();

  expect(screen.getByRole('group', { name: 'Message non envoyé' }).textContent).toContain(textes.blocage.limite);
  expect(screen.queryByRole('link', { name: SECOURS })).toBeNull();
  expect(screen.queryByText(textes.succes.titre)).toBeNull();
  expect(champ('nom').value).toBe('Afi');
});

test('un refus montre le résumé et relie chaque message à son champ', async () => {
  render(formulaire(refus));
  await envoyer();

  const resume = screen.getByRole('group', { name: textes.titreResume });
  expect(document.activeElement).toBe(resume);
  expect(champ('nom').getAttribute('aria-invalid')).toBe('true');
  expect(champ('nom').getAttribute('aria-describedby')).toBe('champ-nom-erreur');
  expect(screen.queryByRole('group', { name: 'Envoi non confirmé' })).toBeNull();
  expect(screen.queryByRole('group', { name: 'Message non envoyé' })).toBeNull();
});

/** L'appel de l'action échoue entre le navigateur et le site : la promesse est rejetée. */
test('un appel qui échoue garde la saisie et donne l’adresse de secours, puis se rejoue', async () => {
  let coupe = true;
  const appel: Action = async (precedent, donnees) => {
    if (coupe) throw new TypeError('Failed to fetch');
    return succes(precedent, donnees);
  };
  render(formulaire(appel));
  fireEvent.change(champ('objet'), { target: { value: 'presse' } });
  for (const nom of ['media', 'nom', 'courriel', 'message'] as const) {
    fireEvent.change(champ(nom), { target: { value: SAISIE[nom] } });
  }
  fireEvent.click(champ('accord'));

  await envoyer();

  expect(document.activeElement).toBe(screen.getByRole('group', { name: 'Envoi non confirmé' }));
  expect(screen.getByRole('link', { name: SECOURS }).getAttribute('href')).toBe(`mailto:${SECOURS}`);
  expect(screen.queryByText(textes.succes.titre)).toBeNull();
  expect(champ<HTMLSelectElement>('objet').value).toBe('presse');
  for (const nom of ['media', 'nom', 'courriel', 'message'] as const) expect(champ(nom).value).toBe(SAISIE[nom]);
  expect(champ('accord').checked).toBe(true);

  coupe = false;
  await envoyer();

  expect(screen.getByRole('group', { name: textes.succes.titre })).toBeDefined();
});

class Limite extends Component<{ children: ReactNode }, { erreur?: { digest?: string } }> {
  state: { erreur?: { digest?: string } } = {};
  static getDerivedStateFromError(erreur: { digest?: string }) {
    return { erreur };
  }
  render() {
    return this.state.erreur ? <p>{this.state.erreur.digest}</p> : this.props.children;
  }
}

test('une erreur de navigation de Next n’est pas prise pour une panne', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(<Limite>{formulaire(async () => notFound())}</Limite>);

  await act(async () => {
    fireEvent.submit(document.querySelector('form')!);
  });

  expect(screen.getByText('NEXT_HTTP_ERROR_FALLBACK;404')).toBeDefined();
  vi.restoreAllMocks();
});

test('rien n’est masqué tant que le composant n’est pas hydraté', () => {
  const hote = document.createElement('div');
  hote.innerHTML = renderToString(formulaire(succes));
  expect(hote.querySelector('form')!.className).not.toContain('is-hydrate');

  render(formulaire(succes));

  expect(document.querySelector('form')!.className).toContain('is-hydrate');
});

// L'accusé de réception et les erreurs suivent la langue de la page
test.each(['fr', 'en'] as const)('le champ « langue » suit la page (%s)', (langue) => {
  render(formulaire(succes, { langue }));

  expect(document.querySelector<HTMLInputElement>('input[name="langue"]')!.value).toBe(langue);
});

test('sans adresse de confidentialité, aucun lien', () => {
  render(formulaire(succes));

  expect(screen.queryByRole('link', { name: textes.accord.lien })).toBeNull();
  expect(document.querySelector('label[for="champ-accord"]')?.textContent).toContain(textes.accord.lien);
});

test('avec une adresse de confidentialité, le lien y mène', () => {
  render(formulaire(succes, { confidentialite: '/confidentialite' }));

  expect(screen.getByRole('link', { name: textes.accord.lien }).getAttribute('href')).toBe('/confidentialite');
});

test('le champ piège est hors du parcours clavier', () => {
  render(formulaire(succes));

  const piege = champ('site_web');
  expect(piege.getAttribute('name')).toBe('site_web');
  expect(piege.tabIndex).toBe(-1);
  expect(piege.getAttribute('autocomplete')).toBe('off');
  expect(piege.closest('[aria-hidden="true"]')).not.toBeNull();
});

test('le lien de la politique s’ouvre dans un nouvel onglet, sans perdre la saisie', () => {
  render(formulaire(succes, { confidentialite: '/confidentialite' }));

  const lien = screen.getByRole('link', { name: textes.accord.lien });
  expect(lien.getAttribute('target')).toBe('_blank');
  expect(lien.getAttribute('rel')).toBe('noopener');
});

test('préremplit la page concernée, qui reste modifiable', () => {
  render(formulaire(succes, { objet: 'signalement', pageInitiale: '/communautes/x' }));

  const page = champ('page_concernee');
  expect(page.value).toBe('/communautes/x');
  expect([page.disabled, page.readOnly]).toEqual([false, false]);
});

test.each(['fbse.bj/j/autre', ''])('après un refus, la saisie prime sur la page préremplie (%j)', async (saisie) => {
  const refusee: Action = async (precedent) => ({
    ...ETAT_CONTACT,
    ...refuser(precedent, [{ champ: 'nom', message: 'Indiquez votre nom' }], {
      ...SAISIE,
      objet: 'signalement',
      page_concernee: saisie,
    }),
  });
  render(formulaire(refusee, { objet: 'signalement', pageInitiale: '/communautes/x' }));

  await envoyer();

  expect(champ('page_concernee').value).toBe(saisie);
});
