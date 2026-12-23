import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { Button } from '@/composants/Button/Button';
import { Card } from '@/composants/Card/Card';
import { PageDemo } from '@/composants/Demo/Demo';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { Label } from '@/composants/Label/Label';
import { MatchRow } from '@/composants/MatchRow/MatchRow';
import { lirePage } from '@/composants/Pagination/pages';
import { Pagination } from '@/composants/Pagination/Pagination';
import { type Place, Podium } from '@/composants/Podium/Podium';
import { Qr } from '@/composants/Qr/Qr';
import { Skeleton } from '@/composants/Skeleton/Skeleton';
import { STATUTS, Status } from '@/composants/Status/Status';
import { type Colonne, Table } from '@/composants/Table/Table';
import { lireTri, type Tri } from '@/composants/Table/tri';
import { adresseSite } from '@/config/site';
import { choisir } from '@/i18n/dictionnaire';
import listesEn from '@/i18n/dictionnaires/listes.en';
import listesFr from '@/i18n/dictionnaires/listes.fr';
import plancheEn from '@/i18n/dictionnaires/planche.en';
import plancheFr from '@/i18n/dictionnaires/planche.fr';
import qrEn from '@/i18n/dictionnaires/qr.en';
import qrFr from '@/i18n/dictionnaires/qr.fr';
import { formaterNombre } from '@/i18n/formats';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { qrSvg } from '@/qr/generer';
import './planche.scss';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };
type Textes = typeof plancheFr;

const CHEMIN = '/demo/composants/planche';
// Données fictives de la maquette, identiques dans les deux langues
const DATE = new Date('2026-10-24T14:00:00+01:00');
const LIEU = 'Stade de l’Amitié, Cotonou';
const PODIUM: Place[] = [
  { rang: 1, nom: 'Kpakpato' },
  { rang: 2, nom: 'Zangbéto' },
  { rang: 3, nom: 'Ayaba' },
];

type Joueur = {
  rang: number;
  joueur: string;
  departement: string;
  team?: string;
  tournois: number;
  points: number;
};

const JOUEURS: Joueur[] = [
  { rang: 1, joueur: 'Zangbéto', departement: 'Ouémé', tournois: 9, points: 1284 },
  { rang: 2, joueur: 'Kpakpato', departement: 'Littoral', team: '[CTN] Cotonou Titans', tournois: 11, points: 1210 },
  { rang: 3, joueur: 'Ayaba', departement: 'Atlantique', team: '[AKP] Akpakpa FC', tournois: 8, points: 917 },
  { rang: 4, joueur: 'Mawuena', departement: 'Mono', tournois: 7, points: 804 },
  { rang: 5, joueur: 'Sèna', departement: 'Ouémé', team: '[PNV] Porto-Novo Vaillants', tournois: 10, points: 788 },
];
// La planche annonce un classement entier, dont elle ne montre que cinq lignes
const TOTAL = 4812;
const PAR_PAGE = 5;

const TRI_DEFAUT: Tri = { colonne: 'joueur', sens: 'asc' };
const COMPARAISONS: Record<string, (a: Joueur, b: Joueur) => number> = {
  joueur: (a, b) => a.joueur.localeCompare(b.joueur, 'fr'),
  tournois: (a, b) => a.tournois - b.tournois,
  points: (a, b) => a.points - b.points,
};

const textesDe = (langue: Langue): Textes => choisir(langue, { fr: plancheFr, en: plancheEn });

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  return metadonnees({ langue, chemin: CHEMIN, titre: textesDe(langue).titre, indexer: false });
}

function Section({ id, titre, children }: { id: string; titre: string; children: ReactNode }) {
  return (
    <section className="p-planche__section" aria-labelledby={id}>
      <h2 id={id} className="p-planche__titre">
        {titre}
      </h2>
      {children}
    </section>
  );
}

const VARIANTES = ['principal', 'secondaire', 'tertiaire'] as const;
// « Survol » et « Focus » sont le bouton au repos : le test navigateur force leur pseudo-classe
const ETATS = ['repos', 'survol', 'focus', 'desactive'] as const;

function Boutons({ textes }: { textes: Textes['boutons'] }) {
  return (
    <div className="p-planche__boutons">
      <div className="p-planche__ligne p-planche__ligne--entete" aria-hidden="true">
        <span />
        {ETATS.map((etat) => (
          <span key={etat}>{textes.etats[etat]}</span>
        ))}
      </div>
      {VARIANTES.map((variante) => (
        <div key={variante} className="p-planche__ligne">
          <span className="p-planche__variante">{textes.variantes[variante].nom}</span>
          {ETATS.map((etat) => (
            <div key={etat} className="p-planche__cellule" data-etat={etat}>
              <span className="p-planche__etat">{textes.etats[etat]}</span>
              <Button variante={variante} taille={44} disabled={etat === 'desactive'}>
                {textes.variantes[variante].libelle}
              </Button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Badges({ langue, textes }: { langue: Langue; textes: Textes['boutons'] }) {
  const { jeu, departement } = textes;

  return (
    <div className="p-planche__badges">
      <div className="p-planche__rangee">
        {/* La planche ne montre pas « En cours » */}
        {STATUTS.filter((statut) => statut !== 'en-cours').map((statut) => (
          <Status key={statut} statut={statut} langue={langue} />
        ))}
      </div>
      <div className="p-planche__rangee">
        <Label type="officiel" langue={langue} />
        <Label type="communautaire" langue={langue} />
        <span className="p-planche__rangee">
          <Label type="officiel" langue={langue} dense />
          <span className="p-planche__note">{textes.dense}</span>
        </span>
      </div>
      <div className="p-planche__rangee">
        <FilterChips
          langue={langue}
          chemin={CHEMIN}
          parametres={{ jeu: jeu.valeur, departement: departement.valeur }}
          filtres={[
            { parametre: 'jeu', ...jeu },
            { parametre: 'departement', ...departement },
          ]}
        />
        <span className="p-planche__aide">{textes.puces}</span>
      </div>
    </div>
  );
}

function Bloc({ legende, children }: { legende: string; children: ReactNode }) {
  return (
    <div className="p-planche__bloc">
      <p className="p-planche__legende">{legende}</p>
      {children}
    </div>
  );
}

function Cartes({ langue, textes }: { langue: Langue; textes: Textes['cartes'] }) {
  const commun = { langue, href: localiser(langue, '/demo/composants/c-card') };

  return (
    <>
      <div className="p-planche__trio">
        <Bloc legende={textes.joueur}>
          <Card
            type="joueur"
            {...commun}
            pseudo="Kpakpato"
            departement="Littoral"
            team="[CTN] Cotonou Titans"
            jeux={textes.jeuxDuJoueur}
          />
        </Bloc>
        <Bloc legende={textes.team}>
          <Card
            type="team"
            {...commun}
            nom="Cotonou Titans"
            tag="CTN"
            jeu={textes.jeuDeLaTeam}
            ville="Cotonou"
            joueurs={8}
            podiums={5}
          />
        </Bloc>
        <Bloc legende={textes.match}>
          {/* Les lignes partagent un parent : c'est lui qui leur donne leurs filets */}
          <div className="p-planche__cadre p-planche__matchs">
            <MatchRow langue={langue} heure={DATE} camps={['Kpakpato', 'Ayaba']} score={[2, 1]} vainqueur={0} />
            <MatchRow langue={langue} direct camps={['Sèna', 'Gbèto']} score={[1, 1]} />
          </div>
        </Bloc>
      </div>
      <div className="p-planche__paire">
        <Bloc legende={textes.tournoi}>
          <Card
            type="tournoi"
            {...commun}
            code={textes.codeDuJeu}
            titre={textes.coupe}
            label="officiel"
            statut="inscriptions-ouvertes"
            date={DATE}
            lieu={LIEU}
            inscrits={96}
            places={128}
          />
        </Bloc>
        <Bloc legende={textes.podium}>
          <div className="p-planche__cadre p-planche__podium">
            <Podium langue={langue} places={PODIUM} />
          </div>
        </Bloc>
      </div>
    </>
  );
}

function colonnesDe(langue: Langue, titres: Textes['tableau']['colonnes']): Colonne<Joueur>[] {
  const chiffre = { numerique: true, triable: true, premierSens: 'desc' } as const;

  return [
    { cle: 'rang', titre: titres.rang, rendu: (j) => j.rang, fort: true },
    {
      cle: 'joueur',
      titre: titres.joueur,
      rendu: (j) => (
        <span className="p-planche__joueur">
          <span className="p-planche__avatar" aria-hidden="true" />
          {j.joueur}
        </span>
      ),
      enTeteLigne: true,
      triable: true,
    },
    { cle: 'departement', titre: titres.departement, rendu: (j) => j.departement },
    { cle: 'team', titre: titres.team, rendu: (j) => j.team ?? '—' },
    { cle: 'tournois', titre: titres.tournois, rendu: (j) => formaterNombre(j.tournois, langue), ...chiffre },
    { cle: 'points', titre: titres.points, rendu: (j) => formaterNombre(j.points, langue), fort: true, ...chiffre },
  ];
}

function Tableau({
  langue,
  textes,
  parametres,
}: {
  langue: Langue;
  textes: Textes['tableau'];
  parametres: Parametres;
}) {
  const tri = lireTri(parametres, Object.keys(COMPARAISONS), TRI_DEFAUT);
  const ordre = tri.sens === 'asc' ? 1 : -1;
  const lignes = [...JOUEURS].sort((a, b) => ordre * COMPARAISONS[tri.colonne]!(a, b));

  return (
    <>
      <Table
        id="classement"
        langue={langue}
        chemin={CHEMIN}
        parametres={parametres}
        legende={textes.legende}
        colonnes={colonnesDe(langue, textes.colonnes)}
        lignes={lignes}
        cleLigne={(j) => j.joueur}
        tri={tri}
      />
      <Pagination
        langue={langue}
        chemin={CHEMIN}
        parametres={parametres}
        page={lirePage(parametres, Math.ceil(TOTAL / PAR_PAGE))}
        parPage={PAR_PAGE}
        total={TOTAL}
        nomTotal={textes.joueurs}
      />
    </>
  );
}

function Etats({ langue, textes, parametres }: { langue: Langue; textes: Textes['etats']; parametres: Parametres }) {
  const { chargement } = choisir(langue, { fr: listesFr, en: listesEn }).squelette;

  return (
    <div className="p-planche__etats">
      <div className="p-planche__cadre p-planche__chargement">
        <p className="p-planche__legende">{textes.chargement}</p>
        <Skeleton forme="ligne-tableau" nombre={4} libelle={chargement} />
      </div>
      <EmptyState
        niveau={3}
        titre={textes.vide.titre}
        explication={textes.vide.explication}
        action={{ libelle: textes.vide.action, href: localiser(langue, CHEMIN) }}
      />
      <ErrorState
        niveau={3}
        langue={langue}
        chemin={CHEMIN}
        parametres={parametres}
        titre={textes.erreur.titre}
        explication={textes.erreur.explication}
      />
    </div>
  );
}

/** La zone de silence du QR dessiné, en part de son côté : 4 modules de la largeur de son `viewBox`. */
function silence(adresse: string): string {
  const cote = Number(/viewBox="\S+ \S+ (\d+)/.exec(qrSvg(adresse))![1]);
  return `${400 / cote}%`;
}

function ReglesQr({ langue, textes }: { langue: Langue; textes: Textes['qr'] }) {
  // Préfixe réservé aux démonstrations
  const adresse = `${adresseSite()}/d/otk3`;
  const lien = adresse.replace(/^https?:\/\//, '');
  const { nom } = choisir(langue, { fr: qrFr, en: qrEn });

  return (
    <>
      <div className="p-planche__qr">
        <div className="p-planche__panneau">
          <div className="p-planche__code" style={{ '--p-planche-silence': silence(adresse) } as CSSProperties}>
            <Qr adresse={adresse} taille={240} nom={nom.replace('{adresse}', lien)} />
            <span className="p-planche__contour" aria-hidden="true" />
            <span className="p-planche__contour p-planche__contour--silence" aria-hidden="true" />
          </div>
          <p className="p-planche__lien">{lien}</p>
          <p className="p-planche__pointilles">{textes.pointilles}</p>
        </div>
        <ul role="list" className="p-planche__regles">
          {textes.regles.map((regle) => (
            <li key={regle.titre} className="p-planche__regle">
              <strong>{regle.titre}</strong>
              {regle.texte}
            </li>
          ))}
        </ul>
      </div>
      <ul role="list" className="p-planche__tailles">
        {textes.tailles.map(({ taille, usage }) => (
          <li key={taille} className="p-planche__taille">
            <span className="p-planche__chiffre">{taille}</span>
            <span>{usage}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Les sections 05 à 09 de la planche « Design System », avec les vrais composants et des données fictives. */
export default async function Planche({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const parametres = await searchParams;

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      <div className="p-planche" data-planche>
        <Section id="boutons" titre={textes.boutons.titre}>
          <div className="p-planche__duo">
            <Boutons textes={textes.boutons} />
            <Badges langue={langue} textes={textes.boutons} />
          </div>
        </Section>
        <Section id="cartes" titre={textes.cartes.titre}>
          <Cartes langue={langue} textes={textes.cartes} />
        </Section>
        <Section id="tableau" titre={textes.tableau.titre}>
          <Tableau langue={langue} textes={textes.tableau} parametres={parametres} />
        </Section>
        <Section id="etats" titre={textes.etats.titre}>
          <Etats langue={langue} textes={textes.etats} parametres={parametres} />
        </Section>
        <Section id="qr" titre={textes.qr.titre}>
          <ReglesQr langue={langue} textes={textes.qr} />
        </Section>
      </div>
    </PageDemo>
  );
}
