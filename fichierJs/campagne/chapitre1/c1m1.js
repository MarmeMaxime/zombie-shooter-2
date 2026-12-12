/* =========================================================================
   CHAPITRE 1, MISSION 1 : « Premier contact »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c1m1', chapitre: 1, numero: 1, titre: 'Premier contact', perso: 'soldat',
    // Que des zombies normaux, mais beaucoup, et de plus en plus vite
    objectif: { normal: 60, hardcore: 80 },
    apparition: {
        normal: { depart: 1.24, min: 0.76, acceleration: 0.008, groupe: 0.12 },
        hardcore: { depart: 1.14, min: 0.71, acceleration: 0.008, groupe: 0.15 }
    },
    debrief: {
        normal: 'Pas mal, Soldat. Premier jour, et personne n\'est mort. À part eux.',
        hardcore: 'Ils couraient plus vite que d\'habitude, et ils étaient enragés. Et tu as tenu. Je retire ce que j\'ai dit sur les forces spéciales. Enfin, une partie.'
    }
});

SCENES_CAMPAGNE.c1m1 = {
    etape: 0,                                    // le camp tel qu'il était (camp_decor.js)
    jeep: true,                                  // la jeep arrive, le Soldat en descend
    sergent: { x: CAMP.sergent.x, y: CAMP.sergent.y },
    soldat: { x: CAMP.jeep.x + 92, y: CAMP.jeep.y + 14, apparait: 2.4 },
    attente: 2600,
    lignes: [
        { qui: 'sergent', texte: 'Alors c\'est toi, le renfort qu\'on m\'a promis. Un seul. J\'avais demandé une section.' },
        { qui: 'sergent', texte: 'Ton dossier dit « forces spéciales ». Le reste est raturé au marqueur noir. Ton nom aussi.' },
        { qui: 'sergent', texte: 'Donc pour moi, tu t\'appelles Soldat. Ça te va ? Ça te va.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'sergent', texte: 'Bavard, en plus. On va bien s\'entendre.' },
        { qui: 'sergent', texte: 'Tu te demandes ce qu\'on garde en plein désert ? Là-dessous, il y a un labo. Avec des chercheurs : des blouses blanches qui n\'ont pas vu le soleil depuis trois mois.', action: 'coup' },
        { qui: 'sergent', texte: 'Ils cherchent un remède. Un vrai. Pas une prière, pas un vaccin miracle de la télé. Un remède.' },
        { qui: 'sergent', texte: 'Et d\'après eux, ils sont proches. Ça fait trois mois qu\'ils sont « proches ».' },
        { qui: 'labo', texte: 'Sergent ? Les nouveaux échantillons sont arrivés ? Certains sujets réagissent… bizarrement. Ils ne se transforment pas complètement.' },
        { qui: 'sergent', texte: 'Je ne fais pas les livraisons ! … Là-dessous, ils croient tous que je suis facteur.' },
        { qui: 'sergent', texte: 'Ta mission est simple. Les zombies arrivent toujours par l\'est. Entre eux et cette trappe, il y a toi. Rien ne passe.' },
        { qui: 'sergent', texte: 'Forces spéciales ou pas, ici tu es une recrue. Alors avant de jouer les héros, tu vas me montrer que tu sais tirer.' },
        { qui: 'sergent', texte: '… Ou on saute l\'entraînement. Ils arrivent. À ton poste, Soldat !', action: 'sirene', bouton: 'À mon poste !' }
    ]
};
