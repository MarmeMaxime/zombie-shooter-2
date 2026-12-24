/* =========================================================================
   L'EFFET DE CHAQUE UPPERCUT, quand il porte (la boxe : boxe_a_deux.js)
   Brutus fait trembler le sol, le Soldat trace un éclair, Mira une explosion, Lassie une gerbe
   d'étincelles. Certaines tenues ont leurs propres couleurs.
   ========================================================================= */
const ECART_BOXE = 50;                     // de chaque boxeur au milieu du ring
const cote_boxe = i => (i ? 1 : -1);       // (le premier est à gauche)
const visage_boxe = i => MONDE.largeur / 2 + cote_boxe(i) * (ECART_BOXE - 6);   // où est sa tête

function ovale(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2); ctx.fill(); }
function ligne(ctx, points, epaisseur) {
    ctx.lineWidth = epaisseur;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.stroke();
}
function miroir(ctx) { ctx.translate(MONDE.largeur, 0); ctx.scale(-1, 1); }

const UppercutsBoxe = (() => {
    const SOL = RING_SOL, ECART = ECART_BOXE, visage = visage_boxe, cote = cote_boxe;
    let id_tenue = null;
    let choc = 0, cogneur = 0, tenue = null;   // ce qu'il reste de l'effet (de 0,5 s à 0) ; de quel côté est celui qui a cogné, et sa tenue

    // Un hasard qui redonne les mêmes tirages pour la même graine (une forme qui tient plusieurs images)
    function hasard(graine) {
        return () => {
            graine = graine + 0x6D2B79F5 | 0;
            let a = Math.imul(graine ^ graine >>> 15, 1 | graine);
            a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a;
            return ((a ^ a >>> 14) >>> 0) / 4294967296;
        };
    }
    const vacille = () => hasard(Math.floor(choc * 25) * 31 + 7);   // une nouvelle forme 25 fois par seconde
    const point = hauteur => [visage(1 - cogneur) - cote(1 - cogneur) * 10, SOL - hauteur];   // au bout du poing
    const UPPERCUTS = {
        // Brutus : le sol en tremble (dessiné sous les boxeurs)
        brute(ctx) {
            const r = (0.5 - choc) * 420;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
            ctx.globalAlpha = doux(choc * 1.6);
            for (let k = 0; k < 2; k++) {
                ctx.beginPath();
                ctx.ellipse(MONDE.largeur / 2, SOL + 2, Math.max(4, r - k * 34), Math.max(1, (r - k * 34) * 0.16), 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        },
        // Le Soldat : un éclair de la couleur de ses yeux, sur le chemin de son poing (le halo, le trait, le cœur)
        soldat(ctx) {
            if (cogneur) miroir(ctx);
            const TEINTES = {
                soldat_neige: ['#1e8cff', '#3cf0ff', '#f0ffff'], soldat_prototype: ['#1e8cff', '#3cf0ff', '#f0ffff'],
                soldat_cyber: ['#c0106a', '#ff2e88', '#ffe0f0'], soldat_apparat: ['#e8c24a', '#fff0a0', '#ffffff']
            };
            const teintes = TEINTES[id_tenue] || ['#fa6a0a', '#f9a31b', '#fff2c8'], r = vacille(), x0 = MONDE.largeur / 2 - ECART;
            for (let brin = 0; brin < 3; brin++) {
                const points = Array.from({ length: 10 }, (_, k) => {   // du bas de sa hanche jusqu'au-dessus de sa tête
                    const u = k / 9, ecart = k ? 7 + brin * 5 : 0;
                    return [x0 + 22 + 44 * Math.sin(Math.PI * Math.min(1, u * 0.85)) + (r() - 0.5) * ecart, SOL - 66 - 128 * (1 - Math.cos(Math.PI * u)) / 2 + (r() - 0.5) * ecart];
                });
                teintes.forEach((couleur, passe) => {
                    ctx.globalAlpha = doux(Math.min(1, choc * 2.6) * (brin ? 0.55 : 1)) * (passe ? 1 : 0.35);
                    ctx.strokeStyle = couleur;
                    ligne(ctx, points, [9, 4, 1.6][passe] * (brin ? 0.6 : 1));
                });
            }
        },
        // Mira : une petite explosion au bout du poing, aux couleurs de ses grenades
        grenadier(ctx) {
            const q = 1 - choc / 0.5, [x, y] = point(142), r = hasard(7);
            if (tenue?.unique === 'teto') {   // Kasane Teto : un bouquet de paillettes, comme ses grenades
                ctx.globalAlpha = doux(Math.max(0, 0.6 * (1 - q * 2.5))); ctx.fillStyle = '#ff9ad5'; ovale(ctx, x, y, 20 + 40 * q, 20 + 40 * q);
                ctx.globalAlpha = 1 - q * q;
                for (let k = 0; k < 26; k++) {
                    const a = r() * 2 * Math.PI, loin = (34 + 62 * r()) * (1 - (1 - q) * (1 - q)), c = 3 + 2.5 * Math.abs(Math.sin(q * 9 + k));
                    const px = x + Math.cos(a) * loin, py = y + Math.sin(a) * loin - 12 * q + 34 * q * q;
                    ctx.fillStyle = PAILLETTES[k % PAILLETTES.length];
                    ctx.fillRect(px - c, py - 1, c * 2, 2); ctx.fillRect(px - 1, py - c, 2, c * 2);
                }
                return;
            }
            ctx.globalAlpha = 0.55 * (1 - q);
            for (let k = 0; k < 7; k++) {   // la fumée monte et s'élargit
                const a = r() * 2 * Math.PI, loin = 14 + 30 * q, l = 7 + 9 * q;
                ctx.fillStyle = k % 2 ? '#6a645c' : '#4a4640';
                ovale(ctx, x + Math.cos(a) * loin, y + Math.sin(a) * loin * 0.8 - 22 * q, l, l);
            }
            const r1 = 40 * (0.45 + 0.55 * Math.min(1, q * 2.5)), feu = Math.max(0, 1 - q * 1.6);
            ctx.globalAlpha = doux(feu);
            for (const [couleur, l] of [['#ff7a1a', r1], ['#ffb040', r1 * 0.72 * feu], ['#ffe14d', r1 * 0.45 * feu]]) { ctx.fillStyle = couleur; ovale(ctx, x, y, l, l); }
            ctx.globalAlpha = 1 - q * q;
            for (let k = 0; k < 14; k++) {   // les éclats
                const a = k * Math.PI / 7 + r() * 0.4, loin = 24 + (40 + 45 * r()) * q, c = 5 * (1 - q) + 1;
                ctx.fillStyle = k % 3 ? '#ff7a1a' : '#ffe14d';
                ctx.fillRect(x + Math.cos(a) * loin - c / 2, y + Math.sin(a) * loin + 50 * q * q - c / 2, c, c);
            }
        },
        // Lassie : une gerbe d'étincelles, du même bleu que sa foudre ; dorées et en étoiles pour la Renarde céleste
        lassie(ctx) {
            const q = 1 - choc / 0.5, [x, y] = point(136), celeste = tenue?.unique === 'celeste', r = vacille(), s = hasard(11);
            if (q < 0.55) for (let k = 0; k < 7; k++) {
                const a = k * 2 * Math.PI / 7 + r() * 0.7, loin = 30 + 26 * r();
                const points = Array.from({ length: 5 }, (_, i) => { const d = 6 + loin * i / 4, b = a + (i ? (r() - 0.5) * 0.7 : 0); return [x + Math.cos(b) * d, y + Math.sin(b) * d]; });
                for (const [couleur, l, force] of [['#2ab8ff', 7, 0.35], ['#5ae6ff', 3, 1], ['#ffffff', 1.2, 1]]) {
                    ctx.globalAlpha = doux(1 - q / 0.55) * force;
                    ctx.strokeStyle = couleur;
                    ligne(ctx, points, l);
                }
            }
            ctx.globalAlpha = doux(Math.max(0, 1 - q * 3)); ctx.fillStyle = '#d8fbff'; ovale(ctx, x, y, 14 + 20 * q, 14 + 20 * q);
            for (let k = 0; k < 24; k++) {   // les étincelles sautent, puis retombent
                const a = s() * 2 * Math.PI, v = 50 + 85 * s(), px = x + Math.cos(a) * v * q, py = y + Math.sin(a) * v * q - 26 * q + 95 * q * q, c = 2.5 + 3 * (1 - q);
                const doree = celeste && k % 2 === 0;
                ctx.globalAlpha = (1 - q * q) * (0.6 + 0.4 * Math.sin(q * 40 + k * 2));
                ctx.fillStyle = ctx.strokeStyle = doree ? '#ffe14d' : k % 3 ? '#5ae6ff' : '#ffffff';
                if (doree) dessiner_etoile(ctx, px, py, c * 1.8);
                else ligne(ctx, [[px, py], [px - Math.cos(a) * c * 2, py - Math.sin(a) * c * 2]], 2);
            }
        },
        // Le Sergent : un nuage de cigare et une pluie de braises. La fumée reste claire : on voit toujours les deux boxeurs
        sergent(ctx) {
            const q = 1 - choc / 0.5, [x, y] = point(142), r = hasard(5);
            ctx.globalAlpha = 0.55 * (1 - q);
            for (let k = 0; k < 12; k++) {
                const a = r() * 2 * Math.PI, loin = 18 + 50 * q, l = 12 + 15 * q;
                ctx.fillStyle = k % 2 ? '#a8a49c' : '#e6e2da';
                ovale(ctx, x + Math.cos(a) * loin, y + Math.sin(a) * loin * 0.8 - 26 * q, l, l);
            }
            ctx.globalAlpha = doux(Math.max(0, 0.8 * (1 - q * 3))); ctx.fillStyle = '#ff8a2a'; ovale(ctx, x, y, 14 + 26 * q, 14 + 26 * q);
            ctx.globalAlpha = 1 - q * q;
            for (let k = 0; k < 26; k++) {   // elles sautent, puis retombent en s'éteignant
                const a = -Math.PI * r(), v = 45 + 85 * r(), c = 2 + 3 * (1 - q);
                ctx.fillStyle = q > 0.7 ? '#a83a1a' : ['#ffe14d', '#ff8a2a', '#ff4a1a'][k % 3];
                ctx.fillRect(x + Math.cos(a) * v * q - c / 2, y + Math.sin(a) * v * q + 120 * q * q - c / 2, c, c);
            }
        }
    };

    // qui : le perso (une clé d'UPPERCUTS)
    function dessiner(ctx, qui, reste, cote, skin) {
        [choc, cogneur, id_tenue, tenue] = [reste, cote, skin, LOOT.skins[skin]];
        ctx.save();
        UPPERCUTS[qui](ctx);
        ctx.restore();
    }
    return { dessiner };
})();
