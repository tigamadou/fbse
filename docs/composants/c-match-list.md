# c-match-list

- **Rôle** : des matchs en liste, un `c-match-row` par match
- **Code** : `apps/web/src/composants/MatchList/`
- **Pages** : matchs d'un tournoi, profils ; démonstration : `/demo/composants/c-match-list`
- **Lot** : Brackets et matchs, 9 · **Statut** : fait

`MatchList` est un composant serveur, sans titre ; les groupes par journée et la pagination sont à la page.

| Propriété | Valeurs | Défaut |
| --- | --- | --- |
| `langue` | `fr`, `en` | obligatoire |
| `lignes[].match` | `MatchServi` | obligatoire |
| `lignes[].tour` | nom du tour, déjà traduit | obligatoire |
| `lignes[].tournoi`, `lang` | nom du tournoi, et sa langue si elle diffère de la page | absents |
| `lignes[].adresse` | adresse localisée de la fiche | aucun lien |
| `lignes[].jour` | `AAAA-MM-JJ` | pas de date |
| `lignes[].camp` | `a` ou `b` : ce camp en premier, avec « Victoire » ou « Défaite » | ordre du match |

- **Ordre** : celui reçu. Liste vide : rien.
- **Score** : absent sur un forfait, un match à venir ou annulé. **Heure** : absente d'un match annulé, ou terminé et
  daté.
