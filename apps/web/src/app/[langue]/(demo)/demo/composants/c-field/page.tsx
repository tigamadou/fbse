import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { Field } from '@/composants/Field/Field';
import { choisir } from '@/i18n/dictionnaire';
import formulairesEn from '@/i18n/dictionnaires/formulaires.en';
import formulairesFr from '@/i18n/dictionnaires/formulaires.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import './page.scss';

type Proprietes = { params: Promise<{ langue: string }> };

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr: formulairesFr, en: formulairesEn }).demo.champ;

  return metadonnees({ langue, chemin: '/demo/composants/c-field', titre, indexer: false });
}

const Cas = ({ titre, children }: { titre: string; children: ReactNode }) => (
  <Exemple titre={titre}>
    <div className="p-demo-champ">{children}</div>
  </Exemple>
);

export default async function DemoChamp({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { champ: textes, erreurs, demo } = choisir(langue, { fr: formulairesFr, en: formulairesEn });
  const { titre, exemples, libelles, aides, valeurs, invite, options } = demo.champ;
  const sujets = [
    { valeur: 'partenariat', libelle: options.partenariat },
    { valeur: 'presse', libelle: options.presse },
  ];
  const modes = [
    { valeur: 'en-ligne', libelle: options.enLigne },
    { valeur: 'sur-place', libelle: options.surPlace },
  ];

  return (
    <PageDemo titre={titre} langue={langue}>
      <Cas titre={exemples.texte}>
        <Field type="texte" nom="texte" libelle={libelles.pseudo} textes={textes} obligatoire />
      </Cas>
      <Cas titre={exemples.email}>
        <Field type="email" nom="email" libelle={libelles.email} textes={textes} autoComplete="email" obligatoire />
      </Cas>
      <Cas titre={exemples.telephone}>
        <Field type="telephone" nom="telephone" libelle={libelles.telephone} textes={textes} autoComplete="tel" />
      </Cas>
      <Cas titre={exemples.nombre}>
        <Field type="nombre" nom="nombre" libelle={libelles.participants} textes={textes} min={2} max={256} />
      </Cas>
      <Cas titre={exemples.date}>
        <Field type="date" nom="date" libelle={libelles.date} textes={textes} />
      </Cas>
      <Cas titre={exemples.motDePasse}>
        <Field
          type="mot-de-passe"
          nom="motDePasse"
          libelle={libelles.motDePasse}
          textes={textes}
          autoComplete="new-password"
        />
      </Cas>
      <Cas titre={exemples.zoneDeTexte}>
        <Field type="zone-de-texte" nom="zone" libelle={libelles.message} textes={textes} maxLength={2000} />
      </Cas>
      <Cas titre={exemples.liste}>
        <Field type="liste" nom="liste" libelle={libelles.sujet} textes={textes} options={sujets} invite={invite} />
      </Cas>
      <Cas titre={exemples.radios}>
        <Field type="radios" nom="radios" libelle={libelles.mode} textes={textes} options={modes} obligatoire />
      </Cas>
      <Cas titre={exemples.case}>
        <Field type="case" nom="case" libelle={libelles.accord} textes={textes} obligatoire />
      </Cas>
      <Cas titre={exemples.interrupteur}>
        <Field type="interrupteur" nom="interrupteur" libelle={libelles.alertes} textes={textes} />
      </Cas>
      <Cas titre={exemples.fichier}>
        <Field type="fichier" nom="fichier" libelle={libelles.piece} textes={textes} accept=".png,.jpg,.jpeg,.pdf" />
      </Cas>
      <Cas titre={exemples.aide}>
        <Field type="texte" nom="aide" libelle={libelles.pseudo} textes={textes} aide={aides.pseudo} />
        <Field type="fichier" nom="aideFichier" libelle={libelles.piece} textes={textes} aide={aides.piece} />
      </Cas>
      <Cas titre={exemples.erreur}>
        <Field type="email" nom="erreur" libelle={libelles.email} textes={textes} erreur={erreurs.email} obligatoire />
        <Field
          type="liste"
          nom="erreurListe"
          libelle={libelles.sujet}
          textes={textes}
          options={sujets}
          invite={invite}
          erreur={erreurs.sujet}
        />
        <Field
          type="zone-de-texte"
          nom="erreurZone"
          libelle={libelles.message}
          textes={textes}
          maxLength={2000}
          erreur={erreurs.messageCourt}
        />
        <Field
          type="radios"
          nom="erreurRadios"
          libelle={libelles.mode}
          textes={textes}
          options={modes}
          erreur={erreurs.mode}
        />
        <Field type="case" nom="erreurCase" libelle={libelles.accord} textes={textes} erreur={erreurs.consentement} />
      </Cas>
      <Cas titre={exemples.desactive}>
        <Field type="texte" nom="inactif" libelle={libelles.pseudo} textes={textes} valeur={valeurs.pseudo} desactive />
        <Field
          type="liste"
          nom="inactifListe"
          libelle={libelles.sujet}
          textes={textes}
          options={sujets}
          valeur="presse"
          desactive
        />
        <Field
          type="radios"
          nom="inactifRadios"
          libelle={libelles.mode}
          textes={textes}
          options={modes}
          valeur="en-ligne"
          desactive
        />
        <Field type="case" nom="inactifCase" libelle={libelles.accord} textes={textes} valeur="on" desactive />
        <Field
          type="interrupteur"
          nom="inactifInterrupteur"
          libelle={libelles.alertes}
          textes={textes}
          valeur="on"
          desactive
        />
      </Cas>
      <Cas titre={exemples.rempli}>
        <Field type="texte" nom="rempli" libelle={libelles.pseudo} textes={textes} valeur={valeurs.pseudo} />
        <Field
          type="zone-de-texte"
          nom="rempliZone"
          libelle={libelles.message}
          textes={textes}
          maxLength={2000}
          lignes={3}
          valeur={valeurs.message}
        />
        <Field
          type="radios"
          nom="rempliRadios"
          libelle={libelles.mode}
          textes={textes}
          options={modes}
          valeur="sur-place"
        />
        <Field type="case" nom="rempliCase" libelle={libelles.accord} textes={textes} valeur="on" />
      </Cas>
      <Cas titre={exemples.interrupteurs}>
        <Field type="interrupteur" nom="allume" libelle={libelles.alertes} textes={textes} valeur="on" />
        <Field type="interrupteur" nom="eteint" libelle={libelles.alertes} textes={textes} valeur="" />
      </Cas>
      <Cas titre={exemples.texteLong}>
        <Field
          type="texte"
          nom="long"
          libelle={libelles.long}
          textes={textes}
          aide={aides.long}
          erreur={demo.champ.erreurs.long}
        />
        <Field type="case" nom="longCase" libelle={libelles.long} textes={textes} aide={aides.long} />
        <Field type="interrupteur" nom="longInterrupteur" libelle={libelles.long} textes={textes} />
      </Cas>
      <Cas titre={exemples.absent}>
        <Field type="liste" nom="vide" libelle={libelles.sujet} textes={textes} options={[]} invite={invite} />
        <Field type="radios" nom="videRadios" libelle={libelles.mode} textes={textes} options={[]} />
      </Cas>
    </PageDemo>
  );
}
