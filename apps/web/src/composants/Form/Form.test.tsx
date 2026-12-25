// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { notFound } from 'next/navigation';
import { Component, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { Field } from '@/composants/Field/Field';
import { accepter, type ErreurChamp, type EtatFormulaire, lireValeurs, refuser } from './etat';
import { Form } from './Form';
import { ResumeErreurs } from './ResumeErreurs';
import { Succes } from './Succes';

afterEach(cleanup);

const textes = {
  envoyer: 'Envoyer',
  titreResume: 'Corrigez les champs suivants',
  titreSucces: 'Message envoyé',
  titrePanne: 'Envoi non confirmé',
  panne: 'Votre saisie est conservée.',
};
const mentions = { obligatoire: 'obligatoire', facultatif: 'facultatif' };
const options = [
  { valeur: 'a', libelle: 'Premier' },
  { valeur: 'b', libelle: 'Second' },
];
const erreurs: ErreurChamp[] = [
  { champ: 'nom', message: 'Indiquez votre nom' },
  { champ: 'mode', message: 'Choisissez un mode' },
];
const conservables = ['nom', 'message', 'sujet', 'mode', 'accord', 'alertes'];

type Action = (precedent: EtatFormulaire, donnees: FormData) => Promise<EtatFormulaire>;
const refus: Action = async (precedent, donnees) => refuser(precedent, erreurs, lireValeurs(donnees, conservables));

// Les réponses des actions lancées, pour que `envoyer` attende la dernière
const reponses: Promise<EtatFormulaire>[] = [];

function monter(action: Action) {
  const suivie: Action = (precedent, donnees) => {
    const reponse = action(precedent, donnees);
    reponses.push(reponse);
    return reponse;
  };
  return render(
    <Form action={suivie} conservables={conservables} textes={textes} succes={<a href="#nouveau">Nouveau message</a>}>
      {({ valeur, erreur }) => (
        <>
          <Field type="texte" nom="nom" libelle="Nom" textes={mentions} valeur={valeur('nom')} erreur={erreur('nom')} />
          <Field
            type="zone-de-texte"
            nom="message"
            libelle="Message"
            textes={mentions}
            maxLength={100}
            valeur={valeur('message')}
          />
          <Field
            type="liste"
            nom="sujet"
            libelle="Sujet"
            textes={mentions}
            options={options}
            valeur={valeur('sujet')}
          />
          <Field
            type="radios"
            nom="mode"
            libelle="Mode"
            textes={mentions}
            options={options}
            valeur={valeur('mode')}
            erreur={erreur('mode')}
          />
          <Field type="case" nom="accord" libelle="Accord" textes={mentions} valeur={valeur('accord')} />
          <Field
            type="interrupteur"
            nom="alertes"
            libelle="Alertes"
            textes={mentions}
            valeur={valeur('alertes') ?? 'on'}
          />
          <Field type="mot-de-passe" nom="motDePasse" libelle="Mot de passe" textes={mentions} />
        </>
      )}
    </Form>,
  );
}

const champ = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as T;
const soumettre = () => fireEvent.submit(document.querySelector('form') as HTMLFormElement);
// `act` ne rend la main qu'une fois l'action terminée et son rendu appliqué, effets compris : aucune échéance à tenir
const envoyer = () =>
  act(async () => {
    soumettre();
    // Un appel rejeté est l'affaire du composant, pas de l'attente
    await reponses.at(-1)?.catch(() => {});
  });
const resume = () => screen.getByRole('group', { name: textes.titreResume });

test('au départ, ni résumé ni succès', () => {
  monter(refus);

  expect(screen.queryByText(textes.titreResume)).toBeNull();
  expect(screen.queryByText(textes.titreSucces)).toBeNull();
  expect(champ('champ-alertes').checked).toBe(true);
  expect(document.querySelector('form')?.noValidate).toBe(true);
});

test('après un refus, le résumé a le focus', async () => {
  monter(refus);
  await envoyer();

  expect(document.activeElement).toBe(resume());
});

test('chaque ligne du résumé mène à son champ', async () => {
  monter(refus);
  await envoyer();
  expect(resume()).toBeDefined();

  const liens = screen.getAllByRole('link');
  expect(liens.map((lien) => lien.getAttribute('href'))).toEqual(['#champ-nom', '#champ-mode']);
  for (const { champ: nom, message } of erreurs) {
    const lien = screen.getByRole('link', { name: message });
    fireEvent.click(lien);
    expect(document.activeElement).toBe(champ(`champ-${nom}`));
  }
});

test('un refus conserve texte, zone de texte, liste, radio, case cochée et interrupteur décoché', async () => {
  monter(refus);
  fireEvent.change(champ('champ-nom'), { target: { value: 'Afi' } });
  fireEvent.change(champ('champ-message'), { target: { value: 'Bonjour' } });
  fireEvent.change(champ('champ-sujet'), { target: { value: 'b' } });
  fireEvent.click(champ('champ-mode-1'));
  fireEvent.click(champ('champ-accord'));
  fireEvent.click(champ('champ-alertes'));
  await envoyer();

  expect(resume()).toBeDefined();
  expect(champ('champ-nom').value).toBe('Afi');
  expect(champ<HTMLTextAreaElement>('champ-message').value).toBe('Bonjour');
  expect(champ<HTMLSelectElement>('champ-sujet').value).toBe('b');
  expect(champ('champ-mode-1').checked).toBe(true);
  expect(champ('champ-accord').checked).toBe(true);
  expect(champ('champ-alertes').checked).toBe(false);
});

test('un refus vide le mot de passe', async () => {
  monter(refus);
  fireEvent.change(champ('champ-motDePasse'), { target: { value: 'secret-factice' } });
  await envoyer();

  expect(resume()).toBeDefined();
  expect(champ('champ-motDePasse').value).toBe('');
});

test('un second refus reprend le focus', async () => {
  monter(refus);
  await envoyer();
  const premier = resume();
  expect(document.activeElement).toBe(premier);
  champ('champ-nom').focus();

  await envoyer();
  expect(document.activeElement).toBe(resume());

  expect(premier.isConnected).toBe(false);
});

test('un envoi accepté remplace le formulaire par le succès, qui a le focus', async () => {
  monter(async (precedent) => accepter(precedent));
  await envoyer();

  expect(document.activeElement).toBe(screen.getByRole('group', { name: textes.titreSucces }));
  expect(document.querySelector('form')).toBeNull();
  expect(screen.getByRole('link', { name: 'Nouveau message' })).toBeDefined();
});

test('pendant l’envoi le bouton est occupé', async () => {
  let repondre: (etat: EtatFormulaire) => void = () => {};
  monter(() => new Promise<EtatFormulaire>((resolve) => (repondre = resolve)));
  const bouton = screen.getByRole<HTMLButtonElement>('button', { name: textes.envoyer });
  expect(bouton.disabled).toBe(false);

  // L'action reste en suspens : on soumet sans l'attendre
  await act(async () => void soumettre());
  expect(bouton.getAttribute('aria-busy')).toBe('true');
  expect(bouton.disabled).toBe(true);

  await act(async () => repondre({ statut: 'accepte', envoi: 1, erreurs: [], valeurs: {} }));
  expect(screen.getByRole('group', { name: textes.titreSucces })).toBeDefined();
});

test('le HTML serveur du résumé et du succès porte autofocus, seulement à la demande', () => {
  const resumeHtml = renderToStaticMarkup(<ResumeErreurs titre="T" erreurs={erreurs} focaliser />);
  const succesHtml = renderToStaticMarkup(
    <Succes titre="S" focaliser>
      x
    </Succes>,
  );

  expect(resumeHtml.toLowerCase()).toContain('autofocus=""');
  expect(succesHtml.toLowerCase()).toContain('autofocus=""');
  expect(renderToStaticMarkup(<ResumeErreurs titre="T" erreurs={erreurs} />).toLowerCase()).not.toContain('autofocus');
});

/** L'appel de l'action échoue entre le navigateur et le site : la promesse est rejetée. */
test('un appel qui échoue garde la saisie, prend le focus, puis se rejoue', async () => {
  let coupe = true;
  monter(async (precedent) => {
    if (coupe) throw new TypeError('Failed to fetch');
    return accepter(precedent);
  });
  fireEvent.change(champ('champ-nom'), { target: { value: 'Afi' } });
  fireEvent.change(champ('champ-message'), { target: { value: 'Bonjour' } });
  fireEvent.change(champ('champ-sujet'), { target: { value: 'b' } });
  fireEvent.click(champ('champ-mode-1'));
  fireEvent.click(champ('champ-accord'));
  fireEvent.click(champ('champ-alertes'));
  fireEvent.change(champ('champ-motDePasse'), { target: { value: 'secret-factice' } });
  await envoyer();

  const panne = () => screen.getByRole('group', { name: textes.titrePanne });
  expect(document.activeElement).toBe(panne());
  expect(panne().textContent).toContain(textes.panne);
  expect(screen.queryByText(textes.titreResume)).toBeNull();
  expect(champ('champ-nom').value).toBe('Afi');
  expect(champ<HTMLTextAreaElement>('champ-message').value).toBe('Bonjour');
  expect(champ<HTMLSelectElement>('champ-sujet').value).toBe('b');
  expect(champ('champ-mode-1').checked).toBe(true);
  expect(champ('champ-accord').checked).toBe(true);
  expect(champ('champ-alertes').checked).toBe(false);
  // Hors de la liste blanche, comme après un refus
  expect(champ('champ-motDePasse').value).toBe('');

  // Une seconde panne remet le message sous les yeux
  champ('champ-nom').focus();
  await envoyer();
  expect(document.activeElement).toBe(panne());

  coupe = false;
  await envoyer();
  expect(document.activeElement).toBe(screen.getByRole('group', { name: textes.titreSucces }));
});

test('un refus après une panne montre le résumé, plus la panne', async () => {
  let coupe = true;
  monter(async (precedent, donnees) => {
    if (coupe) throw new TypeError('Failed to fetch');
    return refus(precedent, donnees);
  });
  await envoyer();
  coupe = false;
  await envoyer();

  expect(document.activeElement).toBe(resume());
  expect(screen.queryByText(textes.titrePanne)).toBeNull();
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
  render(
    <Limite>
      <Form action={async () => notFound()} conservables={conservables} textes={textes} succes="">
        {() => null}
      </Form>
    </Limite>,
  );

  await act(async () => void soumettre());

  expect(screen.getByText('NEXT_HTTP_ERROR_FALLBACK;404')).toBeDefined();
  vi.restoreAllMocks();
});
