const coverflow = {
  surtitre: 'Jeux officiels FBSE',
  titre: 'Les jeux officiels',
  liste: 'Jeux officiels',
  choix: 'Choisir un jeu',
  precedent: 'Jeu précédent',
  suivant: 'Jeu suivant',
  pause: 'Mettre le défilement en pause',
  reprendre: 'Relancer le défilement',
  carrousel: 'carrousel',
  diapositive: 'diapositive',
  afficher: (nom: string) => `Afficher ${nom}`,
  voirPage: (nom: string) => `Voir la page ${nom}`,
  position: (nom: string, i: number, n: number) => `${nom}, ${i} sur ${n}`,
  demo: {
    titre: 'Jeux en perspective',
    six: 'Six jeux avec images',
    sansImage: 'Six jeux sans image',
    deux: 'Deux jeux',
    un: 'Un seul jeu',
    longs: 'Noms longs',
  },
};

export default coverflow;
