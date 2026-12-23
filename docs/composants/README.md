# Registre des composants

Un fichier par composant, nommé d'après sa classe BEM (`c-news-card.md`). Un fichier chacun évite que deux lots modifient
le même document. Le créer ou le mettre à jour dans le même commit que le composant.

```markdown
# c-news-card

- **Rôle** : carte d'une actualité
- **Code** : `apps/web/src/composants/NewsCard/`
- **Pages** : accueil, actualités
- **Lot** : L1 · **Statut** : fait
```

Classes déjà fournies par le socle SCSS (`apps/web/src/styles/`) : `l-section`, `l-container`, `l-section-head`, `u-sr-only`.
