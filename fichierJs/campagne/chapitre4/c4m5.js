/* =========================================================================
   CHAPITRE 4, MISSION 5 : « Second tour »
   La position écrite sous les caisses mène à une salle des fêtes. Le Candidat y
   avait préparé sa soirée de victoire. Battu de peu aux élections, il voulait se
   rattraper : couper le courant de la ville, donner à la foule en colère de quoi
   passer la police (les fumigènes), lui faire prendre la préfecture, puis arriver
   en sauveur et rallumer. « Rendez la lumière » était son slogan, imprimé avant
   la panne. Il n'a pas créé les zombies : les premiers morts marchaient déjà, et
   la police n'en disait rien. Mais sans lui, les gens seraient restés chez eux.
   La salle a du courant depuis que Lassie a réarmé la préfecture : le néon, et la
   sono, qui repasse le discours qu'il avait enregistré. Les morts ne parlent pas :
   c'est elle qu'on entend.
   Dernière mission du chapitre : l'épilogue, au camp (chapitre.js).
   Le boss : ennemis/candidat.js ; la sono et la panne : gala.js ; la salle : gala_decor.js.
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c4m5', chapitre: 4, numero: 5, titre: 'Second tour', perso: 'lassie',
    decor: 'gala',
    boss: {
        type: 'candidat',
        bandeau: 'IL MONTE À LA TRIBUNE…',
        avant: { normal: 45, hardcore: 55 },     // ses électeurs
        pv: { normal: 68, hardcore: 72 },
        ralenti: { normal: 1.35, hardcore: 1.68 }
    },
    gala: {
        panne: { normal: 14, hardcore: 18 },     // secondes avant que la lumière revienne toute seule
        presses: 0.85,                           // dans le noir, ils arrivent un peu plus vite
        // Ce que la sono repasse pendant ses promesses, dans l'ordre
        promesses: [
            'Mes amis… la lumière est revenue !',
            'Je vous promets des rues calmes !',
            'Je serai proche de vous. Très proche.',
            'Je n\'ai jamais quitté mes électeurs !',
            'Ensemble, avançons !',
            'Avec moi, plus personne ne dormira dehors !'
        ],
        // Pendant qu'elle repousse la salle (a : tant de zombies abattus)
        salle: [
            { a: 4, lignes: [{ qui: 'sono', texte: 'Merci ! Merci d\'être venus si nombreux !' }, { qui: 'lassie', texte: 'Beaucoup trop nombreux.' }] },
            { a: 14, lignes: [{ qui: 'sono', texte: 'Ce soir, chaque voix compte !' }, { qui: 'brutusRadio', texte: 'Il parle bien. … Il parle de quoi ?' }, { qui: 'lassie', texte: 'De lui, Brutus.' }] },
            { a: 26, lignes: [{ qui: 'sono', texte: 'Et maintenant, je vais descendre parmi vous…' }, { qui: 'lassie', texte: 'Non, non. Reste là-haut. Tu es très bien, là-haut.' }] }
        ],
        // Pendant le combat, la première fois que ça arrive
        repliques: {
            arrive: [{ qui: 'lassie', texte: 'Il a toujours son micro. Et son sourire.' }],
            acclame: [{ qui: 'lassie', texte: 'Ils l\'applaudissent ! Il ne faut pas le laisser finir ses phrases !' }],
            coupe: [{ qui: 'lassie', texte: 'Question du public : tu te tais quand ?' }],
            foule: [
                { qui: 'lassie', texte: 'Il se cache dans sa fumée ! Il est où ?' },
                { qui: 'brutusRadio', texte: 'Ça, au moins, il ne l\'a pas donné à tout le monde.' }
            ],
            noir: [
                { qui: 'lassie', texte: 'Encore le coup de la panne ? Il y a un boîtier qui fait des étincelles. Je vais lui parler.' },
                { qui: 'sono', texte: 'Et si la lumière s\'éteint… pensez à moi.' }
            ],
            rallume: [{ qui: 'lassie', texte: 'Voilà. La lumière, c\'est mon métier. Pas le tien.' }],
            enfume: [{ qui: 'lassie', texte: 'Il a vidé toutes ses réserves ! Je ne vois même plus mes mains !' }],
            revient: [{ qui: 'lassie', texte: 'Le courant revient tout seul. Même lui en a assez.' }]
        }
    },
    // Ses électeurs, et les Émeutiers qu'il a équipés
    apparition: {
        normal: { depart: 1.45, min: 1.04, acceleration: 0.006, groupe: 0.15, emeutier: 0.12, tank: 0.04, joggeur: 0.04 },
        hardcore: { depart: 1.5, min: 1.15, acceleration: 0.006, groupe: 0.16, emeutier: 0.15, tank: 0.05, joggeur: 0.05 }
    },
    debut: [
        { qui: 'brutusRadio', texte: 'Cinq caisses à rendre. Fais-moi signe quand il est prêt à signer.' },
        { qui: 'lassie', texte: 'D\'abord, ses électeurs.', bouton: 'En position !' }
    ],
    debriefQui: 'lassie',
    debrief: {
        normal: 'Il est tombé. Le public aussi. Et la sono continue sans eux : « Ensemble, avançons ! » … Non merci.',
        hardcore: 'Il est tombé. J\'ai cru qu\'il n\'arrêterait jamais. Et la sono continue sans lui : « Ensemble, avançons ! » … Non merci.'
    },
    echec: 'Il a fini son discours. Et toute la salle l\'a suivi dehors. … On recommence, et cette fois, je coupe le son.',
    echecBouton: 'On recommence',
    // Dans la salle, devant le pupitre
    sortie: [
        { qui: 'sono', texte: 'Ensemble, avanç…' },
        { qui: 'lassie', texte: 'Chut.', action: 'silence' },
        { qui: 'brutus', texte: 'Livraison ! Je les pose où ?', action: 'livraison' },
        { qui: 'lassie', texte: 'Brutus. Tu es passé par la porte !' },
        { qui: 'brutus', texte: 'Il y avait un deuxième battant. Je n\'avais pas bien regardé.' },
        { qui: 'lassie', texte: 'Viens voir. Sous son discours, il y a une autre feuille. Écrite à la main, celle-là.', action: 'plan' },
        { qui: 'lassie', texte: '« Un : couper la ville. Deux : donner à la foule de quoi passer la police. Trois : prendre la préfecture. Quatre : rallumer, sous les applaudissements. »' },
        { qui: 'brutus', texte: 'Et les zombies ? C\'est le cinq ?' },
        { qui: 'lassie', texte: 'Non. Il n\'y a pas de cinq. Juste une note : « La police cache quelque chose. Des agressions, en ville. En profiter. »' },
        { qui: 'brutus', texte: 'Les morts marchaient déjà.' },
        { qui: 'lassie', texte: 'Quelques-uns. Et il ne savait pas ce que c\'était. Cette nuit-là, il fallait rester chez soi, porte fermée. Lui, il a mis toute la ville dans la rue. Dans le noir.' },
        { qui: 'brutus', texte: 'Pour quoi faire, au fond ?' },
        { qui: 'lassie', texte: 'Pour un second tour. … En bas de la page, il y a écrit : « Prévoir du champagne pour deux cents personnes. »' },
        { qui: 'brutus', texte: '… Moi, il me faut une signature. Sinon, ce n\'est pas une livraison.' },
        { qui: 'lassie', texte: 'Donne. « Refusé par le destinataire. » Voilà. Retour à l\'envoyeur.', action: 'bordereau' },
        { qui: 'brutus', texte: 'On laisse la lumière ?' },
        { qui: 'lassie', texte: 'Non. Cette fois, c\'est nous qui éteignons.', action: 'eteint', bouton: 'Fin ▶' }
    ],
    texteFin: {
        victoire: 'Le Candidat ne fera pas de second tour. Ses caisses lui ont été rendues, et sa salle est éteinte.',
        echec: 'Le Candidat a fini son discours. La salle est debout, et elle est dehors.'
    }
});

/* L'intro : Lassie entre dans la salle ; la vue glisse jusqu'à l'estrade (action « regard ») ;
   puis la salle se retourne (action « reveil »). Le dessin : chapitre4/scenes.js. */
SCENES_CAMPAGNE.c4m5 = {
    lieu: 'gala',
    camera: 0,                                   // (tout en haut : on voit le mur et le slogan)
    decorOutro: { fin: true },
    attente: 1800,
    lignes: [
        { qui: 'lassie', texte: 'Sergent ? J\'y suis. La position sous les caisses, c\'est… une salle des fêtes.' },
        { qui: 'sergentRadio', texte: 'Répétez.' },
        { qui: 'lassie', texte: 'Des ballons, des confettis, du champagne jamais ouvert. Et le même homme quarante fois sur les murs. Il sourit. Quarante fois.' },
        { qui: 'brutusRadio', texte: 'Un grand, avec une mèche ? C\'est le Candidat ! Il a perdu les élections de trois fois rien. Moi, j\'ai voté pour l\'autre. Il avait un camion sur son affiche.' },
        { qui: 'lassie', texte: 'Brutus, son slogan est en néon au-dessus de ma tête : « Rendez la lumière ».', action: 'regard' },
        { qui: 'sergentRadio', texte: 'C\'est ce qu\'il y avait sur la banderole de la place. Ces gens réclamaient le courant.' },
        { qui: 'lassie', texte: 'Regardez la date, au bas des affiches : une semaine avant la panne. Il réclamait la lumière… et elle marchait encore.' },
        { qui: 'sergentRadio', texte: '… Parce que c\'est lui qui allait la couper.' },
        { qui: 'sono', texte: 'Mes amis… la lumière est revenue !', action: 'sonnette' },
        { qui: 'brutusRadio', texte: 'Il est vivant ?' },
        { qui: 'lassie', texte: 'Non. C\'est un enregistrement. J\'ai réarmé la préfecture, la salle a retrouvé le courant, et la sono repasse son discours depuis. Lui… il attend les applaudissements.' },
        { qui: 'sergentRadio', texte: 'Il est seul ?' },
        { qui: 'lassie', texte: 'Pas exactement. La salle est pleine. … Et elle vient de se retourner.', action: 'reveil', bouton: 'En avant !' }
    ]
};
