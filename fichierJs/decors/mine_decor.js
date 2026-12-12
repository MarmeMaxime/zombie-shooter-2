/* =========================================================================
   DÉCOR DE LA MINE (chapitre 4, mission 2 : « Au fond du trou »), vu de dessus
   comme la zone de combat : une vieille galerie de mine, sous la route de la
   ligne électrique. Lassie y est tombée quand la charge de Mira a crevé le
   plafond.
   - En haut, contre la paroi : la réserve de courant de la mine (une vieille
     armoire électrique et ses isolateurs), et tout à gauche le puits du
     monte-charge, sa cage et son câble. C'est là qu'il faut se tenir.
   - Au milieu, le trou du plafond : la lumière du jour tombe sur un tas de
     gravats (des morceaux de goudron de la route, avec leur ligne blanche, un
     bout de câble de la ligne électrique qui pend).
   - Partout : les parois de roche et leurs veines de charbon, les étais de
     bois, les poutres du plafond, deux voies ferrées, un wagonnet renversé et
     son charbon répandu, un autre plein de minerai, des caisses d'explosifs,
     des outils abandonnés, des flaques, des lanternes et leur halo. Plus on va
     à droite, vers le fond de la galerie, plus il fait sombre.
   Toujours le même (hasard à graine) ; recalculé si la taille change.
   MINE : où sont la réserve (ses bornes, d'où part l'arc) et la cage du
   monte-charge (où s'allument les voyants de la charge), pour monte_charge.js.
   ========================================================================= */
const MINE = {
    reserve: { x: 124, y: 6, l: 58, h: 46, borne: [153, 56] },   // l'armoire ; la borne d'où part l'arc
    cage: { x: 4, y: 2, l: 42, h: 60 },                           // le puits du monte-charge
    voyants: { x: 48, y: 8, n: 10, pas: 5 },                      // la colonne de voyants, à côté de la cage
    trou: 0.56                                                    // le trou du plafond (part de la largeur)
};

const decor_mine = (() => {
    function construire(W, H) {
        const { c, g, r, rect, choix, ombre, rond } = toile_decor(W, H, 7707);
        const halo = (x, y, rayon, couleur, force) => {
            const d = g.createRadialGradient(x, y, 0, x, y, rayon);
            d.addColorStop(0, couleur.replace('A', force));
            d.addColorStop(1, couleur.replace('A', 0));
            g.fillStyle = d;
            g.fillRect(x - rayon, y - rayon, rayon * 2, rayon * 2);
        };
        const XT = Math.round(W * MINE.trou), YT = 214;   // le trou du plafond, au-dessus des gravats

        /* ---------- Le sol : terre battue, poussière de charbon, gravier ---------- */
        rect(0, 0, W, H, '#463c32');
        for (let i = 0; i < W * 0.05; i++) ombre(() => rond(r() * W, 60 + r() * 310, 20 + r() * 50, 6 + r() * 14, choix(['#3a3129', '#524638', '#2e2822'])), 0.4);
        for (let i = 0; i < W * 7; i++) rect(r() * W, r() * H, 1, 1, choix(['#3e352c', '#544739', '#4c4134', '#352d26', '#5a4c3c']));
        // Le gravier : des petits cailloux, avec leur reflet et leur ombre
        for (let i = 0; i < W * 0.5; i++) {
            const x = r() * W, y = 60 + r() * 315, t = 1 + Math.floor(r() * 3);
            rect(x + 1, y + 1, t, t, '#241e19');
            rect(x, y, t, t, choix(['#6a5c4c', '#7a6a58', '#5e5244']));
            if (t > 1) rect(x, y, 1, 1, '#948270');
        }
        // La poussière de charbon, piétinée le long des voies
        for (let i = 0; i < W * 0.03; i++) ombre(() => rond(r() * W, choix([168, 292]) + (r() - 0.5) * 50, 10 + r() * 30, 3 + r() * 6, '#1c1814'), 0.35);
        // Des traces de pas et de roues de brouette
        g.strokeStyle = 'rgba(30, 24, 20, 0.35)'; g.lineWidth = 2;
        for (let k = 0; k < Math.round(W / 220); k++) {
            const y0 = 90 + r() * 240;
            g.beginPath(); g.moveTo(r() * W, y0); g.bezierCurveTo(r() * W, y0 + (r() - 0.5) * 120, r() * W, y0 + (r() - 0.5) * 120, r() * W, y0 + (r() - 0.5) * 60); g.stroke();
        }
        // Les flaques (l'eau qui suinte de la roche), avec le reflet des lanternes
        for (let i = 0; i < Math.round(W / 140); i++) {
            const x = r() * W, y = 90 + r() * 260, l = 12 + r() * 24;
            rond(x, y, l, l * 0.32, '#1e2a30');
            rond(x - l * 0.2, y - 1, l * 0.6, l * 0.15, '#2c3c44');
            rect(x - l * 0.3, y - 2, l * 0.3, 1, '#7c96a0');
            rect(x + l * 0.2, y + 1, 3, 1, '#5a7480');
        }

        /* ---------- Les deux voies ferrées : traverses (certaines cassées), rails rouillés ---------- */
        for (const yv of [168, 292]) {
            for (let x = -4; x < W; x += 11) {
                if (r() < 0.06) continue;                                   // une traverse manquante
                const decale = Math.round((r() - 0.5) * 2), casse = r() < 0.1;
                rect(x + 1, yv - 9 + decale + 1, 6, 22, '#1e1914');
                rect(x, yv - 9 + decale, 6, casse ? 11 : 22, choix(['#5c4430', '#684c34', '#543e2c', '#70543a']));
                rect(x, yv - 9 + decale, 1, casse ? 11 : 22, '#806048');
                if (casse) rect(x + 1, yv + 5 + decale, 5, 7, '#4e3a28');
                if (r() < 0.5) rect(x + 2, yv - 6 + decale, 2, 2, '#2a2420');   // un clou
            }
            for (const dy of [-5, 5]) {
                rect(0, yv + dy + 1, W, 2, '#1a1612');
                rect(0, yv + dy - 1, W, 2, '#6a6058');
                rect(0, yv + dy - 1, W, 1, '#a09a92');
                for (let x = 0; x < W; x += 3) if (r() < 0.22) rect(x, yv + dy - 1, 2 + r() * 4, 2, choix(['#7a4a2a', '#8a5630', '#6a3e22']));   // la rouille
                for (let x = 30 + r() * 60; x < W; x += 90 + r() * 60) rect(x, yv + dy - 2, 3, 4, '#4a4440');                                     // les éclisses
            }
        }
        // Un aiguillage : la voie du haut lance une branche vers le fond, à droite
        const XA = Math.round(W * 0.78);
        g.strokeStyle = '#6a6058'; g.lineWidth = 2;
        for (const dy of [-5, 5]) { g.beginPath(); g.moveTo(XA, 168 + dy); g.quadraticCurveTo(XA + 60, 168 + dy, XA + 110, 120 + dy); g.stroke(); }
        rect(XA - 4, 150, 4, 8, '#3a3430'); rect(XA - 6, 146, 8, 4, '#c04030');   // le levier de l'aiguillage
        // Les butoirs au bout des voies (à gauche, près de la cage)
        for (const yv of [168, 292]) { rect(2, yv - 10, 10, 20, '#5c4430'); rect(2, yv - 10, 10, 3, '#806048'); rect(4, yv - 6, 6, 3, '#c8a020'); rect(4, yv + 2, 6, 3, '#c8a020'); }

        /* ---------- Les poutres du plafond : des ombres qui barrent la galerie ---------- */
        for (let x = 150 + r() * 40; x < W; x += 150 + r() * 70) ombre(() => rect(x, 0, 12, H, '#120e0a'), 0.18);

        /* ---------- Le wagonnet renversé, et son charbon répandu ---------- */
        const XW = Math.round(W * 0.36);
        for (let i = 0; i < 70; i++) { const a = r() * Math.PI, d = r() * 34; rect(XW + 26 + Math.cos(a) * d * 1.3, 196 + Math.sin(a) * d * 0.7, 2 + r() * 3, 2 + r() * 2, choix(['#121010', '#1c1a1a', '#2a2626'])); }
        for (let i = 0; i < 6; i++) rect(XW + 10 + r() * 40, 196 + r() * 20, 1, 1, '#8a8aa0');   // l'éclat de l'anthracite
        g.save();
        g.translate(XW + 22, 186); g.rotate(0.35);
        ombre(() => rect(-20, -6, 44, 26, '#120e0a'), 0.45);
        rect(-22, -12, 44, 24, '#6a4a30'); rect(-22, -12, 44, 3, '#8a6644'); rect(-22, 9, 44, 3, '#4a3020');
        for (const x of [-16, 6]) { rect(x, -10, 2, 20, '#3a3a3e'); }
        rect(-20, -9, 40, 18, '#7a5a3c');
        for (let k = 0; k < 8; k++) rect(-18 + r() * 34, -8 + r() * 14, 3 + r() * 4, 2, '#5a3a22');   // la rouille du caisson
        rond(-14, 15, 5, 5, '#2a2a2e'); rond(-14, 15, 2, 2, '#6a6a70'); rond(12, 15, 5, 5, '#2a2a2e'); rond(12, 15, 2, 2, '#6a6a70');   // les roues, en l'air
        g.restore();

        /* ---------- Le wagonnet plein de minerai, sur la voie du bas ---------- */
        const XM = Math.round(W * 0.82);
        ombre(() => rect(XM + 4, 282, 48, 24, '#120e0a'), 0.45);
        rect(XM, 278, 48, 24, '#5a5e62'); rect(XM, 278, 48, 2, '#8a8e92'); rect(XM, 300, 48, 2, '#3a3e42');
        for (const x of [XM + 2, XM + 44]) for (const y of [280, 298]) rect(x, y, 2, 2, '#2a2e32');   // les rivets
        for (let i = 0; i < 40; i++) { const x = XM + 4 + r() * 40, y = 281 + r() * 18; rect(x, y, 3 + r() * 3, 2 + r() * 2, choix(['#6a5a4a', '#7a6a58', '#4a3e34', '#5a5048'])); }
        for (let i = 0; i < 9; i++) rect(XM + 5 + r() * 38, 282 + r() * 16, 1, 1, choix(['#e0c060', '#c08040', '#e8e8f0']));   // les éclats de minerai

        /* ---------- Les étais de bois, contre les parois (et leurs lanternes) ---------- */
        const lanternes = [];
        for (let x = 210 + r() * 30; x < W - 20; x += 120 + r() * 50) {
            for (const [y, bas] of [[54, false], [362, true]]) {
                ombre(() => rect(x + 3, y + 3, 12, 12, '#120e0a'), 0.5);
                rect(x, y, 12, 12, '#6e5236'); rect(x, y, 12, 2, '#8e6c48'); rect(x + 4, y + 3, 1, 8, '#5a422a'); rect(x + 8, y + 4, 1, 7, '#5a422a');
                rect(x - 4, bas ? y + 10 : y - 2, 20, 4, '#5c4430');   // la semelle
                if (r() < 0.55) { lanternes.push([x + 6, bas ? y - 6 : y + 16]); }
            }
        }

        /* ---------- Les parois de roche, en haut et en bas : irrégulières, veines de charbon ---------- */
        const paroi = (haut) => {
            const bord = x => (haut ? 52 : 372) + (haut ? 1 : -1) * (Math.sin(x / 23) * 4 + Math.sin(x / 7.3) * 2 + Math.sin(x / 61) * 5);
            for (let x = 0; x < W; x++) {
                const b = Math.round(bord(x));
                if (haut) rect(x, 0, 1, b, '#2a231d'); else rect(x, b, 1, H - b, '#2a231d');
                rect(x, b + (haut ? 0 : -1), 1, 2, '#5e5244');            // l'arête, éclairée
                if (haut) rect(x, b + 2, 1, 3, '#1a1612');                  // l'ombre au pied de la paroi
            }
            // Les blocs de roche taillés à la pioche
            for (let i = 0; i < W * 0.12; i++) {
                const x = r() * W, y = haut ? r() * 44 : 380 + r() * 18, l = 6 + r() * 16, h = 4 + r() * 8;
                rect(x, y, l, h, choix(['#3a3128', '#342c24', '#40362c']));
                rect(x, y, l, 1, '#54483a'); rect(x, y, 1, h, '#4c4134');
                rect(x + l - 1, y + 1, 1, h, '#1e1914');
            }
            // Les veines de charbon et les éclats de quartz, de cuivre
            for (let i = 0; i < W / 60; i++) {
                let x = r() * W, y = haut ? 6 + r() * 36 : 382 + r() * 12;
                for (let k = 0; k < 14; k++) { rect(x, y, 3, 2, '#121010'); x += 2 + r() * 2; y += (r() - 0.5) * 2; }
            }
            for (let i = 0; i < W / 18; i++) rect(r() * W, haut ? r() * 46 : 380 + r() * 18, 1, 1, choix(['#d8d0e0', '#c08040', '#e0c060', '#9ab0c0']));
            // Les marques de pioche
            for (let i = 0; i < W / 30; i++) { const x = r() * W, y = haut ? 10 + r() * 30 : 384 + r() * 10; rect(x, y, 4, 1, '#1a1612'); rect(x + 1, y + 1, 3, 1, '#4a4034'); }
        };
        paroi(true);
        paroi(false);

        /* ---------- Les caisses d'explosifs, les tonneaux, les outils abandonnés ---------- */
        const caisse = (x, y, explosif) => {
            ombre(() => rect(x + 3, y + 3, 20, 16, '#120e0a'), 0.5);
            rect(x, y, 20, 16, '#8a6a42'); rect(x, y, 20, 2, '#a8865a'); rect(x, y + 7, 20, 1, '#6a4e30'); rect(x, y, 1, 16, '#a8865a'); rect(x + 19, y, 1, 16, '#5a4028');
            if (explosif) { rect(x + 4, y + 3, 12, 4, '#c03028'); rect(x + 5, y + 4, 10, 2, '#e8d8c0'); rect(x + 7, y + 4, 1, 2, '#c03028'); rect(x + 10, y + 4, 1, 2, '#c03028'); rect(x + 13, y + 4, 1, 2, '#c03028'); }
        };
        caisse(W * 0.24, 70, true); caisse(W * 0.24 + 22, 74, false); caisse(W * 0.24 + 8, 60, true);
        caisse(W * 0.66, 338, false); caisse(W * 0.66 + 21, 340, true);
        caisse(W * 0.92, 78, false);
        const tonneau = (x, y) => { ombre(() => rond(x + 3, y + 3, 9, 9, '#120e0a'), 0.5); rond(x, y, 9, 9, '#5a4a3a'); rond(x, y, 7, 7, '#6a5844'); rond(x, y, 9, 9, 'rgba(0,0,0,0)'); g.strokeStyle = '#3a3a3e'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.stroke(); rect(x - 2, y - 2, 2, 2, '#8a7860'); };
        tonneau(W * 0.48, 352); tonneau(W * 0.48 + 17, 356); tonneau(W * 0.72, 72);
        // Une pioche, une pelle, un casque perdu, une lampe renversée, une gamelle
        const pioche = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); rect(0, -1, 26, 3, '#6a4a2c'); rect(0, -1, 26, 1, '#8a6a44'); rect(24, -8, 3, 17, '#8a8e94'); rect(24, -8, 1, 17, '#c4c8ce'); g.restore(); };
        pioche(W * 0.15, 108, 0.4); pioche(W * 0.6, 318, -0.9); pioche(W * 0.88, 230, 2.6);
        g.save(); g.translate(W * 0.3, 330); g.rotate(-0.3); rect(0, -1, 22, 3, '#6a4a2c'); rect(22, -5, 10, 11, '#7a7e84'); rect(22, -5, 10, 2, '#a4a8ae'); g.restore();
        const casque = (x, y) => { rond(x + 2, y + 2, 8, 6, 'rgba(18,14,10,0.5)'); rond(x, y, 8, 6, '#d8b020'); rond(x - 2, y - 2, 4, 2.5, '#f0d050'); rect(x - 9, y + 2, 18, 2, '#b08a10'); rect(x - 2, y - 5, 4, 3, '#e8e8d0'); };
        casque(W * 0.44, 110); casque(W * 0.95, 340);
        rect(W * 0.52, 96, 6, 8, '#3a3a3e'); rect(W * 0.52 + 1, 97, 4, 4, '#c8a040'); rect(W * 0.52 - 2, 104, 10, 2, '#2a2a2e');   // une lampe à carbure, éteinte
        rond(W * 0.18, 340, 6, 4, '#8a8e94'); rond(W * 0.18, 339, 4, 2.5, '#5a5e62'); rect(W * 0.18 + 5, 338, 6, 1, '#8a8e94');   // une gamelle
        // Des os ? Non : des manches cassés, des planches, une corde enroulée
        for (let i = 0; i < Math.round(W / 160); i++) { const x = r() * W, y = 90 + r() * 260; g.save(); g.translate(x, y); g.rotate(r() * 3); rect(0, 0, 14 + r() * 14, 3, '#6a5036'); rect(0, 0, 10, 1, '#8a6c4a'); g.restore(); }
        g.strokeStyle = '#a08a60'; g.lineWidth = 1.5;
        for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(W * 0.74, 112, 8 - k * 1.6, 5 - k, 0, 0, Math.PI * 2); g.stroke(); }
        // Le panneau de la galerie, cloué sur un étai
        rect(W * 0.86, 18, 34, 14, '#8a6a42'); rect(W * 0.86, 18, 34, 2, '#a8865a'); rect(W * 0.86 + 2, 32, 2, 8, '#5a4028');
        g.fillStyle = '#2a1e14'; g.font = 'bold 7px monospace'; g.textBaseline = 'top'; g.fillText('GAL.7', W * 0.86 + 6, 22);

        /* ---------- Le puits du monte-charge, sa cage, et le câble vers la réserve ---------- */
        const { x: CX, y: CY, l: CL, h: CH } = MINE.cage;
        rect(CX - 2, CY - 2, CL + 4, CH + 4, '#3a3430');
        rect(CX, CY, CL, CH, '#0c0a08');                                            // le puits, noir
        rect(CX + 3, CY + 3, CL - 6, CH - 6, '#4a4e52');                            // le plancher de la cage
        for (let y = CY + 6; y < CY + CH - 4; y += 5) rect(CX + 4, y, CL - 8, 1, '#3a3e42');
        for (let x = CX + 3; x < CX + CL - 3; x += 6) rect(x, CY + 3, 1, CH - 6, '#8a8e92');   // la grille
        rect(CX + 3, CY + 3, CL - 6, 2, '#a4a8ac'); rect(CX + 3, CY + CH - 5, CL - 6, 2, '#2a2e32');
        rond(CX + CL / 2, CY + CH / 2, 4, 4, '#2a2a2e'); rond(CX + CL / 2, CY + CH / 2, 2, 2, '#c8a020');   // l'attache du câble de levage
        for (const x of [CX - 2, CX + CL]) for (let y = CY; y < CY + CH; y += 8) { rect(x, y, 2, 4, '#c8a020'); rect(x, y + 4, 2, 4, '#1a1612'); }   // les montants rayés
        // Les voyants de la charge (éteints ; monte_charge.js les allume)
        const V = MINE.voyants;
        rect(V.x - 2, V.y - 2, 7, V.n * V.pas + 3, '#2a2622');
        for (let k = 0; k < V.n; k++) rect(V.x, V.y + k * V.pas, 3, 3, '#3a1a14');
        // Le gros câble noir qui court le long de la paroi, de la réserve à la cage
        g.strokeStyle = '#141210'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(MINE.reserve.x, 30); g.bezierCurveTo(100, 44, 80, 20, V.x + 6, 30); g.stroke();
        g.strokeStyle = '#3a3632'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(MINE.reserve.x, 29); g.bezierCurveTo(100, 43, 80, 19, V.x + 6, 29); g.stroke();
        for (const [x, y] of [[104, 38], [74, 26]]) { rect(x - 2, y - 3, 5, 6, '#8a8e92'); rect(x - 1, y - 2, 3, 1, '#c4c8cc'); }   // les colliers

        /* ---------- La réserve de courant : l'armoire électrique de la mine ---------- */
        const { x: RX, y: RY, l: RL, h: RHt } = MINE.reserve;
        ombre(() => rect(RX + 4, RY + 4, RL, RHt, '#0a0806'), 0.55);
        rect(RX, RY, RL, RHt, '#5e6468'); rect(RX, RY, RL, 2, '#8e9498'); rect(RX, RY, 2, RHt, '#7e8488'); rect(RX + RL - 2, RY, 2, RHt, '#3a4044'); rect(RX, RY + RHt - 2, RL, 2, '#3a4044');
        for (let x = RX + 2; x < RX + RL - 2; x += 6) rect(x, RY + 2, 3, 4, '#d8b020');   // la bande jaune et noire
        for (let x = RX + 5; x < RX + RL - 2; x += 6) rect(x, RY + 2, 3, 4, '#1a1a1a');
        rect(RX + RL / 2 - 1, RY + 8, 2, RHt - 12, '#3a4044');                        // les deux portes
        for (const [x, y] of [[RX + 4, RY + 9], [RX + RL - 6, RY + 9], [RX + 4, RY + RHt - 6], [RX + RL - 6, RY + RHt - 6]]) rect(x, y, 2, 2, '#9aa0a4');   // les rivets
        // Le panneau « danger », l'éclair
        rect(RX + 7, RY + 12, 14, 12, '#e8c020'); rect(RX + 7, RY + 12, 14, 1, '#f8e070');
        g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(RX + 15, RY + 13); g.lineTo(RX + 11, RY + 19); g.lineTo(RX + 14, RY + 19); g.lineTo(RX + 12, RY + 23); g.lineTo(RX + 17, RY + 16); g.lineTo(RX + 14, RY + 16); g.closePath(); g.fill();
        // Les cadrans (aiguilles à zéro), les manettes
        for (const x of [RX + 34, RX + 46]) { rond(x, RY + 17, 5, 5, '#e8e4d8'); rond(x, RY + 17, 5, 5, 'rgba(0,0,0,0)'); rect(x - 4, RY + 17, 4, 1, '#c03020'); rect(x - 1, RY + 16, 2, 2, '#1a1a1a'); }
        rect(RX + 32, RY + 28, 4, 10, '#2a2e32'); rect(RX + 31, RY + 27, 6, 3, '#c03020');
        rect(RX + 44, RY + 30, 4, 8, '#2a2e32'); rect(RX + 43, RY + 37, 6, 3, '#202020');
        // La plaque du fabricant, rouillée
        rect(RX + 6, RY + 30, 18, 8, '#8a7a5a'); for (let k = 0; k < 6; k++) rect(RX + 7 + r() * 16, RY + 31 + r() * 6, 2, 1, '#6a4a2a');
        // Les deux isolateurs en céramique et la borne (d'où part l'arc)
        for (const x of [RX + 14, RX + 44]) { rect(x - 3, RY + RHt, 6, 6, '#2a2e32'); for (let k = 0; k < 3; k++) rect(x - 4 + (k % 2), RY + RHt + 1 + k * 2, 8 - 2 * (k % 2), 2, k % 2 ? '#c8c4b8' : '#f0ece0'); }
        const [BX, BY] = MINE.reserve.borne;
        rect(BX - 3, BY - 4, 6, 6, '#b87830'); rect(BX - 2, BY - 3, 4, 2, '#e0a050');

        /* ---------- Le trou du plafond : la lumière du jour sur les gravats de la route ---------- */
        halo(XT, YT, 120, 'rgba(255, 238, 190, A)', 0.32);
        halo(XT, YT, 60, 'rgba(255, 246, 220, A)', 0.25);
        ombre(() => rond(XT + 6, YT + 10, 50, 22, '#120e0a'), 0.3);
        // Le tas : terre, cailloux, et les plaques de goudron (avec un bout de ligne blanche)
        rond(XT, YT + 4, 46, 20, '#6a5a48'); rond(XT - 4, YT, 34, 14, '#7a6a56'); rond(XT - 6, YT - 4, 20, 8, '#8a7a64');
        for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); rect(XT + Math.cos(a) * d * 44, YT + 2 + Math.sin(a) * d * 18, 2 + r() * 5, 2 + r() * 3, choix(['#5a4c3c', '#8a7a66', '#9a8a74', '#4a3e30'])); }
        const plaque = (x, y, a, ligne) => { g.save(); g.translate(x, y); g.rotate(a); ombre(() => rect(2, 2, 20, 12, '#120e0a'), 0.5); rect(0, 0, 20, 12, '#5a5652'); rect(0, 0, 20, 1, '#7a766e'); for (let k = 0; k < 10; k++) rect(r() * 18, r() * 10, 1, 1, '#4a4642'); if (ligne) rect(2, 5, 14, 2, '#d8d4c8'); g.restore(); };
        plaque(XT - 30, YT - 8, -0.4, true); plaque(XT + 8, YT - 14, 0.3, false); plaque(XT + 18, YT + 4, 0.9, true); plaque(XT - 12, YT + 8, -1.2, false);
        // Le bout de câble de la ligne électrique, arraché, qui pend du plafond et traîne sur le tas
        g.strokeStyle = '#1a1816'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(XT + 40, YT - 60); g.quadraticCurveTo(XT + 30, YT - 20, XT + 12, YT - 2); g.quadraticCurveTo(XT, YT + 6, XT - 14, YT + 2); g.stroke();
        rect(XT - 17, YT, 3, 3, '#c08040'); rect(XT - 18, YT - 1, 2, 2, '#e0a050');   // les fils de cuivre à nu
        // Le bord du trou, au plafond (vu d'en dessous : un anneau de lumière, de racines et de terre)
        g.strokeStyle = 'rgba(255, 240, 200, 0.18)'; g.lineWidth = 6;
        g.beginPath(); g.ellipse(XT, YT - 10, 64, 34, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = 'rgba(90, 64, 40, 0.5)'; g.lineWidth = 1;
        for (let k = 0; k < 9; k++) { const a = r() * Math.PI * 2; g.beginPath(); g.moveTo(XT + Math.cos(a) * 64, YT - 10 + Math.sin(a) * 34); g.lineTo(XT + Math.cos(a) * (50 + r() * 8), YT - 10 + Math.sin(a) * (24 + r() * 6)); g.stroke(); }
        // Les poussières dans le rayon de lumière
        for (let i = 0; i < 40; i++) rect(XT + (r() - 0.5) * 100, YT - 60 + r() * 90, 1, 1, 'rgba(255, 250, 230, 0.6)');

        /* ---------- Les lanternes accrochées aux étais, et leur halo ---------- */
        g.globalCompositeOperation = 'lighter';
        for (const [x, y] of lanternes) halo(x, y, 52, 'rgba(255, 170, 70, A)', 0.22);
        halo(MINE.reserve.x + 30, 60, 50, 'rgba(255, 170, 70, A)', 0.18);   // la lampe au-dessus de la réserve
        g.globalCompositeOperation = 'source-over';
        for (const [x, y] of [...lanternes, [MINE.reserve.x + 30, 58]]) {
            rect(x - 1, y - 6, 2, 3, '#2a2622');
            rect(x - 3, y - 3, 6, 7, '#3a3632'); rect(x - 2, y - 2, 4, 5, '#ffcc60'); rect(x - 1, y - 1, 2, 2, '#fff4c0');
            rect(x - 3, y + 4, 6, 1, '#2a2622');
        }

        /* ---------- L'ombre : plus sombre au fond de la galerie (à droite) et le long des parois ---------- */
        const fond = g.createLinearGradient(0, 0, W, 0);
        fond.addColorStop(0, 'rgba(8, 6, 4, 0.05)');
        fond.addColorStop(0.7, 'rgba(8, 6, 4, 0.2)');
        fond.addColorStop(1, 'rgba(8, 6, 4, 0.45)');
        g.fillStyle = fond;
        g.fillRect(0, 0, W, H);
        const parois = g.createLinearGradient(0, 0, 0, H);
        parois.addColorStop(0, 'rgba(8, 6, 4, 0.35)');
        parois.addColorStop(0.2, 'rgba(8, 6, 4, 0)');
        parois.addColorStop(0.85, 'rgba(8, 6, 4, 0)');
        parois.addColorStop(1, 'rgba(8, 6, 4, 0.4)');
        g.fillStyle = parois;
        g.fillRect(0, 0, W, H);
        return c;
    }

    return decor_en_cache(construire);
})();
