/* =========================================================================
   CHAPITRE 3, MISSION 2 : « Averse »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c3m2', chapitre: 3, numero: 2, titre: 'Averse', perso: 'grenadier',
    // Mira continue à pied vers l'ouest (le camp), d'autres zombies à ses trousses, et l'orage éclate. Sous l'averse, ses
    // mèches prennent l'eau : ses explosions sont plus petites, et la pluie cache le fond du
    // terrain (les éclairs le montrent un instant). Pendant les éclaircies, tout explose en grand.
    // Arrivée du Pourri : détrempé, il tombe en morceaux au premier coup, et son Rampant
    // se traîne dans la boue, à moitié caché.
    orage: {
        // averse / eclaircie : durée de chaque phase (s) ; premiere : la 1re éclaircie, plus courte (part) ;
        // mouille : rayon des explosions en pleine averse (part) ; voile : opacité du rideau de pluie
        // au fond du terrain, à partir de debutVoile (part de la largeur) ; eclairs : secondes entre deux
        normal: { averse: 14, eclaircie: 10, premiere: 0.8, mouille: 0.6, voile: 0.7, debutVoile: 0.45, eclairs: [2.5, 5] },
        hardcore: { averse: 15, eclaircie: 9, premiere: 0.8, mouille: 0.58, voile: 0.82, debutVoile: 0.4, eclairs: [3, 6] },
        // Ce que dit Mira quand le temps change (sans arrêter le jeu)
        repliques: {
            averse: [
                'Et voilà. Pschitt, pschitt. Je déteste ce bruit.',
                'Ça recommence ! Gardez la tête au sec, mes chéries.',
                'Encore ? Le ciel me fait la tête, aujourd\'hui.'
            ],
            eclaircie: [
                'Un rayon de soleil ! Ça sèche… feu à volonté !',
                'Éclaircie ! Vite, avant que ça reprenne !',
                'Le ciel se dégage. Eux, ils vont prendre cher.'
            ]
        }
    },
    objectif: { normal: 90, hardcore: 110 },
    apparition: {
        normal: { depart: 1.6, min: 1.05, acceleration: 0.006, groupe: 0.15, tank: 0.05, pourri: 0.2 },
        hardcore: { depart: 1.35, min: 0.88, acceleration: 0.007, groupe: 0.2, tank: 0.08, pondeuse: 0.05, pourri: 0.24 }
    },
    debut: [
        { qui: 'mira', texte: 'Sous la pluie, une mèche mouillée fait pschitt, et un petit boum. Les gros boums, ce sera pour les éclaircies.', bouton: 'Compris !' }
    ],
    pendant: [
        { a: 0.25, qui: 'mira', texte: 'Ceux-là sortent de la boue. Tellement pourris qu\'ils tombent en morceaux… et les morceaux continuent d\'avancer. Charmant.' },
        { a: 0.7, qui: 'mira', texte: 'Le tonnerre, c\'est un peu comme moi. Ça fait beaucoup de bruit, mais au moins, on voit ce qui arrive.' }
    ],
    debriefQui: 'mira',
    debrief: {
        normal: 'L\'orage est passé, eux aussi. Je suis trempée jusqu\'aux os, mais mes mèches ont tenu.',
        hardcore: 'Deux fois plus de boue, deux fois plus de morceaux. J\'ai des bouts de zombie jusque dans les bottes.'
    },
    // Après le débriefing : la scène de fin, sur la route (l'orage s'éloigne, l'arc-en-ciel)
    sortie: [
        { qui: 'sergentRadio', texte: 'Mira ? Ici le camp. Mes guetteurs ont vu des éclairs de votre côté. Et des explosions. Beaucoup.' },
        { qui: 'mira', texte: 'Les éclairs, c\'était le ciel. Les explosions, c\'était moi. On est quittes.' },
        { qui: 'sergentRadio', texte: 'Ça me rappelle quelqu\'un, qui cassait tout sur son passage. Continuez vers l\'ouest. On vous attend.' },
        { qui: 'mira', texte: 'Regardez, mes chéries, un arc-en-ciel ! … Non. On ne le fait pas sauter.', bouton: 'En route !' }
    ],
    echec: 'Pschitt. … Bon. On attend que ça sèche, et on recommence.',
    echecBouton: 'On recommence',
    texteFin: {
        victoire: 'L\'orage s\'éloigne. Mira, trempée, continue vers l\'ouest.',
        echec: 'Les mèches ont pris l\'eau. Mira se met à l\'abri, et recommence.'
    }
});

/* « Averse » : sur la route, dans le désert. Mira, à pied, appelle enfin le camp à la radio ;
   pendant la conversation, les nuages arrivent, puis l'éclair et la pluie (chapitre3/scenes.js).
   La même route sert à la sortie (m.sortie), quand l'orage s'éloigne. */
SCENES_CAMPAGNE.c3m2 = {
    lieu: 'route',
    attente: 2800,                               // le temps qu'elle arrive à pied
    lignes: [
        { qui: 'mira', texte: 'Allô ? Allô, le camp du désert ? Ici Mira, du génie. Votre équipe de démineurs.' },
        { qui: 'sergentRadio', texte: 'Mon équipe. Au singulier, d\'après votre Commandant. Vous êtes où ?' },
        { qui: 'mira', texte: 'À pied. Plus d\'essence : la jeep est restée au bord d\'une rivière. Et le pont est au fond de la rivière.' },
        { qui: 'sergentRadio', texte: 'Vous avez fait sauter un pont. Le premier jour.' },
        { qui: 'mira', texte: 'Il y avait une horde dessus. Et on m\'avait promis plein de choses à faire sauter.' },
        { qui: 'sergentRadio', texte: 'Continuez plein ouest. Et méfiez-vous du ciel : mes guetteurs voient un orage arriver sur vous.' },
        { qui: 'mira', texte: 'Un orage ? Dans le désert ? Il ne pleut jamais dans le dés…', action: 'tonnerre' },
        { qui: 'sergentRadio', texte: '… Je disais donc : un orage. Gardez vos explosifs au sec.', action: 'pluie' },
        { qui: 'mira', texte: 'Vous entendez, mes chéries ? Tout le monde dans le sac. Et ceux qui me suivent encore… je m\'en occupe.', bouton: 'En avant !' }
    ]
};
