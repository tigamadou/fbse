import { notFound } from 'next/navigation';

/** Toute adresse sans page : la 404 s'affiche ainsi avec l'habillage du site. */
export default function Reste(): never {
  notFound();
}
