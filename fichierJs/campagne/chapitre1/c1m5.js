/* =========================================================================
   CHAPITRE 1, MISSION 5 : « Coup de foudre »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c1m5', chapitre: 1, numero: 5, titre: 'Coup de foudre', perso: 'soldat',
    // L'échantillon enfui a muté en Mastodonte : d'abord sa horde, puis elle arrive (elle est attirée par le Soldat).
    boss: {
        avant: { normal: 50, hardcore: 55 },       // zombies à repousser avant qu'elle n'arrive
        pv: { normal: 36, hardcore: 36 },          // plus que les 30 balles d'une Rafale : le pouvoir seul ne suffit pas
        ralenti: { normal: 3.5, hardcore: 4 }     // pendant le combat, la horde arrive autant de fois moins souvent
    },
    apparition: {
        normal: { depart: 1.33, min: 0.95, acceleration: 0.006, groupe: 0.1, joggeur: 0.12, tank: 0.08 },
        hardcore: { depart: 1.19, min: 0.85, acceleration: 0.006, groupe: 0.13, joggeur: 0.18, tank: 0.11 }
    },
    debrief: {
        normal: 'Elle est tombée. Et toi, tu es toujours debout. Le labo veut récupérer un morceau d\'elle. Je leur ai dit de se servir.',
        hardcore: 'Une horde enragée et une mutante amoureuse, et tu es encore là. Si un jour quelqu\'un m\'aime comme elle t\'aimait, je déserte.'
    },
    echec: 'Elle est passée. Elle te cherche dans le camp. Elle renverse les tentes une par une en t\'appelant… à sa façon.'
});

SCENES_CAMPAGNE.c1m5 = {
    etape: 1,                                    // le camp tel qu'il était (camp_decor.js)
    sergent: { x: CAMP.sergent.x, y: CAMP.sergent.y },
    soldat: { x: 182, y: 204 },                  // à droite de la tour de guet
    attente: 900,
    lignes: [
        { qui: 'sergent', texte: 'Mauvaise nouvelle, Soldat. L\'échantillon qui « bougeait encore »… ne bouge plus ici. Il s\'est enfui cette nuit. Vers l\'est.' },
        { qui: 'labo', texte: 'On vous avait dit qu\'il bougeait encore ! On vous l\'avait dit !' },
        { qui: 'sergent', texte: 'Oui, oui. J\'ai envoyé un éclaireur sur ses traces. Il devrait appeler… maintenant.' },
        { qui: 'radio', texte: 'Éclaireur au camp. Je l\'ai retrouvé. Enfin… je crois que c\'est lui. Il a changé.' },
        { qui: 'radio', texte: 'Il a muté, Sergent. Deux mètres cinquante. Vert. Avec des pustules qui clignotent. Et… je crois que c\'est une « elle », maintenant.' },
        { qui: 'radio', texte: 'Elle n\'est pas seule : toute une horde la suit. Ils foncent droit vers le camp.' },
        { qui: 'sergent', texte: 'Droit vers le camp ? Qu\'est-ce qui l\'attire ?' },
        { qui: 'radio', texte: 'Je ne sais pas. Elle renifle l\'air… et elle regarde vers le mur. Là où se tient… le soldat.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'sergent', texte: '… Toi ? Qu\'est-ce que tu lui as fait ?' },
        { qui: 'sergent', texte: 'Peu importe. Tu fais le ménage dans la horde, et quand la grosse arrive, tu lui expliques que ce n\'est pas réciproque. Avec ton fusil.', action: 'sirene', bouton: 'À mon poste !' }
    ]
};
