/* =========================================================================
   LA DIVA (hardcore seulement)
   Une chanteuse d'opéra zombie. Elle s'avance, s'arrête et chante : des notes
   montent de sa bouche et une jauge se remplit au-dessus d'elle. Si elle va au
   bout de son air, une horde accourt. Après, elle reprend sa marche, et elle
   rechantera. Cible prioritaire.
   Réglages : CONFIG.chanteuse ; sprites : assets/monstres/chanteuse/ (marche, chant).
   ========================================================================= */
let notesDiva = [];   // notes de musique qui montent pendant le chant

TYPES_ZOMBIE.chanteuse = {
    config: CONFIG.chanteuse,
    images: SPRITES_CHANTEUSE.marche,
    mort: { style: 'dos', couleurs: ['#7a1a2a', '#e8e0d0', '#6a1a1a'], particules: 16 },
    comportement: {
        creer(z) { z.chant = { chrono: 0, actif: false, recharge: 0, voix: null }; },
        maj(z, dt) {
            const cfg = CONFIG.chanteuse, c = z.chant;
            c.recharge = Math.max(0, c.recharge - dt);
            if (!c.actif) {
                // Elle s'arrête pour chanter, sauf si elle est déjà trop près
                const loin = z.x > MONDE.largeur * cfg.xMin;
                if (loin && c.recharge === 0 && z.x <= MONDE.largeur * cfg.xChant && etat.enCours) {   // (partie perdue dans cette image : silence)
                    c.actif = true;
                    c.chrono = 0;
                    z.etape = 0;
                    c.voix = Son.chanter(cfg.dureeChant);
                    voixDiva.push({ z, voix: c.voix });
                }
                return;
            }
            c.chrono += dt;
            // Des notes s'envolent de sa bouche
            if (Math.random() < dt * 7) {
                const [bx, by] = SPRITES_CHANTEUSE.bouche[z.etape % SPRITES_CHANTEUSE.bouche.length];
                notesDiva.push({ x: z.x + bx * z.taille / 64, y: z.y + by * z.taille / 64, vx: -10 - Math.random() * 30, vy: -35 - Math.random() * 25, age: 0, croche: Math.random() < 0.5 });
            }
            if (c.chrono < cfg.dureeChant) return;
            // Dernière note : la horde arrive en courant
            c.actif = false;
            c.recharge = cfg.recharge;
            c.voix = null;
            const yMin = CONFIG.margeHaut, yMax = MONDE.hauteur - CONFIG.margeBas;
            for (let k = 0; k < cfg.horde; k++) {
                const h = creer_zombie('normal', MONDE.largeur, MONDE.hauteur);
                h.x = MONDE.largeur + k * 26 * MONDE.echelleX;
                h.y = Math.max(yMin, Math.min(yMax, z.y + (k - (cfg.horde - 1) / 2) * 38));
            }
            secouer_ecran(1);
            Son.effet('grognement');
        },
        vitesse: z => (z.chant.actif ? 0 : z.vitesse),
        images: z => (z.chant.actif ? SPRITES_CHANTEUSE.chant : SPRITES_CHANTEUSE.marche),
        rythme: z => (z.chant.actif ? 0.6 : 1),
        mort(z) {
            if (z.chant.voix) z.chant.voix.arreter();   // on lui coupe le sifflet
        },
        dessiner(ctx, z) {
            const imgs = this.images(z);
            ctx.drawImage(imgs[z.etape % imgs.length], z.x, z.y, z.taille, z.taille);
            if (!z.chant.actif) return;
            // La jauge de son air : quand elle est pleine, la horde arrive
            const p = Math.min(1, z.chant.chrono / CONFIG.chanteuse.dureeChant);
            const l = z.taille - 16, x = z.x + 8, y = z.y - 12;
            ctx.fillStyle = 'rgba(20, 10, 20, 0.8)';
            ctx.fillRect(x - 1, y - 1, l + 2, 6);
            ctx.fillStyle = p > 0.75 && Math.floor(performance.now() / 120) % 2 ? '#ffffff' : '#ff6ec7';
            ctx.fillRect(x, y, l * p, 4);
        }
    }
};

// Les voix en cours : une Diva retirée sans mourir (partie quittée, écran vidé à la fin d'une mission)
// ne doit pas continuer à chanter
let voixDiva = [];
// Toutes les voix se taisent (partie quittée, mission finie : la boucle de jeu ne tourne plus pour le voir)
function couper_voix_diva() { for (const v of voixDiva) v.voix.arreter(); voixDiva = []; }
// Une pause : les voix se taisent (l'horloge du son, elle, ne s'arrête pas) ; à la reprise, chacune
// rechante ce qui reste de son air, pour finir avec la jauge
function suspendre_voix_diva() { for (const v of voixDiva) if (!v.suspendue) { v.voix.arreter(); v.suspendue = true; } }
function reprendre_voix_diva() {
    for (const v of voixDiva) {
        if (!v.suspendue) continue;
        v.suspendue = false;
        const reste = CONFIG.chanteuse.dureeChant - v.z.chant.chrono;
        if (reste > 0.3 && v.z.chant.actif) v.voix = v.z.chant.voix = Son.chanter(reste);
    }
}
EXTENSIONS.push({
    reset() { notesDiva = []; couper_voix_diva(); },
    maj(dt) {
        for (const v of voixDiva) if (!zombies.includes(v.z)) v.voix.arreter();   // retirée en plein chant
        // Étourdie, son maj ne tourne pas : le chant (et sa voix, réglée sur l'horloge du son) avance quand même
        for (const v of voixDiva) if (zombies.includes(v.z) && v.z.etourdi > 0 && v.z.chant.actif) v.z.chant.chrono += dt;
        voixDiva = voixDiva.filter(v => zombies.includes(v.z) && v.z.chant.actif);
        for (const n of notesDiva) { n.age += dt; n.x += n.vx * dt; n.y += n.vy * dt; }
        notesDiva = notesDiva.filter(n => n.age < 1.1);
    },
    // Petites notes en pixels (noire ou croche), qui ondulent en montant
    dessiner(ctx) {
        ctx.save();
        for (const n of notesDiva) {
            ctx.globalAlpha = 1 - n.age / 1.1;
            const x = Math.round(n.x + Math.sin(n.age * 9) * 3), y = Math.round(n.y);
            ctx.fillStyle = '#1a0a14';
            ctx.fillRect(x - 1, y - 1, 6, 5);
            ctx.fillRect(x + 3, y - 10, 3, 10);
            ctx.fillStyle = '#ff9ad5';
            ctx.fillRect(x, y, 4, 3);
            ctx.fillRect(x + 4, y - 9, 1, 9);
            if (n.croche) { ctx.fillRect(x + 5, y - 9, 3, 1); ctx.fillRect(x + 7, y - 8, 1, 3); }
        }
        ctx.restore();
    }
});
