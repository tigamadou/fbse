# c-contact-form

- **Rôle** : formulaire de contact, qui ne perd jamais la saisie et n'annonce jamais un faux succès
- **Code** : `apps/web/src/composants/ContactForm/`
- **Pages** : contact ; démonstration : `/demo/composants/c-contact-form?cas=succes|panne|limite`
- **Lot** : Fédération, contact · **Statut** : fait

```tsx
<ContactForm
  action={envoyerContact}
  langue={langue}
  objetInitial="general"
  pageInitiale={pageConcernee(objetInitial, page)}
  courrielSecours={SITE.courrielSecours}
  confidentialite={adresseDisponible('confidentialite', langue)}
  textes={textesContactForm(langue)}
/>
```

Composant client. L'action est une action serveur `(precedent: EtatContact, donnees) => Promise<EtatContact>` ; les
textes, des chaînes seules, se préparent côté serveur (`textes.ts`). Il reprend le montage de `c-form` et son envoi
(`useEnvoi`, `Blocage`) sans l'employer, car `c-form` n'affiche ni référence, ni limite, ni adresse de secours.

- **Champs** : objet, média (Presse), page ou profil concerné (Signalement), nom, e-mail, message, accord. Leurs noms
  sont les clés de l'API, qui seule valide.
- **Objets** : question générale, presse, partenariat, affiliation, tournoi, référencement d'une communauté ou d'un lieu
  (`referencement`, sans champ propre), signalement. `?objet=` choisit l'objet initial.
- **Page préremplie** : `pageInitiale`, facultative, donne la valeur de départ de « Page ou profil concerné » ; la saisie
  prime après un refus, même vidée. La page la tire de `?objet=signalement&page=<chemin du site>` et la filtre
  (`contact/page-concernee.ts`) ; le formulaire et la page de contact ne la reprennent pas ailleurs ; seul
  `c-lang-switch` la garde, encodée, dans ses liens, comme tout paramètre d'adresse.
- **Champs conditionnels** : tous rendus. Ceux d'un autre objet, les mentions « (objet …) » et la note de signalement ne
  sont masqués qu'une fois le composant hydraté (`is-hydrate`), au prix d'un réajustement à ce moment-là : sans
  JavaScript, ou tant que les scripts ne sont pas chargés, tout reste affiché avec sa portée.
- **Appel interrompu** entre le navigateur et le site : après hydratation, le rejet de l'action devient l'état de panne,
  saisie gardée, et le formulaire se renvoie sans recharger. Les erreurs de navigation de Next sont relancées.
- **États** : initial, en cours, refusé (résumé des erreurs), panne ou limite (bloc avant les champs, saisie gardée ;
  la panne donne l'adresse de secours), accepté (référence et adresse saisie).
- **Champ piège** `site_web` : hors de l'écran, du clavier et des lecteurs d'écran.
- **Confidentialité** : sans adresse, la mention reste en texte, sans lien. Avec, le lien s’ouvre dans un nouvel onglet
  (la saisie reste en place) et sa zone tactile fait 44 px.

## Démonstration

Un formulaire par page, choisi par `?cas=`. Rien n'est envoyé : `panne` fait passer le vrai relais par une connexion
refusée, `limite` par une réponse 429. Les actions répondent 404 hors `FBSE_ENV=local`.
