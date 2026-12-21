/* =========================================================================
   SPRITES DES CRÉATURES (PNG dans assets/monstres/, générateurs dans
   outils/sprites/). Les noms et les formes restent ceux qu'utilise le jeu.
   - SPRITES_BOSS : la Mastodonte, marche ×8 et charge ×8
   - SPRITES_JOGGEUR : marche ×12, course ×12, essouffle ×2
   - SPRITES_EMEUTE : l'Anti-émeute avec son bouclier (garde ×12), puis sans (sans ×12)
   - SPRITES_PONDEUSE : marche ×12 ; ses larves (assets/monstres/larve/) marche ×8
   - SPRITES_INFIRMIER : marche ×12, soin ×4
   - SPRITES_BOXEUR : marche ×12, esquive ×4
   - SPRITES_FOSSOYEUR : marche ×8, lancer ×4 ; ses tombes (assets/monstres/tombe/) ×3
   - SPRITES_ATTACHE : le zombie ficelé de l'entraînement (attache ×8) et le poteau resté seul
   ========================================================================= */
const SPRITES_BOSS = { marche: images('monstres/mastodonte/marche', 8), charge: images('monstres/mastodonte/charge', 8) };
const SPRITES_JOGGEUR = {
    marche: images('monstres/joggeur/marche', 12),
    course: images('monstres/joggeur/course', 12),
    essouffle: images('monstres/joggeur/essouffle', 2)
};
const SPRITES_EMEUTE = { garde: images('monstres/emeute/garde', 12), sans: images('monstres/emeute/sans', 12) };
const SPRITES_PONDEUSE = { marche: images('monstres/pondeuse/marche', 12), larve: images('monstres/larve/marche', 8) };
const SPRITES_INFIRMIER = { marche: images('monstres/infirmier/marche', 12), soin: images('monstres/infirmier/soin', 4) };
const SPRITES_BOXEUR = { marche: images('monstres/boxeur/marche', 12), esquive: images('monstres/boxeur/esquive', 4) };
const SPRITES_FOSSOYEUR = {
    marche: images('monstres/fossoyeur/marche', 8),
    lancer: images('monstres/fossoyeur/lancer', 4),
    tombe: images('monstres/tombe/tombe', 3)
};
// Tirés des sprites du Zombie et du Tank d'origine (outils/sprites/zombies_derives.js)
const SPRITES_POURRI = { marche: images('monstres/pourri/marche', 6), rampant: images('monstres/rampant/marche', 8) };
// main / collier : où accrocher la laisse, image par image (pixels du sprite ; zombies_derives.js et chien_sprite.js)
const SPRITES_PROMENEUR = {
    marche: images('monstres/promeneur/marche', 6),
    chien: images('monstres/chien/marche', 8),
    main: [[10, 31], [18, 36], [26, 29], [24, 31], [17, 36], [11, 33]],
    collier: [[15, 23], [15, 24], [15, 25], [15, 24], [15, 23], [15, 22], [15, 21], [15, 22]]
};
// lampe : sa lampe frontale, oeil : son œil, image par image (pixels du sprite ; zombies_derives.js), pour la nuit
const SPRITES_MINEUR = {
    marche: images('monstres/mineur/marche', 6),
    sortie: images('monstres/mineur/sortie', 6),   // sa sortie de terre (la pioche plantée, il se hisse)
    lampe: [[25, 3], [26, 4], [25, 4], [25, 4], [26, 4], [28, 4]],
    oeil: [[28, 8], [29, 9], [28, 9], [28, 9], [29, 9], [31, 9]]
};
// Le Danseur (tiré du Zombie : zombies_derives.js), tourné vers la droite ; chute : sans son chapeau
const SPRITES_DANSEUR = {
    marche: images('monstres/danseur/marche', 6), pose: images('monstres/danseur/pose', 1),
    chute: images('monstres/danseur/chute', 1), chapeau: images('monstres/danseur/chapeau', 1)
};
// L'Émeutier (tiré du Zombie : zombies_derives.js)
const SPRITES_EMEUTIER = { marche: images('monstres/emeutier/marche', 6) };
// bouche : où naissent les notes de musique, pour chaque image du chant (pixels du sprite)
const SPRITES_CHANTEUSE = { marche: images('monstres/chanteuse/marche', 12), chant: images('monstres/chanteuse/chant', 4), bouche: [[31, 16], [36, 16], [32, 16], [36, 16]] };
// Le Ferrailleur : corps nu (marche, creuse) ; ses 6 pièces d'armure posées sur chaque image de
// marche (portees, dans l'ordre où le jeu les pose) ; chaque pièce seule, avec son coin sur
// l'image 1 (ancres, pixels de l'image 128), pour celles qui sautent (outils/sprites/ferrailleur_sprite.js)
const SPRITES_FERRAILLEUR = {
    marche: images('monstres/ferrailleur/marche', 8),
    creuse: images('monstres/ferrailleur/creuse', 4),
    plaques: images('monstres/ferrailleur/plaque', 6),
    portees: [1, 2, 3, 4, 5, 6].map(k => images('monstres/ferrailleur/armure' + k + '-', 8)),
    ancres: [[40, 74], [48, 58], [60, 28], [36, 34], [8, 60], [22, 14]]   // jupe, plaque, portière, enjoliveur, pare-chocs, seau
};
// Le Candidat (outils/sprites/candidat_sprite.js)
const SPRITES_CANDIDAT = {
    marche: images('monstres/candidat/marche', 8),
    discours: images('monstres/candidat/discours', 4),
    bouchon: images('monstres/candidat/bouchon', 2),
    coupe: images('monstres/candidat/coupe', 2),
    sono: images('campagne/sono', 2)   // l'enceinte de sa salle (le portrait de l'enregistrement)
};
const SPRITES_ATTACHE = { attache: images('monstres/zombie-attache/attache', 8), poteau: image('monstres/zombie-attache/poteau') };
