/* =========================================================================
   CHAPITRE 2, MISSION 3 : « Terminus »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c2m3', chapitre: 2, numero: 3, titre: 'Terminus', perso: 'brute',
    // Brutus quitte la ville par le métro, à la lampe frontale. La ligne passe sous
    // l'hôpital : les Infirmiers soignent encore… les zombies. Il faut les viser en premier.
    decor: 'metro',
    nuit: true,
    neons: NEONS_METRO,   // les néons du quai (nuit.js)
    objectif: { normal: 70, hardcore: 100 },
    apparition: {
        normal: { depart: 1.5, min: 0.95, acceleration: 0.006, groupe: 0.15, max: 5, joggeur: 0.06, tank: 0.1, infirmier: 0.1 },
        hardcore: { depart: 1.35, min: 0.8, acceleration: 0.007, groupe: 0.2, max: 6, joggeur: 0.1, tank: 0.12, infirmier: 0.14 }
    },
    debut: [
        { qui: 'brutus', texte: 'Le tunnel. Ma lampe. Et quelque part devant, des roulettes qui grinçaient.', bouton: 'Et alors ?' }
    ],
    pendant: [
        { a: 0.3, qui: 'brutus', texte: 'Station Hôpital-Central. Des blouses blanches partout. Je n\'ai jamais aimé les hôpitaux. Là, encore moins.' },
        { a: 0.7, qui: 'brutus', texte: 'Au bout du tunnel, une lumière. Non, pas celle-là, Chef. Une vraie. La sortie.' }
    ],
    debriefQui: 'brutus',
    debrief: {
        normal: 'Au bout du terminus, le désert. Et derrière moi, plus rien qui grinçait.',
        hardcore: 'Ils étaient… bon, je ne vais pas dire deux fois plus. Mais beaucoup. Et les infirmiers avaient des renforts.'
    },
    texteFin: {
        victoire: 'Brutus sort du tunnel. Devant lui : le désert, et l\'est.',
        echec: '« Non, attends. Je me suis trompé de station. » Brutus reprend depuis l\'entrée du tunnel.'
    }
});

/* Toujours au coin du feu : la suite de l'histoire de Brutus. */
SCENES_CAMPAGNE.c2m3 = {
    ...SCENES_CAMPAGNE.c2m2,
    lignes: [
        { qui: 'sergent', texte: 'Un piano livré au cinquième, une rue nettoyée… Et ensuite ? Tu as appelé un taxi ?' },
        { qui: 'brutus', texte: 'Les rues étaient bouchées, Chef. Des voitures partout, des gens partout. Et des gens qui mangeaient les gens.' },
        { qui: 'brutus', texte: 'Alors je suis descendu dans le métro. Sous terre, pas d\'embouteillage. Et les tunnels sortent tous de la ville.' },
        { qui: 'chercheur', texte: 'Dans le noir ? Avec eux ?' },
        { qui: 'brutus', texte: 'J\'avais ma lampe frontale. Un déménageur a toujours une lampe frontale. Les caves, les greniers…' },
        { qui: 'sergent', texte: 'Et un fusil à pompe. Pour les clients.' },
        { qui: 'brutus', texte: 'Voilà. Le problème, c\'est que la ligne passait sous l\'hôpital. Et à l\'hôpital, il y avait les infirmiers.' },
        { qui: 'brutus', texte: 'Ils soignaient encore. Les zombies. Tu en abîmes un, l\'infirmier arrive, et hop : comme neuf.' },
        { qui: 'chercheur', texte: '… Ils les soignaient ? Un zombie qui en répare un autre ?' },
        { qui: 'chercheur', texte: 'Sergent, il faut que je retourne au labo. Tout de suite.' },
        { qui: 'sergent', texte: 'Assieds-toi. Personne ne quitte le feu avant la fin de l\'histoire. C\'est le règlement.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'brutus', texte: 'Donc : le tunnel. Le noir. Et un bruit de roulettes de brancard.', bouton: 'Raconte !' }
    ]
};
