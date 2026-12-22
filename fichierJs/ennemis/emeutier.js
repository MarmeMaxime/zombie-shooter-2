/* =========================================================================
   L'ÉMEUTIER
   Capuche, bandana, sacoche en bandoulière. Rien de bien méchant tant qu'il
   est debout : c'est en tombant qu'il gêne. Sa sacoche se renverse et lâche
   d'étranges cartouches (ni marque, ni numéro), qui roulent au sol et crachent
   une épaisse fumée grise pendant quelques secondes : on ne voit plus ce qui
   marche derrière, et le joueur lui-même disparaît quand il est dedans.
   La fumée ne fait que cacher : les tirs la traversent et touchent toujours,
   les pouvoirs aussi (elle ne protège personne, elle gêne la vue de tous les persos).
   Réglages : CONFIG.emeutier ; sprites : assets/monstres/emeutier/ (tirés du Zombie,
   outils/sprites/zombies_derives.js).
   ========================================================================= */
let fumigenes = [];   // les cartouches : { x, y, vx, vy, sol, age, rotation, vr, souffle },
                      // et parfois cadence (sinon celle de CONFIG)
let fumees = [];      // les bouffées de fumée : { x, y, vx, vy, r, rMax, age, vie }

// Des cartouches lâchées d'un endroit (x, y), qui retombent à la hauteur « sol » : sa sacoche, ou une caisse
// de l'entrepôt qui éclate (tapis.js)
function lacher_fumigenes(x, y, sol, n) {
    for (let k = 0; k < n; k++) {
        const dir = n === 1 ? 0 : k / (n - 1) - 0.5;   // en éventail, de l'avant vers l'arrière
        fumigenes.push({
            x, y,
            vx: dir * 120 + (Math.random() - 0.5) * 40, vy: -110 - Math.random() * 70,
            sol: sol + (Math.random() - 0.5) * 22,
            age: 0, rotation: Math.random() * 6, vr: (Math.random() - 0.5) * 18, souffle: 0
        });
    }
    Son.effet('pschitt');
    Son.effet('fumigene');
}

TYPES_ZOMBIE.emeutier = {
    config: CONFIG.emeutier,
    images: SPRITES_EMEUTIER.marche,
    comportement: {
        // Il tombe : sa sacoche (dans son dos, à droite du sprite) se renverse
        mort(z) {
            lacher_fumigenes(z.x + z.taille * 0.64, z.y + z.taille * 0.55, z.y + z.taille - 6, parMode(CONFIG.emeutier.fumigenes));
        }
    }
};

// La bouffée de fumée, dessinée une seule fois (en pixel art : trois cercles en paliers), puis recopiée
const BOUFFEE = (() => {
    const T = 24, c = document.createElement('canvas');
    c.width = c.height = T;
    const g = c.getContext('2d');
    if (!g || !g.fillRect) return c;   // (sans navigateur : le simulateur)
    for (const [r, couleur] of [[12, 'rgba(150, 160, 146, 0.55)'], [10, 'rgba(178, 186, 172, 0.8)'], [7, 'rgba(204, 210, 198, 0.95)']]) {
        g.fillStyle = couleur;
        for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
            const dx = x + 0.5 - T / 2, dy = y + 0.5 - T / 2;
            if (dx * dx + dy * dy <= r * r) g.fillRect(x, y, 1, 1);
        }
    }
    return c;
})();

// Une fumée épaisse à cet endroit : même les yeux qui brillent la nuit ne s'y voient plus (nuit.js)
const dans_la_fumee = (x, y) => fumees.some(p => p.r > 14 && p.age < p.vie * 0.75 && Math.hypot(p.x - x, p.y - y) < p.r * 0.75);

function dessiner_fumee(ctx) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (const p of fumees) {
        const entree = Math.min(1, p.age / 0.25), sortie = 1 - Math.max(0, (p.age - p.vie * 0.55) / (p.vie * 0.45));
        ctx.globalAlpha = CONFIG.emeutier.opacite * entree * sortie;
        const d = Math.round(p.r * 2);
        ctx.drawImage(BOUFFEE, Math.round(p.x - d / 2), Math.round(p.y - d / 2), d, d);
    }
    ctx.restore();
}

// De la fumée arrive sur le joueur : il est alors dessiné avant elle (ci-dessous), et non par-dessus
// tout le reste (main.js) : elle le cache comme les zombies
const joueur_enfume = () => fumees.some(p => Math.abs(p.x - joueur.x - joueur.taille / 2) < p.r + joueur.taille / 2 && Math.abs(p.y - joueur.y - joueur.taille / 2) < p.r + joueur.taille / 2);

EXTENSIONS.push({
    reset() { fumigenes = []; fumees = []; },
    maj(dt) {
        const cfg = CONFIG.emeutier;
        for (const f of fumigenes) {
            f.age += dt;
            // Lancée en l'air, elle retombe, rebondit un peu, puis roule et s'arrête
            if (f.y < f.sol || f.vy < 0) {
                f.vy += 520 * dt;
                f.y += f.vy * dt;
                if (f.y >= f.sol && f.vy > 0) { f.y = f.sol; f.vy = Math.abs(f.vy) > 60 ? -Math.abs(f.vy) * 0.3 : 0; }
            }
            f.x += f.vx * dt;
            f.vx *= Math.exp(-(f.y >= f.sol ? 3 : 0.4) * dt);
            f.rotation += f.vr * dt * Math.min(1, Math.abs(f.vx) / 40 + 0.1);
            // Elle crache sa fumée tant qu'elle n'est pas vide
            if (f.age < cfg.duree) {
                f.souffle -= dt;
                while (f.souffle <= 0) {
                    f.souffle += f.cadence || cfg.cadence;
                    const fin = f.age / cfg.duree;   // vers la fin, elle s'essouffle : des bouffées plus petites
                    fumees.push({
                        // (elle naît à hauteur de torse : c'est le corps des zombies qu'elle doit cacher)
                        x: f.x + (Math.random() - 0.5) * 10, y: f.y - 6 - Math.random() * 16,
                        vx: (Math.random() - 0.5) * 110, vy: (Math.random() - 0.5) * 44 - 3,   // elle s'étale tout autour, sans s'envoler
                        r: 5, rMax: (cfg.rayon * (0.7 + Math.random() * 0.5)) * (1 - fin * 0.3),
                        age: 0, vie: cfg.vieBouffee * (0.8 + Math.random() * 0.4)
                    });
                }
            }
        }
        fumigenes = fumigenes.filter(f => f.age < cfg.duree + cfg.vieBouffee + 1.5);   // la cartouche vide reste un peu par terre
        for (const p of fumees) {
            p.age += dt;
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.vx *= Math.exp(-0.5 * dt); p.vy *= Math.exp(-0.6 * dt);
            p.r += (p.rMax - p.r) * Math.min(1, 2.2 * dt);   // elle gonfle vite, puis de moins en moins
        }
        fumees = fumees.filter(p => p.age < p.vie);
    },
    // Par-dessus les zombies (draw_zombies) : les cartouches au sol, puis la fumée qui les cache
    dessiner(ctx) {
        if (!fumigenes.length && !fumees.length) return;
        const cfg = CONFIG.emeutier;
        if (joueur_enfume() && !du_mode('joueur_derriere')) draw_joueur(ctx);
        for (const f of fumigenes) {
            ctx.save();
            ctx.translate(Math.round(f.x), Math.round(f.y));
            ctx.rotate(f.rotation);
            ctx.fillStyle = '#2a2e2a'; ctx.fillRect(-6, -3, 12, 6);         // le contour
            ctx.fillStyle = '#8a9488'; ctx.fillRect(-5, -2, 10, 4);         // le corps en métal mat
            ctx.fillStyle = '#5e665c'; ctx.fillRect(-5, 1, 10, 1);
            // La bague verte qui luit tant qu'elle fume, et un drôle de signe gravé
            const luit = f.age < cfg.duree && Math.floor(f.age * 6) % 2 === 0;
            ctx.fillStyle = luit ? '#c8ff90' : '#6fa040'; ctx.fillRect(-2, -2, 2, 4);
            ctx.fillStyle = '#d8dcd0'; ctx.fillRect(2, -1, 1, 1); ctx.fillRect(3, 0, 1, 1);
            ctx.fillStyle = '#3c423a'; ctx.fillRect(5, -2, 1, 4);           // le bouchon
            ctx.restore();
        }
        dessiner_fumee(ctx);
    }
});
