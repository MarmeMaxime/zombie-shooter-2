/* =========================================================================
   LA NUIT, À LA LAMPE
   - dessiner_lampe() : tout est noir sauf le faisceau de la lampe du perso et
     un halo autour de lui ; chaque tir éclaire le terrain un instant ; les yeux
     des zombies brillent dans le noir. Utilisée par les missions de nuit de la
     campagne (campagne.js) et par l'événement « nuit » ci-dessous.
   - Nuit : l'événement des modes Classique et Vagues (et le choix de la partie sur mesure).
       Classique : de temps en temps, la nuit tombe pour un moment, puis le jour
       revient (le premier soir arrive après quelques minutes).
       Vagues : certaines vagues se jouent de nuit (jamais une vague de boss).
     Les victimes faites de nuit rapportent plus de points.
   Réglages : CONFIG.nuit ; le voile lui-même : nuit() dans camp_decor.js.
   ========================================================================= */

// Les néons du quai du métro (fraction de la largeur, hauteur) : ils grésillent dans le noir
const NEONS_METRO = [[0.12, 40], [0.38, 40], [0.64, 40], [0.9, 40], [0.25, 362], [0.51, 362], [0.77, 362]];

// L'œil des monstres dont la tête bouge en marchant, image par image (pixels du sprite)
const OEIL_ZOMBIE = [[28, 8], [27, 8], [26, 8], [25, 8], [25, 8], [27, 8]];
const OEIL_TANK = [[27, 7], [30, 7], [27, 7], [32, 7], [29, 7], [34, 7], [30, 6], [29, 6], [28, 6], [28, 7], [33, 7], [29, 7]];   // et la magical girl
const OEIL_BOXEUR = { marche: [[24, 12], [24, 11], [24, 10], [24, 10], [24, 10], [24, 11]], esquive: [[21, 17], [18, 22], [18, 22], [21, 17]] };

/* Où briller dans le noir : l'œil de chaque sprite (en pixels du sprite, coin haut
   gauche). Ils sont tous de profil, tournés vers la gauche : un seul œil. */
function yeux(z) {
    const image = liste => [liste[z.etape % liste.length]];
    const tangue = z.etape % 4 < 2 ? 0 : 2;   // les gros boss montent et descendent de 2 px en marchant
    switch (z.type) {
        case 'joggeur': {
            const e = z.joggeur && z.joggeur.etat;
            return e === 'course' || e === 'cri' ? [[17, 14]] : e === 'essouffle' ? [[16, 29]] : [[23, 12]];
        }
        case 'infirmier': return [[24, 11]];
        case 'emeute': return [[25, 14]];
        case 'pondeuse': return [[25, 15]];
        case 'tombe': return [];   // une pierre tombale n'a pas d'yeux
        case 'larve': return [[7, 28]];
        case 'pourri': return [[28, 8]];      // tirés du Zombie : son œil à lui
        case 'rampant': return [[7, 30]];
        case 'promeneur': return [[28, 8]];
        case 'emeutier': return [[28, 8]];    // (son œil dépasse du bandana)
        case 'chien': return [[10, 24]];
        case 'danseur': return z.danseur.etat === 'tour' ? [] : image(OEIL_ZOMBIE).map(([x, y]) => [62 - x, y]);   // (il regarde à droite)
        case 'chanteuse': return [[29, 10]];  // tirée du Tank
        case 'mineur': return z.mineur.etat === 'marche' ? image(SPRITES_MINEUR.oeil) : [];
        case 'ferrailleur': return z.fer && z.fer.creuse > 0 ? [[31, 59]] : [[27, 39]];   // sprite de 128 px
        case 'candidat': return sous_terre(z) ? [] : [[56, 24]];   // sprite de 128 px
        case 'tank': case 'magicalgirl': return image(OEIL_TANK);
        case 'boxeur': return image(z.boxe.esquive > 0 ? OEIL_BOXEUR.esquive : OEIL_BOXEUR.marche);
        case 'boss': return [[22, 39 + tangue]];   // sprite de 128 px
        case 'fossoyeur': return [[55, 29 + (z.fossoyeur.lancer > 0 ? 0 : tangue)]];   // (128 px)
        default: return image(OEIL_ZOMBIE);
    }
}

// intensite : de 0 (plein jour) à 1 (nuit noire), pour que la nuit tombe en douceur
function dessiner_lampe(ctx, neons, intensite = 1) {
    if (intensite <= 0) return;
    const x = joueur.x + CONFIG.canon.x, y = joueur.y + CONFIG.canon.y;
    const lumieres = [
        { cone: true, x, y, longueur: MONDE.largeur * 0.62, angle: 0.34, force: 1 },
        { x: joueur.x + 32, y: joueur.y + 34, r: 70, force: 0.85 }
    ];
    if (joueur.animTir > 0) lumieres.push({ x: x + 30, y, r: 260, force: 0.55 });   // éclair du coup de feu
    // Les néons du quai qui grésillent encore (métro)
    if (neons) {
        const t = etat.temps;
        neons.forEach(([fx, ny, r = 58, force = 0.55], i) => {   // (les réverbères de la préfecture éclairent plus loin)
            const panne = Math.sin(t * (3 + i) + i * 7) + Math.sin(t * 11.3 + i * 2) > 1.5;   // il saute de temps en temps
            if (!panne) lumieres.push({ x: fx * MONDE.largeur, y: ny, r, force });
        });
    }
    // Les phares du train fantôme (surprises.js)
    const phare = du_mode('phare');
    if (phare) lumieres.push({ ...phare, r: 150, force: 0.9 });
    // Un Infirmier qui soigne : la lueur de ses soins le trahit
    for (const z of zombies) if (z.type === 'infirmier' && z.soin && z.soin.anim > 0) lumieres.push({ x: z.x + z.taille / 2, y: z.y + z.taille / 2, r: 90, force: 0.7 });
    // La lampe frontale du Mineur, une fois sorti de terre
    for (const z of zombies) if (z.type === 'mineur' && z.mineur.etat === 'marche') {
        const [lx, ly] = SPRITES_MINEUR.lampe[z.etape % SPRITES_MINEUR.lampe.length];
        lumieres.push({ x: z.x + lx * z.taille / 64, y: z.y + ly * z.taille / 64, r: 34, force: 0.6 });
    }
    // Nuit noire : hors de la lampe, on ne voit que les yeux
    nuit(ctx, MONDE.largeur, MONDE.hauteur, lumieres, 0.985 * intensite);
    ctx.save();
    ctx.globalAlpha = intensite;
    ctx.fillStyle = '#ffe070';
    for (const z of zombies) {
        const e = z.taille / TYPES_ZOMBIE[z.type].config.taille;   // (géant ou mini : la console de triche)
        for (const [ex, ey] of yeux(z)) {
            const x = a_l_envers(z) ? z.x + z.taille - ex * e - 2 : z.x + ex * e, y = z.y + ey * e;
            if (!dans_la_fumee(x, y)) ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
        }
    }
    // La croix rouge de l'Infirmier (sur sa coiffe) se voit dans le noir : on sait qui viser en premier
    ctx.fillStyle = '#ff4040';
    for (const z of zombies) if (z.type === 'infirmier') {
        const cx = Math.round(z.x + 28), cy = Math.round(z.y + 5);
        ctx.fillRect(cx - 1, cy - 3, 2, 6); ctx.fillRect(cx - 3, cy - 1, 6, 2);
    }
    ctx.restore();
}

const Nuit = (() => {
    let niveau = 0;        // obscurité affichée, de 0 à 1 (suit « cible » en douceur)
    let cible = 0;         // 1 : il fait nuit ; 0 : il fait jour
    let prochaine = 0;     // Classique : secondes avant le prochain soir
    let restant = 0;       // Classique : secondes de nuit qui restent
    let neons = null;      // néons du décor (métro)

    const entre = ([a, b]) => a + Math.random() * (b - a);
    const actif = () => etat.enCours && !etat.tuto && etat.variante !== 'campagne';   // (la campagne a ses propres nuits)

    function bandeau(texte) { afficher_bandeau(texte); }   // (main.js)

    // Un brouillon invisible : le voile de la nuit est préparé dès le début de la partie
    // (son canvas, ses dégradés), pas au moment où la nuit tombe (sinon, un à-coup possible)
    const brouillon = document.createElement('canvas').getContext('2d');

    function demarrer() {
        niveau = cible = 0;
        restant = 0;
        neons = null;
        prochaine = actif() && etat.variante === 'classique' ? entre(CONFIG.nuit.premiere) : 0;
        if (actif()) nuit(brouillon, MONDE.largeur, MONDE.hauteur, [
            { cone: true, x: 100, y: 200, longueur: 300, angle: 0.34, force: 1 }, { x: 100, y: 200, r: 70, force: 0.85 }
        ], 0.5);
    }

    function tomber(annonce = true) {
        cible = 1;
        restant = CONFIG.nuit.duree;
        if (annonce) bandeau(T('🌙 LA NUIT TOMBE'));
        Son.effet('grognementTank');   // un grognement au loin
    }
    function lever(annonce = true) {
        cible = 0;
        prochaine = entre(CONFIG.nuit.entre);
        if (annonce) bandeau(T('☀ LE JOUR SE LÈVE'));
    }

    function maj(dt) {
        if (!actif()) return;
        // Classique : la nuit vient et repart toute seule ; en Vagues, c'est la vague qui décide (regler)
        if (etat.variante === 'classique') {
            if (cible === 0) {
                prochaine -= dt;
                if (prochaine <= 0 && !boss) tomber();   // pas pendant un combat de boss : il est assez dur comme ça
            } else {
                restant -= dt;
                if (restant <= 0 || boss) lever();   // un boss arrive : le jour se lève (pas de combat de boss dans le noir)
            }
        }
        const pas = dt / CONFIG.nuit.transition;
        niveau = cible > niveau ? Math.min(cible, niveau + pas) : Math.max(cible, niveau - pas);
    }

    // Vagues : la vague qui commence se joue de jour ou de nuit, dans ce décor (sur mesure : toute la partie)
    function regler(deNuit, neonsDecor) {
        neons = neonsDecor || null;
        if (deNuit && cible === 0) tomber(false);
        else if (!deNuit && cible === 1) lever(false);
    }

    // La nuit tombe, ou le jour se lève (la console de triche) ; rend true s'il fait maintenant nuit
    function basculer() {
        if (cible) lever(); else tomber();
        return cible === 1;
    }

    return {
        demarrer, maj, regler, actif, basculer,
        dessiner: ctx => { if (actif()) dessiner_lampe(ctx, neons, niveau); },
        // Bonus de points des victimes faites de nuit (une fois la nuit vraiment tombée)
        bonus: () => (actif() && niveau >= 0.5 ? CONFIG.nuit.bonusPoints : 1)
    };
})();
