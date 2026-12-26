# Sélections nationales

Modèles, services d'écriture et lecture publique des équipes nationales. L'écriture passe par `services.py` seulement ;
il n'y a aucune route d'écriture.

## Règle des mineurs

Jusqu'à ce que l'accord du responsable légal soit géré (spec 5a), un joueur est traité comme mineur s'il est marqué
`Joueur.mineur`, **ou** s'il figure dans l'effectif d'une sélection Jeunes, quel que soit l'état de celle-ci (brouillon et
retirée comprises). Un joueur masqué (`Joueur.masque`, demande de retrait) est traité de même (spec 3b, § 5), et
`joueurs.lecture.affichables()` écarte par cette règle tous les joueurs retenus. La règle vaut alors pour toutes ses
sélections :

- sa ligne d'effectif ne montre que son pseudo et titulaire ou remplaçant, jamais son nom ;
- **aucun** nom ne figure dans l'effectif d'une sélection dès qu'un de ses joueurs est retenu : un seul joueur sans nom
  parmi des joueurs nommés le désignerait ;
- un résultat est attribué à la sélection, jamais à lui ; aucun résultat d'une sélection Jeunes ne nomme un joueur ;
- la photo d'équipe de ses sélections est retenue, comme celle de toute sélection Jeunes ;
- aucune ligne d'effectif de ses sélections ne mène à un profil (`profils_liables`) : un seul pseudo sans lien le
  désignerait.

La réponse ne dit jamais qu'une information est retenue.

**Toute lecture future** (profils, panel, export, image de partage) passe par `mineurs.RegleMineurs` : aucun autre module
ne teste le marqueur ou la catégorie pour retenir une information, et ne lit la photo, le rang, le capitanat, le nombre de
sélections, le pseudo d'un résultat ou le nom d'un joueur d'une sélection autrement que par elle.
Cette lecture se fait sous `lecture.instantane()` : sans état unique de la base, une écriture concurrente laisserait passer une
information retenue.

Côté écriture, un joueur entré en Jeunes est marqué mineur et le reste (levée par `enregistrer_joueur`) ; la sortie d'un
joueur retenu détache la photo d'équipe. Une sélection Jeunes refuse un joueur dont le nom est enregistré, par son
effectif comme par un changement de catégorie : le nom se retire d'abord.

Limites connues : une photo déjà publiée reste lisible par qui connaît son adresse ; un texte libre (compétition,
actualité) peut nommer un mineur.
