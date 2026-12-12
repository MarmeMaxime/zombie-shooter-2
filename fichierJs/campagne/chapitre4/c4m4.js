/* =========================================================================
   CHAPITRE 4, MISSION 4 : « Retour à l'envoyeur »
   Le labo ne connaît pas le signe gravé sur la cartouche. Brutus, si : une
   semaine avant que tout s'arrête, il a livré des caisses qui le portaient dans
   un entrepôt de la ville (« du matériel de fête »). La cartouche de Lassie est
   vide : il en faut des pleines, encore scellées. Tout est électrique là-bas,
   alors Lassie y va pour le courant, et Brutus pour le guide (et pour porter).
   Il ne passe pas par la porte du personnel : il la guide à la radio, en
   cherchant une autre entrée. Il finit par en faire une.
   À la fin, le registre des livraisons : les cartouches sont parties pour la
   préfecture la veille de la panne. Quelqu'un voulait armer les émeutiers, pour
   obtenir ce qu'il voulait. Il n'a laissé aucun nom, mais ses caisses portent une
   adresse de retour (sans elle, aucun transporteur ne les prend) : sa position.
   (qui est-ce, et que voulait-il ? on ne le sait pas encore)
   Les tapis et les caisses : tapis.js ; l'entrepôt : entrepot_decor.js.
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c4m4', chapitre: 4, numero: 4, titre: 'Retour à l\'envoyeur', perso: 'lassie',
    decor: 'entrepot',
    tapis: {
        caisses: 6,                                    // à récupérer
        zone: 30,                                      // Lassie attrape une caisse à cette distance du milieu du tapis, en hauteur (px)
        demarrage: 2.5,                                // secondes avant que les tapis repartent
        vitesse: 45,                                   // ce qu'un tapis ajoute à ceux qu'il porte (px par seconde, largeur de référence)
        emballe: 2.2, arriere: 4.2,                    // emballé, en arrière : tant de fois plus vite
        prevenir: 1.3,                                 // le voyant clignote tant de secondes avant
        partArriere: 0.45,                             // part des marches arrière dans les changements d'allure
        duree: { emballe: 3.5, arriere: 2.2, foudre: 1.6 },
        evenements: { normal: [8, 12], hardcore: [6, 9] },   // secondes entre deux changements d'allure
        cadence: { normal: [4, 6], hardcore: [5, 8] },       // secondes entre deux caisses
        ensemble: 2,                                   // caisses à la fois, au plus
        cartouches: { normal: 2, hardcore: 3 },        // dans une caisse qui éclate
        finale: { normal: 25, hardcore: 30 },          // secondes avant que le bureau s'ouvre
        partsFinale: { emeutier: 0.2, tank: 0.08 },
        coups: [4, 5],                                 // Brutus cogne dans le mur à ces caisses-là (puis pendant la fin)
        raymond: 3,                                    // Raymond se montre après celle-ci
        bandeau: 'LES TAPIS REPARTENT', bandeauFinale: 'LE BUREAU SE RÉVEILLE',
        repliques: {
            debut: [
                { qui: 'lassie', texte: 'Trois tapis qui repartent. Et tout l\'entrepôt qui se réveille avec.' },
                { qui: 'brutusRadio', texte: 'Les caisses marquées arrivent ! Doucement avec elles. C\'est écrit dessus : fragile.' }
            ],
            prise1: [
                { qui: 'lassie', texte: 'J\'en ai une ! Elle pèse le poids d\'une vache.' },
                { qui: 'brutusRadio', texte: 'Plie les genoux, Lassie. Toujours les genoux.' }
            ],
            prise2: [{ qui: 'brutusRadio', texte: 'Je me suis décoincé. Je fais le tour : il doit bien y avoir une porte à ma taille.' }],
            raymond: [
                { qui: 'lassie', texte: 'Il y en a un avec un chapeau de fête. Brutus… je crois que c\'est Raymond.' },
                { qui: 'brutusRadio', texte: 'Raymond ! Trente ans de maison ! Passe-lui le bonjour.' }
            ],
            adieuRaymond: [{ qui: 'lassie', texte: 'C\'est fait. … Bonne retraite, Raymond.' }],
            prise4: [
                { qui: 'lassie', texte: 'C\'est toi, ce bruit ?' },
                { qui: 'brutusRadio', texte: 'Non. … Oui. Je cherche une porte.' }
            ],
            prise5: [
                { qui: 'lassie', texte: 'Brutus, ça, c\'est un mur.' },
                { qui: 'brutusRadio', texte: 'Pour l\'instant.' }
            ],
            finale: [
                { qui: 'lassie', texte: 'Six caisses ! Reste le bureau. La serrure est électrique, elle a l\'air de se demander quel jour on est.' },
                { qui: 'brutusRadio', texte: 'Laisse-lui le temps. Elle était déjà lente quand il y avait quelqu\'un pour l\'engueuler.' }
            ],
            brutusArrive: [
                { qui: 'lassie', texte: 'Ils sont nombreux, ici ! Un coup de main serait le bienvenu !' },
                { qui: 'brutusRadio', texte: 'J\'arrive ! Encore deux rangées de briques !' }
            ],
            cassee: [
                { qui: 'lassie', texte: 'Celle-là a éclaté ! Elle fume… exactement comme leurs sacoches !' },
                { qui: 'brutusRadio', texte: 'Fragile, Lassie. C\'était écrit : fragile.' }
            ],
            ratee: [
                { qui: 'lassie', texte: 'Une caisse est tombée dans la trappe !' },
                { qui: 'brutusRadio', texte: 'Dans le métier, on dit qu\'elle a été livrée ailleurs.' }
            ],
            emballe: [{ qui: 'lassie', texte: 'Un tapis s\'emballe ! Ils foncent sur moi sans bouger les jambes !' }],
            arriere: [{ qui: 'lassie', texte: 'Celui-là repart en arrière ! … Bon voyage, messieurs.' }],
            foudre: [
                { qui: 'lassie', texte: 'Oups. Ma foudre a retourné tous les tapis.' },
                { qui: 'brutusRadio', texte: 'Retour à l\'envoyeur. J\'ai connu des clients comme ça.' }
            ]
        }
    },
    // Ceux de l'entrepôt, et les Émeutiers venus se resservir en cartouches
    apparition: {
        normal: { depart: 3.05, min: 2.55, acceleration: 0.002, groupe: 0.05, emeutier: 0.12, tank: 0.03, joggeur: 0.03, infirmier: 0.03 },
        hardcore: { depart: 2.6, min: 2.1, acceleration: 0.003, groupe: 0.06, emeutier: 0.16, tank: 0.04, joggeur: 0.03, infirmier: 0.04 }
    },
    debut: [
        { qui: 'brutusRadio', texte: 'Lassie ? J\'ai un souci. Je suis dans la porte du personnel.' },
        { qui: 'lassie', texte: 'Alors entre.' },
        { qui: 'brutusRadio', texte: 'Non, non. Je suis DANS la porte. Elle a rétréci.' },
        { qui: 'lassie', texte: '… Ne bouge pas. C\'est immense, ici. Tout est éteint. Il y a encore une banderole : « Bonne retraite Raymond ».' },
        { qui: 'brutusRadio', texte: 'Les caisses sont au fond, sur les tapis. Remets le courant et elles viendront toutes seules.' },
        { qui: 'lassie', texte: 'Et ce qui dort entre les rayonnages ?' },
        { qui: 'brutusRadio', texte: '… Ça viendra aussi.' },
        { qui: 'lassie', texte: 'Merci, Brutus.', bouton: 'En position !' }
    ],
    debriefQui: 'lassie',
    debrief: {
        normal: 'Ouvert ! Six caisses, et la porte du bureau. Brutus, tu peux arrêter de cogner… Brutus ?',
        hardcore: 'Ouvert. Six caisses, une porte, et je ne sens plus mes bras. Brutus, tu peux arrêter de cogner… Brutus ?'
    },
    echec: 'Ils ont repris l\'entrepôt. … On recommence. Brutus, lâche cette porte et parle-moi.',
    echecBouton: 'On recommence',
    // Dans l'entrepôt, devant le bureau ouvert
    sortie: [
        { qui: 'brutus', texte: 'Livraison !', action: 'mur' },
        { qui: 'lassie', texte: 'Il y avait un quai de chargement. Grand. Ouvert. Juste à côté de ton trou.' },
        { qui: 'brutus', texte: '… Ah.' },
        { qui: 'lassie', texte: 'Regarde plutôt ça : le registre des livraisons. Tes caisses y sont. Arrivées une semaine avant la panne.', action: 'registre' },
        { qui: 'brutus', texte: 'C\'est ma signature ! J\'avais mis un petit camion à côté.' },
        { qui: 'lassie', texte: 'Et reparties la veille. Destination : place de la préfecture.' },
        { qui: 'brutus', texte: 'La veille ? Mais la foule est venue parce que la ville était dans le noir.' },
        { qui: 'lassie', texte: 'Justement. Cette foule, quelqu\'un l\'attendait. Et il avait déjà préparé de quoi l\'armer.' },
        { qui: 'brutus', texte: 'L\'armer ? Pour quoi faire ?' },
        { qui: 'lassie', texte: 'Des gens qui crient, on les laisse crier. Des gens armés, on leur cède. Il voulait quelque chose, et il les a envoyés le chercher à sa place.' },
        { qui: 'brutus', texte: 'Et il s\'appelle comment, ce quelqu\'un ?' },
        { qui: 'lassie', texte: 'Pas de nom. Juste le signe. Il a pensé à tout.' },
        { qui: 'brutus', texte: 'Pas au règlement. Une caisse dont personne ne veut, il faut pouvoir la rendre. Alors c\'est écrit dessous. Toujours.', action: 'etiquette' },
        { qui: 'lassie', texte: '« Retour à l\'envoyeur »… et une position. Brutus, c\'est la sienne ! Tu ne pouvais pas le dire plus tôt ?' },
        { qui: 'brutus', texte: 'Personne ne demande jamais ce qu\'il y a sous les caisses.' },
        { qui: 'lassie', texte: 'Sergent ? C\'est Lassie. On sait d\'où viennent les cartouches. Prenez de quoi noter.', action: 'appel' },
        { qui: 'sergentRadio', texte: '… Je l\'ai sur la carte. Rentrez. Une caisse pour le labo. Les autres, on va les lui rendre.' },
        { qui: 'lassie', texte: 'Tu as entendu, Brutus ? Retour à l\'envoyeur.', bouton: 'Fin ▶' }
    ],
    texteFin: {
        victoire: 'Six caisses scellées, et sous chacune, la position de celui qui a armé les émeutiers.',
        echec: 'L\'entrepôt a gardé ses caisses. Et Brutus est toujours dans la porte.'
    }
});

/* L'intro : le camp, le soir, au coin du feu. Le labo rend la cartouche ; Brutus reconnaît le signe.
   La sortie se joue dans l'entrepôt (decorOutro : chapitre4/scenes.js). */
SCENES_CAMPAGNE.c4m4 = {
    ...SCENES_CAMPAGNE.epilogue4,   // tous autour du feu (chapitre.js)
    decorOutro: { lieu: 'entrepot', nuit: false, camera: 0 },   // (tout en haut : on voit le mur)
    lignes: [
        { qui: 'chercheur', texte: 'J\'ai étudié votre cartouche sous toutes les coutures. Elle est vide, l\'usinage est parfait, et ce signe n\'est dans aucun de nos registres.' },
        { qui: 'mira', texte: 'Ni dans les miens. Et j\'ai fait sauter à peu près tout ce qui porte une marque.' },
        { qui: 'brutus', texte: 'Moi, je le connais.' },
        { qui: 'sergent', texte: '… Toi.' },
        { qui: 'brutus', texte: 'Une semaine avant que tout s\'arrête, Chef. Des caisses avec ce signe, à livrer dans un entrepôt de la ville. On m\'a dit : « du matériel de fête ».' },
        { qui: 'lassie', texte: 'Et tu n\'as pas regardé dedans ?' },
        { qui: 'brutus', texte: 'Un déménageur ne regarde jamais dans les caisses. C\'est une question d\'honneur.' },
        { qui: 'chercheur', texte: 'S\'il en reste là-bas, il me les faut. Pleines, et encore scellées. C\'est la seule façon de savoir ce qu\'ils ont respiré, ce soir-là.' },
        { qui: 'sergent', texte: 'Tu saurais y retourner ?' },
        { qui: 'brutus', texte: 'Les yeux fermés. Mais tout est électrique, là-bas : les portes, les tapis, le bureau. Sans courant, rien ne bouge.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'lassie', texte: 'Pourquoi tout le monde me regarde ?' },
        { qui: 'brutus', texte: 'Tu fais le courant, je fais le guide. Et c\'est moi qui porte.' },
        { qui: 'lassie', texte: 'Une pile et un déménageur. D\'accord. Mais c\'est moi qui ouvre les portes.', bouton: 'En route !' }
    ]
};
