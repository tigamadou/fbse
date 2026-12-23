// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test } from 'vitest';
import { Field } from '@/composants/Field/Field';
import { accepter, type ErreurChamp, type EtatFormulaire, lireValeurs, refuser } from './etat';
import { Form } from './Form';
import { ResumeErreurs } from './ResumeErreurs';
import { Succes } from './Succes';

afterEach(cleanup);

const textes = { envoyer: 'Envoyer', titreResume: 'Corrigez les champs suivants', titreSucces: 'Message envoyé' };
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

function monter(action: Action) {
  return render(
    <Form action={action} textes={textes} succes={<a href="#nouveau">Nouveau message</a>}>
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
const envoyer = () => fireEvent.submit(document.querySelector('form') as HTMLFormElement);
const resume = () => screen.findByRole('group', { name: textes.titreResume });

test('au départ, ni résumé ni succès', () => {
  monter(refus);

  expect(screen.queryByText(textes.titreResume)).toBeNull();
  expect(screen.queryByText(textes.titreSucces)).toBeNull();
  expect(champ('champ-alertes').checked).toBe(true);
  expect(document.querySelector('form')?.noValidate).toBe(true);
});

test('après un refus, le résumé a le focus', async () => {
  monter(refus);
  envoyer();

  const attendu = await resume();
  await expect.poll(() => document.activeElement).toBe(attendu);
});

test('chaque ligne du résumé mène à son champ', async () => {
  monter(refus);
  envoyer();
  await resume();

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
  envoyer();
  await resume();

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
  envoyer();
  await resume();

  expect(champ('champ-motDePasse').value).toBe('');
});

test('un second refus reprend le focus', async () => {
  monter(refus);
  envoyer();
  const premier = await resume();
  await expect.poll(() => document.activeElement).toBe(premier);
  champ('champ-nom').focus();

  envoyer();
  await expect.poll(() => document.activeElement?.className).toBe('c-form__resume');

  expect(premier.isConnected).toBe(false);
});

test('un envoi accepté remplace le formulaire par le succès, qui a le focus', async () => {
  monter(async (precedent) => accepter(precedent));
  envoyer();
  const succes = await screen.findByRole('group', { name: textes.titreSucces });

  await expect.poll(() => document.activeElement).toBe(succes);
  expect(document.querySelector('form')).toBeNull();
  expect(screen.getByRole('link', { name: 'Nouveau message' })).toBeDefined();
});

test('pendant l’envoi le bouton est occupé', async () => {
  let repondre: (etat: EtatFormulaire) => void = () => {};
  monter(() => new Promise<EtatFormulaire>((resolve) => (repondre = resolve)));
  const bouton = screen.getByRole<HTMLButtonElement>('button', { name: textes.envoyer });
  expect(bouton.disabled).toBe(false);

  envoyer();
  await expect.poll(() => bouton.getAttribute('aria-busy')).toBe('true');
  expect(bouton.disabled).toBe(true);

  repondre({ statut: 'accepte', envoi: 1, erreurs: [], valeurs: {} });
  await screen.findByRole('group', { name: textes.titreSucces });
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
