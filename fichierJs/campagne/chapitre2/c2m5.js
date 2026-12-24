/* =========================================================================
   CHAPITRE 2, MISSION 5 : « La Longue Marche »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c2m5', chapitre: 2, numero: 5, titre: 'La Longue Marche', perso: 'brute',
    // La logique : Gégé avait la direction du camp (la radio), pas sa position. Brutus a
    // marché vers l'est pendant des mois, de nuit, en croisant tout ce qui traîne dans
    // le désert (les monstres du mode normal, sauf l'Anti-émeute gardé pour plus tard),
    // jusqu'au village du Fossoyeur, sur sa
    // route. Le lendemain, il voit le mur du camp : c'est le début de « La Débandade ».
    // Le décor est le désert de la zone de combat.
    boss: {
        type: 'fossoyeur',
        bandeau: 'IL CREUSE…',
        avant: { normal: 90, hardcore: 160 },     // tout ce qu'il croise avant le village
        ralenti: { normal: 3.5, hardcore: 4 }
    },
    apparition: {
        normal: { depart: 1.35, min: 0.85, acceleration: 0.006, groupe: 0.15, tank: 0.08, joggeur: 0.08, infirmier: 0.07, pondeuse: 0.06 },
        hardcore: { depart: 1.0, min: 0.54, acceleration: 0.009, groupe: 0.32, ecart: 120, tank: 0.15, joggeur: 0.15, infirmier: 0.1, pondeuse: 0.09 }
    },
    debut: [
        { qui: 'brutus', texte: 'Le désert. Des semaines, puis des mois. Je marchais la nuit, et je dormais le jour, à l\'ombre de ce que je trouvais.', bouton: 'Et alors ?' }
    ],
    pendant: [
        { a: 0.35, qui: 'brutus', texte: 'Les femmes enceintes, c\'était le pire. Il fallait les toucher de loin. Très loin.' },
        { a: 0.75, qui: 'brutus', texte: 'Et un matin, un village. Des croix partout, des trous tout frais. Et quelqu\'un qui creusait encore.' }
    ],
    debriefQui: 'brutus',
    debrief: {
        normal: 'Il a fini dans un de ses propres trous. Le lendemain, j\'ai vu un mur de sacs de sable au loin. Et une horde qui courait devant moi.',
        hardcore: 'Il creusait plus vite que je ne tirais. Presque. Le lendemain, je voyais votre mur. Et la horde qui me fuyait.'
    },
    echec: 'Non, attends. Il ne m\'a pas enterré : je suis là, non ? Je reprends.',
    echecBouton: 'Je reprends',
    texteFin: {
        victoire: 'Le Fossoyeur est enterré. À l\'horizon : un mur de sacs de sable. Le camp.',
        echec: '« Non, attends, il ne m\'a pas enterré. » Brutus reprend la route depuis le début.'
    }
});

/* Toujours au coin du feu : la longue marche jusqu'au camp. */
SCENES_CAMPAGNE.c2m5 = {
    ...SCENES_CAMPAGNE.c2m2,
    lignes: [
        { qui: 'sergent', texte: 'Ton fusil, une carte… Et de l\'usine jusqu\'ici, tu as mis combien de temps ?' },
        { qui: 'brutus', texte: 'Des mois, Chef.' },
        { qui: 'sergent', texte: 'Des mois. Avec une carte.' },
        { qui: 'brutus', texte: 'Les guetteurs de Gégé avaient capté votre radio, pas votre adresse. Sur la carte, il y avait une flèche. « Est ». C\'est tout.' },
        { qui: 'brutus', texte: 'Alors j\'ai marché vers l\'est. De nuit, à cause du soleil. J\'ai bu dans les citernes des fermes. Et il y avait du monde sur la route.' },
        { qui: 'albert', texte: 'Du monde ?' },
        { qui: 'brutus', texte: 'Tout ce que vous connaissez. Les coureurs, les videuses, les infirmiers… et les femmes enceintes qui éclatent.' },
        { qui: 'sergent', texte: 'Le désert entier, en somme. Et tu les as tous gardés pour toi.' },
        { qui: 'brutus', texte: 'Le pire, c\'était le village. Tout le monde y était enterré. Et celui qui les avait enterrés creusait encore. Il m\'avait gardé une place.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'brutus', texte: 'Fais pas cette tête. Je suis là, non ?', bouton: 'Raconte !' }
    ]
};
