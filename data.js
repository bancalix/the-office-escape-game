/* =====================================================================
   THE OFFICE — Les Dundies ont disparu
   FICHIER DE CONFIGURATION UNIQUE
   ---------------------------------------------------------------------
   Tous les textes, numéros de cartes et réponses du jeu sont ici.
   Tu peux modifier ce fichier sans toucher au reste du code.

   ⚠ Les réponses ne sont PAS écrites en clair : ce sont des « hash »
     (empreintes SHA-256). Pour changer une réponse, ouvre outil.html
     dans ton navigateur, tape la nouvelle réponse, et recopie le hash
     obtenu à la place de l'ancien.

   ⚠ Respecte la ponctuation : guillemets "…", virgules entre les
     éléments, crochets [ ] et accolades { }. Si l'appli affiche une page
     blanche après une modification, c'est souvent une virgule oubliée.

   ⚠ Après chaque modification mise en ligne, augmente le numéro
     VERSION dans sw.js pour que les iPhone récupèrent la nouvelle version.
   ===================================================================== */

window.GAME = {

  titre: "The Office",
  sousTitre: "Les Dundies ont disparu",

  dureeMinutes: 90,        // durée du chronomètre
  penaliteMinutes: 2,      // pénalité par erreur

  // « Sel » ajouté avant le hachage. Si tu le changes, il faut
  // recalculer TOUS les hash avec outil.html.
  sel: "dundies-scranton",

  /* ------------------------------------------------------------------
     MACHINES (cartes vertes). La clé est le numéro de la carte.
     « indices » : identifiants des énigmes (voir plus bas) proposées
     par le bouton « Indices » de la machine.
     ------------------------------------------------------------------ */
  machines: {

    "12": {
      type: "gelee",
      titre: "Machine 12",
      image: "img/gelee.jpg",
      consigne: "Faites tourner la gelée avec le doigt.",
      modificateur: "+6",
      angleRevelation: 180,   // angle (en degrés) où le modificateur devient lisible
      indices: ["gelee"]
    },

    "30": {
      type: "telephone",
      titre: "Machine 30",
      numeros: [
        { hash: "0c3fa9fedf987acf4c0db4e333dd149d018a71cbb659a36e95b889b6cb6d272b",
          resultat: "Piochez les cartes 20, 26, 81, 82, 83, 84" },
        { hash: "340da3fa24f7028f9f9641b81f8ca0d630a49b9520d33d3d4b697c144ca6ed9a",
          resultat: "Piochez la carte 54" },
        { hash: "7983fc2ea3353b1c713988746645769e7395db4ffd2a064ce76bb0f62453abee",
          resultat: "Piochez la carte 40" },
        // Numéro de Michael : pas de pénalité, pas de résultat.
        { hash: "96dca036f79b077f693696fc30f5d5313e1241cd770969588d3732adf5505e67",
          resultat: "No answer.", neutre: true },
        // Numéro de Dwight (fausse piste du journal) : « No answer. » AVEC pénalité.
        { hash: "b261ad3c5541afa3814276b5076b2363fb98f51f3a375e424b74dcc833c2255d",
          resultat: "No answer.", neutre: true, penalite: true },
        { hash: "281653968dc171114dd4f417df99057bc97b22142e3b9838c4eb4e127e8d70ae",
          resultat: "No answer.", neutre: true, penalite: true }
      ],
      erreur: "Ce numéro n'est pas attribué.",
      indices: ["bob", "creed", "scarn"]
    },

    "68": {
      type: "schrute",
      titre: "Machine 68",
      entete: "SCHRUTE SECURITY SYSTEMS",
      bandeau: "S.S.S. — ACCESS CONTROL",
      // Ordre d'affichage des boutons (comme sur la carte imprimée).
      // L'« id » sert au hachage de la séquence : ne pas le traduire.
      boutons: [
        { id: "JAUNE",  label: "Jaune",  couleur: "#F2C72B", texte: "#1E2F4A" },
        { id: "BLANC",  label: "Blanc",  couleur: "#F4F4F0", texte: "#1E2F4A" },
        { id: "ROUGE",  label: "Rouge",  couleur: "#D3312B", texte: "#FFFFFF" },
        { id: "VERT",   label: "Vert",   couleur: "#2E9E4F", texte: "#FFFFFF" },
        { id: "VIOLET", label: "Violet", couleur: "#7B3FA6", texte: "#FFFFFF" },
        { id: "BLEU",   label: "Bleu",   couleur: "#2C6BD3", texte: "#FFFFFF" }
      ],
      longueurSequence: 6,
      hashSequence: "a38b4d87c3b0243d122ea0a1c0761ab4bfa54bb4d6e8593ba2c428cd80980b8e",
      libelleReference: "Référence du colis",
      exempleReference: "X-0000",
      hashReference: "8bbb2d19a744fb7e450e9adff6cc83f9b79b4c340e9ec78f832d1f2f63a06a01",
      erreur: "Unauthorized access. Dwight has been notified.",
      resultat: "Piochez la carte 90.",
      indices: ["schema"]
    }
  },

  /* ------------------------------------------------------------------
     RAPPORT FINAL (ouvert en tapant le numéro de carte ci-dessous)
     Le hash correspond aux « id » des bonnes réponses, dans l'ordre
     des questions, séparés par | (voir outil.html).
     ------------------------------------------------------------------ */
  rapport: {
    carte: "117",
    titre: "Rapport final",
    questions: [
      { id: "organisateur", label: "Qui a organisé la disparition des Dundies ?", options: "personnages" },
      { id: "fax",          label: "Qui a envoyé les fax ?",                        options: "personnages" },
      { id: "deplacement",  label: "Qui a déplacé la caisse ?",                     options: "personnages" },
      { id: "caisse",       label: "Quelle caisse Creed a-t-il prise ?",
        options: [ { id: "D1207", label: "D-1207" }, { id: "F0814", label: "F-0814" } ] },
      { id: "objectif",     label: "Quel était l'objectif de l'organisateur ?",
        options: [
          { id: "spectacle",  label: "Mettre en scène sa propre victoire de façon spectaculaire" },
          { id: "annuler",    label: "Annuler la cérémonie des Dundies" },
          { id: "revendre",   label: "Revendre les trophées" },
          { id: "blague",     label: "Faire une blague à Dwight" },
          { id: "pam",        label: "Éviter à Pam le Dundie Longest Engagement" }
        ] }
    ],
    listes: {
      personnages: [
        { id: "michael", label: "Michael" }, { id: "dwight",  label: "Dwight" },
        { id: "jim",     label: "Jim" },     { id: "pam",     label: "Pam" },
        { id: "angela",  label: "Angela" },  { id: "kevin",   label: "Kevin" },
        { id: "oscar",   label: "Oscar" },   { id: "creed",   label: "Creed" },
        { id: "toby",    label: "Toby" },    { id: "darryl",  label: "Darryl" },
        { id: "stanley", label: "Stanley" }, { id: "ryan",    label: "Ryan" }
      ]
    },
    hash: "81343b6fa12d12443dbe3494d34208eb2413ea220ce5c036e8b9492dd2919923",
    resultat: "Rapport validé. Enquête terminée !",
    erreur: "Rapport incorrect.",
    indices: ["rapport"]
  },

  /* ------------------------------------------------------------------
     ÉNIGMES ET INDICES
     « cartes » : numéros qui ouvrent ces indices quand on les tape.
     Chaque énigme : 3 indices + 1 solution, révélés un par un.
     ------------------------------------------------------------------ */
  enigmes: [
    { id: "gelee", titre: "La gelée", cartes: ["10", "12"],
      indices: [
        "Observez attentivement le décor de la carte 10, près de la gelée.",
        "La carte 12 est une machine : entrez 12 dans l'application et faites tourner la gelée.",
        "La gelée révèle un modificateur +6. Ajoutez-le au numéro de la machine."
      ],
      solution: "12 + 6 = 18. Piochez la carte 18." },

    { id: "pam", titre: "La liste de Pam", cartes: ["21", "11", "13", "100", "101", "102", "103"],
      indices: [
        "Pam veut faire disparaître une ligne de la liste des Dundies (carte 13) sans abîmer le document.",
        "Parmi les objets de la réception, un seul efface proprement et permet de réécrire par-dessus.",
        "C'est le correcteur (carte 11)."
      ],
      solution: "11 + 13 = 24. Piochez la carte 24." },

    { id: "fax", titre: "Le fax du futur", cartes: ["24", "25"],
      indices: [
        "Le fax décrit un trajet précis de Dwight, étape par étape.",
        "Repérez sur le plan des bureaux, dans l'ordre : le bureau vitré de Jim, le bureau de Dwight, la cuisine.",
        "Reliez ces trois points sur le plan tourné de côté : le tracé dessine un chiffre."
      ],
      solution: "Le tracé forme un 1. Piochez la carte 01." },

    { id: "bob", titre: "Rappeler Bob Vance", cartes: ["01", "19"],
      indices: [
        "Cherchez le numéro de Bob Vance dans les annexes.",
        "Son entreprise sponsorise le journal The Scranton Post.",
        "Composez le numéro de la publicité Vance Refrigeration sur le téléphone de la machine 30."
      ],
      solution: "Composez le 555-0148 sur la machine 30." },

    { id: "jim", titre: "La blague de Jim", cartes: ["20", "26", "81", "82", "83", "84"],
      indices: [
        "Jim parle d'un « fil » : une des blagues correspond à sa phrase.",
        "Additionnez le modificateur rouge affiché sur la blague, pas son numéro de carte.",
        "C'est le fil rouge suivi par Dwight (carte 84), modificateur +9."
      ],
      solution: "26 + 9 = 35. Piochez la carte 35." },

    { id: "protocole", titre: "Le protocole de Dwight", cartes: ["35", "27"],
      indices: [
        "Jim s'est un jour déguisé en Dwight avec des lunettes. Que disait-il alors ?",
        "« Bears. Beets. Battlestar Galactica. » Trouvez ces trois images sur la grille de la carte 27.",
        "Ours = N, betterave = W, vaisseau = F : NWF. Cherchez ce code dans la légende du plan des bureaux."
      ],
      solution: "NWF correspond à la carte 59. Piochez la carte 59." },

    { id: "scranton", titre: "Retrouver Michael", cartes: ["59", "31", "55", "56", "57", "58"],
      indices: [
        "Partez de la station-service et suivez les indications de chaque témoin (cartes 55 à 58) sur le plan de Scranton.",
        "Le bon parcours : station-service 22, boulangerie 33 à l'est, animalerie 42 deux intersections au sud, restaurant chinois 28 à l'ouest.",
        "Le téléphone a été confié au commerce situé juste en face du restaurant chinois 28."
      ],
      solution: "L'épicerie. Piochez la carte 89." },

    { id: "sudoku", titre: "Le sudoku de Kevin", cartes: ["89", "92"],
      indices: [
        "Scannez le QR code de la carte 92 pour obtenir la grille de Kevin, puis complétez-la.",
        "Le Keleven est la case l5c4 : ligne 5 (tout en bas), colonne 4.",
        "La case l5c4 contient un 3."
      ],
      solution: "Le dossier porte le numéro 03. Piochez la carte 03." },

    { id: "creed", titre: "La caisse de Creed", cartes: ["03"],
      indices: [
        "Creed s'intéresse aux fournitures. Cherchez sa petite annonce dans le journal.",
        "Certaines majuscules de l'annonce sont mal placées : lisez-les à la suite.",
        "Elles forment « CALL ME ». Appelez le numéro de l'annonce sur le téléphone de la machine 30."
      ],
      solution: "Composez le 555-0173 sur la machine 30, puis piochez la carte 40." },

    { id: "angela", titre: "Les vérités d'Angela", cartes: ["40", "36"],
      indices: [
        "Une seule des quatre affirmations d'Angela est fausse.",
        "Pensez au sort de son chat Sprinkles.",
        "Sprinkles n'est pas morte de manière naturelle : le mensonge est le +8."
      ],
      solution: "36 + 8 = 44. Piochez la carte 44." },

    { id: "reserve", titre: "Les anciens locaux", cartes: ["44", "45", "52"],
      indices: [
        "Les objets de cette réserve ne sont peut-être pas disposés au hasard.",
        "Observez particulièrement l'échelle, les étagères et le câble électrique.",
        "Ces éléments dessinent le nombre 46. Piochez cette carte."
      ],
      solution: "L'échelle et les étagères forment un 4, le câble un 6. Piochez la carte 46." },

    { id: "film", titre: "Threat Level Midnight", cartes: ["46", "201", "202", "203", "204", "205", "206", "207", "208", "209"],
      indices: [
        "Regardez le film de Michael, Threat Level Midnight : https://youtu.be/7iPyz6Yqwl4",
        "Remettez les neuf scènes dans l'ordre du film : les bords des cartes forment alors un calcul.",
        "Le film commence par la première sélection de hockey (209) et se termine par le titre de champion du NHL All-Star Game (207)."
      ],
      solution: "Ordre : 209, 202, 205, 203, 208, 201, 206, 204, 207. Le calcul des jonctions donne 53. Piochez la carte 53." },

    { id: "scarn", titre: "Authentifier la signature", cartes: ["53", "48", "50"],
      indices: [
        "Comparez le numéro de contact de l'agent Scarn avec vos documents permanents.",
        "Le 555-0101 est le numéro de Michael. Pour authentifier la signature, il faut joindre David Wallace.",
        "Dans le journal, David Wallace cherche un associé pour « Suck It » : son numéro y figure. Composez-le sur le téléphone de la machine 30."
      ],
      solution: "Composez le 555-0196 sur la machine 30." },

    { id: "schema", titre: "Le schéma de Dwight", cartes: ["54", "60", "71", "72", "73", "74"],
      indices: [
        "Les quatre fragments appartiennent à une seule et même installation.",
        "Assemblez les fragments de façon à prolonger les lignes. Tous les tracés ne vous concernent pas.",
        "Regardez les symboles présents sur vos badges d'enquêteurs et suivez les deux tracés correspondants, dans l'ordre des badges."
      ],
      solution: "Rouge, bleu, vert, jaune, violet, blanc, puis D-1207." },

    { id: "rapport", titre: "Le rapport final", cartes: ["90"],
      indices: [
        "Chaque question a sa réponse dans une carte que vous avez conservée.",
        "Organisateur : cartes 50 et 117. Fax : carte 35. Déplacement : cartes 59 et 20. Caisse de Creed : carte 40.",
        "Relisez le plan de l'opération en cinq étapes, sur la carte 117."
      ],
      solution: "Michael ; Jim ; Dwight ; F-0814 ; mettre en scène sa propre victoire de façon spectaculaire." }
  ],

  /* ------------------------------------------------------------------
     TEXTES DE L'INTERFACE
     ------------------------------------------------------------------ */
  textes: {
    nouvellePartie: "Nouvelle partie",
    reprendre: "Reprendre",
    confirmerNouvelle: "Une partie est en cours. Tout effacer et recommencer ?",
    saisieCarte: "Numéro de carte",
    ouvrir: "Ouvrir",
    carteInconnue: "Aucune machine ni indice pour cette carte.",
    penaliteManuelle: "Pénalité",
    confirmerPenalite: "Appliquer une pénalité de 2 minutes (carte erreur) ?",
    pause: "Pause",
    enPause: "Partie en pause",
    confirmerPause: "Mettre le chronomètre en pause ?",
    confirmerIndice: "Afficher l'indice {n} ?",
    confirmerSolution: "Afficher la solution ?",
    confirmerRapport: "Envoyer le rapport ? Une erreur coûte 2 minutes.",
    rapportIncomplet: "Répondez à toutes les questions.",
    finTitre: "Enquête terminée",
    journal: "Résultats obtenus"
  }
};
