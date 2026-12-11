/* =========================================================================
   CHAPITRE 3, MISSION 5 : « La Casse »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c3m5', chapitre: 3, numero: 5, titre: 'La Casse', perso: 'grenadier',
    // Au bout de la nationale, Mira arrive devant une casse, à une colline du camp. Ceux de la
    // nationale l'ont suivie : ils arrivent derrière elle (l'écran n'est plus en miroir). Puis
    // le Ferrailleur, celui qui démontait les voitures, rentre chez lui par la même route,
    // chargé de ferraille : elle est plantée devant son portail. Dernière mission du chapitre :
    // l'épilogue, au camp (SCENES_CAMPAGNE.epilogue3).
    decor: 'casse',
    boss: {
        type: 'ferrailleur',
        bandeau: 'IL RENTRE CHEZ LUI…',
        avant: { normal: 60, hardcore: 80 },     // ceux qui l'ont suivie depuis la nationale
        pv: { normal: 28, hardcore: 32 },        // le boss de fin de chapitre (20 pour un premier boss en Classique)
        ralenti: { normal: 3.5, hardcore: 4 }
    },
    apparition: {
        normal: { depart: 1.45, min: 0.95, acceleration: 0.006, groupe: 0.18, tank: 0.06, pourri: 0.08, promeneur: 0.05 },
        hardcore: { depart: 1.55, min: 1.0, acceleration: 0.007, groupe: 0.18, tank: 0.07, pourri: 0.08, promeneur: 0.06, chanteuse: 0.03 }
    },
    debut: [
        { qui: 'mira', texte: 'Ils m\'ont suivie depuis la nationale. Dernier effort, mes chéries : après, c\'est le camp.', bouton: 'Compris !' }
    ],
    pendant: [
        { a: 0.4, qui: 'mira', texte: 'Ce bruit… du métal qui racle la route. Ça vient de derrière eux.' },
        { a: 0.8, qui: 'mira', texte: 'Il revient vers sa casse. Et je suis plantée devant son portail. Évidemment.' }
    ],
    debriefQui: 'mira',
    debrief: {
        normal: 'Le Ferrailleur est en pièces détachées. Pour une fois, c\'est lui qu\'on démonte.',
        hardcore: 'Il se rhabillait plus vite que je ne le déshabillais. Presque. Il est à la casse, maintenant. Pour de bon.'
    },
    echec: 'Il m\'a enterrée sous la ferraille. … On recommence, et cette fois, je vise les boulons.',
    echecBouton: 'On recommence',
    texteFin: {
        victoire: 'Le Ferrailleur est tombé devant sa casse. Derrière la colline, enfin : le camp.',
        echec: 'Le Ferrailleur est rentré chez lui. Mira se relève, et recommence.'
    }
});

/* La casse : Mira arrive au bout de la nationale, devant le portail arraché, et appelle le camp
   (chapitre3/scenes.js, avec le décor de la casse). */
SCENES_CAMPAGNE.c3m5 = {
    lieu: 'casse',
    attente: 2800,                               // le temps qu'elle arrive à pied
    lignes: [
        { qui: 'mira', texte: 'Sergent ? Je suis au bout de la nationale. Il y a une casse. Le portail est arraché… de l\'intérieur.' },
        { qui: 'sergentRadio', texte: 'C\'est de là que viennent les bruits de métal. Ne traînez pas : le camp est juste derrière la colline.' },
        { qui: 'mira', texte: 'Des piles de voitures, une grue… et des traces. Quelqu\'un traîne de la ferraille d\'ici jusqu\'à la nationale. Et retour.' },
        { qui: 'sergentRadio', texte: 'Les voitures démontées. C\'était lui.' },
        { qui: 'mira', texte: 'Lui qui ? … Attendez. J\'entends du monde derrière moi. Ceux de la nationale m\'ont suivie jusqu\'ici.' },
        { qui: 'sergentRadio', texte: 'Tenez bon. Et si vous entendez du métal approcher, ne jouez pas les héroïnes.' },
        { qui: 'mira', texte: 'Moi ? Jamais. … Mes chéries, en position. On fait le ménage avant de rentrer à la maison.', bouton: 'En avant !' }
    ]
};
