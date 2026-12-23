const SEUIL = 40;

/** 1 : suivant (glissé vers la gauche) ; -1 : précédent ; 0 sous 40 px ou si le geste est plutôt vertical. */
export function balayage(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SEUIL || Math.abs(dy) >= Math.abs(dx)) return 0;
  return dx < 0 ? 1 : -1;
}

/** x, y dans [0, 1] ; rx = (0,5 − y) × 8 deg, ry = (x − 0,5) × 10 deg, gx et gy en pourcentage. */
export function inclinaison(x: number, y: number): Record<'--rx' | '--ry' | '--gx' | '--gy', string> {
  return {
    '--rx': `${(0.5 - y) * 8}deg`,
    '--ry': `${(x - 0.5) * 10}deg`,
    '--gx': `${x * 100}%`,
    '--gy': `${y * 100}%`,
  };
}
