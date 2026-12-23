import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Button } from '@/composants/Button/Button';
import { SiteFooter } from '@/composants/SiteFooter/SiteFooter';
import { SiteHeader } from '@/composants/SiteHeader/SiteHeader';
import { SkipLink } from '@/composants/SiteHeader/SkipLink';
import { choisir } from '@/i18n/dictionnaire';
import erreursEn from '@/i18n/dictionnaires/erreurs.en';
import erreursFr from '@/i18n/dictionnaires/erreurs.fr';
import habillageEn from '@/i18n/dictionnaires/habillage.en';
import habillageFr from '@/i18n/dictionnaires/habillage.fr';
import { LANGUE_DEFAUT, type Langue, estLangue, localiser } from '@/i18n/langues';
import { ENTETE_LANGUE } from '@/proxy';
import './[langue]/(site)/[...reste]/erreurs.scss';
import './globals.scss';

/** La langue de l'adresse, posée par le proxy. */
async function lireLangue(): Promise<Langue> {
  const langue = (await headers()).get(ENTETE_LANGUE) ?? '';
  return estLangue(langue) ? langue : LANGUE_DEFAUT;
}

const textes = (langue: Langue) => choisir(langue, { fr: erreursFr, en: erreursEn }).introuvable;

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${textes(await lireLangue()).titre} — FBSE` };
}

/**
 * 404 des adresses sans page. Next ne rend alors aucune mise en page : le document est entier ici, habillage compris,
 * et il est lisible sans JavaScript.
 */
export default async function Introuvable() {
  const langue = await lireLangue();
  const t = textes(langue);
  const { evitement } = choisir(langue, { fr: habillageFr, en: habillageEn });

  return (
    <html lang={langue}>
      <body>
        <SkipLink libelle={evitement} />
        <SiteHeader langue={langue} />
        <div id="contenu" tabIndex={-1}>
          <main className="l-section">
            <div className="l-container">
              <h1 className="p-erreur__titre">{t.titre}</h1>
              <p className="p-erreur__message">{t.message}</p>
              <Button href={localiser(langue, '/')}>{t.accueil}</Button>
            </div>
          </main>
        </div>
        <SiteFooter langue={langue} />
      </body>
    </html>
  );
}
