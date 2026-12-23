/* =========================================================================
   SPRITES DU COMBAT DE BOXE (« Le Ring ») : PNG dans assets/, générateur dans
   outils/sprites/boxe_sprites.js. Dessinés en 2,25× à l'écran par boxe.js.
   - Chaque perso boxeur, construit à partir de son vrai sprite : un jeu d'images par
     tenue (assets/persos/<perso>/boxe/, assets/skins/<perso>/<tenue>/boxe/),
     toile 80×80, son sprite posé avec 8 pixels de marge, pieds sur la ligne 71.
       garde ×4, jab ×2, direct ×2, uppercut ×3, esquive ×2, touche, victoire, ko
     et pour le mode Boxe, où chaque geste a sa silhouette (boxe_a_deux.js) :
       bloc, penche, redresse, arme, arme2, retour, accroupi, retombe, etourdi, chute ×2
   - Gégé, le gorille (assets/campagne/gege/), toile 84×84, pieds sur la ligne 81 :
       garde ×4, parle, armer ×2, frappe ×2, ouvert ×2, touche, rugir ×2, ko,
       portrait (repos / parle) pour les dialogues
   - La foule de la bâtisse (assets/campagne/foule/) : 14 spectateurs (bras
     baissés / levés) et 5 du premier rang, vus de dos.
   ========================================================================= */
const BOXE_TOILE = 80, BOXE_MARGE = 8, BOXE_PIEDS = 71;
const GORILLE_TOILE = 84, GORILLE_PIEDS = 81;

const SPRITES_BOXE = (() => {
    const POSES = ['garde1', 'garde2', 'garde3', 'garde4', 'jab1', 'jab2', 'direct1', 'direct2', 'uppercut1', 'uppercut2', 'uppercut3', 'esquive1', 'esquive2', 'touche', 'victoire', 'ko',
        'bloc', 'penche', 'redresse', 'arme', 'arme2', 'retour', 'accroupi', 'retombe', 'etourdi', 'chute1', 'chute2'];
    function charger(d) {
        const poses = Object.fromEntries(POSES.map(nom => [nom, image(d + nom)])), suite = (nom, n) => Array.from({ length: n }, (_, k) => poses[nom + (k + 1)]);
        return {
            poses,   // toutes, par leur nom
            garde: suite('garde', 4), jab: suite('jab', 2), direct: suite('direct', 2), uppercut: suite('uppercut', 3), esquive: suite('esquive', 2),
            touche: poses.touche, victoire: poses.victoire, ko: poses.ko
        };
    }
    const AILLEURS = { sergent: 'campagne/sergent/boxe/', zombie: 'monstres/boxeur/boxe/' };   // (ceux qui n'ont pas de tenue)
    // Un perso dans la tenue qu'il porte (une tenue dédiée a ses propres images ; sinon, les siennes)
    const cache = {};
    function boxeur(perso) {
        if (AILLEURS[perso]) return cache[perso] ??= charger(AILLEURS[perso]);
        const id = Loot.equipe(perso), nom = CONFIG.personnages[perso].sprites;
        const dossier = (id && id.startsWith(perso + '_') ? `skins/${nom}/${id.slice(perso.length + 1)}` : 'persos/' + nom) + '/boxe/';
        return cache[dossier] ??= charger(dossier);
    }

    const G = 'campagne/gege/';
    const gorille = {
        garde: images(G + 'garde', 4), parle: image(G + 'parle'),
        armer: images(G + 'armer', 2), frappe: images(G + 'frappe', 2), ouvert: images(G + 'ouvert', 2),
        touche: image(G + 'touche'), rugir: images(G + 'rugir', 2), ko: image(G + 'ko'),
        portrait: [image(G + 'portrait-repos'), image(G + 'portrait-parle')]
    };
    const foule = {
        gens: Array.from({ length: 14 }, (_, k) => ({ bas: image(`campagne/foule/spectateur${k + 1}-bas`), haut: image(`campagne/foule/spectateur${k + 1}-haut`) })),
        dos: images('campagne/foule/dos', 5)
    };
    return { boxeur, gorille, foule };
})();
