/* =========================================================================
   ORAGE (chapitre 3, « Averse ») : l'averse et les éclaircies se relaient.
   - Pendant l'averse, les mèches prennent l'eau : tout ce qui explose
     (grenades, Tapis de bombes) a un rayon plus petit (mouille()), et un
     rideau de pluie cache le fond du terrain. Les éclairs le montrent un instant.
   - Pendant l'éclaircie, tout explose en grand : c'est le moment de frapper.
   - Le sol garde des flaques, et les Rampants s'y traînent à moitié cachés.
   La campagne (campagne.js) le démarre avec les réglages de la mission
   (m.orage) et l'appelle à chaque image ; maj() renvoie 'averse' ou
   'eclaircie' quand le temps change.
   ========================================================================= */
const Orage = (() => {
    let o = null;   // { cfg, averse, t, intensite, sol, eclair, prochainEclair, tonnerreDans, foudreX, son }

    // Positions fixes des flaques (fractions du terrain), et des gouttes (pseudo-hasard stable)
    const FLAQUES = [[0.22, 0.34, 46], [0.41, 0.72, 60], [0.58, 0.28, 38], [0.7, 0.6, 54], [0.86, 0.42, 42], [0.33, 0.9, 40], [0.92, 0.84, 50]];
    const hasard = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

    // Les gouttes : leur point de départ et leur vitesse, et leur trait, dessiné une seule fois puis
    // recopié (tracer 200 traits à chaque image coûte deux fois plus cher à la carte graphique)
    const GOUTTES = Array.from({ length: 220 }, (_, k) => ({ x: hasard(k * 3.1), y: hasard(k), v: 480 + hasard(k + 0.5) * 240 }));
    const TRAIT = document.createElement('canvas');
    TRAIT.width = 15; TRAIT.height = 39;   // (5 x 13, trois fois plus fin)
    {
        const g = TRAIT.getContext('2d');
        g.scale(3, 3);
        g.strokeStyle = '#b8c8d8';
        g.beginPath(); g.moveTo(4, 0.5); g.lineTo(1, 12.5); g.stroke();
    }
    // n gouttes sur une surface L x H, au temps t en secondes (aussi pour la scène d'avant : chapitre3/scenes.js)
    function gouttes(ctx, L, H, t, n) {
        ctx.globalAlpha = 0.55;
        for (const d of GOUTTES.slice(0, n)) {
            const y = (d.y * (H + 40) + t * d.v) % (H + 40) - 20;
            const x = ((d.x * (L + 60) - t * d.v * 0.18) % (L + 60) + L + 60) % (L + 60) - 30;
            ctx.drawImage(TRAIT, x - 4, y - 0.5, 5, 13);
        }
    }

    function demarrer(cfg) {
        o = { cfg, averse: false, t: 0, intensite: 0, sol: 0, eclair: 0, prochainEclair: 1.5, tonnerreDans: -1, foudreX: 0, son: Son.pluie() };
        o.son.force(0);
    }
    function arreter() {
        if (o && o.son) o.son.arreter();
        o = null;
    }
    const actif = () => Boolean(o);

    // Durée de la phase en cours (la première éclaircie est plus courte : on voit vite arriver la pluie)
    const duree = () => (o.averse ? o.cfg.averse : o.cfg.eclaircie * (o.premiere === false ? 1 : o.cfg.premiere));

    function maj(dt) {
        if (!o) return null;
        let change = null;
        o.t += dt;
        if (o.t >= duree()) {
            o.t = 0;
            o.averse = !o.averse;
            if (o.averse) o.premiere = false;
            change = o.averse ? 'averse' : 'eclaircie';
        }
        // La pluie arrive et repart en une ou deux secondes ; le sol sèche lentement
        const vise = o.averse ? 1 : 0;
        o.intensite += Math.sign(vise - o.intensite) * Math.min(Math.abs(vise - o.intensite), dt / 1.6);
        o.sol = Math.max(o.sol - dt / 20, o.intensite);
        o.son.force(o.intensite);
        // Les éclairs, en pleine averse
        o.eclair = Math.max(0, o.eclair - dt / 0.45);
        if (o.intensite > 0.7) {
            o.prochainEclair -= dt;
            if (o.prochainEclair <= 0) {
                const [a, b] = o.cfg.eclairs;
                o.prochainEclair = a + Math.random() * (b - a);
                o.eclair = 1;
                o.foudreX = MONDE.largeur * (0.45 + Math.random() * 0.5);
                o.tonnerreDans = 0.25 + Math.random() * 0.4;
            }
        }
        if (o.tonnerreDans >= 0 && (o.tonnerreDans -= dt) < 0) Son.effet('tonnerre');
        return change;
    }

    // Rayon des explosions : de 1 (au sec) à cfg.mouille (en pleine averse)
    const mouille = () => (o ? 1 - (1 - o.cfg.mouille) * o.intensite : 1);
    const averse = () => Boolean(o && o.averse);

    /* Sous les zombies : le sol mouillé et ses flaques (qui font des ronds sous la pluie) */
    function dessiner_sol(ctx) {
        if (!o || o.sol <= 0.01) return;
        const W = MONDE.largeur, H = MONDE.hauteur, haut = CONFIG.margeHaut, bas = H - CONFIG.margeBas;
        ctx.save();
        ctx.globalAlpha = 0.18 * o.sol;
        ctx.fillStyle = '#2a2018';
        ctx.fillRect(0, 0, W, H);
        FLAQUES.forEach(([fx, fy, l], i) => {
            const x = fx * W, y = haut + fy * (bas - haut + 30);
            ctx.globalAlpha = 0.55 * o.sol;
            ctx.fillStyle = '#4a4636';
            ctx.beginPath(); ctx.ellipse(x, y, l * 0.5 + 3, l * 0.17 + 2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#7c8a94';
            ctx.beginPath(); ctx.ellipse(x, y, l * 0.5, l * 0.17, 0, 0, Math.PI * 2); ctx.fill();
            // Les ronds des gouttes
            if (o.intensite > 0.2) for (let k = 0; k < 2; k++) {
                const a = (etat.temps * 1.3 + hasard(i * 7 + k)) % 1;
                ctx.globalAlpha = o.intensite * 0.6 * (1 - a);
                ctx.strokeStyle = '#c8d6de';
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.ellipse(x + (hasard(i + k * 3) - 0.5) * l * 0.6, y, 2 + a * 9, 1 + a * 3, 0, 0, Math.PI * 2); ctx.stroke();
            }
        });
        ctx.restore();
    }

    /* Par-dessus le jeu : la boue sur les Rampants, la pluie, le rideau qui cache le fond, l'éclair */
    function dessiner(ctx) {
        if (!o) return;
        const W = MONDE.largeur, H = MONDE.hauteur, i = o.intensite, voile = i * (1 - o.eclair);
        ctx.save();
        // Les Rampants se traînent dans la gadoue : on ne voit plus que le haut du corps
        if (o.sol > 0.05) for (const z of zombies) if (z.type === 'rampant') {
            const cx = z.x + z.taille * 0.5, cy = z.y + z.taille * 0.84;
            ctx.globalAlpha = 0.9 * o.sol;
            ctx.fillStyle = '#5c4630';
            ctx.beginPath(); ctx.ellipse(cx, cy, z.taille * 0.54, z.taille * 0.19, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#3a2b1c';
            ctx.beginPath(); ctx.ellipse(cx, cy + 1, z.taille * 0.5, z.taille * 0.15, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#6a5238';
            for (let k = 0; k < 3; k++) { const a = (etat.temps * 2 + k / 3) % 1; ctx.globalAlpha = 0.6 * o.sol * (1 - a); ctx.fillRect(z.x + z.taille * (0.2 + 0.25 * k), z.y + z.taille * 0.82 - a * 8, 3, 3); }
        }
        if (i > 0.01) {
            // Le ciel s'assombrit
            ctx.globalAlpha = 1;
            ctx.fillStyle = 'rgba(18, 24, 40, ' + (0.32 * voile) + ')';
            ctx.fillRect(0, 0, W, H);
            // Le rideau de pluie : il cache de plus en plus en allant vers la droite (d'où ils arrivent)
            const g = ctx.createLinearGradient(W * o.cfg.debutVoile, 0, W, 0);
            g.addColorStop(0, 'rgba(70, 82, 98, 0)');
            g.addColorStop(0.45, 'rgba(70, 82, 98, ' + (o.cfg.voile * 0.75 * voile) + ')');
            g.addColorStop(1, 'rgba(70, 82, 98, ' + (o.cfg.voile * voile) + ')');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H);
            // Les gouttes : des traits penchés par le vent, qui tombent vite
            gouttes(ctx, W, H, etat.temps, Math.round(30 + 190 * i));
        }
        // L'éclair : un trait brisé dans le ciel, et tout le terrain blanchi un instant
        if (o.eclair > 0) {
            if (o.eclair > 0.55) {
                ctx.globalAlpha = 1;
                ctx.strokeStyle = '#f4f8ff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                let x = o.foudreX, y = 0;
                ctx.moveTo(x, y);
                for (let k = 1; k <= 6; k++) { x += (hasard(o.foudreX + k) - 0.5) * 40; y = k * 14; ctx.lineTo(x, y); }
                ctx.stroke();
            }
            ctx.globalAlpha = doux(0.45 * o.eclair * (o.eclair > 0.7 && o.eclair < 0.8 ? 0.4 : 1));   // il vacille
            ctx.fillStyle = '#eef4ff';
            ctx.fillRect(0, 0, W, H);
        }
        ctx.restore();
    }

    return { demarrer, arreter, actif, maj, mouille, averse, gouttes, dessiner_sol, dessiner };
})();

/* La règle de la mission (campagne.js, REGLES_MISSION : une mission avec un champ « orage ») :
   le temps change, Mira le commente sans arrêter le jeu, et l'objectif affiché dit s'il pleut. */
REGLES_MISSION.orage = (() => {
    let M = null, meteo = 0;   // changements de temps déjà passés (pour varier ce que dit Mira)
    return {
        demarrer(contexte) { M = contexte; meteo = 0; Orage.demarrer(M.m.orage[etat.mode]); },
        arreter: () => Orage.arreter(),
        terminer: () => Orage.arreter(),   // la pluie se tait avec la fin (sinon elle tourne sous le débriefing)
        maj(dt) {
            const change = Orage.maj(dt);
            if (change) {
                const r = M.m.orage.repliques[change];
                M.dire('mira', r[Math.floor(meteo / 2) % r.length]);
                meteo++;
                M.hud();
            }
            return false;
        },
        suffixe: () => (Orage.averse() ? ' · 🌧 ' + T('Averse') : ' · ☀ ' + T('Éclaircie')),
        dessiner_sol: ctx => Orage.dessiner_sol(ctx),
        dessiner_dessus: ctx => Orage.dessiner(ctx)
    };
})();
