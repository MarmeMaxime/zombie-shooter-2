/* =========================================================================
   JOUEUR : sprites, état, déplacement et animation
   ========================================================================= */
function chargerImage(src) {
    const img = new Image();
    img.src = src;
    return img;
}

// Images d'un perso ou d'une tenue : un dossier avec arret.png, tir.png, marche1..4.png
function charger_sprites(dossier) {
    return {
        arret: chargerImage(`./assets/${dossier}/arret.png`),
        tir: chargerImage(`./assets/${dossier}/tir.png`),
        marche: [1, 2, 3, 4].map(n => chargerImage(`./assets/${dossier}/marche${n}.png`))
    };
}

const SPRITES_PERSO = {};
for (const id in CONFIG.personnages) SPRITES_PERSO[id] = charger_sprites('persos/' + CONFIG.personnages[id].sprites);

const joueur = {
    x: CONFIG.joueur.x,
    y: 200,
    taille: CONFIG.joueur.taille,
    vitesse: CONFIG.joueur.vitesse.normal,
    perso: 'soldat',
    arme: CONFIG.armes.fusil,
    sprites: SPRITES_PERSO.soldat,

    tempsImage: 0,
    etapeMarche: 0,
    bouge: false,
    peutAvancer: false,  // une mission où l'on avance (la route de la centrale) : la touche Avancer sert
    avance: false,       // il avance en ce moment (posé par cette mission)

    rechargeTir: 0,      // temps restant avant de pouvoir retirer
    animTir: 0,          // temps restant d'affichage du sprite de tir
    gachetteRelachee: true
};

// État des commandes (clavier et manette écrivent au même endroit)
// avancer : les missions où l'on avance (chapitre 4), en même temps que monter ou descendre
const commandes = { haut: false, bas: false, tir: false, avancer: false };

function reset_joueur(mode, perso) {
    joueur.perso = perso;
    joueur.arme = CONFIG.armes[CONFIG.personnages[perso].arme];
    joueur.sprites = Loot.sprites(perso);   // tenue équipée (lootbox) ou sprites de base
    joueur.y = 200;
    // Vitesse de base du mode, multipliée par celle du personnage (le Soldat est le plus mobile)
    joueur.vitesse = CONFIG.joueur.vitesse[mode] * (CONFIG.personnages[perso].vitesse || 1);
    joueur.tempsImage = 0;
    joueur.etapeMarche = 0;
    joueur.rechargeTir = 0;
    joueur.multCadence = 1;
    joueur.critique = 0;   // Vagues : chance qu'un projectile fasse un dégât de plus
    joueur.incendiaire = false;   // Vagues : munitions incendiaires, un dégât de plus pendant une vague
    joueur.animTir = 0;
    joueur.touche = 0;   // le flash rouge (et le recul) du coup qui a tué, dans la partie d'avant
    joueur.gachetteRelachee = true;
    relacher_commandes();
}

function relacher_commandes() {
    commandes.haut = commandes.bas = commandes.tir = commandes.tirAuto = commandes.avancer = false;
    commandes.axe = 0;
}

function update_joueur(dt, hauteurCanvas) {
    // Déplacement : stick de la manette (analogique, -1 à 1) s'il est utilisé, sinon le clavier
    // (haut + bas en même temps = immobile)
    const direction = Ivresse.direction((commandes.axe || ((commandes.bas ? 1 : 0) - (commandes.haut ? 1 : 0))) * (TRICHES.inverse ? -1 : 1), dt);
    joueur.bouge = direction !== 0 || joueur.avance;
    joueur.y += direction * joueur.vitesse * dt;
    joueur.y = Math.max(CONFIG.margeHaut, Math.min(hauteurCanvas - CONFIG.margeBas, joueur.y));

    // Tir : un tir par appui au clavier, limité par la cadence.
    // Le bouton de tir de la manette maintenu (tirAuto) tire en continu à la cadence de l'arme.
    joueur.rechargeTir = Math.max(0, joueur.rechargeTir - dt);
    joueur.animTir = Math.max(0, joueur.animTir - dt);

    if (!commandes.tir || commandes.tirAuto) joueur.gachetteRelachee = true;
    if (commandes.tir && joueur.gachetteRelachee && joueur.rechargeTir === 0) {
        joueur.gachetteRelachee = false;
        joueur.rechargeTir = joueur.arme.delai * joueur.multCadence;   // Vagues : tir plus rapide
        joueur.animTir = CONFIG.joueur.dureeAnimTir;
        tirer(joueur);
    }

    // Animation de marche
    if (joueur.bouge) {
        joueur.tempsImage += dt;
        if (joueur.tempsImage >= CONFIG.joueur.dureeImageMarche) {
            joueur.tempsImage -= CONFIG.joueur.dureeImageMarche;
            joueur.etapeMarche = (joueur.etapeMarche + 1) % joueur.sprites.marche.length;
        }
    } else {
        joueur.tempsImage = 0;
    }
    joueur.touche = Math.max(0, (joueur.touche || 0) - dt);
}

// Appelée quand le joueur perd une vie : il clignote en rouge et recule un peu
function joueur_touche() { joueur.touche = 0.5; }

/* ---------- Dessin animé du joueur ----------
   En plus des images (arrêt, tir, 4 de marche), le corps est animé en deux
   parties, buste et jambes, coupées à la hanche :
   - arrêt : il respire (le buste monte et descend d'un pixel)
   - marche : le buste rebondit à chaque demi-pas (8 positions au lieu de 4)
   - tir : recul de l'arme et du buste
   - perte d'une vie : clignote en rouge et recule
   Ça marche pour tous les personnages et toutes les tenues, sans images en plus. */
const HANCHE_JOUEUR = 0.62;      // hauteur de la hanche dans le sprite (fraction depuis le haut)

// Les jambes (fixes), puis le buste décalé verticalement (aussi dans la cabine du vestiaire)
function dessiner_corps(ctx, img, x, y, t, busteY) {
    const nw = img.naturalWidth || img.width || 64, nh = img.naturalHeight || img.height || 64;
    ctx.drawImage(img, 0, nh * HANCHE_JOUEUR, nw, nh * (1 - HANCHE_JOUEUR), x, y + t * HANCHE_JOUEUR, t, t * (1 - HANCHE_JOUEUR));
    ctx.drawImage(img, 0, 0, nw, nh * HANCHE_JOUEUR, x, y + busteY, t, t * HANCHE_JOUEUR);
}

function draw_joueur(ctx) {
    let img = joueur.sprites.arret;
    if (joueur.animTir > 0) img = joueur.sprites.tir;
    else if (joueur.bouge) img = joueur.sprites.marche[joueur.etapeMarche];

    const t = joueur.taille, px = t / 64;                   // un pixel du sprite
    const temps = performance.now() / 1000;
    let busteY = 0, dx = 0;
    if (joueur.animTir > 0) {
        // Recul : tout le corps part en arrière au moment du coup, puis revient
        const r = joueur.animTir / CONFIG.joueur.dureeAnimTir;
        dx = -2 * px * Math.max(0, r * 2 - 1);
        busteY = r > 0.6 ? px : 0;
    } else if (joueur.bouge) {
        busteY = joueur.tempsImage > CONFIG.joueur.dureeImageMarche / 2 ? px : 0;   // rebond à mi-pas
    } else {
        busteY = Math.sin(temps * Math.PI * 1.2) > 0.2 ? px : 0;                  // respiration
    }
    if (joueur.touche > 0) dx -= 3 * px * (joueur.touche / 0.5);

    // Filtre : clignotement rouge quand il est touché, sinon le skin équipé
    const clignote = joueur.touche > 0 && Math.floor(joueur.touche * 16) % 2 === 0;
    const x = joueur.x + dx, y = joueur.y;
    // Une aura (préparée une fois, lootbox.js) se dessine derrière, puis le sprite sans filtre par-dessus
    const aura = !clignote && Loot.dessiner_aura(ctx, joueur.perso, img, x, y, t, t, temps);
    const filtre = clignote ? 'brightness(1.4) sepia(1) hue-rotate(-50deg) saturate(6)' : aura ? '' : Loot.filtre(joueur.perso, temps);
    const src = image_filtree(img, filtre);   // (filtre préparé une fois : images.js)
    dessiner_corps(ctx, src, x, y, t, busteY);
    const skin = Loot.skin_equipe(joueur.perso);
    if (skin && skin.etoiles && !clignote) draw_etoiles(ctx, img, skin.etoiles, x, y, t, busteY, temps);
}

// Skin « Renarde céleste » : des étoiles qui scintillent dans le pelage.
// Les pixels du pelage sont repérés une fois par image (par leur couleur) ; si le navigateur
// refuse de lire l'image (jeu ouvert sans serveur), on garde seulement les étoiles fixes du sprite.
const PELAGE = new Map();
function pixels_pelage(img, couleurs) {
    if (PELAGE.has(img)) return PELAGE.get(img);
    if (!img.complete || !img.naturalWidth) return null;
    let liste = [];
    try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        const voulues = new Set(couleurs.map(h => parseInt(h, 16)));
        for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] > 200 && voulues.has((d[i] << 16) | (d[i + 1] << 8) | d[i + 2])) liste.push([(i / 4) % c.width, Math.floor(i / 4 / c.width)]);
        }
    } catch (e) { liste = []; }
    const res = { liste, nw: img.naturalWidth, nh: img.naturalHeight };
    PELAGE.set(img, res);
    return res;
}
function draw_etoiles(ctx, img, couleurs, x, y, t, busteY, temps) {
    const p = pixels_pelage(img, couleurs);
    if (!p || !p.liste.length) return;
    const sx = t / p.nw, sy = t / p.nh;
    ctx.save();
    // 6 étoiles à la fois, chacune vit 0,8 s à une place tirée au sort (de façon stable)
    for (let k = 0; k < 6; k++) {
        const cycle = temps / 0.8 + k / 6, n = Math.floor(cycle), vie = cycle - n;
        const h = Math.abs(Math.sin((n * 7 + k * 13) * 12.9898) * 43758.5453) % 1;
        const [px, py] = p.liste[Math.floor(h * p.liste.length)];
        const ex = x + (px + 0.5) * sx, ey = y + (py + 0.5) * sy + (py < p.nh * HANCHE_JOUEUR ? busteY : 0);
        const a = Math.sin(vie * Math.PI), r = sx * (0.6 + 1.4 * a);
        ctx.globalAlpha = a;
        ctx.fillStyle = k % 3 ? '#ffffff' : '#ffe14d';
        ctx.fillRect(ex - sx / 2, ey - r, sx, r * 2);
        ctx.fillRect(ex - r, ey - sx / 2, r * 2, sx);
    }
    ctx.restore();
}

/* =========================================================================
   CLAVIER
   ========================================================================= */
// Les touches sont réglables (options.js) : Touches.action(code) dit à quoi sert une touche
function gerer_touche(e, appui) {
    if (!partie_en_cours()) return;

    const action = Touches.action(e.code);
    if (action === 'haut' || action === 'bas' || action === 'tir' || action === 'avancer') {
        // Empêche le défilement de la page et l'activation du bouton qui a le focus
        e.preventDefault();
        commandes[action] = appui;
    } else if (appui && action === 'vie' && !e.repeat) {
        acheter_vie();
    }
}

document.addEventListener('keydown', e => gerer_touche(e, true));
document.addEventListener('keyup', e => gerer_touche(e, false));

// Si la fenêtre perd le focus, on relâche tout (sinon le joueur continue de bouger)
window.addEventListener('blur', relacher_commandes);
