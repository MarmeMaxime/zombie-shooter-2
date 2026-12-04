/* =========================================================================
   BOSS « LE FERRAILLEUR » (à tour de rôle avec le Mastodonte et le Fossoyeur, boss.js)
   Un mutant colossal couvert d'une armure de ferraille.
   - Armé : chaque tir arrache une pièce d'armure (une salve de plombs ou une
     grenade = un tir), sans lui faire perdre de PV. Il suit la ligne du joueur
     et fait rouler de la ferraille sur elle : il faut l'esquiver.
   - Nu : il s'agenouille et fait surgir du sol de la ferraille venue d'on ne
     sait où (portières, enjoliveurs, plaques…) pour se refaire une armure.
     Pendant qu'il creuse, il est vulnérable : c'est là qu'il faut taper.
   - Colère : s'il est encore debout au bout d'un moment, il avance.
   Réglages : CONFIG.ferrailleur ; sprites : assets/monstres/ferrailleur/ (corps nu, creuse,
   et ses 6 pièces d'armure : posées sur chaque image de marche (portees), et seules quand elles sautent).
   ========================================================================= */
let ferrailles = [];        // morceaux qui roulent vers le joueur : { x, y, sorte, rotation }
let piecesArrachees = [];   // pièces d'armure arrachées, qui tournoient et tombent

const RAYON_FERRAILLE = 13;

TYPES_ZOMBIE.ferrailleur = {
    config: CONFIG.ferrailleur,
    images: SPRITES_FERRAILLEUR.marche,
    estBoss: true,
    mort: { style: 'colosse', couleurs: ['#8a8c96', '#5e4a6a', '#b8642a'], particules: 55 },
    comportement: {
        creer(z) {
            const cfg = CONFIG.ferrailleur;
            z.fer = { plaques: cfg.plaques, creuse: 0, ferraille: parMode(cfg.delaiFerraille), dernierTir: null, age: 0, son: 0 };
            maj_nom_ferrailleur(z);
        },

        // Armé : chaque tir arrache une pièce et ne fait rien d'autre. Nu : il encaisse.
        degats(z, degats, tir) {
            const f = z.fer;
            if (tir !== undefined && f.dernierTir === tir) return null;   // (même la salve qui l'a mis à nu)
            if (f.creuse > 0) return degats;
            f.dernierTir = tir;
            arracher_piece(z);
            return null;
        },

        maj(z, dt) {
            const cfg = CONFIG.ferrailleur, f = z.fer;
            f.age += dt;
            maj_nom_ferrailleur(z);
            if (f.creuse > 0) {
                // Il creuse : un coup de pelle toutes les 0,8 s ; à la fin, l'armure est refaite
                f.creuse -= dt;
                f.son -= dt;
                if (f.son <= 0) { f.son = 0.8; Son.effet('creuse'); }
                if (f.creuse <= 0) {
                    f.creuse = 0;
                    f.plaques = cfg.plaques;
                    f.ferraille = parMode(cfg.delaiFerraille);
                    z.etape = 0;
                    Son.effet('armure');
                    secouer_ecran(1);
                    maj_nom_ferrailleur(z);
                }
                return;
            }
            // Il suit doucement la ligne du joueur
            const cible = joueur.y + joueur.taille / 2 - z.taille / 2;
            const yMax = MONDE.hauteur - z.taille + 10;
            z.y = Math.max(-10, Math.min(yMax, z.y + Math.sign(cible - z.y) * Math.min(Math.abs(cible - z.y), parMode(cfg.suivi) * dt)));
            // Une salve de ferraille qui roule : sur la ligne du joueur, et sur une ligne voisine
            // (les deux en hardcore). Il faut changer franchement de ligne, pas juste d'un pas.
            f.ferraille -= dt;
            if (f.ferraille <= 0) {
                f.ferraille = parMode(cfg.delaiFerraille);
                const y0 = joueur.y + joueur.taille / 2, n = parMode(cfg.salve);
                const yMin = CONFIG.margeHaut + joueur.taille / 2, yBas = MONDE.hauteur - CONFIG.margeBas + joueur.taille / 2;
                const cote = Math.random() < 0.5 ? -1 : 1;
                const lignes = [0, cote * cfg.ecartSalve, -cote * cfg.ecartSalve].slice(0, n);
                lignes.forEach((d, k) => {
                    const y = Math.max(yMin, Math.min(yBas, y0 + d));
                    ferrailles.push({ x: z.x + 10 + k * 34, y, sorte: Math.floor(Math.random() * 3), rotation: 0 });
                });
                Son.effet('roulement');
            }
        },

        vitesse(z) {
            const cfg = CONFIG.ferrailleur;
            if (z.fer.creuse > 0) return 0;
            if (z.fer.age >= cfg.colere) return cfg.vitesseColere;
            return z.x > MONDE.largeur * cfg.xArret ? z.vitesse : 0;
        },

        images: z => (z.fer.creuse > 0 ? SPRITES_FERRAILLEUR.creuse : SPRITES_FERRAILLEUR.marche),

        dessiner(ctx, z) {
            const f = z.fer, S = SPRITES_FERRAILLEUR, e = z.taille / 128;
            const imgs = this.images(z);
            // En colère : il rougeoie
            if (f.age >= CONFIG.ferrailleur.colere && f.creuse <= 0) {
                ctx.save();
                ctx.globalAlpha = 0.25 + 0.15 * Math.sin(performance.now() / 120);
                ctx.fillStyle = '#ff7a2a';
                ctx.beginPath();
                ctx.ellipse(z.x + z.taille / 2, z.y + z.taille * 0.55, z.taille * 0.38, z.taille * 0.5, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            ctx.drawImage(imgs[z.etape % imgs.length], z.x, z.y, z.taille, z.taille);
            if (f.creuse > 0) {
                dessiner_ferraille_qui_vient(ctx, z);
                return;
            }
            // Les pièces d'armure qui lui restent, posées sur le corps (une image par pas : elles le suivent)
            for (let k = 0; k < f.plaques; k++) {
                const p = S.portees[k];
                ctx.drawImage(p[z.etape % p.length], z.x, z.y, z.taille, z.taille);
            }
        }
    }
};

// Le nom dans la barre du boss dit où en est son armure (réécrit seulement s'il change)
function maj_nom_ferrailleur(z) {
    if (z !== boss || typeof ui_boss === 'undefined') return;
    const f = z.fer;
    const texte = CONFIG.ferrailleur.nom + ' · ' + (f.creuse > 0 ? T('VULNÉRABLE !') : '▮'.repeat(f.plaques));
    if (ui_boss.nom.textContent !== texte) ui_boss.nom.textContent = texte;
}

// Une pièce saute (la dernière posée part la première), et s'il n'en a plus, il s'agenouille pour creuser
function arracher_piece(z) {
    const f = z.fer, S = SPRITES_FERRAILLEUR, e = z.taille / 128;
    f.plaques--;
    const [ax, ay] = S.ancres[f.plaques];
    piecesArrachees.push({ image: S.plaques[f.plaques], x: z.x + ax * e, y: z.y + ay * e, e, vx: 40 + Math.random() * 80, vy: -120 - Math.random() * 80, rotation: 0, age: 0 });
    Son.effet('clang');
    if (f.plaques > 0) { maj_nom_ferrailleur(z); return; }
    f.creuse = parMode(CONFIG.ferrailleur.dureeCreuse);
    f.son = 0;
    z.etape = 0;
    maj_nom_ferrailleur(z);
}

/* La dernière seconde de creuse : la ferraille sort du sol tout autour de lui et
   vole se coller sur son corps (on ne sait pas d'où elle vient, mais on reconnaît
   des bouts de voiture). */
function dessiner_ferraille_qui_vient(ctx, z) {
    const S = SPRITES_FERRAILLEUR, e = z.taille / 128, reste = z.fer.creuse;
    if (reste > 1) return;
    const p = 1 - reste;
    for (let k = 0; k < S.plaques.length; k++) {
        const q = Math.max(0, Math.min(1, p * 1.6 - k * 0.12));
        if (q <= 0) continue;
        const img = S.plaques[k], [ax, ay] = S.ancres[k];
        const x0 = z.x + z.taille * (0.15 + 0.14 * k), y0 = z.y + z.taille;
        const x1 = z.x + ax * e, y1 = z.y + ay * e;
        const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 40;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((1 - q) * (k % 2 ? 3 : -3));
        ctx.drawImage(img, 0, 0, (img.naturalWidth || img.width) * e, (img.naturalHeight || img.height) * e);
        ctx.restore();
    }
}

// Un morceau de ferraille qui roule : un pneu, un enjoliveur, ou un bidon
function dessiner_ferraille(ctx, m) {
    const r = RAYON_FERRAILLE;
    ctx.save();
    ctx.translate(m.x, m.y);
    // L'ombre au sol
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, r + 1, r, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(m.rotation);
    if (m.sorte === 0) {
        // Pneu : gomme noire, jante grise, rainures
        ctx.fillStyle = '#1c1c20'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8a8c96'; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3a3a40';
        for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(r - 4, -1, 3, 2); }
        ctx.fillStyle = '#5e5e66'; ctx.fillRect(-2, -2, 4, 4);
    } else if (m.sorte === 1) {
        // Enjoliveur : disque chromé à rayons
        ctx.fillStyle = '#c8ccd6'; ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6a6e78'; ctx.lineWidth = 2;
        for (let k = 0; k < 5; k++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r - 3, 0); ctx.stroke(); }
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-r * 0.5, -r * 0.5, 3, 2);
    } else {
        // Bidon d'huile rouge cabossé
        ctx.fillStyle = '#a82a22'; ctx.fillRect(-r + 2, -r + 3, (r - 2) * 2, (r - 3) * 2);
        ctx.fillStyle = '#6a1a14'; ctx.fillRect(-r + 2, -2, (r - 2) * 2, 3);
        ctx.fillStyle = '#d8d2c0'; ctx.fillRect(-3, -r + 5, 6, 4);
    }
    ctx.restore();
}

EXTENSIONS.push({
    reset() { ferrailles = []; piecesArrachees = []; },
    maj(dt) {
        const zone = hitbox(joueur.x, joueur.y, joueur.taille);
        const v = parMode(CONFIG.ferrailleur.vitesseFerraille) * MONDE.echelleX;
        ferrailles = ferrailles.filter(m => {
            m.x -= v * dt;
            m.rotation -= v * dt / RAYON_FERRAILLE;
            if (collision(zone, { x: m.x - RAYON_FERRAILLE + 4, y: m.y - RAYON_FERRAILLE + 4, largeur: RAYON_FERRAILLE * 2 - 8, hauteur: RAYON_FERRAILLE * 2 - 8 })) {
                perdre_vie();
                Son.effet('clang');
                return false;
            }
            return m.x + RAYON_FERRAILLE > 0;
        });
        for (const p of piecesArrachees) {
            p.age += dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 420 * dt;
            p.rotation += dt * 6;
        }
        piecesArrachees = piecesArrachees.filter(p => p.age < 1);
    },
    dessiner(ctx) {
        for (const m of ferrailles) dessiner_ferraille(ctx, m);
        ctx.save();
        for (const p of piecesArrachees) {
            const l = (p.image.naturalWidth || p.image.width) * p.e, h = (p.image.naturalHeight || p.image.height) * p.e;
            ctx.globalAlpha = p.age < 0.7 ? 1 : 1 - (p.age - 0.7) / 0.3;
            ctx.save();
            ctx.translate(p.x + l / 2, p.y + h / 2);
            ctx.rotate(p.rotation);
            ctx.drawImage(p.image, -l / 2, -h / 2, l, h);
            ctx.restore();
        }
        ctx.restore();
    }
});
