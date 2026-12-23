# Conventions JavaScript

- Composants serveur par défaut ; composant client seulement pour une interaction (carrousel, onglets, filtres, modales,
  copie de lien). Contenu et liens utilisables sans JavaScript.
- Un dossier par composant : `apps/web/src/composants/<Nom>/` avec le composant, son fichier SCSS et ses tests.
- États portés par des attributs (`aria-selected`, `aria-expanded`, `aria-pressed`, `hidden`, `data-state`) ; le CSS les
  cible. Pas de style en ligne, sauf variables CSS (ex. inclinaison du coverflow `--rx`, `--ry`).
- Aucun texte en dur : libellés lus dans les dictionnaires FR/EN.
- Respecter `matchMedia('(prefers-reduced-motion: reduce)')` pour toute animation automatique.
