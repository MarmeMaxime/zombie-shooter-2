/* =========================================================================
   LE PROMENEUR ET SON CHIEN
   Il promenait son chien quand tout a commencé, et il continue. Le chien, en
   laisse, zigzague devant lui. Si on abat le maître d'abord, le chien est lâché :
   plus rapide, il zigzague sur tout l'écran. Le chien d'abord, ou le maître ?
   Réglages : CONFIG.promeneur, CONFIG.chien ; sprites : assets/monstres/promeneur/ et chien/
   (SPRITES_PROMENEUR.main et .collier : où accrocher la laisse, image par image).
   ========================================================================= */
// Va-et-vient de -1 à 1 (dent de scie repliée) : le chien file d'un côté, puis de l'autre
const triangle = p => 1 - 4 * Math.abs(((p % 1) + 1) % 1 - 0.5);

TYPES_ZOMBIE.promeneur = {
    config: CONFIG.promeneur,
    images: SPRITES_PROMENEUR.marche,
    comportement: {
        creer(z) {
            const chien = creer_zombie('chien', MONDE.largeur, MONDE.hauteur);
            chien.maitre = z;
            chien.phase = Math.random();
            z.chien = chien;
        },
        mort(z) {
            const c = z.chien;
            if (!c || !zombies.includes(c)) return;
            // Lâché : il part au galop, en zigzag
            c.maitre = null;
            c.vy = (Math.random() < 0.5 ? -1 : 1) * CONFIG.chien.zigzag;
            Son.effet('aboiement');
        }
    }
};

TYPES_ZOMBIE.chien = {
    config: CONFIG.chien,
    images: SPRITES_PROMENEUR.chien,
    mort: { style: 'dos', couleurs: ['#7a6a52', '#6a1a1a', '#4a3e30'], particules: 10 },
    comportement: {
        maj(c, dt) {
            const cfg = CONFIG.promeneur;
            const yMin = CONFIG.margeHaut, yMax = MONDE.hauteur - CONFIG.margeBas + (64 - c.taille);
            const m = c.maitre;
            if (m) {
                if (!zombies.includes(m)) { c.maitre = null; return; }
                // En laisse : devant le maître, il va et vient de part et d'autre de sa ligne
                c.phase += dt / cfg.periode;
                c.x = m.x - cfg.laisse * MONDE.echelleX;
                const ligne = m.y + m.taille - c.taille;
                c.y = Math.max(yMin, Math.min(yMax, ligne + cfg.amplitude * triangle(c.phase)));
                return;
            }
            // Lâché : il rebondit d'un bord à l'autre, et change parfois d'avis
            c.vy = c.vy || CONFIG.chien.zigzag;
            if (Math.random() < dt * 0.6) c.vy = -c.vy;
            c.y += c.vy * dt;
            if (c.y < yMin) { c.y = yMin; c.vy = Math.abs(c.vy); }
            if (c.y > yMax) { c.y = yMax; c.vy = -Math.abs(c.vy); }
        },
        // En laisse, c'est le maître qui donne le pas (maj place le chien)
        vitesse: c => (c.maitre ? 0 : c.vitesse),
        rythme: c => (c.maitre ? 0.45 : 1),
        mort(c) {
            if (c.maitre) c.maitre.chien = null;
            Son.effet('couinement');
        },
        dessiner(ctx, c) {
            const imgs = SPRITES_PROMENEUR.chien;
            ctx.drawImage(imgs[c.etape % imgs.length], c.x, c.y, c.taille, c.taille);
            const m = c.maitre;
            if (!m) return;
            // La laisse, de la main du maître au collier, un peu détendue
            const [mx, my] = SPRITES_PROMENEUR.main[m.etape % SPRITES_PROMENEUR.main.length];
            const [cx, cy] = SPRITES_PROMENEUR.collier[c.etape % SPRITES_PROMENEUR.collier.length];
            // (l'un ou l'autre peut être dessiné retourné : le dessin en cours suit le chien, pas le maître)
            const x0 = retourner(c, retourner(m, m.x + mx * m.taille / 64)), y0 = m.y + my * m.taille / 64;
            const x1 = c.x + cx * c.taille / 48, y1 = c.y + cy * c.taille / 48;
            ctx.save();
            ctx.strokeStyle = '#b8282a';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 10, x1, y1);
            ctx.stroke();
            ctx.restore();
        }
    }
};
