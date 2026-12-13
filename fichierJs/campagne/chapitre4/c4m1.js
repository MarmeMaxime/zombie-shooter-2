/* =========================================================================
   CHAPITRE 4, MISSION 1 : « Le Courant »
   Le générateur du camp est mort ; les batteries de secours du labo tiennent
   quelques heures, après quoi les échantillons décongèlent (six mois de
   travail sur le remède). Au bout de la route, une centrale fournit les
   survivants de toute la zone depuis l'apocalypse : il faut aller y demander
   de l'aide, à pied (la jeep n'a plus d'essence). On choisit qui y va : le
   Soldat, Brutus ou Mira (m.persos). On avance (centrale.js), la jauge du
   courant se vide. À la centrale, Odette, la contremaîtresse, ne peut pas
   laisser partir ses techniciens (sans eux, les turbines calent) : elle prête
   sa meilleure travailleuse, Lassie, qui relance les turbines à la main.
   Ce qui se dit change selon le perso choisi (campagne.js : par_perso).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c4m1', chapitre: 4, numero: 1, titre: 'Le Courant',
    persos: ['soldat', 'brute', 'grenadier'], perso: 'soldat',
    centrale: {
        distance: 7200,              // jusqu'au portail de la centrale (pixels du monde de référence)
        vitesse: 70,                 // l'avance, en pixels par seconde
        jauge: { normal: 150, hardcore: 140 },   // secondes de courant au départ (plus vite vide en hardcore)
        // Sans arrêter le jeu : à une part de la route (route), ou quand la jauge passe sous un seuil (jauge)
        repliques: {
            soldat: [
                { route: 0.2, qui: 'sergentRadio', texte: 'Soldat, tu m\'entends ? … Évidemment que tu m\'entends. Tu ne réponds jamais, c\'est tout.' },
                { jauge: 0.5, qui: 'sergentRadio', texte: 'Soldat, le courant baisse. La moitié des batteries est partie. Accélère.' },
                { route: 0.5, qui: 'sergentRadio', texte: 'Suis les pylônes, ils vont droit à la centrale. Suis les câbles. Ne les touche pas.' },
                { jauge: 0.2, qui: 'sergentRadio', texte: 'Je ne vois plus mes pieds, Soldat. Ni ma cafetière. Surtout plus ma cafetière.' },
                { route: 0.85, qui: 'sergentRadio', texte: 'Le labo voit les tours de la centrale sur sa carte. Moi, je ne vois rien. Il fait noir.' }
            ],
            brute: [
                { route: 0.2, qui: 'brutus', texte: 'Avancer en tirant. Comme un déménagement : on porte, on pousse, on ne s\'arrête pas.' },
                { jauge: 0.5, qui: 'sergentRadio', texte: 'Brutus, ça baisse. Et ne me dis pas que tu marches vite, je t\'ai déjà vu marcher.' },
                { route: 0.5, qui: 'brutus', texte: 'Ils courent vers moi plus vite que moi vers eux. C\'est pas juste.' },
                { jauge: 0.2, qui: 'brutus', texte: 'Chef, si ça s\'éteint, vous direz au labo que c\'est la faute des zombies.' },
                { route: 0.85, qui: 'brutus', texte: 'Des tours, de la fumée, de la lumière. Chef, je crois que j\'y suis !' }
            ],
            grenadier: [
                { route: 0.2, qui: 'mira', texte: 'Avancer et tirer en même temps. Comme à l\'entraînement. Sauf que je n\'ai jamais fait l\'entraînement.' },
                { jauge: 0.5, qui: 'sergentRadio', texte: 'Mira, ça baisse. Et non, faire sauter la route ne vous fera pas arriver plus vite.' },
                { route: 0.5, qui: 'mira', texte: 'Une ligne à haute tension, et je n\'ai pas le droit d\'y toucher. Quelle tristesse.' },
                { jauge: 0.2, qui: 'mira', texte: 'Plus vite, mes chéries. Le Sergent va finir par se cogner dans le noir.' },
                { route: 0.85, qui: 'mira', texte: 'Des tours de refroidissement ! Je ne fais rien sauter. Je regarde, c\'est tout.' }
            ]
        }
    },
    // Tous les monstres déjà croisés dans la campagne (l'Anti-émeute et l'Émeutier arrivent à « Dispersez-vous » ; la Diva ne vient qu'en hardcore)
    apparition: {
        normal: { depart: 1.7, min: 1.15, acceleration: 0.004, groupe: 0.15, tank: 0.05, joggeur: 0.04, infirmier: 0.03, pondeuse: 0.02, pourri: 0.05, promeneur: 0.04 },
        hardcore: { depart: 1.6, min: 1.05, acceleration: 0.005, groupe: 0.18, tank: 0.06, joggeur: 0.05, infirmier: 0.04, pondeuse: 0.03, pourri: 0.06, promeneur: 0.05, chanteuse: 0.03 }
    },
    debut: {
        soldat: [
            { qui: 'sergentRadio', texte: 'Soldat, tu m\'entends ? Les batteries du labo tiennent ce qu\'elles tiennent. Pas une minute de plus.' },
            { qui: 'sergentRadio', texte: 'Tu avances, tu tires, tu ne t\'arrêtes pas. Et tu ne parles pas. Bon, pour ça, je ne m\'inquiète pas.' },
            { qui: 'soldat', texte: '…', bouton: 'En avant !' }
        ],
        brute: [
            { qui: 'brutus', texte: 'Une centrale électrique. Chef, j\'ai monté un piano au cinquième sans ascenseur : je peux bien rapporter un peu de courant.' },
            { qui: 'sergentRadio', texte: 'Personne ne te demande de le porter. Tu y vas, tu demandes poliment, et tu reviens.' },
            { qui: 'brutus', texte: 'Poliment. Compris, Chef Cigare.', bouton: 'En avant !' }
        ],
        grenadier: [
            { qui: 'mira', texte: 'Une centrale électrique ? Promis, Sergent, je ne fais rien sauter.' },
            { qui: 'sergentRadio', texte: 'Mira.' },
            { qui: 'mira', texte: 'Presque rien.', bouton: 'En avant !' }
        ]
    },
    debriefQui: { soldat: 'sergentRadio', brute: 'brutus', grenadier: 'mira' },
    debrief: {
        soldat: {
            normal: 'Tu es à la centrale ? Parfait. Maintenant, trouve quelqu\'un qui sait rallumer la lumière. Et qui parle, de préférence.',
            hardcore: 'À la centrale, avec les batteries dans le rouge et la moitié de la zone aux trousses. Tu ne parles pas, mais tu cours, toi.'
        },
        brute: {
            normal: 'Arrivé, Chef ! Et pas une égratignure. Enfin, pas beaucoup.',
            hardcore: 'Chef, ils étaient des centaines. J\'en ai compté trois. Après, j\'ai arrêté de compter.'
        },
        grenadier: {
            normal: 'Centrale en vue, Sergent. Et elle est toujours debout. Je sais : moi aussi, ça m\'étonne.',
            hardcore: 'Arrivée. Mes chéries sont épuisées. Moi aussi. Mais personne n\'a rien fait sauter. Presque.'
        }
    },
    // Les zombies sont passés (plus de vies)
    echec: {
        soldat: 'Soldat ? Soldat ! … Bon. On recommence. Et cette fois, tu cours plus vite qu\'eux.',
        brute: 'Ils m\'ont eu, Chef. Le piano, c\'était plus facile. On recommence.',
        grenadier: 'Ils étaient trop nombreux, même pour mes chéries. On recommence.'
    },
    // La jauge est vide avant la centrale
    panne: {
        soldat: 'Le courant a lâché. Le labo est dans le noir, et mon café est froid. On recommence, Soldat.',
        brute: 'Chef ? Chef, vous êtes là ? … Il fait tout noir, au camp. On recommence.',
        grenadier: 'Plus de courant au camp. J\'ai été trop lente. Ça ne m\'arrive jamais. On recommence.'
    },
    echecBouton: 'On recommence',
    // Devant la centrale (SCENES_CAMPAGNE.c4m1, decorOutro) : Odette, puis Lassie
    sortie: {
        soldat: [
            { qui: 'odette', texte: 'Halte ! … Ah. Pas un pilleur. Un pilleur ne serait pas venu à pied, avec la moitié de la route à ses trousses.' },
            { qui: 'soldat', texte: '…' },
            { qui: 'odette', texte: 'Un taiseux. Moi, c\'est Odette. Je fais tourner cette centrale depuis le premier jour. … Un mot de ton Sergent ? Fais voir.' },
            { qui: 'odette', texte: '« Plus de courant. Un labo. Un remède. Au secours. » Il écrit comme il parle, lui.' },
            { qui: 'odette', texte: 'Un remède… Six mois que j\'envoie du courant à tous les camps de la zone sans savoir à quoi il sert. Pour une fois, je sais.' },
            { qui: 'odette', texte: 'Mais mes techniciens ne peuvent pas partir : sans eux, les turbines calent. Je vais te prêter ma meilleure travailleuse.' },
            { qui: 'odette', texte: 'Lassie ! On a besoin de toi !', action: 'lassie' },
            { qui: 'lassie', texte: 'J\'arrive, j\'arrive ! … C\'est qui, la boîte de conserve ?' },
            { qui: 'odette', texte: 'Quand une turbine cale, c\'est elle qui la relance. À la main.' },
            { qui: 'lassie', texte: 'Du bout des doigts, Odette. C\'est plus élégant.', action: 'etincelle' },
            { qui: 'soldat', texte: '…' },
            { qui: 'lassie', texte: 'Il n\'a même pas reculé. J\'aime bien.' },
            { qui: 'odette', texte: 'Ramène-la-moi entière. Et ton camp aura son courant.', bouton: 'En route ▶' }
        ],
        brute: [
            { qui: 'odette', texte: 'Halte ! … Ah. Pas un pilleur. Un pilleur ne serait pas venu à pied, avec la moitié de la route à ses trousses.' },
            { qui: 'brutus', texte: 'Bonjour, madame. Brutus, du camp du Sergent. On n\'a plus de courant, et le labo va perdre son remède.' },
            { qui: 'odette', texte: 'Odette. Je fais tourner cette centrale depuis le premier jour. … Un remède, tu dis ?' },
            { qui: 'odette', texte: 'Six mois que j\'envoie du courant à tous les camps de la zone sans savoir à quoi il sert. Pour une fois, je sais.' },
            { qui: 'odette', texte: 'Mais mes techniciens ne peuvent pas partir : sans eux, les turbines calent. Je vais te prêter ma meilleure travailleuse.' },
            { qui: 'odette', texte: 'Lassie ! On a besoin de toi !', action: 'lassie' },
            { qui: 'lassie', texte: 'J\'arrive, j\'arrive ! … C\'est qui, le frigo ?' },
            { qui: 'odette', texte: 'Quand une turbine cale, c\'est elle qui la relance. À la main.' },
            { qui: 'lassie', texte: 'Du bout des doigts, Odette. C\'est plus élégant.', action: 'etincelle' },
            { qui: 'brutus', texte: 'Une mutante… J\'ai un ami gorille, vous savez. Il boxe.' },
            { qui: 'lassie', texte: 'Un gorille qui boxe ? Je veux le rencontrer.' },
            { qui: 'odette', texte: 'Ramène-la-moi entière. Et ton camp aura son courant.', bouton: 'En route ▶' }
        ],
        grenadier: [
            { qui: 'odette', texte: 'Halte ! … Ah. Pas une pilleuse. Une pilleuse ne serait pas venue à pied, avec la moitié de la route à ses trousses.' },
            { qui: 'mira', texte: 'Mira, du génie. Le camp du Sergent est dans le noir, et son labo cherche un remède. Il nous faut du courant.' },
            { qui: 'odette', texte: 'Odette. Je fais tourner cette centrale depuis le premier jour. … Un remède, tu dis ?' },
            { qui: 'odette', texte: 'Six mois que j\'envoie du courant à tous les camps de la zone sans savoir à quoi il sert. Pour une fois, je sais.' },
            { qui: 'odette', texte: 'Mais mes techniciens ne peuvent pas partir : sans eux, les turbines calent. Je vais te prêter ma meilleure travailleuse.' },
            { qui: 'odette', texte: 'Lassie ! On a besoin de toi !', action: 'lassie' },
            { qui: 'lassie', texte: 'J\'arrive, j\'arrive ! … C\'est qui, celle qui sent la poudre ?' },
            { qui: 'odette', texte: 'Quand une turbine cale, c\'est elle qui la relance. À la main.' },
            { qui: 'lassie', texte: 'Du bout des doigts, Odette. C\'est plus élégant.', action: 'etincelle' },
            { qui: 'mira', texte: 'Tu fais des étincelles avec les doigts ? Toi et moi, on va très bien s\'entendre.' },
            { qui: 'odette', texte: 'C\'est bien ce qui m\'inquiète. … Ramène-la-moi entière. Et ton camp aura son courant.', bouton: 'En route ▶' }
        ]
    },
    // De retour au camp avec Lassie (sa scène : SCENES_CAMPAGNE.c4m1retour, plus bas) : tout le monde la
    // rencontre, elle rallume le labo… et on apprend pourquoi le courant de la centrale n'arrive pas
    // jusqu'au camp (l'éboulement de « Au fond du trou »). Seul le début change selon qui l'a ramenée.
    retour: (() => {
        const suite = [
            { qui: 'sergent', texte: 'Une mutante. Dans mon camp.' },
            { qui: 'brutus', texte: 'Chef, Gégé aussi est un mutant. Et c\'est le meilleur boxeur que je connaisse.' },
            { qui: 'sergent', texte: 'Je n\'ai rien contre les oreilles, Brutus. J\'ai quelque chose contre le noir.' },
            { qui: 'labo', texte: 'Sergent ! Les batteries sont à deux pour cent ! Les congélateurs commencent à chauffer !' },
            { qui: 'lassie', texte: 'Où est-ce que je me branche ?' },
            { qui: 'sergent', texte: 'Sur la porte du labo. Et pas sur ma cafetière.' },
            { qui: 'lassie', texte: 'Trop tard. … Je plaisante.', action: 'branche' },
            { qui: 'labo', texte: 'Le courant est revenu ! Les congélateurs repartent ! Les échantillons sont sauvés !' },
            { qui: 'lassie', texte: 'Je veux bien jouer les piles une nuit. Pas toute ma vie. Pourquoi le courant d\'Odette n\'arrive pas jusqu\'ici ?' },
            { qui: 'sergent', texte: 'La ligne de la centrale suit la route. Le premier jour, un éboulement l\'a coupée. Depuis, on vit au générateur.' },
            { qui: 'sergent', texte: 'C\'est pour ça que j\'ai fait venir une artificière. Pour déblayer cette route.' },
            { qui: 'mira', texte: 'Et ça fait des semaines que j\'attends que vous me disiez oui.' },
            { qui: 'sergent', texte: 'J\'attendais que vous vous calmiez. Un pont, un lotissement, une nationale, une casse…' },
            { qui: 'mira', texte: 'Je suis très calme.' },
            { qui: 'soldat', texte: '…' },
            { qui: 'sergent', texte: '… Bon. Mira, vous avez le droit. Par écrit. Un rocher. Pas un caillou de plus.' },
            { qui: 'mira', texte: 'Par écrit ! Brutus, tu as vu ? Par écrit !' },
            { qui: 'brutus', texte: 'J\'ai vu. Je l\'encadre, si tu veux.' },
            { qui: 'sergent', texte: 'Lassie, vous l\'accompagnez. Une fois la roche partie, vous raccordez les câbles. Et vous la surveillez.' },
            { qui: 'lassie', texte: 'Une artificière, une pile, et une route pleine de zombies. Qu\'est-ce qui pourrait mal tourner ?', bouton: 'Fin ▶' }
        ];
        return {
            soldat: [
                { qui: 'sergent', texte: 'Soldat ! Te voilà. Et tu ramènes… quelqu\'un. Avec des oreilles.' },
                { qui: 'soldat', texte: '…' },
                { qui: 'lassie', texte: 'Lassie, de la centrale. Odette me prête. Il ne m\'a pas dit un mot de tout le chemin, il est toujours comme ça ?' },
                ...suite
            ],
            brute: [
                { qui: 'brutus', texte: 'Chef ! J\'ai ramené le courant ! Elle s\'appelle Lassie.' },
                { qui: 'lassie', texte: 'Lassie, de la centrale. Odette me prête. Et il m\'a parlé de son gorille tout le long du chemin.' },
                ...suite
            ],
            grenadier: [
                { qui: 'mira', texte: 'Sergent, je vous présente Lassie. Et non, je n\'ai rien fait sauter en route.' },
                { qui: 'lassie', texte: 'Lassie, de la centrale. Odette me prête. Elle a regardé chaque rocher du chemin comme un gâteau d\'anniversaire.' },
                ...suite
            ]
        };
    })(),
    texteFin: {
        victoire: 'La centrale est là, et ses fenêtres sont allumées. Quelqu\'un attend au portail.',
        echec: 'La route est restée aux zombies. Le camp attend toujours son courant.',
        panne: 'Le courant a lâché avant la centrale. Le camp est dans le noir.'
    }
});

/* Le retour au camp (après la sortie devant la centrale : m.retour), de jour : tout le monde est là,
   Lassie arrive à pied par la droite. Elle se branche sur la porte du labo (action « branche »). */
SCENES_CAMPAGNE.c4m1retour = {
    etape: 3,                                    // avant la tente de Lassie (camp_decor.js)
    sergent: { x: CAMP.sergent.x, y: CAMP.sergent.y },
    soldat: { x: 182, y: 204 },
    brutus: { x: 92, y: 236, versDroite: true },
    mira: { x: 190, y: 258, depuis: 190 },                      // près du feu
    lassie: { x: 30, y: 168, depuis: 560, versDroite: true },   // à côté du bunker du labo, tournée vers les autres
    attente: 2600,
    lignes: []
};

/* L'intro : le camp, la nuit, dans le noir (le générateur est mort ; seul le feu éclaire).
   Tout le monde est là ; à la fin, on choisit qui part (campagne.js : choisir_perso).
   La sortie se joue devant la centrale (decorOutro : chapitre4/scenes.js). */
SCENES_CAMPAGNE.c4m1 = {
    etape: 3,                                    // avant la tente de Lassie (camp_decor.js)
    nuit: true,
    camera: 100,
    sergent: { x: 86, y: 256 },
    soldat: { x: 202, y: 214 },
    brutus: { x: 182, y: 262 },
    mira: { x: 252, y: 258, depuis: 252 },       // (tournée vers les autres, de l'autre côté du feu)
    lanterne: { x: 70, y: 176 },
    decorOutro: { lieu: 'centrale', nuit: false },
    attente: 1400,
    lignes: [
        { qui: 'labo', texte: 'Sergent ! Le courant ! Tout s\'est éteint d\'un coup. Les congélateurs aussi !' },
        { qui: 'sergent', texte: 'Le générateur a rendu l\'âme. Il toussait depuis une semaine. Ce soir, il a arrêté de tousser.' },
        { qui: 'brutus', texte: 'Je peux le réparer, Chef. Il me faut juste un marteau.' },
        { qui: 'sergent', texte: 'Tu ne répares rien avec un marteau. Tu achèves.' },
        { qui: 'labo', texte: 'Les batteries de secours tiendront quelques heures. Après, les échantillons décongèlent. Six mois de travail sur le remède.' },
        { qui: 'sergent', texte: 'Il y a une centrale au bout de la route. Elle fournit du courant à tous les survivants de la zone depuis le début. Personne ne sait qui la fait tourner.' },
        { qui: 'mira', texte: 'Une centrale ? S\'il faut faire sauter quelque chose, je suis là.' },
        { qui: 'sergent', texte: 'Il faut qu\'elle reste debout, Mira. C\'est tout le principe d\'une centrale.' },
        { qui: 'sergent', texte: 'On va leur demander de l\'aide. À pied : la jeep n\'a plus d\'essence, et la route est pleine de monde.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'sergent', texte: 'Il faut avancer vite, sans s\'arrêter, et revenir avec de la lumière avant que les batteries lâchent. Alors. Qui y va ?', bouton: 'Choisir ▶' }
    ]
};
