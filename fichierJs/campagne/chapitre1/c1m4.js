/* =========================================================================
   CHAPITRE 1, MISSION 4 : « La Brèche »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c1m4', chapitre: 1, numero: 4, titre: 'La Brèche', perso: 'soldat',
    // Tenir pendant qu'on répare le mur : le chantier s'arrête tant qu'un zombie est trop près du camp.
    // Arrivée des Joggeurs (le marathon de charité), et quelques videuses.
    chantier: {
        duree: { normal: 70, hardcore: 80 },         // secondes de travail pour réparer le mur
        seuil: 250                                   // un zombie plus à gauche que ça : tout le monde se met à l'abri
    },
    apparition: {
        normal: { depart: 1.43, min: 0.95, acceleration: 0.006, groupe: 0.1, joggeur: 0.2, tank: 0.06 },
        hardcore: { depart: 1.37, min: 0.88, acceleration: 0.006, groupe: 0.12, joggeur: 0.25, tank: 0.08 }
    },
    debrief: {
        normal: 'Le mur tient. Plus solide qu\'avant, même. Et j\'ai fait monter une tour de guet. Si tu vois un marathonien, tu tires d\'en haut.',
        hardcore: 'Ils couraient plus vite qu\'aux Jeux olympiques, et le mur est quand même debout. Je commence à t\'apprécier. Ne le répète pas.'
    }
});

SCENES_CAMPAGNE.c1m4 = {
    etape: 0,                                    // le camp tel qu'il était (camp_decor.js)
    breche: true,                                // le mur éventré, le camion garé sur le feu de camp
    camera: 100,                                 // cadré plus bas : la brèche et le camion
    sergent: { x: CAMP.sergent.x, y: CAMP.sergent.y },
    soldat: { x: 22, y: 126 },
    attente: 900,
    lignes: [
        { qui: 'sergent', texte: 'Tu as vu l\'arrivée du chauffeur, hier ? Il a traversé le mur. Sans freiner.' },
        { qui: 'sergent', texte: 'Et il s\'est garé sur le feu de camp. Il conduit comme il se gare : pas du tout.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'sergent', texte: 'Non, je ne sais pas qui c\'est. Il dort dans son camion et il ne parle à personne. Ça me rappelle quelqu\'un.' },
        { qui: 'labo', texte: 'Sergent ? Les échantillons sont intacts. Enfin… presque tous. L\'un d\'eux bouge encore.' },
        { qui: 'sergent', texte: 'Formidable. Je note : « bouge encore ». Je le range avec mes autres soucis.' },
        { qui: 'sergent', texte: 'Bref. On répare la brèche. Les gars posent les sacs, toi tu les couvres. Tant qu\'un zombie traîne près du mur, personne ne travaille.' },
        { qui: 'sergent', texte: 'Et ouvre l\'œil : un marathon de charité passait par ici le jour où tout a commencé. Ils courent toujours.' },
        { qui: 'sergent', texte: 'Pour une bonne cause, j\'imagine. Ils chargent dès qu\'ils te voient dans l\'axe : ne reste pas planté en face d\'eux. Au travail !', bouton: 'À mon poste !' }
    ]
};
