/* =========================================================================
   LE JOGGEUR
   Sa charge : marche -> cri (« ! ») -> sprint -> essoufflé -> marche
   (en hardcore, il ne s'essouffle jamais : il sprinte jusqu'au bout).
   Réglages : CONFIG.joggeur ; sprite : assets/monstres/joggeur/.
   ========================================================================= */
// Sprite : assets/monstres/joggeur/ (marche, course, essoufflé)
TYPES_ZOMBIE.joggeur = {
    config: CONFIG.joggeur,
    images: SPRITES_JOGGEUR.marche,
    // En plein sprint, il s'écrase et glisse sur le ventre
    mort: z => (z.joggeur.etat === 'course' ? { style: 'glissade', images: SPRITES_JOGGEUR.course } : {}),
    comportement: {
        creer(z) { z.joggeur = { etat: 'marche', chrono: 0, recharge: 0 }; },
        maj: (z, dt) => gerer_joggeur(z, dt),
        vitesse: z => vitesse_joggeur(z),
        rythme: z => (z.joggeur.etat === 'course' ? 2.5 : 1),   // en course, ses jambes vont deux fois et demie plus vite
        dessiner: (ctx, z) => dessiner_joggeur(ctx, z),
        mort(z) { if (z.joggeur.etat === 'course' && !z.ecrase && typeof Succes !== 'undefined') Succes.compter('sprintsStoppes'); }
    }
};

/* ---------- Charge du Joggeur ----------
   marche -> (aligné avec le joueur) cri -> course -> essoufflé -> marche */
function gerer_joggeur(z, dt) {
    const cfg = CONFIG.joggeur;
    const j = z.joggeur;
    j.recharge = Math.max(0, j.recharge - dt);
    j.chrono -= dt;
    // Il a dépassé le joueur sans le toucher : charge esquivée (mais il file vers le camp)
    if (j.etat === 'course' && !j.esquive && z.x + z.taille < joueur.x) compter_esquive(j);

    if (j.etat === 'marche') {
        const aligne = Math.abs(z.y - joueur.y) < cfg.alignement;
        const loin = z.x - (joueur.x + joueur.taille) > cfg.distanceMin * MONDE.echelleX;
        if (aligne && loin && j.recharge === 0 && z.x < MONDE.largeur - 20) {
            j.etat = 'cri';
            j.chrono = cfg.dureeCri;
            Son.effet('cri');
        }
    } else if (j.etat === 'course') {
        if (j.depart - z.x >= parMode(cfg.distanceSprint) * MONDE.largeur) {
            // Fin du sprint sans avoir touché le joueur : charge esquivée aussi
            j.etat = 'essouffle';
            j.chrono = cfg.dureeEssoufflement;
            if (!j.esquive) compter_esquive(j);
        }
    } else if (j.chrono <= 0) {
        if (j.etat === 'cri') {
            j.etat = 'course';
            j.depart = z.x;
            j.esquive = false;
        } else if (j.etat === 'essouffle') {
            j.etat = 'marche';
            j.recharge = cfg.recharge;
        }
    }
}

// Une charge ne compte qu'une fois
function compter_esquive(j) {
    j.esquive = true;
    if (typeof Succes !== 'undefined') Succes.compter('esquives');
}

function vitesse_joggeur(z) {
    switch (z.joggeur.etat) {
        case 'course': return parMode(CONFIG.joggeur.vitesseSprint);
        case 'marche': return z.vitesse;
        default: return 0;   // il crie ou reprend son souffle : immobile
    }
}

function dessiner_joggeur(ctx, z) {
    const j = z.joggeur;
    const images = j.etat === 'course' ? SPRITES_JOGGEUR.course
        : j.etat === 'essouffle' ? SPRITES_JOGGEUR.essouffle : SPRITES_JOGGEUR.marche;
    const img = images[z.etape % images.length];

    if (j.etat === 'course') {
        // Traînée derrière lui (il fonce vers la gauche)
        ctx.save();
        for (const [decalage, alpha] of [[22, 0.15], [11, 0.3]]) {
            ctx.globalAlpha = alpha;
            ctx.drawImage(img, z.x + decalage, z.y, z.taille, z.taille);
        }
        ctx.restore();
    }
    // Il tremble en criant
    const tremble = j.etat === 'cri' ? (Math.random() - 0.5) * 3 : 0;
    ctx.drawImage(img, z.x + tremble, z.y, z.taille, z.taille);

    if (j.etat === 'cri') {
        // Le « ! » d'alerte au-dessus de sa tête
        ctx.save();
        ctx.font = 'bold 22px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#000';
        ctx.fillStyle = '#ff3333';
        ctx.strokeText('!', z.x + 26, z.y - 2);
        ctx.fillText('!', z.x + 26, z.y - 2);
        ctx.restore();
    } else if (j.etat === 'essouffle') {
        // Petits nuages de souffle
        ctx.save();
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#fff';
        const t = performance.now() / 300;
        for (let k = 0; k < 2; k++) {
            ctx.beginPath();
            ctx.arc(z.x + 10 - ((t + k * 0.5) % 1) * 12, z.y + 30 - k * 4, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}
