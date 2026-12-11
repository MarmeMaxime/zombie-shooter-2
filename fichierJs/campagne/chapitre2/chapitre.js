/* =========================================================================
   CHAPITRE 2 : Le Cogneur (l'histoire de Brutus, racontée au coin du feu)
   Le titre du chapitre et son épilogue (joué après le débriefing de sa
   dernière mission, la première fois qu'on le termine). Ses missions sont
   dans les autres fichiers de ce dossier (une par fichier, dans l'ordre).
   ========================================================================= */
CHAPITRES.push({ numero: 2, titre: 'Le Cogneur' });

// Fin du chapitre 2 : retour au coin du feu ; la boucle est bouclée avec « La Débandade »
EPILOGUES[2] = [
    { qui: 'sergent', texte: 'Donc la horde qui a failli nous passer dessus… c\'est toi qui l\'as amenée jusqu\'ici.' },
    { qui: 'brutus', texte: 'Je ne l\'ai pas amenée, Chef. Elle me fuyait. Nuance.' },
    { qui: 'chercheur', texte: 'Des infirmiers qui soignent les zombies. Un homme qui a muté et qui se souvient de tout… Sergent, cette fois, je retourne au labo.' },
    { qui: 'sergent', texte: 'Vas-y. Et dors un peu, pour une fois.' },
    { qui: 'brutus', texte: 'Et moi, Chef ? Je fais quoi, maintenant ?' },
    { qui: 'sergent', texte: 'Toi ? Tu dors dans ta tente, les pieds dehors. Et demain, tu montes la garde avec la recrue.' },
    { qui: 'soldat', texte: '…' },
    { qui: 'brutus', texte: 'Il parle toujours autant ?' },
    { qui: 'sergent', texte: 'Jamais. C\'est ce que je préfère chez lui.', bouton: 'Fin du chapitre 2' }
];
