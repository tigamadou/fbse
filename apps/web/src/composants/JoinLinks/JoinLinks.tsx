import type { ReactNode } from 'react';
import type { FicheCommunaute } from '@/api/communautes';
import { choisir } from '@/i18n/dictionnaire';
import communautesEn from '@/i18n/dictionnaires/communautes.en';
import communautesFr from '@/i18n/dictionnaires/communautes.fr';
import type { Langue } from '@/i18n/langues';
import { Button } from '../Button/Button';
import './join-links.scss';

type Proprietes = {
  communaute: FicheCommunaute;
  langue: Langue;
  /** Le `SharePanel` de la fiche, `null` sans lien court lu */
  partage: ReactNode;
  /** Adresse déjà localisée du signalement */
  signaler?: string;
};

/** Date d'un contrôle « AAAA-MM-JJ ». Bâtie et lue en UTC : le jour ne glisse jamais. */
const formaterJour = (jour: string, langue: Langue) =>
  new Intl.DateTimeFormat(langue === 'en' ? 'en-GB' : 'fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${jour}T00:00:00Z`));

/** Encadré « Rejoindre » d'une communauté, sans titre : la page le pose. Sans lien publié, le partage seul. */
export function JoinLinks({ communaute, langue, partage, signaler }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: communautesFr, en: communautesEn });
  const { liens, lien } = communaute;

  if (liens.length === 0) {
    return partage ? (
      <div className="c-join-links">
        <div className="c-join-links__actions">{partage}</div>
      </div>
    ) : null;
  }

  // La plus ancienne : toutes les dates affichées sont au moins aussi récentes
  const controle = liens.map((un) => un.controle).sort()[0]!;
  // La date est un élément : la phrase est coupée autour d'un repère
  const [avant, apres] = t.liensVerifies('\0').split('\0');

  return (
    <div className="c-join-links">
      <ul role="list" className="c-join-links__liens">
        {liens.map(({ service, nom, precision }, rang) => (
          <li key={service}>
            {/* Le lien court, jamais l'adresse du groupe ; il n'est pas localisé */}
            <a
              className={rang === 0 ? 'c-join-links__lien c-join-links__lien--principal' : 'c-join-links__lien'}
              href={`/${lien.prefixe}/${lien.code}/${service}`}
              target="_blank"
              rel="nofollow noopener noreferrer"
            >
              <span className="c-join-links__pastille" aria-hidden="true">
                {service.toUpperCase()}
              </span>
              <span className="c-join-links__texte">
                <span className="c-join-links__nom">{t.rejoindre(nom)}</span>
                {precision && (
                  <span
                    className="c-join-links__precision"
                    lang={communaute.langue === langue ? undefined : communaute.langue}
                  >
                    {precision}
                  </span>
                )}
              </span>
              <span className="u-sr-only">{` ${t.nouvelOnglet}`}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="c-join-links__controle">
        <span className="c-join-links__point" aria-hidden="true" />
        <span>
          {avant}
          <time dateTime={controle}>{formaterJour(controle, langue)}</time>
          {apres}
        </span>
      </p>
      {(partage || signaler) && (
        <div className="c-join-links__actions">
          {partage}
          {signaler && (
            <Button variante="tertiaire" href={signaler}>
              {t.signaler}
            </Button>
          )}
        </div>
      )}
      <p className="c-join-links__avertissement">{t.avertissement}</p>
    </div>
  );
}
