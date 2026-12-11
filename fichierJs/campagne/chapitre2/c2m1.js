/* =========================================================================
   CHAPITRE 2, MISSION 1 : « La Débandade »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c2m1', chapitre: 2, numero: 1, titre: 'La Débandade', perso: 'soldat',
    // À l'ouest : l'écran est en miroir (le camp à droite, la horde arrive par la gauche).
    // La horde fuit quelque chose (elle court plus vite) ; à la fin, c'était Brutus.
    miroir: true,
    objectif: { normal: 45, hardcore: 65 },
    apparition: {
        normal: { depart: 1.45, min: 1.0, acceleration: 0.006, groupe: 0.12, joggeur: 0.12, tank: 0.08, panique: 1.15 },
        hardcore: { depart: 1.25, min: 0.88, acceleration: 0.006, groupe: 0.16, joggeur: 0.17, tank: 0.11, panique: 1.2 }
    },
    // Ce qu'on entend pendant la vague (à une fraction de l'objectif)
    pendant: [
        { a: 0.4, qui: 'radio', texte: 'Il y a quelque chose derrière eux. Gros. Très gros. Et ça… ça les cogne ?' },
        { a: 0.75, qui: 'sergent', texte: 'Plus que quelques-uns. Et garde une balle pour la grosse chose, au cas où.' }
    ],
    // À la fin de la vague : Brutus sort de la poussière en cognant les derniers, puis les retrouvailles
    brutus: [
        { qui: 'sergent', texte: 'Soldat, baisse ton arme ! … Enfin, garde-la levée. Mais vise ailleurs.' },
        { qui: 'brutus', texte: 'Salut, la compagnie ! C\'est vous, le camp ? J\'ai ramené des invités. Désolé pour le désordre.' },
        { qui: 'sergent', texte: '… Non. Pas lui. Tout sauf lui.' },
        { qui: 'brutus', texte: 'CHEF CIGARE ! Ça alors ! Toujours vivant ? Et toujours ce cigare ?' },
        { qui: 'sergent', texte: 'Ne m\'appelle pas comme ça.' },
        { qui: 'soldat', texte: '…' }
    ],
    // Fin secrète « Tir ami » : tirer sur Brutus pendant qu'il arrive (une balle d'avertissement, puis 5)
    tirAmi: {
        avertissement: [
            { qui: 'brutus', texte: 'Hé ! C\'est moi ! Le gentil !' },
            { qui: 'sergent', texte: 'STOP ! TIR AMI ! CESSEZ LE FEU !' }
        ],
        cris: ['Aïe !', 'Mais arrête !', 'Chef, ta recrue est folle !', 'Ça… ça fait mal…'],
        // Il a pris des balles mais il est encore debout : les retrouvailles en parlent
        touche: [
            { qui: 'brutus', texte: 'Chef Cigare, ta recrue m\'a tiré dessus {n} fois.' },
            { qui: 'sergent', texte: 'Il vise bien, au moins.' }
        ],
        fin: [
            { qui: 'sergent', texte: '…' },
            { qui: 'sergent', texte: '… Tu viens d\'abattre le seul homme qui m\'ait jamais porté sur douze kilomètres.' },
            { qui: 'soldat', texte: '…' },
            { qui: 'sergent', texte: 'On va faire comme si ça n\'était jamais arrivé. Recommence. Et cette fois, tu vises les zombies.', bouton: 'Pardon, sergent…' }
        ]
    },
    debrief: {
        normal: 'Bon. On a un nouveau pensionnaire. Je sens que mes nuits calmes, c\'est terminé.',
        hardcore: 'Une horde en panique, et le pire, c\'était encore celui qui la poussait. Bienvenue au camp, Brutus. Hélas.'
    }
});

SCENES_CAMPAGNE.c2m1 = {
    etape: 1,                                    // avant la tente de Brutus
    sergent: { x: CAMP.sergent.x, y: CAMP.sergent.y },
    soldat: { x: 182, y: 204 },
    attente: 900,
    lignes: [
        { qui: 'radio', texte: 'Éclaireur au camp. Le mouvement à l\'ouest… c\'est une horde. Elle vient droit sur nous.' },
        { qui: 'sergent', texte: 'À l\'ouest. Évidemment. Pour une fois qu\'il ne se passait rien à l\'est.' },
        { qui: 'sergent', texte: 'Retourne-toi, Soldat. Cette fois, ils arrivent de l\'autre côté. Et le mur, de ce côté-là, est plus bas que mon moral.' },
        { qui: 'radio', texte: 'Sergent… ils courent. Ils ne regardent même pas le camp. On dirait qu\'ils fuient quelque chose.' },
        { qui: 'sergent', texte: 'Fuir ? Qu\'est-ce qui peut faire peur à un zombie ?' },
        { qui: 'soldat', texte: '…' },
        { qui: 'sergent', texte: 'C\'est bien ce que je pensais : toi non plus, tu n\'en sais rien. En position !', action: 'sirene', bouton: 'À mon poste !' }
    ]
};
