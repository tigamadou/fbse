const interactions = {
  fermer: 'Fermer',
  demo: {
    dialogue: {
      titre: 'Dialogue',
      exemples: { court: 'Contenu court', long: 'Contenu long', titreLong: 'Titre long, sans sous-titre' },
      court: {
        declencheur: 'Partager',
        titre: 'Partager ce tournoi',
        sousTitre: 'Open National Tekken 8 — Étape 3',
        texte: 'Envoyez le lien du tournoi à vos coéquipiers.',
        lien: 'Voir les composants',
        bouton: 'Copier le lien',
      },
      long: {
        declencheur: 'Lire le règlement',
        titre: 'Règlement',
        sousTitre: 'Open National Tekken 8',
        paragraphe: 'Chaque joueur se présente à l’heure indiquée et respecte les décisions des arbitres.',
        lien: 'Fin du règlement, voir les composants',
      },
      titreLong: {
        declencheur: 'Voir la convocation',
        titre: 'Convocation à la troisième étape de l’Open national de Tekken 8 à Abomey-Calavi',
        texte: 'Présentez-vous à l’accueil avec une pièce d’identité.',
      },
      page: 'Ce paragraphe allonge la page, pour vérifier qu’elle reste fixe derrière le dialogue ouvert.',
    },
    onglets: {
      titre: 'Onglets',
      exemples: { liens: 'En liens', longs: 'Libellés longs', panneaux: 'À panneaux' },
      barres: { liens: 'Sections du tournoi', longs: 'Rubriques détaillées', panneaux: 'Détails du tournoi' },
      liens: {
        presentation: 'Présentation',
        participants: 'Participants',
        bracket: 'Bracket',
        calendrier: 'Calendrier',
        resultats: 'Résultats',
      },
      longs: {
        reglement: 'Règlement et conditions de participation',
        calendrier: 'Calendrier des phases qualificatives',
        classement: 'Classement national provisoire',
      },
      panneaux: {
        format: {
          libelle: 'Format de la compétition',
          texte: 'Poules de quatre joueurs, puis élimination directe à partir des huitièmes de finale.',
        },
        infos: {
          libelle: 'Informations pratiques',
          texte: 'Accueil des joueurs dès 9 h à Abomey-Calavi. Chaque joueur apporte sa manette.',
        },
        resultats: { libelle: 'Résultats et classements' },
      },
      rienAAfficher: 'Rien à afficher pour le moment.',
    },
  },
};

export default interactions;
