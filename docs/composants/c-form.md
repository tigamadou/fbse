# c-form

- **Rôle** : formulaire à action serveur, avec résumé des erreurs, saisie conservée et écran de succès
- **Code** : `apps/web/src/composants/Form/`
- **Pages** : tous les formulaires ; démonstration : `/demo/composants/c-form`
- **Lot** : Fondations, formulaires · **Statut** : fait

```tsx
<Form action={action} textes={{ envoyer, titreResume, titreSucces }} succes={succes}>
  {({ valeur, erreur }) => (
    <Field type="texte" nom="nom" libelle={libelle} textes={mentions} valeur={valeur('nom')} erreur={erreur('nom')} />
  )}
</Form>
```

`Form` est un composant client : le composant qui l'emploie l'est aussi, car il lui passe une fonction. L'action suit
`(precedent: EtatFormulaire, donnees: FormData) => Promise<EtatFormulaire>` et répond avec `refuser` ou `accepter`
(`etat.ts`, utilisable côté serveur).

- **Valeurs conservées** : `lireValeurs(donnees, CONSERVABLES)`, liste blanche. Ne jamais y mettre un mot de passe ni
  un fichier. Un interrupteur allumé par défaut s'écrit `valeur={valeur('alertes') ?? 'on'}`.
- **Vérification** : toujours par le serveur (`noValidate`).
- **Identifiants** : un champ d'un `Form` garde l'identifiant par défaut, que visent les liens du résumé.
- **États** : initial, en cours (bouton occupé), refusé (résumé avant les champs), accepté (le succès remplace tout).
- **Focus** : sur le résumé à chaque refus, sur le succès à l'acceptation, avec ou sans JavaScript.
- **Sans JavaScript** : envoi, erreurs, saisie conservée et succès fonctionnent.
- `ResumeErreurs({ titre, erreurs, focaliser? })` et `Succes({ titre, focaliser?, children })` s'emploient aussi seuls.

## Limite d'envoi

Next.js refuse un envoi d'action serveur de plus de 1 Mo, avant la validation : ni message de champ, ni saisie
conservée. Sans JavaScript la réponse est un 500 ; avec JavaScript la page d'erreur remplace le formulaire. Avant le
premier vrai formulaire à fichier, régler `experimental.serverActions.bodySizeLimit` dans `next.config.ts` ou contrôler
aussi la taille côté client.

## Démonstration

`FormulaireDemo({ langue, textes })` valide dans une action serveur, sans API, et n'enregistre rien. L'action répond 404
hors `FBSE_ENV=local`, car la porte du proxy ne juge que l'adresse. `textes` (`TextesDemo`) se prépare côté serveur avec
`textesDemo(dictionnaire)` (`textes.ts`), qui ne garde que les textes affichés.

L'adresse e-mail est bornée à 254 caractères avant d'être vérifiée : toute validation serveur borne une saisie libre
avant de lui appliquer une expression régulière.
