/* =========================================================================
   CHAPITRE 3, MISSION 4 : « Bouchon »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c3m4', chapitre: 3, numero: 4, titre: 'Bouchon', perso: 'grenadier',
    // Mira approche du camp par la nationale, bouchée par les voitures abandonnées du premier
    // jour. Cette fois, elle avance : les monstres sont devant elle, sur la route, et viennent
    // vers elle (l'écran est en miroir, comme « La Débandade »). Les voitures ont perdu des
    // portières, des roues : quelqu'un les démonte (le Ferrailleur, mission 5).
    // Une grenade sur une voiture déclenche son alarme (voitures.js) : les monstres s'y
    // regroupent, et une seule grenade les emporte. En hardcore, la Diva couvre les alarmes.
    miroir: true,
    decor: 'bouchon',
    voitures: {
        // fx : où elle est (part de la largeur, côté jeu : les monstres arrivent par la droite) ; ligne : sa hauteur
        liste: [[0.32, 290], [0.44, 110], [0.56, 220], [0.7, 320], [0.8, 150]],
        // duree : secondes d'alarme ; glisse : vitesse à laquelle ils rejoignent sa ligne ;
        // traine : part de leur pas qu'ils perdent près d'elle (ils traînent autour)
        normal: { duree: 6, glisse: 55, traine: 0.7 },
        hardcore: { duree: 4.5, glisse: 45, traine: 0.5 },
        // Ce que dit Mira quand une alarme se déclenche (sans arrêter le jeu)
        repliques: [
            'Tout le monde au concert ! Places debout uniquement.',
            'Approchez, approchez ! La jolie voiture chante pour vous.',
            'Une alarme, une foule… mes deux choses préférées.',
            'Serrez-vous bien. Encore un peu. Parfait.'
        ]
    },
    objectif: { normal: 80, hardcore: 100 },
    apparition: {
        normal: { depart: 1.45, min: 0.95, acceleration: 0.006, groupe: 0.2, tank: 0.05, pourri: 0.08, promeneur: 0.05 },
        hardcore: { depart: 1.2, min: 0.8, acceleration: 0.007, groupe: 0.28, tank: 0.07, pourri: 0.08, promeneur: 0.06, chanteuse: 0.03 }
    },
    debut: [
        { qui: 'mira', texte: 'Une grenade sur une voiture : l\'alarme les attire, ils se serrent autour… et un seul boum pour tous. Chaque voiture ne sonne qu\'une fois.', bouton: 'Compris !' }
    ],
    pendant: [
        { a: 0.35, qui: 'mira', texte: 'Cette voiture n\'a plus de roues. Celle-là, plus de portières. Quelqu\'un fait ses courses.' },
        { a: 0.75, qui: 'mira', texte: 'J\'entends quelque chose, au loin. Du métal qu\'on traîne. … Plus tard, Mira. Plus tard.' }
    ],
    debriefQui: 'mira',
    debrief: {
        normal: 'La nationale est dégagée. Il ne reste que des carcasses… et quelqu\'un, quelque part, qui va regretter ses pièces détachées.',
        hardcore: 'Même la chanteuse n\'a pas couvert mes alarmes bien longtemps. Le public était conquis. Et en morceaux.'
    },
    // Après le débriefing : la scène de fin, sur la nationale
    sortie: [
        { qui: 'sergentRadio', texte: 'Mira ? Mes guetteurs vous voient. Vous êtes à moins d\'une journée du camp.' },
        { qui: 'mira', texte: 'Enfin ! Préparez du café. Et une étagère pour mes chéries.' },
        { qui: 'sergentRadio', texte: 'Autre chose. Au bout de la nationale, mes guetteurs entendent des bruits de métal, la nuit. Comme si quelqu\'un tapait sur des carrosseries.' },
        { qui: 'mira', texte: 'Des bruits de métal ? … Ça tombe bien. J\'ai horreur du silence.', bouton: 'En route !' }
    ],
    echec: 'Trop de monde au concert. … On recommence, et cette fois, je vends moins de billets.',
    echecBouton: 'On recommence',
    texteFin: {
        victoire: 'La nationale est dégagée. À l\'ouest, le camp n\'est plus très loin. Et quelque part, un bruit de métal.',
        echec: 'La foule a submergé Mira. Elle se replie derrière une carcasse, et recommence.'
    }
});

/* « Bouchon » : sur la nationale, au milieu des voitures abandonnées ; Mira appelle le camp
   (chapitre3/scenes.js, avec le décor de la nationale). La sortie s'y joue aussi. */
SCENES_CAMPAGNE.c3m4 = {
    lieu: 'bouchon',
    seRetourne: false,                           // elle avance : les zombies sont devant elle, elle ne se retourne pas
    attente: 2800,                               // le temps qu'elle arrive à pied
    lignes: [
        { qui: 'mira', texte: 'Sergent ? La route est bouchée. Des voitures partout, portes ouvertes, comme si tout le monde était parti en courant.' },
        { qui: 'sergentRadio', texte: 'C\'est la nationale. Le jour où tout a commencé, la ville entière a voulu partir par là. Personne n\'est arrivé nulle part.' },
        { qui: 'mira', texte: 'Et il manque des morceaux. Des portières, des roues… Quelqu\'un se sert.' },
        { qui: 'sergentRadio', texte: 'Ce n\'était pas comme ça la semaine dernière. Je ne sais pas qui démonte les voitures. Et je ne tiens pas à le savoir.' },
        { qui: 'sergentRadio', texte: 'Autre chose : mes guetteurs voient du monde sur la route, entre vous et nous. Ils viennent vers vous.' },
        { qui: 'mira', texte: 'Pour une fois, ils sont devant moi. … Dites, ces voitures ont encore leurs alarmes ?' },
        { qui: 'sergentRadio', texte: 'Faites ce que vous voulez. Mais ne ramenez pas tout le monde jusqu\'ici.' },
        { qui: 'mira', texte: 'Une alarme qui hurle, tout le monde accourt… et boum. Mes chéries, on organise un concert !', bouton: 'En avant !' }
    ]
};
