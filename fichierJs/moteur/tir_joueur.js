/* =========================================================================
   ARMES ET PROJECTILES
   Chaque arme a sa fonction de tir. Tous les projectiles vivent dans la
   même liste et partagent la même logique de collision.
   ========================================================================= */
const img_balle = chargerImage('./assets/bullet.jpg');

const PAILLETTES = ['#ff6ec7', '#ff2e4d', '#ffffff', '#ffe14d', '#ff9ad5'];   // le feu d'artifice de Kasane Teto

let projectiles = [];
let explosions = [];
let arcs = [];          // arcs électriques de la foudre en chaîne
// Au relais (relais.js) et à deux (duo.js), qui a tiré quoi : { tir : le numéro de son premier tir, joueur, perso, skin }.
// Ce qui est encore en l'air quand un autre tire ou prend sa place reste à son auteur. Vide dans les autres modes.
let auteurs = [];
const auteur = () => ({ tir: compteurTirs + 1, joueur, perso: joueur.perso, skin: Loot.skin_equipe(joueur.perso) });
const noter_auteur = () => auteurs.push(auteur());
const auteur_du_tir = tir => auteurs.findLast(a => a.tir <= tir) || auteur();
// Le numéro du tir qui part maintenant
function nouveau_tir() {
    if (joueurs.length > 1 && auteurs.at(-1)?.joueur !== joueur) {
        noter_auteur();
        if (auteurs.length > 600) auteurs.splice(0, 300);   // (les plus vieux sont retombés depuis longtemps)
    }
    return ++compteurTirs;
}

function reset_balles() {
    projectiles = [];
    explosions = [];
    arcs = [];
    auteurs = [];
}

let compteurTirs = 0;
function creer_projectile(tireur, arme, props) {
    projectiles.push({
        x: tireur.x + CONFIG.canon.x,
        y: tireur.y + CONFIG.canon.y,
        vx: arme.vitesse,
        vy: 0,
        largeur: 25,
        hauteur: 10,
        degats: arme.degats + (Math.random() < tireur.critique ? 1 : 0) + (tireur.incendiaire ? 1 : 0),   // (critique et munitions incendiaires : mode Vagues)
        feu: Boolean(tireur.incendiaire),
        charge: pouvoir.rafale > 0 && tenue_unique() === 'prototype',   // sa balle laisse une traînée bleue (rien que pour les yeux)
        portee: arme.portee || Infinity,  // distance restante avant disparition
        tir: compteurTirs,                // les plombs d'une même salve partagent ce numéro
        ...props
    });
}

const TIRS = {
    // Une balle droite et rapide
    fusil(tireur, arme) {
        creer_projectile(tireur, arme, { type: 'balle' });
    },

    // Plusieurs plombs en éventail, de portée limitée
    pompe(tireur, arme) {
        const milieu = (arme.plombs - 1) / 2;
        for (let i = 0; i < arme.plombs; i++) {
            const angle = (i - milieu) * arme.ecartDegres * Math.PI / 180;
            creer_projectile(tireur, arme, {
                type: 'plomb',
                vx: Math.cos(angle) * arme.vitesse,
                vy: Math.sin(angle) * arme.vitesse,
                largeur: 7,
                hauteur: 4
            });
        }
    },

    // Une grenade qui explose au premier contact ou en fin de portée
    grenade(tireur, arme) {
        creer_projectile(tireur, arme, { type: 'grenade', largeur: 10, hauteur: 10, rotation: 0, rayon: arme.rayon });
    },

    // Un éclair rapide ; au contact, la foudre saute de zombie en zombie (voir foudroyer)
    foudre(tireur, arme) {
        creer_projectile(tireur, arme, { type: 'eclair', largeur: 22, hauteur: 6, sauts: arme.sauts, rayonSaut: arme.rayonSaut });
    }
};

/* ---------- Foudre en chaîne ----------
   Le zombie touché est foudroyé, puis la foudre saute vers le zombie le plus
   proche de LUI (dans le rayon), puis depuis celui-là, etc. Jamais deux fois
   le même zombie ; elle s'arrête sur un Anti-émeute. Les dégâts tombent tout de suite ; l'arc se dessine saut
   par saut. */
function foudroyer(p, premier) {
    const centre = z => ({ x: z.x + z.taille / 2, y: z.y + z.taille / 2 });
    const touches = [premier];
    for (let k = 0; k < p.sauts; k++) {
        if (touches[touches.length - 1].emeute) break;   // l'Anti-émeute arrête la foudre
        const de = centre(touches[touches.length - 1]);
        let suivant = null, meilleure = Infinity;
        for (const z of zombies) {
            if (touches.includes(z) || z.x >= MONDE.largeur - z.taille * 0.3 || sous_terre(z)) continue;   // pas encore à l'écran, ou sous terre
            const c = centre(z);
            // Distance comptée en unités de référence (même portée de saut sur tout écran)
            const d = Math.hypot((c.x - de.x) / MONDE.echelleX, c.y - de.y);
            if (d <= p.rayonSaut && d < meilleure) { meilleure = d; suivant = z; }
        }
        if (!suivant) break;
        touches.push(suivant);
    }
    arcs.push({ points: [{ x: p.x, y: p.y + p.hauteur / 2 }, ...touches.map(centre)], age: 0 });
    for (const z of touches) {
        z.foudroye = true;                 // pour son animation de mort « électrocuté »
        toucher_zombie(z, p.degats, p.tir);
    }
    Son.effet('foudreImpact');
}

function tirer(tireur) {
    const arme = tireur.arme;
    Son.effet(CONFIG.personnages[tireur.perso].arme);   // chaque arme a son propre son
    nouveau_tir();
    tireur.animTir = CONFIG.joueur.dureeAnimTir;
    tireur.depuisTir = 0;
    TIRS[CONFIG.personnages[tireur.perso].arme](tireur, arme);
    if (tenue_unique() === 'teto') Son.effet('fusee', 0.9 + Math.random() * 0.25);
}

/* ---------- Explosion de grenade ---------- */
function exploser(p) {
    const cx = p.x + p.largeur / 2;
    const cy = p.y + p.hauteur / 2;
    // « Averse » (orage.js) : sous la pluie, les mèches prennent l'eau et le souffle est plus petit
    const mouille = typeof Orage !== 'undefined' ? Orage.mouille() : 1;
    const rayon = p.rayon * mouille;
    if (mouille < 0.85 && !p.duCiel) Son.effet('pschitt');   // (pas pour chaque bombe du Tapis : elles tombent toutes ensemble)

    // Le lotissement (murets.js) : un muret entre l'explosion et le monstre le protège,
    // sauf pour ce qui tombe du ciel (Tapis de bombes) ; les murets proches s'abîment
    const murets = typeof Murets !== 'undefined' && Murets.actif() && !p.duCiel;
    if (murets) Murets.souffle(cx, cy, rayon);
    // « Bouchon » (voitures.js) : une explosion proche déclenche l'alarme des voitures
    if (typeof Voitures !== 'undefined' && Voitures.actif()) Voitures.souffle(cx, cy, rayon);
    du_mode('souffle', cx, cy, rayon);   // une caisse larguée (surprises.js)
    // On copie la liste : toucher_zombie peut retirer des zombies pendant la boucle
    for (const z of zombies.slice()) {
        if (murets && Murets.protege(cx, cy, z)) continue;
        const h = hitbox_corps(z);
        // Distance entre le centre de l'explosion et le point le plus proche de la hitbox
        const dx = Math.max(h.x - cx, 0, cx - (h.x + h.largeur));
        const dy = Math.max(h.y - cy, 0, cy - (h.y + h.hauteur));
        if (dx * dx + dy * dy <= rayon * rayon) toucher_zombie(z, p.degats, p.tir);
    }
    const teto = auteur_du_tir(p.tir).skin?.unique === 'teto';
    if (teto) {
        // Skin « Kasane Teto » : un feu d'artifice, l'explosion part en paillettes (rose, rouge, blanc, or)
        const paillettes = [];
        for (let i = 0; i < 26; i++) {
            const angle = Math.random() * Math.PI * 2, v = rayon * (0.6 + Math.random() * 1.4);
            paillettes.push({ vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - rayon * 0.4, couleur: PAILLETTES[i % PAILLETTES.length], phase: Math.random() * 6 });
        }
        explosions.push({ x: cx, y: cy, rayon, age: 0, duree: 0.8, paillettes });
    } else explosions.push({ x: cx, y: cy, rayon, age: 0 });
    Son.effet('explosion');
    if (teto) Son.effet('artifice', 0.9 + Math.random() * 0.25);
    Son.vibrer(0.35, 50);
}

/* ---------- Mise à jour ---------- */
// Ricochet (bizarreries.js) : il repart un peu de travers, revenir sur sa propre ligne n'aurait aucun intérêt
const REBONDS = 3;
function rebondir(p, largeurCanvas, hauteurCanvas) {
    const cote = p.vx > 0 ? p.x + p.largeur >= largeurCanvas : p.vx < 0 && p.x <= 0;
    const sol = p.vy > 0 ? p.y + p.hauteur >= hauteurCanvas : p.vy < 0 && p.y <= 0;
    if (!cote && !sol) return;
    p.rebonds = (p.rebonds || 0) + 1;
    p.x = Math.max(0, Math.min(largeurCanvas - p.largeur, p.x));   // (un éclair va si vite qu'il a déjà dépassé)
    p.y = Math.max(0, Math.min(hauteurCanvas - p.hauteur, p.y));
    if (sol) p.vy = -p.vy;
    if (cote) { p.vx = -p.vx; p.vy += Math.abs(p.vx) * (Math.random() * 0.6 - 0.3); }
    Son.effet('clang', 1.6);
}
function update_balles(dt, largeurCanvas, hauteurCanvas) {
    projectiles = projectiles.filter(p => {
        if (p.retire) return false;   // retiré (fin de « La Débandade » : les balles en vol quand Brutus arrive)
        // Vitesse horizontale à l'échelle de la largeur du monde (voir MONDE dans main.js)
        const k = MONDE.echelleX;
        const dx = p.vx * k * dt;
        const dy = p.vy * dt;

        // Test sur toute la trajectoire de la frame pour ne jamais "traverser" un zombie
        const trajet = {
            x: Math.min(p.x, p.x + dx), y: Math.min(p.y, p.y + dy),
            largeur: p.largeur + Math.abs(dx), hauteur: p.hauteur + Math.abs(dy)
        };
        p.x += dx;
        p.y += dy;
        // Portée comptée en unités de référence (Ricochet : seulement après le dernier rebond, sinon tout le monde n'atteindrait pas le bord)
        const rebondit = bizarre('ricochet') && (p.rebonds || 0) < REBONDS;
        if (!rebondit) p.portee -= Math.hypot(dx / k, dy);
        if (p.rotation !== undefined) p.rotation += dt * 12;

        let cible = trouver_cible(trajet, dx < 0);
        // Un muret de pierre (murets.js) ou une voiture abandonnée (voitures.js) avant le monstre :
        // la grenade explose contre lui
        if (p.type === 'grenade') {
            for (const obstacle of [typeof Murets !== 'undefined' && Murets, typeof Voitures !== 'undefined' && Voitures]) {
                const o = obstacle ? obstacle.touche(trajet) : null;
                if (o && (!cible || hitbox_zombie(cible).x > Math.round(o.fx * MONDE.largeur))) {
                    p.x = Math.round(o.fx * MONDE.largeur) - p.largeur;
                    exploser(p);
                    return false;
                }
            }
        }
        // Une caisse larguée (surprises.js), si personne n'est devant
        if (du_mode('ouvre_caisse', trajet, cible)) {
            if (p.type === 'grenade') exploser(p);
            return false;
        }
        if (cible) {
            if (p.type === 'grenade') exploser(p);
            else if (p.type === 'eclair') foudroyer(p, cible);
            else toucher_zombie(cible, p.degats, p.tir);
            return false;
        }
        // Ce que la mission met sur le chemin d'un tir : Brutus qui arrive (« La Débandade »), une caisse (« Retour à l'envoyeur »)
        if (du_mode('balle', trajet)) return false;
        if (p.portee <= 0) {
            if (p.type === 'grenade') exploser(p);
            return false;
        }
        if (rebondit) rebondir(p, largeurCanvas, hauteurCanvas);
        return p.x < largeurCanvas && p.x > -40 && p.y > -20 && p.y < hauteurCanvas + 20;
    });

    for (const e of explosions) e.age += dt;
    explosions = explosions.filter(e => e.age < (e.duree || 0.4));
    for (const a of arcs) a.age += dt;
    arcs = arcs.filter(a => a.age < DUREE_ARC);
}

/* ---------- Arcs électriques ---------- */
const DUREE_ARC = 0.35, DELAI_SAUT = 0.05;   // chaque saut apparaît un peu après le précédent

// Ligne brisée entre deux points, redessinée à chaque image pour qu'elle grésille
function zigzag(ctx, a, b) {
    const n = Math.max(3, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 12));
    ctx.moveTo(a.x, a.y);
    for (let k = 1; k < n; k++) {
        const t = k / n;
        ctx.lineTo(a.x + (b.x - a.x) * t + (Math.random() - 0.5) * 10, a.y + (b.y - a.y) * t + (Math.random() - 0.5) * 10);
    }
    ctx.lineTo(b.x, b.y);
}

function draw_arcs(ctx) {
    for (const arc of arcs) {
        const visible = Math.min(arc.points.length - 1, Math.floor(arc.age / DELAI_SAUT) + 1);
        const alpha = 1 - arc.age / DUREE_ARC;
        ctx.save();
        ctx.lineJoin = 'round';
        for (const [largeur, couleur, a] of [[7, '#2ab8ff', 0.35], [3, '#5ae6ff', 0.9], [1.5, '#ffffff', 1]]) {
            ctx.globalAlpha = alpha * a;
            ctx.strokeStyle = couleur;
            ctx.lineWidth = largeur;
            ctx.beginPath();
            for (let k = 0; k < visible; k++) zigzag(ctx, arc.points[k], arc.points[k + 1]);
            ctx.stroke();
        }
        // Éclat sur chaque zombie atteint
        ctx.fillStyle = '#c8f8ff';
        for (let k = 1; k <= visible; k++) {
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(arc.points[k].x, arc.points[k].y, 6 + 4 * Math.random(), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

/* ---------- Dessin ---------- */
function draw_balles(ctx) {
    for (const p of projectiles) {
        // Munitions incendiaires (mode Vagues) : une traînée de feu derrière le projectile
        if (p.feu) {
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = '#ff7a1a';
            ctx.fillRect(p.x - 10, p.y - 2, p.largeur + 10, p.hauteur + 4);
            ctx.globalAlpha = 0.8;
            ctx.fillStyle = '#ffd23c';
            ctx.fillRect(p.x - 4, p.y, p.largeur + 4, p.hauteur);
            ctx.globalAlpha = 1;
        }
        if (p.type === 'balle') {
            if (p.charge) {
                ctx.globalAlpha = 0.75; ctx.fillStyle = '#1478f0'; ctx.fillRect(p.x - 40, p.y, 40 + p.largeur, p.hauteur);
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#5ae6ff'; ctx.fillRect(p.x - 26, p.y + 2, 26 + p.largeur, p.hauteur - 4);
                ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x - 6, p.y + 3.5, 6 + p.largeur, p.hauteur - 7);
            } else ctx.drawImage(img_balle, p.x, p.y, p.largeur, p.hauteur);
        } else if (p.type === 'plomb') {
            ctx.fillStyle = '#ffd541';
            ctx.fillRect(p.x, p.y, p.largeur, p.hauteur);
        } else if (p.type === 'eclair') {
            // Trait d'énergie bleu avec un halo
            ctx.save();
            ctx.globalAlpha = 0.4;
            ctx.fillStyle = '#2ab8ff';
            ctx.fillRect(p.x - 6, p.y - 2, p.largeur + 6, p.hauteur + 4);
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#c8f8ff';
            ctx.fillRect(p.x, p.y + 1, p.largeur, p.hauteur - 2);
            ctx.restore();
        } else {
            // Grenade : boule vert sombre qui tourne, avec une mèche
            ctx.save();
            ctx.translate(p.x + 5, p.y + 5);
            ctx.rotate(p.rotation);
            ctx.fillStyle = '#3d4a22';
            ctx.strokeStyle = '#111';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#f9a31b';
            ctx.fillRect(-2, -9, 4, 4);
            ctx.restore();
        }
    }

    draw_arcs(ctx);

    for (const e of explosions) {
        if (e.paillettes) { draw_paillettes(ctx, e); continue; }
        const progression = e.age / 0.4;
        ctx.save();
        ctx.globalAlpha = 1 - progression;
        ctx.fillStyle = '#ff7a1a';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.rayon * (0.4 + 0.6 * progression), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe14d';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.rayon * 0.5 * (1 - progression), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Une explosion en paillettes : un éclair rose qui s'efface, puis des étoiles qui volent, retombent et scintillent
function draw_paillettes(ctx, e) {
    const p = e.age / e.duree;
    ctx.save();
    if (p < 0.4) {
        ctx.globalAlpha = 0.6 * (1 - p / 0.4);
        ctx.fillStyle = '#ff9ad5';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.rayon * (0.5 + p), 0, Math.PI * 2);
        ctx.fill();
    }
    const taille = Math.max(2, e.rayon / 14);
    for (const s of e.paillettes) {
        const t = e.age;
        const px = e.x + s.vx * t, py = e.y + s.vy * t + e.rayon * 1.2 * t * t;
        const r = taille * (0.5 + 0.5 * Math.abs(Math.sin(t * 18 + s.phase)));
        ctx.globalAlpha = 1 - p * p;
        ctx.fillStyle = s.couleur;
        ctx.fillRect(px - r, py - taille / 4, r * 2, taille / 2);
        ctx.fillRect(px - taille / 4, py - r, taille / 2, r * 2);
    }
    ctx.restore();
}
