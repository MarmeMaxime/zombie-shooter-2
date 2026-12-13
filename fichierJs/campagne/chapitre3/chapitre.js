/* =========================================================================
   CHAPITRE 3 : L'Artificière (Mira, de la caserne du génie jusqu'au camp)
   Le titre du chapitre et son épilogue (joué après le débriefing de sa
   dernière mission, la première fois qu'on le termine). Ses missions sont
   dans les autres fichiers de ce dossier (une par fichier, dans l'ordre).
   ========================================================================= */
CHAPITRES.push({ numero: 3, titre: 'L\'Artificière' });

// Fin du chapitre 3 : Mira arrive au camp (sa scène : SCENES_CAMPAGNE.epilogue3)
EPILOGUES[3] = [
    { qui: 'sergent', texte: 'Alors c\'est vous, l\'équipe de démineurs.' },
    { qui: 'mira', texte: 'Mira, du génie. L\'équipe, c\'est moi. Et mes chéries, mais elles sont restées au fond d\'une rivière. Et dans quelques murets.' },
    { qui: 'sergent', texte: 'Un pont, un lotissement, une nationale et une casse. J\'avais demandé qu\'on déblaie la route, pas qu\'on la rase.' },
    { qui: 'brutus', texte: 'Chef, elle me plaît.' },
    { qui: 'sergent', texte: 'Évidemment qu\'elle te plaît. Elle casse tout, comme toi.' },
    { qui: 'mira', texte: 'Et lui, là, le grand silencieux en armure ?' },
    { qui: 'soldat', texte: '…' },
    { qui: 'sergent', texte: 'C\'est Soldat. Ne cherchez pas, il ne parle pas.' },
    { qui: 'mira', texte: 'Enchantée, Soldat. Tu aimes les explosions ?' },
    { qui: 'soldat', texte: '…' },
    { qui: 'mira', texte: 'Je prends ça pour un oui.' },
    { qui: 'sergent', texte: 'Bienvenue au camp, Mira. Il y a du café. Et des choses à faire sauter, je suppose.' },
    { qui: 'mira', texte: 'Vous savez parler aux femmes, Sergent.', bouton: 'Fin ▶' }
];

/* La fin du chapitre 3 : Mira arrive enfin au camp, de jour. Le Sergent, Brutus et le Soldat
   l'attendent ; elle arrive à pied par la droite (campagne.js : dessiner_scene, cfg.mira).
   Les répliques sont celles de EPILOGUES[3]. */
SCENES_CAMPAGNE.epilogue3 = {
    etape: 2,                                    // sa tente n'est pas encore montée (camp_decor.js)
    sergent: { x: CAMP.sergent.x, y: CAMP.sergent.y },
    soldat: { x: 182, y: 204 },
    brutus: { x: 92, y: 236, versDroite: true },
    mira: { x: 252, y: 196, depuis: 560 },
    attente: 2600,
    lignes: []
};
