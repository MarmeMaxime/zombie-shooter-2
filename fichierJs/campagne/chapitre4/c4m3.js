/* =========================================================================
   CHAPITRE 4, MISSION 3 : « Dispersez-vous »
   Lassie est sortie du trou et a raccordé les câbles, mais le courant ne passe
   toujours pas : la ligne du camp traverse la ville, et le poste de la place de
   la préfecture a disjoncté le premier soir. Odette (à la radio) l'envoie le
   réarmer à la main ; Mira garde la jonction, sur la route.
   Ce premier soir, la ville était dans le noir et personne n'expliquait rien :
   la foule est venue crier devant la préfecture, la police a bouclé la place, et
   les morts sont arrivés des deux côtés. Six mois après, émeutiers et policiers
   y sont encore, chacun dans son camp. Le courant revient : la lumière les
   réveille, puis le mégaphone de la police, et l'émeute reprend où elle en était.
   Première apparition des Émeutiers et des Anti-émeute dans la campagne.
   À la fin, Lassie ramasse une cartouche : ni à la police, ni aux émeutiers.
   Quelqu'un a armé les émeutiers ce soir-là, pour obtenir ce qu'il voulait (la
   suite dans « Retour à l'envoyeur »).
   Les étapes : disjoncteurs.js ; la place : prefecture_decor.js.
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c4m3', chapitre: 4, numero: 3, titre: 'Dispersez-vous', perso: 'lassie', nuit: true,
    disjoncteurs: {
        zone: 34,                                 // à cette distance de l'armoire, en hauteur (px)
        perte: { normal: 0, hardcore: 0.1 },      // loin de l'armoire : secondes perdues par seconde (en hardcore)…
        delai: 5,                                 // … après tant de secondes loin d'elle
        etapes: [
            { type: 'armoire', armoire: 0, duree: { normal: 10, hardcore: 11 }, repliques: [
                { a: 0.4, qui: 'lassie', texte: 'Allez, réveille-toi… Pas vous, les zombies. L\'armoire.' }
            ] },
            { type: 'vague', bandeau: 'ILS SE RÉVEILLENT…', tues: { normal: 16, hardcore: 20 }, parts: { emeutier: 0.5 }, repliques: [
                { a: 0, qui: 'lassie', texte: 'Deux réverbères allumés. Et toute la place qui se retourne vers moi.' },
                { a: 0.6, qui: 'miraRadio', texte: 'Six mois qu\'ils attendent qu\'on rallume. Tu es leur plus belle soirée.' }
            ] },
            { type: 'armoire', armoire: 1, duree: { normal: 12, hardcore: 13 }, parts: { emeutier: 0.2 }, repliques: [
                { a: 0, qui: 'odetteRadio', texte: 'Le premier tient. Le deuxième est tout en bas. Ne traîne pas, il chauffe.' }
            ] },
            { type: 'vague', bandeau: 'DERNIER AVERTISSEMENT', megaphone: true, tues: { normal: 16, hardcore: 20 }, parts: { emeute: 0.32, emeutier: 0.12 }, repliques: [
                { a: 0.2, qui: 'lassie', texte: 'Des boucliers ! Mes éclairs s\'arrêtent net dessus. Il faut les casser d\'abord.' }
            ] },
            { type: 'armoire', armoire: 2, duree: { normal: 12, hardcore: 13 }, parts: { emeute: 0.14, emeutier: 0.16 }, repliques: [
                { a: 0, qui: 'odetteRadio', texte: 'Plus qu\'un, ma grande. Celui du milieu. Après, la ligne fera le reste.' }
            ] },
            { type: 'finale', bandeau: 'L\'ÉMEUTE REPREND', duree: { normal: 45, hardcore: 50 }, parts: { emeute: 0.2, emeutier: 0.3 }, repliques: [
                { a: 0, qui: 'odetteRadio', texte: 'Le courant part vers ton camp ! Empêche-les d\'approcher des armoires !' },
                { a: 0.4, qui: 'lassie', texte: 'Les boucliers avancent dans la fumée des autres. Six mois à se taper dessus, et c\'est contre moi qu\'ils font équipe ?' },
                { a: 0.8, qui: 'sergentRadio', texte: 'Lassie ? Il y a une ampoule qui clignote, ici. Je ne savais même pas que j\'avais une ampoule.' }
            ] }
        ],
        // Les premières cartouches
        fumee: [
            { qui: 'lassie', texte: 'Il a lâché quelque chose. Ça roule… ça fume… et je ne vois plus rien !' },
            { qui: 'miraRadio', texte: 'Des fumigènes ? Tire dans la fumée. Ce qu\'on ne voit pas, on le touche quand même.' }
        ],
        loin: [
            { qui: 'miraRadio', texte: 'Lassie, l\'armoire ! Elle ne va pas se réarmer par politesse !' },
            { qui: 'odetteRadio', texte: 'Reste contre l\'armoire, Lassie. Comme pour mes turbines.' }
        ],
        // Le mégaphone de la fourgonnette : il insiste (toutes : secondes entre deux), et Lassie finit par lui répondre
        megaphone: {
            toutes: 11,
            avertissement: { qui: 'megaphone', texte: 'Dispersez-vous. Ceci est le dernier avertissement.' },
            reponses: [
                'C\'est la police ? Elle marche encore ?',
                null,
                'Le dernier ? C\'est le troisième !',
                'Mais je ne demande que ça, moi, qu\'ils se dispersent !',
                null,
                'On ne pourra pas dire que je n\'étais pas prévenue.',
                'Je vais le disperser, ton mégaphone.'
            ]
        }
    },
    // Le fond de la place ; chaque étape y ajoute ses Émeutiers et ses Anti-émeute
    apparition: {
        normal: { depart: 1.7, min: 1.3, acceleration: 0.002, groupe: 0.1, joggeur: 0.03 },
        hardcore: { depart: 1.8, min: 1.4, acceleration: 0.002, groupe: 0.12, joggeur: 0.04 }
    },
    debut: [
        { qui: 'miraRadio', texte: 'Lassie ? Je reste sur la route, à la jonction. Si quelqu\'un touche à tes câbles, il saute.' },
        { qui: 'odetteRadio', texte: 'Trois armoires, à gauche. Tu les réarmes une par une : celle du haut, celle du bas, celle du milieu. Dans cet ordre.' },
        { qui: 'lassie', texte: 'Et si je change l\'ordre ?' },
        { qui: 'odetteRadio', texte: 'Tu plonges la moitié de la zone dans le noir.' },
        { qui: 'lassie', texte: 'Haut, bas, milieu. Très bien.', bouton: 'En position !' }
    ],
    debriefQui: 'lassie',
    debrief: {
        normal: 'Les trois tiennent ! La place est allumée. Odette, dis-moi que ça passe…',
        hardcore: 'Les trois tiennent. Moi, presque plus. Odette… dis-moi que ça passe.'
    },
    echec: 'Ils ont repris la place. … On recommence. Et cette fois, c\'est moi qui donne le dernier avertissement.',
    echecBouton: 'On recommence',
    // La place, toutes lumières allumées
    sortie: [
        { qui: 'odetteRadio', texte: 'Ça passe ! La ligne tient jusqu\'au bout. Ton camp est raccordé, ma grande. Pour de bon.', action: 'lumieres' },
        { qui: 'sergentRadio', texte: 'Ici le camp. On y voit. Le labo crie de joie. Et ma cafetière…' },
        { qui: 'sergentRadio', texte: '… Ma cafetière marche. Lassie, vous êtes ici chez vous.' },
        { qui: 'lassie', texte: 'Tout ça pour un café. … Attendez. Il y a un de leurs trucs, par terre.', action: 'ramasse' },
        { qui: 'miraRadio', texte: 'Un fumigène de la police ?' },
        { qui: 'lassie', texte: 'Non. Les leurs portent un numéro. Celui-là, rien. Pas de marque, pas de date. Juste un signe gravé.' },
        { qui: 'miraRadio', texte: 'Alors les émeutiers les ont bricolés.' },
        { qui: 'lassie', texte: 'Ils avaient des pancartes en carton et des pneus, Mira. Et leurs sacoches sont pleines de cartouches toutes pareilles, usinées au millimètre.' },
        { qui: 'lassie', texte: 'Quelqu\'un les leur a données. Ce soir-là. Avant que tout commence.' },
        { qui: 'sergentRadio', texte: '… Rapportez-la au labo. Sans l\'ouvrir. Mira, ça vaut surtout pour vous.' },
        { qui: 'megaphone', texte: 'Dispersez-vous. Ceci est le dernier avertissement.', action: 'ondes' },
        { qui: 'lassie', texte: 'Oui, oui. J\'y vais.', bouton: 'Fin ▶' }
    ],
    texteFin: {
        victoire: 'Le courant est arrivé au camp. Dans la poche de Lassie, une cartouche dont personne ne connaît l\'origine.',
        echec: 'La place est retombée dans le noir. Le mégaphone, lui, donne encore son dernier avertissement.'
    }
});

/* L'intro : la place, la nuit. Lassie devant les armoires ; puis (action « regard ») la vue
   glisse vers la foule et la ligne de police, figées ; leurs yeux s'allument (action « reveil »). */
SCENES_CAMPAGNE.c4m3 = {
    lieu: 'prefecture',
    decorOutro: { allume: true },
    attente: 1600,
    lignes: [
        { qui: 'lassie', texte: 'Odette ? Je suis sortie du trou, j\'ai raccordé les câbles, et il n\'y a toujours pas un volt sur la ligne du camp.' },
        { qui: 'odetteRadio', texte: 'Normal. Elle traverse la ville, et le poste de la préfecture a disjoncté le premier soir. Il faut le réarmer à la main.' },
        { qui: 'lassie', texte: 'Laisse-moi deviner. N\'importe qui d\'autre grillerait sur place.' },
        { qui: 'odetteRadio', texte: 'C\'est pour ça que c\'est toi. … Tu y es ? Qu\'est-ce que tu vois ?' },
        { qui: 'lassie', texte: 'Une barricade. Des barrières. Une banderole : « Rendez la lumière ». Et du monde. Beaucoup de monde.', action: 'regard' },
        { qui: 'odetteRadio', texte: 'Ce soir-là, la ville était dans le noir et personne ne leur disait rien. Ils sont venus demander. La police a bouclé la place.' },
        { qui: 'lassie', texte: 'Et les morts sont arrivés des deux côtés. … Ils n\'ont pas bougé, Odette. Les boucliers d\'un côté, les capuches de l\'autre.' },
        { qui: 'odetteRadio', texte: 'Alors ne les réveille pas.' },
        { qui: 'lassie', texte: 'Je viens rallumer la lumière. Sur une place pleine de gens qui sont morts en la réclamant.' },
        { qui: 'lassie', texte: '… Ils viennent de tourner la tête.', action: 'reveil', bouton: 'En avant !' }
    ]
};
