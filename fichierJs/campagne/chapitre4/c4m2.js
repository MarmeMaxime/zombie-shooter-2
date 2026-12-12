/* =========================================================================
   CHAPITRE 4, MISSION 2 : « Au fond du trou »
   Le courant de la centrale n'est jamais arrivé au camp : depuis le début,
   un éboulement coupe la ligne sur la route (c'est pour ça que le camp
   tournait au générateur). Mira, qui escorte Lassie, a enfin le droit de faire
   sauter quelque chose : la roche, pour que Lassie raccorde les câbles. Mais
   sous la route passent les galeries d'une vieille mine. La charge de Mira
   était réglée pour un rocher, pas pour un sol creux : le sol cède sous
   Lassie (la scène : chapitre4/scenes.js, « eboulement »).
   Au fond, des mineurs, qui creusaient pour remonter depuis le début :
   l'explosion leur a ouvert le chemin (on les reverra en surface).
   On joue Lassie : il faut recharger le vieux monte-charge de la mine, et il
   ne se charge que collée à la réserve de courant, tout en haut de l'écran
   (monte_charge.js). Mira l'encourage à la radio, depuis le bord du trou.
   ========================================================================= */
MISSIONS_CAMPAGNE.push({
    id: 'c4m2', chapitre: 4, numero: 2, titre: 'Au fond du trou', perso: 'lassie',
    decor: 'mine',
    monteCharge: {
        duree: { normal: 90, hardcore: 90 },      // secondes passées à la réserve pour le recharger
        perte: { normal: 0, hardcore: 0.1 },      // loin de la réserve : rien ne bouge (normal), ou ça redescend (hardcore)…
        delai: 7,                                 // … après tant de secondes loin d'elle
        zone: { normal: 70, hardcore: 90 },       // la réserve est tout en haut : Lassie doit y monter (sa hauteur, en px)
        repliques: [
            { charge: 0.12, qui: 'lassie', texte: 'Des mineurs. Ils étaient au fond quand tout a commencé. Ton explosion leur a ouvert la porte.' },
            { charge: 0.3, qui: 'miraRadio', texte: 'Ils creusent ? Ils remontent ? Bon. On en reparlera au camp. Ou jamais.' },
            { charge: 0.5, qui: 'lassie', texte: 'Odette me prête comme une pile. Et toi, tu me jettes dans un trou pour que je serve de pile. Merci.' },
            { charge: 0.7, qui: 'miraRadio', texte: 'J\'entends un moteur ! Il ronronne ! … Enfin, quelque chose ronronne.' },
            { charge: 0.9, qui: 'lassie', texte: 'Allez, allez… remonte, vieille boîte !' }
        ],
        loin: [
            { qui: 'miraRadio', texte: 'Lassie, la réserve ! Tout en haut ! Ça ne se charge pas tout seul !' },
            { qui: 'miraRadio', texte: 'Le monte-charge s\'est arrêté ! Retourne contre la réserve !' },
            { qui: 'lassie', texte: 'Je ne peux pas être partout ! … Si. Je vais être partout.' }
        ],
        // Le premier Orage de Lassie : la foudre… sous terre
        orage: [
            { qui: 'miraRadio', texte: 'Lassie… tu viens de faire tomber la foudre. Dans une mine. Sous trente mètres de roche.' },
            { qui: 'lassie', texte: 'Et alors ? Le ciel, c\'est pour les amateurs.' }
        ]
    },
    // Ceux qui traînaient dans les galeries, et les Mineurs, qui sortent du sol
    apparition: {
        normal: { depart: 1.7, min: 1.15, acceleration: 0.004, groupe: 0.14, mineur: 0.16, tank: 0.04, joggeur: 0.03, pourri: 0.05 },
        hardcore: { depart: 1.65, min: 1.15, acceleration: 0.004, groupe: 0.17, mineur: 0.18, tank: 0.05, joggeur: 0.04, pourri: 0.06 }
    },
    debut: [
        { qui: 'lassie', texte: 'Aïe. … Mira ? MIRA !' },
        { qui: 'miraRadio', texte: 'Lassie ! Tu es entière ? Dis-moi que tu es entière. Odette va me tuer.' },
        { qui: 'lassie', texte: 'Entière. Couverte de poussière, mais entière. Il y a des rails, des étais… C\'est une mine.' },
        { qui: 'miraRadio', texte: 'Une vieille mine, sous la route. Ma charge était réglée pour un rocher, pas pour un plafond creux. Je… n\'avais pas prévu la mine.' },
        { qui: 'lassie', texte: 'Il y a un monte-charge, dans le coin. Et une réserve de courant, tout en haut, contre la paroi. Vide. Mais je peux la recharger.' },
        { qui: 'miraRadio', texte: 'Alors tu restes collée à cette réserve, et tu remontes. Moi, je te couvre d\'ici. … Enfin, je t\'encourage.' },
        { qui: 'lassie', texte: '… Mira. Il y a quelque chose qui creuse.', bouton: 'En position !' }
    ],
    debriefQui: 'lassie',
    debrief: {
        normal: 'Le monte-charge grince, mais il monte. Mira, tu me dois une explication. Et un bain.',
        hardcore: 'Remontée. Lessivée, mais remontée. En bas, ils creusent toujours. Ils vont sortir, Mira. Partout.'
    },
    echec: 'Ils étaient trop nombreux, là-dessous. … On recommence. Et cette fois, je ne lâche pas la réserve.',
    echecBouton: 'On recommence',
    texteFin: {
        victoire: 'Le monte-charge remonte Lassie à la lumière. Au fond de la mine, quelque chose creuse encore.',
        echec: 'Lassie est restée au fond de la mine. Au bord du trou, Mira appelle.'
    }
});

/* L'intro : la route de la ligne électrique, l'éboulement qui la coupe. Mira pose sa charge,
   Lassie attend de raccorder les câbles. L'explosion (action « boum ») ; puis le sol cède sous
   Lassie (action « chute ») : chapitre4/scenes.js. */
SCENES_CAMPAGNE.c4m2 = {
    lieu: 'eboulement',
    attente: 1600,
    lignes: [
        { qui: 'mira', texte: 'Voilà l\'éboulement. La ligne du camp passe juste dessous. Depuis le début, le courant de la centrale s\'arrête ici.' },
        { qui: 'lassie', texte: 'Et ton Sergent a préféré un générateur qui tousse plutôt que de pousser trois cailloux ?' },
        { qui: 'mira', texte: 'Trois cents tonnes de cailloux. Il faut les faire sauter. Et pour une fois, le Sergent m\'a dit oui. Par écrit.' },
        { qui: 'lassie', texte: 'Une fois la roche partie, je raccorde les câbles. Rien de plus simple. … Je recule quand même ?' },
        { qui: 'mira', texte: 'Inutile. La charge est réglée pour un rocher : pas un caillou de plus. Trois… deux… un…' },
        { qui: 'mira', texte: 'Parfait. Du travail propre.', action: 'boum' },
        { qui: 'lassie', texte: 'Mira… pourquoi le sol fait ce bruit ?', action: 'fissure' },
        { qui: 'mira', texte: 'LASSIE !', action: 'chute', bouton: 'En avant !' }
    ]
};
