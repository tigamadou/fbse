import type { Sante } from '@/api/client';
import './etat-api.scss';

export function EtatApi({ sante }: { sante: Sante | null }) {
  if (sante === null) {
    return <p className="c-etat-api c-etat-api--panne">API indisponible</p>;
  }
  const enPanne = Object.entries(sante.services)
    .filter(([, disponible]) => !disponible)
    .map(([service]) => service);
  if (enPanne.length > 0) {
    return <p className="c-etat-api c-etat-api--panne">API dégradée : {enPanne.join(', ')}</p>;
  }
  return <p className="c-etat-api c-etat-api--ok">API disponible</p>;
}
