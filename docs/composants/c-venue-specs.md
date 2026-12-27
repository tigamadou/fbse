# c-venue-specs

- **Rôle** : les caractéristiques d'un lieu
- **Code** : `apps/web/src/composants/VenueSpecs/`
- **Pages** : fiche d'un lieu ; démonstration : `/demo/composants/c-venue-specs`
- **Lot** : `8-lieux-composants` (mission lieux-communautes) · **Statut** : fait

```ts
VenueSpecs(p: { lieu: FicheLieu; langue: Langue }) // composant serveur
aDesCaracteristiques(lieu: FicheLieu): boolean     // faux : la page n'écrit pas le titre du bloc
```

Sans titre ni conteneur : ils sont à la page. Sans ligne à montrer, il ne rend rien.

- **Lignes**, dans l'ordre : capacité, postes, équipement, connexion, accessibilité, horaires, tournois accueillis. Seules les
  lignes remplies sont montrées ; un nombre nul et une clé d'équipement inconnue ne comptent pas.
- **Sous 768 px** (19b) : libellé au-dessus de la valeur. **Au-delà** (19a) : deux colonnes, une ligne sur deux teintée.
- **Langue** : les textes saisis servis dans une autre langue que la page portent `lang` ; les libellés et les équipements sont
  traduits.
