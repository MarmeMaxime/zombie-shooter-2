/* =========================================================================
   CHAPITRE 1, MISSION 3 : « La Livraison »
   La mission (son but, ses apparitions, ce qui s'y dit : les champs sont
   décrits dans histoire.js) et la scène de son intro (SCENES_CAMPAGNE).
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c1m3', chapitre: 1, numero: 3, titre: 'La Livraison', perso: 'soldat',
    // Escorter le camion de ravitaillement jusqu'au camp ; les Tanks (les videuses) arrivent
    camion: {
        y: 228,                                      // sur la piste de sable du bas
        duree: { normal: 80, hardcore: 90 },         // temps du trajet jusqu'au camp (secondes)
        depart: 3,
        pv: { normal: 130, hardcore: 125 },          // le camion encaisse un peu plus en normal
        degats: 5, degatsTank: 12                    // par seconde et par zombie agrippé
    },
    apparition: {
        normal: { depart: 1.43, min: 0.95, acceleration: 0.006, groupe: 0.1, tank: 0.18, versCamion: 0.3 },
        hardcore: { depart: 1.38, min: 0.87, acceleration: 0.006, groupe: 0.11, tank: 0.21, versCamion: 0.37 }
    },
    debrief: {
        normal: 'Le camion est là. Les échantillons aussi. Et mon café. Tu viens de gagner mon respect. Un peu. Ne t\'habitue pas.',
        hardcore: 'Ces videuses ne lâchaient rien, et toi non plus. Le camion est criblé de griffures, mais il est là. Le café a survécu. C\'est l\'essentiel.'
    },
    echec: 'Le camion… Mon café… Tu sais quoi ? On ne dira rien au labo.'
});

SCENES_CAMPAGNE.c1m3 = {
    etape: 0,                                    // le camp tel qu'il était (camp_decor.js)
    sergent: { x: CAMP.sergent.x, y: CAMP.sergent.y },
    soldat: { x: 168, y: 214 },
    attente: 900,
    lignes: [
        { qui: 'sergent', texte: 'Bonne nouvelle, Soldat : le ravitaillement arrive aujourd\'hui. Mauvaise nouvelle : il passe par la route de l\'est.' },
        { qui: 'sergent', texte: 'Sur cette route, il y a une boîte de nuit. Réservée aux filles. Enfin, il y avait. Elle s\'est fait envahir cette nuit.' },
        { qui: 'sergent', texte: 'Et une boîte pareille, évidemment, ça avait des videuses. Beaucoup de videuses. Il faut bien protéger ces demoiselles des sacripants dans ton genre.' },
        { qui: 'soldat', texte: '…' },
        { qui: 'sergent', texte: 'Ne fais pas cette tête. Enfin, je suppose que tu fais une tête, là-dessous.' },
        { qui: 'sergent', texte: 'Les videuses ont été mordues comme les autres. Elles sont grosses, lentes, et elles encaissent : il faut plusieurs balles pour les coucher.' },
        { qui: 'labo', texte: 'Sergent ? Le camion, c\'est bien celui avec nos échantillons ?' },
        { qui: 'sergent', texte: 'Celui-là même. Avec mon café dedans. Donc il arrive entier.' },
        { qui: 'sergent', texte: 'Le camion entre par l\'est et file jusqu\'au camp. Toi, tu le couvres : rien ne s\'y agrippe, rien ne le touche. En position !', bouton: 'À mon poste !' }
    ]
};
