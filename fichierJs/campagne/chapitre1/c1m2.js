/* =========================================================================
   CHAPITRE 1, MISSION 2 : « Couvre-feu »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c1m2', chapitre: 1, numero: 2, titre: 'Couvre-feu', perso: 'soldat', nuit: true,
    // De nuit : moins de zombies à la fois, mais autant à abattre, et on ne les voit pas venir
    objectif: { normal: 60, hardcore: 80 },
    apparition: {
        normal: { depart: 1.52, min: 0.95, acceleration: 0.008, groupe: 0.1, max: 4 },
        hardcore: { depart: 1.45, min: 0.87, acceleration: 0.008, groupe: 0.12, max: 5 }
    },
    debrief: {
        normal: 'Plus un bruit. Bien joué, Soldat. Maintenant, si tu permets, j\'ai un oreiller qui m\'attend.',
        hardcore: 'Ceux-là couraient dans le noir comme en plein jour. Et tu les as eus quand même. Bonne nuit, Soldat. Enfin, ce qu\'il en reste.'
    }
});

SCENES_CAMPAGNE.c1m2 = {
    etape: 0,                                    // le camp tel qu'il était (camp_decor.js)
    nuit: true,                                  // le camp de nuit, éclairé par le feu
    camera: 100,                                 // on cadre plus bas : autour du feu
    sergent: { x: 92, y: 262, pyjama: true, sortDe: 30 },   // il sort de sa tente, en pyjama
    soldat: { x: 196, y: 254 },                  // le Soldat près du feu, déjà en armure
    attente: 1600,
    lignes: [
        { qui: 'sergent', texte: 'Soldat ! Debout ! … Ah. Tu es déjà debout.' },
        { qui: 'sergent', texte: 'Tu dors en armure, toi ? … Remarque, ça fait gagner du temps. Je devrais essayer.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'sergent', texte: 'Ne regarde pas le pyjama. C\'est un pyjama réglementaire. Il l\'était en tout cas, en 1987.' },
        { qui: 'labo', texte: 'Sergent ? Il y a du bruit là-haut. On peut dormir tranquilles ?' },
        { qui: 'sergent', texte: 'Personne ne dort tranquille ici. Surtout pas moi, visiblement.' },
        { qui: 'sergent', texte: 'Les guetteurs ont entendu grogner à l\'est. Ils arrivent par petits groupes. Moins nombreux, mais on ne les voit pas venir.' },
        { qui: 'sergent', texte: 'Allume ta lampe. Tire sur tout ce qui grogne. Et si ça grogne en pyjama, c\'est moi : tu ne tires pas.' },
        { qui: 'sergent', texte: 'Tiens jusqu\'à ce qu\'on n\'en entende plus un seul. Moi, je surveille. D\'ici. Allongé.', action: 'sirene', bouton: 'À mon poste !' }
    ]
};
