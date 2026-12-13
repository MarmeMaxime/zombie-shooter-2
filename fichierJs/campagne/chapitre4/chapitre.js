/* =========================================================================
   CHAPITRE 4 : La Survoltée (le courant du camp, la centrale, et Lassie)
   Le titre du chapitre et son épilogue (joué après sa dernière mission, la
   première fois qu'on la termine). Ses missions sont dans les autres fichiers de ce dossier (une par fichier, dans
   l'ordre), avec les règles de la route de la centrale (centrale.js).
   ========================================================================= */
CHAPITRES.push({ numero: 4, titre: 'La Survoltée' });

// Fin du chapitre 4 : le résultat du labo, et Lassie choisit où elle reste
EPILOGUES[4] = [
    { qui: 'albert', texte: 'J\'ai ouvert la dernière caisse. C\'est de la fumée. Rien d\'autre : ni virus, ni poison.' },
    { qui: 'sergent', texte: 'Donc ce type n\'y est pour rien, pour les morts.' },
    { qui: 'lassie', texte: 'Il a juste éteint la lumière. Au pire moment.' },
    { qui: 'albert', texte: 'La vraie question reste la même : d\'où venaient les premiers ? La police le savait peut-être.' },
    { qui: 'mira', texte: 'En attendant, la caisse, personne n\'en veut ? Parce que moi…' },
    { qui: 'sergent', texte: 'Non, Mira.' },
    { qui: 'odetteRadio', texte: 'Lassie ? Les turbines tournent rond, et ta ligne tient. Tu peux rentrer, ma grande. Ta chambre est comme tu l\'as laissée.' },
    { qui: 'lassie', texte: '… Odette. Ici, il y a un labo qui cherche un remède, et un fil qui saute tous les trois jours.' },
    { qui: 'odetteRadio', texte: 'J\'ai compris. … Tant mieux. J\'ai déjà donné ton casier.' },
    { qui: 'lassie', texte: 'Odette !' },
    { qui: 'odetteRadio', texte: 'Appelle-moi le dimanche.' },
    { qui: 'sergent', texte: 'Tenez. Ici, ceux qui restent ont leur tasse.', action: 'tasse' },
    { qui: 'lassie', texte: 'Il y a écrit « Lacie ».' },
    { qui: 'brutus', texte: 'C\'est moi qui l\'ai écrit. J\'ai mis un petit camion à côté.' },
    { qui: 'sergent', texte: 'Une seule règle : personne ne touche à ma cafetière.' },
    { qui: 'lassie', texte: 'Sergent, elle marche grâce à moi.' },
    { qui: 'sergent', texte: '… Deux règles. La deuxième, c\'est de ne jamais me le rappeler.' },
    { qui: 'soldat', texte: '…' },
    { qui: 'lassie', texte: 'Il a souri, là ? Il a souri !', bouton: 'Fin ▶' }
];

/* La fin du chapitre 4 : le camp, le soir, au coin du feu, comme au départ pour l'entrepôt.
   Les répliques sont celles de EPILOGUES[4] ; la tasse (action « tasse ») : campagne.js. */
SCENES_CAMPAGNE.epilogue4 = {
    etape: 5,                                    // le camp raccordé à la centrale (camp_decor.js)
    nuit: true,
    camera: 100,
    sergent: { x: 62, y: 250 },
    soldat: { x: 104, y: 198 },
    albert: { x: 46, y: 192 },
    lassie: { x: 146, y: 198, depuis: 146 },
    brutus: { x: 168, y: 276 },
    mira: { x: 106, y: 304, depuis: 106, versDroite: true },
    lanterne: { x: 70, y: 176 },
    attente: 1200,
    lignes: []
};
