/* =========================================================================
   LE MINEUR
   Il passe par en dessous : on ne voit que la terre qui bouge au ras du sol,
   et aucun tir ne l'atteint (seule l'onde de choc de Brutus le secoue jusque
   sous terre). Il ressort d'un coup, n'importe où dans la moitié de l'écran d'où
   arrivent les zombies, puis avance tranquillement : c'est là qu'il faut le viser.
   Réglages : CONFIG.mineur ; sprites : assets/monstres/mineur/ (tirés du Zombie : marche, et
   sortie, sa sortie de terre ; SPRITES_MINEUR.lampe : sa lampe frontale, image par image, pour la nuit).
   ========================================================================= */
const TERRE = ['#6b4a2e', '#8a6440', '#4a3220'];

// Une motte qui saute (les éclats tombent tout seuls : update_eclats, dans emeute.js)
function motte(x, y, force = 1) {
    eclats.push({
        type: 'etincelle', x, y, vx: (Math.random() - 0.5) * 90 * force, vy: -(50 + Math.random() * 110) * force,
        age: 0, duree: 0.45 + Math.random() * 0.25, couleur: TERRE[Math.floor(Math.random() * TERRE.length)]
    });
}

const sous_terre_mineur = z => z.mineur.etat === 'creuse';

TYPES_ZOMBIE.mineur = {
    config: CONFIG.mineur,
    images: SPRITES_MINEUR.marche,
    comportement: {
        creer(z) {
            const [a, b] = CONFIG.mineur.sortie;
            // Où il ressortira : entre a et b de la largeur de l'écran (depuis le bord du camp)
            z.mineur = { etat: 'creuse', sortie: MONDE.largeur * (a + Math.random() * (b - a)), t: 0, motte: 0, pelle: 0, trou: null };
        },
        // Sous terre, hors d'atteinte (tirs, explosions, foudre, Tapis de bombes, Orage) : voir zombie.js
        sousTerre: sous_terre_mineur,
        maj(z, dt) {
            const m = z.mineur, cfg = CONFIG.mineur;
            const pied = z.x + z.taille / 2, sol = z.y + z.taille - 2;
            if (m.trou) m.trou.age += dt;
            if (m.etat === 'creuse') {
                // La terre saute au-dessus de lui, et on l'entend creuser
                m.motte -= dt;
                if (m.motte <= 0) { m.motte = 0.08; motte(pied + (Math.random() - 0.5) * 16, sol - 4); }
                m.pelle -= dt;
                if (m.pelle <= 0) { m.pelle = cfg.son; Son.effet('pelletee'); }
                if (z.x <= m.sortie) {
                    m.etat = 'sortie';
                    m.t = 0;
                    m.trou = { x: pied, y: sol, age: 0 };
                    for (let k = 0; k < 18; k++) motte(pied + (Math.random() - 0.5) * 24, sol - 6, 1.4);
                    Son.effet('impactTerre');
                }
            } else if (m.etat === 'sortie') {
                m.t += dt;
                if (m.t >= cfg.dureeSortie) m.etat = 'marche';
            }
        },
        vitesse: z => (z.mineur.etat === 'creuse' ? parMode(CONFIG.mineur.vitesseSousTerre) : z.mineur.etat === 'sortie' ? 0 : z.vitesse),
        rythme: z => (z.mineur.etat === 'marche' ? 1 : 0),
        // Tué sous terre (l'onde de choc) : pas de corps qui tombe, juste la terre qui saute
        pasDeCadavre: sous_terre_mineur,
        mort(z) {
            if (!sous_terre_mineur(z)) return;
            for (let k = 0; k < 14; k++) motte(z.x + z.taille / 2 + (Math.random() - 0.5) * 20, z.y + z.taille - 6, 1.2);
        },
        dessiner(ctx, z) {
            const m = z.mineur, img = SPRITES_MINEUR.marche[z.etape % SPRITES_MINEUR.marche.length];
            const pied = z.x + z.taille / 2, sol = z.y + z.taille - 2;
            if (m.etat === 'creuse') { dessiner_monticule(ctx, pied, sol); return; }
            if (m.etat === 'marche') {
                if (m.trou && m.trou.age < 3) dessiner_trou(ctx, { ...m.trou, x: retourner(z, m.trou.x) });   // (pendant la sortie, le trou est dans ses images)
                ctx.drawImage(img, z.x, z.y, z.taille, z.taille);
                return;
            }
            // Il sort du sol : son animation (la terre se fend, il plante sa pioche et se hisse)
            const S = SPRITES_MINEUR.sortie;
            const k = Math.min(S.length - 1, Math.floor(m.t / CONFIG.mineur.dureeSortie * S.length));
            ctx.drawImage(S[k], z.x, z.y, z.taille, z.taille);
        }
    }
};

// La terre qui bouge : un petit monticule qui tremble, au ras du sol, au-dessus de lui
function dessiner_monticule(ctx, x, sol) {
    const t = performance.now() / 90;
    ctx.save();
    ctx.fillStyle = TERRE[2];
    ctx.beginPath();
    ctx.ellipse(x, sol, 17, 7 + Math.sin(t) * 1.2, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = TERRE[0];
    ctx.beginPath();
    ctx.ellipse(x, sol, 14, 5.5 + Math.sin(t) * 1, 0, Math.PI, 0);
    ctx.fill();
    // Des mottes qui remuent dessus
    ctx.fillStyle = TERRE[1];
    for (let k = 0; k < 4; k++) {
        const dx = -10 + k * 6.5, dy = -3 - Math.abs(Math.sin(t * 1.3 + k * 1.7)) * 3;
        ctx.fillRect(Math.round(x + dx), Math.round(sol + dy), 3, 2);
    }
    ctx.restore();
}

// Le trou d'où il est sorti, qui s'efface peu à peu
function dessiner_trou(ctx, trou) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, 3 - trou.age);
    ctx.fillStyle = TERRE[0];
    ctx.beginPath();
    ctx.ellipse(trou.x, trou.y, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e140c';
    ctx.beginPath();
    ctx.ellipse(trou.x, trou.y, 12, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
