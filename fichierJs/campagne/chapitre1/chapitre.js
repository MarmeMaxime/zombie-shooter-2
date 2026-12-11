/* =========================================================================
   CHAPITRE 1 : La Recrue (le Soldat, au camp)
   Le titre du chapitre et son épilogue (joué après le débriefing de sa
   dernière mission, la première fois qu'on le termine). Ses missions sont
   dans les autres fichiers de ce dossier (une par fichier, dans l'ordre).
   ========================================================================= */
CHAPITRES.push({ numero: 1, titre: 'La Recrue' });

EPILOGUES[1] = [
    { qui: 'sergent', texte: 'Bon. Le mur tient, la mutante est tombée, et le labo a ses échantillons. Enfin, ce qu\'il en reste.' },
    { qui: 'labo', texte: 'Sergent ? Les tissus de la mutante… ils réagissent au remède. Pas comme prévu. Mais ils réagissent.' },
    { qui: 'sergent', texte: '« Pas comme prévu ». Je commence à détester cette phrase.' },
    { qui: 'radio', texte: 'Éclaireur au camp. Il y a du mouvement à l\'ouest. Beaucoup de mouvement.' },
    { qui: 'sergent', texte: 'À l\'ouest ? Il n\'y a jamais rien à l\'ouest.' },
    { qui: 'soldat', texte: '…' },
    { qui: 'sergent', texte: 'Repose-toi, Soldat. Tu l\'as mérité. Demain, on change de programme.', bouton: 'Fin du chapitre 1' }
];
