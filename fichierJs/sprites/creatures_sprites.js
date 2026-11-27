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
const SPRITES_ATTACHE = { attache: images('monstres/zombie-attache/attache', 8), poteau: image('monstres/zombie-attache/poteau') };
