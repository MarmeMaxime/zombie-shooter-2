/* =========================================================================
   CHAPITRE 3, MISSION 3 : « Promenade du soir »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c3m3', chapitre: 3, numero: 3, titre: 'Promenade du soir', perso: 'grenadier',
    // Toujours vers l'ouest, Mira traverse un lotissement au coucher du soleil. Les morts du
    // quartier font encore leur promenade du soir avec leur chien : arrivée du Promeneur.
    // Les jardins sont séparés par des murets de pierre (murets.js) : une grenade explose
    // contre eux, et le souffle ne passe pas de l'autre côté ; trois explosions, et ils tombent.
    // Les morts les enjambent lentement (à découvert pendant ce temps), les chiens sautent
    // par-dessus. La rue, au milieu, n'a pas de muret. Pour l'instant, une seule rue.
    decor: 'lotissement',
    bandeauRue: 'RUE DES LILAS',
    murets: {
        // fx : où il est (part de la largeur) ; a, b : les lignes qu'il couvre (hauteur d'une grenade),
        // dans les jardins du haut (50 à 148) et du bas (262 à 350) ; la rue (au milieu) reste libre
        liste: [[0.4, 50, 148], [0.58, 50, 148], [0.76, 50, 148], [0.92, 50, 148], [0.48, 262, 350], [0.67, 262, 350], [0.85, 262, 350]],
        // pv : explosions encaissées ; attente : secondes collé derrière avant d'enjamber ;
        // lenteur : vitesse pendant qu'il enjambe (part de sa vitesse)
        normal: { pv: 3, attente: [1.2, 2.4], lenteur: 0.3 },
        hardcore: { pv: 3, attente: [0.9, 1.8], lenteur: 0.35 },
        // Ce que dit Mira quand un muret tombe (sans arrêter le jeu)
        repliques: [
            'Un muret de moins. Le paysagiste me remerciera.',
            'Et celui-là, il était porteur ? Non ? Tant mieux.',
            'Pierre par pierre. J\'adore la rénovation.',
            'Plus de cachette, mes petits. Venez voir Mira.'
        ]
    },
    objectif: { normal: 80, hardcore: 100 },
    apparition: {
        normal: { depart: 1.5, min: 1.0, acceleration: 0.006, groupe: 0.16, promeneur: 0.08, tank: 0.04 },
        hardcore: { depart: 1.45, min: 0.95, acceleration: 0.007, groupe: 0.18, promeneur: 0.1, tank: 0.06, pourri: 0.06 }
    },
    debut: [
        { qui: 'mira', texte: 'Muret entier : il les protège. Trois grenades, et il tombe. Ou j\'attends qu\'ils passent par-dessus.', bouton: 'Compris !' }
    ],
    pendant: [
        { a: 0.3, qui: 'mira', texte: 'Le chien a perdu son maître. Et il s\'est trouvé quelqu\'un d\'autre à mordre. Moi.' },
        { a: 0.7, qui: 'mira', texte: 'Un nain de jardin. Il m\'a fait peur. Je ne le dirai à personne.' }
    ],
    debriefQui: 'mira',
    debrief: {
        normal: 'La rue des Lilas est passée. Les murets ont tenu trois coups. Pas un de plus.',
        hardcore: 'Plus de promeneurs, plus de chiens, et des murets plus têtus que moi. Presque.'
    },
    // Après le débriefing : la scène de fin, au bout de la rue
    sortie: [
        { qui: 'sergentRadio', texte: 'Mira ? On a entendu des explosions du côté des Tilleuls.' },
        { qui: 'mira', texte: 'Le quartier avait besoin d\'un coup de neuf. J\'ai commencé par les murets.' },
        { qui: 'sergentRadio', texte: 'Continuez vers l\'ouest. Vous êtes plus près que vous ne le croyez.' },
        { qui: 'mira', texte: 'Plus près du camp ? Ou de la prochaine chose à faire sauter ?', bouton: 'En route !' }
    ],
    echec: 'Battue par des murets. Des murets ! … On recommence, et cette fois, c\'est personnel.',
    echecBouton: 'On recommence',
    texteFin: {
        victoire: 'La rue des Lilas est derrière elle. Mira continue vers l\'ouest, de jardin en jardin.',
        echec: 'Les murets ont tenu. Mira se replie au bout de la rue, et recommence.'
    }
});

/* Le lotissement : Mira entre dans la rue au coucher du soleil, et appelle le camp
   (chapitre3/scenes.js, avec le décor du lotissement). La sortie s'y joue aussi. */
SCENES_CAMPAGNE.c3m3 = {
    lieu: 'lotissement',
    attente: 2800,                               // le temps qu'elle arrive à pied
    lignes: [
        { qui: 'mira', texte: 'Sergent ? Ici Mira. Il y a un lotissement sur ma route. Des maisons, des jardins… et plus personne.' },
        { qui: 'sergentRadio', texte: 'Les Tilleuls. Des gens tranquilles. Ils promenaient leur chien tous les soirs, à la même heure.' },
        { qui: 'mira', texte: 'Ils le font encore. Avec leur chien. Qui n\'a plus l\'air très gentil.' },
        { qui: 'sergentRadio', texte: 'Méfiez-vous des jardins. Les murets sont en pierre : ils arrêtent les éclats. Les vôtres aussi.' },
        { qui: 'mira', texte: 'Des murets qui arrêtent mes bombes ? … C\'est presque vexant.' },
        { qui: 'sergentRadio', texte: 'Trois bonnes charges, et ça tombe. Les morts les enjambent, ça les ralentit. Les chiens, eux, sautent par-dessus.' },
        { qui: 'mira', texte: 'Trois coups par muret, les chiens d\'abord. Allez, mes chéries : on refait la déco.', bouton: 'En avant !' }
    ]
};
