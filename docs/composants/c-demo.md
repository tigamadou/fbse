# c-demo

- **Rôle** : mise en page des démonstrations de composants
- **Code** : `apps/web/src/composants/Demo/`
- **Pages** : `/demo/composants` et `/demo/composants/<nom>`
- **Lot** : Fondations, socle · **Statut** : fait

- `PageDemo({ titre, langue, children })` : le seul `<main>` de la page, un `h1`, un retour vers la liste.
- `Exemple({ titre, sombre?, children })` : une section titrée en `h2`. Son contenu est en flux normal ; pour aligner
  plusieurs éléments, les réunir dans `<div className="c-demo__rangee">`.
- `listerComposants(dossier)` : la liste se construit seule à partir des dossiers qui ont un `page.tsx`.
- `e2e/outils/demo.ts` : `verifierDemo(page, info, 'c-x')` contrôle FR et EN (200, axe, débordement, capture).

Ajouter une démonstration : créer `app/[langue]/(demo)/demo/composants/c-x/page.tsx` sur le modèle de `c-button`
(`generateMetadata` avec `indexer: false`, puis `PageDemo` et des `Exemple`). La porte de production est déjà posée par
`src/proxy.ts`, avant tout rendu : hors `FBSE_ENV=local`, toute adresse `/demo…` répond 404 sans contenu. Le
`notFound()` de `demo/layout.tsx` n'est qu'une seconde barrière : seul, il laisse la page partir dans la réponse. Une
nouvelle page sous `demo/` est fermée d'office. Son `notFound()` pour une langue inconnue reste de mise, comme dans le
modèle, mais la fermeture en production n'en dépend pas. Toucher au `matcher` ou aux adresses non réécrites de
`src/proxy.ts` demande de garder ces préfixes couverts (`proxy.test.ts`).
