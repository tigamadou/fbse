# c-form

- **Rôle** : formulaire à action serveur, avec résumé des erreurs, saisie conservée et écran de succès
- **Code** : `apps/web/src/composants/Form/`
- **Pages** : tous les formulaires ; démonstration : `/demo/composants/c-form`
- **Lot** : Fondations, formulaires · **Statut** : fait

```tsx
<Form
  action={action}
  conservables={CONSERVABLES}
  textes={{ envoyer, titreResume, titreSucces, titrePanne, panne }}
  succes={succes}
>
  {({ valeur, erreur }) => (
    <Field type="texte" nom="nom" libelle={libelle} textes={mentions} valeur={valeur('nom')} erreur={erreur('nom')} />
  )}
</Form>
```

`Form` est un composant client : le composant qui l'emploie l'est aussi, car il lui passe une fonction. L'action suit
`(precedent: EtatFormulaire, donnees: FormData) => Promise<EtatFormulaire>` et répond avec `refuser` ou `accepter`
(`etat.ts`, utilisable côté serveur).

- **Valeurs conservées** : `lireValeurs(donnees, CONSERVABLES)`, liste blanche, la même pour l'action et pour
  `conservables`. Ne jamais y mettre un mot de passe ni un fichier. Un interrupteur allumé par défaut s'écrit
  `valeur={valeur('alertes') ?? 'on'}`.
- **Vérification** : toujours par le serveur (`noValidate`).
- **Identifiants** : un champ d'un `Form` garde l'identifiant par défaut, que visent les liens du résumé.
- **États** : initial, en cours (bouton occupé), refusé (résumé avant les champs), panne (bloc avant les champs),
  accepté (le succès remplace tout).
- **Appel interrompu** entre le navigateur et le site (coupure, 502, redéploiement) : après hydratation, le rejet de
  l'action devient l'état de panne. La saisie de `conservables` est gardée et le formulaire se renvoie sans recharger.
  `panne` dit l'envoi non confirmé, pas échoué : seule la réponse a pu manquer. Les erreurs de navigation de Next sont
  relancées. `useEnvoi` (`envoi.ts`) et `Blocage` portent ce comportement, partagés avec `c-contact-form`.
- **Focus** : sur le résumé à chaque refus, sur le bloc à chaque panne, sur le succès à l'acceptation, avec
  ou sans JavaScript.
- **Sans JavaScript** : envoi, erreurs, saisie conservée et succès fonctionnent.
- `ResumeErreurs({ titre, erreurs, focaliser? })` et `Succes({ titre, focaliser?, children })` s'emploient aussi seuls.

## Limite d'envoi

Next.js refuse un envoi d'action serveur de plus de 1 Mo avant la validation, donc sans message de champ. Sans JavaScript,
la réponse est un 500 et la saisie est perdue. Avec JavaScript, l'état de panne s'affiche et la saisie est gardée, mais un
nouvel essai échoue tant que le fichier est trop lourd. Avant le premier vrai formulaire à fichier, régler
`experimental.serverActions.bodySizeLimit` dans `next.config.ts` ou contrôler aussi la taille côté client.

## Démonstration

`FormulaireDemo({ langue, textes })` valide dans une action serveur, sans API, et n'enregistre rien. L'action répond 404
hors `FBSE_ENV=local`, car la porte du proxy ne juge que l'adresse. `textes` (`TextesDemo`) se prépare côté serveur avec
`textesDemo(dictionnaire)` (`textes.ts`), qui ne garde que les textes affichés.

L'adresse e-mail est bornée à 254 caractères avant d'être vérifiée : toute validation serveur borne une saisie libre
avant de lui appliquer une expression régulière.
