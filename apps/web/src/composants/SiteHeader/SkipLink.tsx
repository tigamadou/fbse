import './site-header.scss';

/** Premier arrêt du clavier : passer l'en-tête. Visible seulement au focus. */
export function SkipLink({ libelle }: { libelle: string }) {
  return (
    <a className="c-skip-link" href="#contenu">
      {libelle}
    </a>
  );
}
