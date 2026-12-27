// Réponses JSON de l'accueil et des actualités (spec 2a, § 14), écrites à la main.
import type { Image } from './images';

export type Categorie = 'competition' | 'institution' | 'selection' | 'communaute';

export type ArticleResume = {
  slug: string;
  categorie: Categorie;
  titre: string;
  chapo: string;
  langue: 'fr' | 'en';
  publie_le: string;
  minutes: number;
  image: Image | null;
};

export type Segment = { texte: string; gras?: boolean; italique?: boolean; lien?: string };

export type Bloc =
  | { type: 'paragraphe'; texte: Segment[] }
  | { type: 'intertitre'; niveau: 2 | 3; texte: string }
  | { type: 'citation'; texte: Segment[]; auteur: string }
  | { type: 'liste'; numerotee: boolean; elements: Segment[][] }
  | { type: 'tableau'; colonnes: { titre: string; alignement: 'gauche' | 'droite' }[]; lignes: string[][] }
  | { type: 'image'; image: Image; description: string; legende: string; credit: string };

export type Accueil = {
  carrousel: ArticleResume[];
  actualites: ArticleResume[];
  chiffres: { cle: string; valeur: number }[];
  tournois: {
    slug: string;
    nom: string;
    code: string;
    statut: 'en-cours' | 'a-venir';
    langue: 'fr' | 'en';
    image: Image | null;
  }[];
  jeux: { slug: string; nom: string; code: string; image: Image | null }[];
  communautes: {
    slug: string;
    nom: string;
    sigle: string;
    /** Noms courts, dans l'ordre saisi. */
    jeux: string[];
    /** Null : la communauté est nationale. */
    ville: string | null;
    membres: number;
    plateformes: string[];
    image: Image | null;
  }[];
  associations: { slug: string; nom: string; sigle: string; image: Image | null }[];
  partenaires: { nom: string; lien: string; image: Image | null }[];
};
