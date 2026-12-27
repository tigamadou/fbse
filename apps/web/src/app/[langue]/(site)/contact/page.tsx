import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { type Contact, lireContact } from '@/api/contact';
import { Accordion } from '@/composants/Accordion/Accordion';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { Button } from '@/composants/Button/Button';
import { ContactForm } from '@/composants/ContactForm/ContactForm';
import { type Objet, OBJETS } from '@/composants/ContactForm/etat';
import { textesContactForm } from '@/composants/ContactForm/textes';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { Qr } from '@/composants/Qr/Qr';
import { sansSchema } from '@/composants/SharePanel/adresses';
import { adresseDisponible } from '@/config/disponibilite';
import { adresseSite, SITE } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import contactEn from '@/i18n/dictionnaires/contact.en';
import contactFr from '@/i18n/dictionnaires/contact.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { envoyerContact } from './actions';
import { pageConcernee } from './page-concernee';
import './contact.scss';

type Proprietes = {
  params: Promise<{ langue: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const CHEMIN = '/contact';
const textesDe = (langue: Langue) => choisir(langue, { fr: contactFr, en: contactEn });

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue);

  // Sans « ?objet » : la même page, à un champ près
  return metadonnees({ langue, chemin: CHEMIN, titre, description });
}

type Coordonnees = NonNullable<Contact['coordonnees']>;

const appel = (telephone: string) => `tel:${telephone.replaceAll(' ', '')}`;
const whatsapp = (numero: string) => `https://wa.me/${numero.replace(/\D/g, '')}`;

/** Numéros en boutons, là où la colonne des coordonnées est sous le formulaire. */
function Boutons({ coordonnees, langue }: { coordonnees: Coordonnees; langue: Langue }): ReactNode {
  const textes = textesDe(langue).coordonnees;
  if (!coordonnees.telephone && !coordonnees.whatsapp) return null;

  return (
    <div className="p-contact__boutons">
      {coordonnees.telephone && (
        <Button variante="secondaire" taille={48} href={appel(coordonnees.telephone)}>
          {textes.appeler}
        </Button>
      )}
      {coordonnees.whatsapp && (
        <Button variante="secondaire" taille={48} href={whatsapp(coordonnees.whatsapp)}>
          {textes.whatsapp}
        </Button>
      )}
    </div>
  );
}

/** Un champ vide masque sa ligne. */
function Cadre({ coordonnees, langue }: { coordonnees: Coordonnees; langue: Langue }): ReactNode {
  const textes = textesDe(langue).coordonnees;
  const { siege, courriel, telephone, horaires, latitude, longitude } = coordonnees;
  const servie = coordonnees.langue === langue ? undefined : coordonnees.langue;
  const lien = (href: string, texte: string) => (
    <a className="p-contact__lien" href={href}>
      {texte}
    </a>
  );
  const lignes = [
    { libelle: textes.siege, valeur: siege, lang: servie },
    { libelle: textes.courriel, valeur: courriel && lien(`mailto:${courriel}`, courriel) },
    { libelle: textes.telephone, valeur: telephone && lien(appel(telephone), telephone) },
    {
      libelle: textes.whatsapp,
      valeur: coordonnees.whatsapp && lien(whatsapp(coordonnees.whatsapp), coordonnees.whatsapp),
    },
    { libelle: textes.horaires, valeur: horaires, lang: servie },
  ].filter(({ valeur }) => valeur);
  const reseaux = SITE.reseaux.filter(({ adresse }) => adresse);

  return (
    <div className="p-contact__cadre">
      <h2 className="u-sr-only">{textes.titre}</h2>
      <dl className="p-contact__lignes">
        {lignes.map(({ libelle, valeur, lang }) => (
          <div key={libelle}>
            <dt>{libelle}</dt>
            <dd lang={lang}>{valeur}</dd>
          </div>
        ))}
      </dl>
      {latitude !== null &&
        longitude !== null &&
        lien(
          `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`,
          textes.carte,
        )}
      {reseaux.length > 0 && (
        <ul role="list" className="p-contact__reseaux" aria-label={textes.reseaux}>
          {reseaux.map(({ cle, nom, sigle, adresse }) => (
            <li key={cle}>
              <a className="p-contact__reseau" href={adresse!} aria-label={nom}>
                {sigle}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** QR de la page, dans sa version française quelle que soit la langue affichée. */
function CarteQr({ langue }: { langue: Langue }): ReactNode {
  const textes = textesDe(langue).qr;
  const adresse = `${adresseSite()}${CHEMIN}`;

  return (
    <div className="p-contact__qr">
      <Qr adresse={adresse} taille={136} nom={`${textes.nom} ${sansSchema(adresse)}`} />
      <div className="p-contact__qr-texte">
        <p className="p-contact__qr-titre">{textes.titre}</p>
        <p className="p-contact__qr-adresse">{sansSchema(adresse)}</p>
        <a className="p-contact__lien" href={`${CHEMIN}/qr.svg`} download>
          {textes.telecharger}
        </a>
      </div>
    </div>
  );
}

/**
 * Le formulaire est toujours rendu, à la même place : après un envoi sans JavaScript, la page est rendue de nouveau,
 * que la lecture de l'API réussisse ou non, et la saisie ne doit pas s'y perdre.
 */
export default async function PageContact({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const { objet, page } = await searchParams;
  const objetInitial = OBJETS.includes(objet as Objet) ? (objet as Objet) : 'general';
  const lecture = await lireContact(langue);
  const coordonnees = lecture.etat === 'ok' ? lecture.contact.coordonnees : null;
  const questions = lecture.etat === 'ok' ? lecture.contact.questions : [];
  const nonTraduit = [coordonnees, ...questions].some((element) => element && element.langue !== langue);

  return (
    <main className="p-contact">
      <div className="l-container">
        {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
        {lecture.etat !== 'ok' && <meta name="robots" content="noindex" />}
        <Breadcrumb
          libelle={textes.fil.libelle}
          etapes={[
            { libelle: textes.fil.federation, href: adresseDisponible('federation', langue) },
            { libelle: textes.titre },
          ]}
        />
        <h1 className="p-contact__titre">{textes.titre}</h1>
        {nonTraduit && <LangNotice langue={langue} langueServie="fr" />}
        {coordonnees && <Boutons coordonnees={coordonnees} langue={langue} />}
        <div className="p-contact__grille">
          <div className="p-contact__formulaire">
            <ContactForm
              action={envoyerContact}
              langue={langue}
              objetInitial={objetInitial}
              pageInitiale={pageConcernee(objetInitial, page)}
              courrielSecours={SITE.courrielSecours}
              confidentialite={adresseDisponible('confidentialite', langue)}
              textes={textesContactForm(langue)}
            />
          </div>
          <div className="p-contact__colonne">
            {coordonnees && <Cadre coordonnees={coordonnees} langue={langue} />}
            <CarteQr langue={langue} />
          </div>
        </div>
        {questions.length > 0 && (
          <section className="p-contact__questions">
            <h2 className="p-contact__intertitre">{textes.questions}</h2>
            <div className="p-contact__liste">
              <Accordion
                nom="questions"
                elements={questions.map(({ question, reponse, langue: servie }) => ({
                  question,
                  reponse,
                  lang: servie === langue ? undefined : servie,
                }))}
              />
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
