/* =========================================================================
   DÉCOR DE LA SALLE DES FÊTES (chapitre 4, mission 5 : « Second tour »), vue de
   dessus comme la zone de combat. Le Candidat y avait préparé sa soirée de
   victoire ; rien n'a bougé depuis six mois.
   - En haut : le mur tendu de tissu bordeaux, des rideaux, ses affiches, et son
     slogan en lettres de néon.
   - À gauche : l'entrée (la porte à deux battants, le vestiaire, le paillasson).
   - Au milieu : le parquet, le tapis rouge jusqu'à l'estrade, les tables rondes,
     le buffet, la pyramide de coupes, les ballons, les confettis, les tracts, et
     les trois boîtiers électriques (GALA.boitiers).
   - À droite : l'estrade, le pupitre, les enceintes, les drapeaux.
   - En bas : les dossiers des chaises du dernier rang.
   Toujours le même (hasard à graine) ; recalculé si la taille change.
   Le néon allumé est dessiné à part (dessiner_neon_gala), par la règle (gala.js) et la scène.
   ========================================================================= */
const GALA = {
    boitiers: [[0.5, 92], [0.53, 205], [0.46, 318]],   // part de la largeur (coin gauche), hauteur du milieu (devant le Candidat : il arrêterait les tirs)
    slogan: 'RENDEZ LA LUMIERE', pixel: 4,
    neon_x: W => Math.round(W * 0.5 - 134),            // le coin gauche du slogan
    lueurs: [[30, 24], [100, 24], [170, 24], [240, 24]],
    estrade: 132                                       // la largeur de l'estrade, à droite
};

// Son affiche de campagne : la mèche, la mâchoire, le sourire (16 × 22, agrandie « p » fois)
function affiche_candidat(rect, x, y, p, dechiree = false) {
    const b = (dx, dy, l, h, c) => rect(x + dx * p, y + dy * p, l * p, h * p, c);
    b(0, 0, 16, 22, '#e8e4d8'); b(0, 0, 16, 15, '#3a68b8'); b(0, 9, 16, 6, '#2c5296');
    b(3, 3, 10, 9, '#e8b890'); b(4, 12, 8, 1, '#e8b890'); b(2, 1, 11, 3, '#7a4a24'); b(11, 2, 3, 6, '#7a4a24'); b(3, 1, 6, 1, '#b0743c');
    b(5, 6, 1, 1, '#1c1c20'); b(9, 6, 1, 1, '#1c1c20'); b(5, 9, 6, 2, '#ffffff'); b(5, 10, 6, 0.5, '#c8ccd0');
    b(2, 13, 12, 2, '#1e2c50'); b(7, 13, 2, 2, '#f4f0e4'); b(7.5, 13, 1, 2, '#c83038');
    b(1, 16, 14, 2, '#c83038'); b(2, 19, 12, 1, '#2c3c60'); b(4, 20.5, 8, 0.6, '#8a8c90');
    if (dechiree) { b(11, 0, 5, 3, '#5a2430'); b(13, 3, 3, 3, '#5a2430'); b(10, 2, 3, 1, '#d0ccc0'); b(12, 5, 1, 2, '#d0ccc0'); }
}

const decor_gala = (() => {
    const MUR = 62, BAS = 366;

    function construire(W, H) {
        const { c, g, r, rect, choix, ombre, rond, trait, tourne } = toile_decor(W, H, 1965);
        const ecrit = (texte, x, y, couleur, p = 1) => ecrire_pixels(rect, texte, x, y, couleur, p);
        const XE = W - GALA.estrade;

        /* ---------- Le parquet à bâtons rompus, ciré puis piétiné ---------- */
        rect(0, 0, W, H, '#8a5e38');
        for (let y = MUR; y < BAS; y += 12) for (let x = -12, k = 0; x < W; x += 12, k++) {
            rect(x, y, 12, 12, choix(['#96683e', '#8c6038', '#a07046', '#845832', '#915f3a']));
            const pair = (k + Math.floor((y - MUR) / 12)) % 2;
            for (let j = 0; j < 3; j++) {
                if (pair) { rect(x, y + j * 4, 12, 1, '#6e4626'); rect(x, y + j * 4 + 1, 12, 1, 'rgba(255, 224, 170, 0.10)'); }
                else { rect(x + j * 4, y, 1, 12, '#6e4626'); rect(x + j * 4 + 1, y, 1, 12, 'rgba(255, 224, 170, 0.10)'); }
            }
        }
        // Le reflet des lustres
        for (let x = 110; x < W; x += 190) for (const y of [128, 290]) ombre(() => { rond(x, y, 62, 13, '#ffe8b0'); rond(x, y, 38, 6, '#fff6dc'); }, 0.09);
        for (let i = 0; i < W / 60; i++) { let x = r() * W, y = MUR + 8 + r() * 290; for (let k = 0; k < 26; k++) { rect(x, y, 2, 1, 'rgba(60, 34, 16, 0.5)'); x += 2; y += Math.round(r() * 2 - 1); } }

        /* ---------- Le tapis rouge, de l'entrée à l'estrade ---------- */
        const TY = 176, TH = 64;
        ombre(() => rect(0, TY + 4, XE, TH + 2, '#1c0c08'), 0.35);
        rect(0, TY, XE, TH, '#a02430'); rect(0, TY, XE, 4, '#d8a838'); rect(0, TY + TH - 4, XE, 4, '#d8a838'); rect(0, TY + 5, XE, 1, '#c04450'); rect(0, TY + TH - 6, XE, 1, '#701820');
        for (let x = 0; x < XE; x += 6) { rect(x, TY + 1, 3, 2, '#f0cc68'); rect(x, TY + TH - 3, 3, 2, '#f0cc68'); }
        for (let i = 0; i < XE * 1.2; i++) rect(r() * XE, TY + 6 + r() * (TH - 12), 2, 1, choix(['#942030', '#ac2c38', '#8a1c28']));
        for (let i = 0; i < W / 40; i++) ombre(() => rond(60 + r() * (XE - 70), TY + 10 + r() * (TH - 20), 5 + r() * 14, 3 + r() * 5, '#4a1016'), 0.5);
        for (let x = 90; x < XE; x += 17) ombre(() => rect(x, TY + 22 + (x % 3) * 5 + (x % 2) * 12, 7, 3, '#3a0c10'), 0.5);   // des pas

        /* ---------- Le mur : tissu bordeaux, frise, lambris, rideaux ---------- */
        rect(0, 0, W, MUR, '#5a2430');
        for (let x = 0; x < W; x += 12) {
            rect(x, 0, 6, MUR, '#642a36'); rect(x, 0, 1, MUR, '#7a3844');
            if (x % 24 === 0) for (let y = 8; y < 46; y += 12) { rect(x + 8, y, 2, 4, '#8a5a3a'); rect(x + 7, y + 1, 4, 2, '#8a5a3a'); }
        }
        rect(0, 0, W, 5, '#c8a050'); rect(0, 1, W, 1, '#f0d080'); rect(0, 5, W, 2, '#3a1620');
        rect(0, 47, W, MUR - 47, '#4a2c1a'); rect(0, 47, W, 1, '#8a5c38');
        for (let x = 0; x < W; x += 30) { rect(x + 3, 50, 24, 8, '#5a3822'); rect(x + 3, 50, 24, 1, '#7a5030'); rect(x + 3, 57, 24, 1, '#2e1a0e'); }
        rect(0, MUR - 2, W, 2, '#2a1810');
        ombre(() => rect(0, MUR, W, 10, '#140a06'), 0.4);
        // Les fenêtres et leurs lourds rideaux : la nuit, dehors
        const fenetres = [0.235, 0.755].map(f => Math.round(W * f));
        for (const x of fenetres) {
            rect(x - 2, 8, 46, 41, '#c8a050'); rect(x, 10, 42, 37, '#101c30'); for (let k = 0; k < 9; k++) rect(x + r() * 41, 11 + r() * 26, 1, 1, '#c8d8e8');
            rect(x + 4, 36, 12, 11, '#1c2c40'); rect(x + 27, 32, 9, 15, '#1c2c40'); rect(x + 29, 35, 2, 2, '#e8c060');
            rect(x + 20, 10, 2, 37, '#c8a050'); rect(x, 27, 42, 2, '#c8a050');
            for (const [dx, sens] of [[-8, 1], [36, -1]]) {
                for (let k = 0; k < 14; k++) rect(x + dx + k, 7, 1, 43 - (sens > 0 ? Math.max(0, k - 9) * 4 : Math.max(0, 4 - k) * 4), k % 4 < 2 ? '#8a1c2c' : '#6a1420');
                rect(x + dx, 32, 13, 3, '#e0b848');
            }
            rect(x - 10, 5, 62, 4, '#a82838'); for (let k = 0; k < 62; k += 6) rect(x - 10 + k, 9, 3, 2, '#e0b848');
        }
        // Les affiches : lui, lui, et encore lui
        const NX = GALA.neon_x(W);
        for (let x = 92, n = 0; x < XE - 10; x += 24) {
            if ((x > NX - 24 && x < NX + 276) || fenetres.some(f => x > f - 30 && x < f + 56)) continue;
            ombre(() => rect(x + 2, 13, 18, 26, '#1c0a10'));
            affiche_candidat(rect, x, 11 + (n % 3), 1.15, n % 4 === 2);
            n++;
        }
        // Le support du slogan (les tubes éteints ; allumés : dessiner_neon_gala)
        ombre(() => rect(NX - 8, 10, 286, 34, '#0c0608'), 0.5);
        rect(NX - 10, 7, 286, 34, '#1c1a22'); rect(NX - 10, 7, 286, 1, '#4a4654'); rect(NX - 10, 40, 286, 1, '#08070a');
        for (const x of [NX - 7, NX + 271]) for (const y of [10, 36]) rect(x, y, 2, 2, '#8a8690');
        ecrit(GALA.slogan, NX, 15, '#4c4a3c', GALA.pixel);

        /* ---------- L'entrée, à gauche ---------- */
        rect(0, MUR, 22, BAS - MUR, '#4a2c1a'); rect(21, MUR, 1, BAS - MUR, '#8a5c38'); ombre(() => rect(22, MUR, 6, BAS - MUR, '#140a06'), 0.35);
        rect(0, 160, 20, 96, '#c8a050'); rect(0, 163, 18, 90, '#6a3e22'); rect(0, 207, 18, 2, '#2e1a0e');
        for (const y of [168, 212]) { rect(3, y, 12, 36, '#5a3018'); rect(5, y + 3, 8, 14, '#a8c4d0'); rect(5, y + 3, 8, 2, '#e0f0f4'); rect(5, y + 20, 8, 12, '#4a2812'); }
        rect(15, 199, 3, 6, '#f0d080'); rect(15, 211, 3, 6, '#f0d080');
        rect(26, 180, 34, 56, '#5a5040'); rect(27, 181, 32, 54, '#6e634e'); for (let k = 0; k < 60; k++) rect(28 + r() * 30, 182 + r() * 52, 1, 2, '#544a38');
        tourne(43, 208, Math.PI / 2, () => ecrit('BIENVENUE', -18, -2, '#e0d4b0'));
        // Le vestiaire : des manteaux que personne n'est venu reprendre
        rect(22, 70, 40, 5, '#3a2212'); trait([[24, 78], [60, 78]], '#b0b4ba', 2);
        [['#2c3a50', 26], ['#6a2c34', 33], ['#4a4a50', 40], ['#8a7040', 47], ['#2e4a38', 54]].forEach(([t, x], k) => {
            ombre(() => rect(x + 1, 82, 7, 30, '#140a06'));
            rect(x, 80, 7, 28 + (k % 2) * 4, t); rect(x, 80, 1, 28, 'rgba(255, 255, 255, 0.2)'); rect(x + 3, 84, 1, 22, 'rgba(0, 0, 0, 0.35)'); rect(x + 2, 88, 3, 3, '#f0ece0');
        });
        // Le panneau de bienvenue, et le porte-parapluies
        tourne(46, 272, 0.06, () => { ombre(() => rect(-12, -12, 34, 46, '#140a06')); rect(-15, -16, 32, 44, '#c8a050'); rect(-13, -14, 28, 40, '#f4f0e4'); affiche_candidat(rect, -7, -12, 0.95); ecrit('GAGNE', -9, 12, '#c83038'); rect(-9, 19, 19, 1, '#6a6a70'); rect(-9, 22, 14, 1, '#6a6a70'); });
        rond(44, 330, 8, 6, '#3a3e48'); rond(44, 329, 6, 4, '#16181e'); trait([[42, 329], [34, 312]], '#283858', 3); trait([[46, 329], [52, 310]], '#7a2430', 3); trait([[34, 312], [31, 313]], '#c8a050', 2);

        /* ---------- L'estrade ---------- */
        ombre(() => rect(XE - 12, MUR, 14, BAS - MUR, '#140a06'), 0.45);
        rect(XE, MUR, W, BAS - MUR, '#3c2a22');
        for (let y = MUR; y < BAS; y += 11) { rect(XE, y, W, 10, choix(['#4a342a', '#443026', '#503a2e'])); rect(XE, y + 10, W, 1, '#281a14'); for (let k = 0; k < 2; k++) rect(XE + 8 + r() * 120, y + 4, 2, 1, '#2c1e18'); }
        for (let y = MUR, k = 0; y < BAS; y += 8, k++) rect(XE - 8, y, 8, 8, ['#2f5fc0', '#ece8dc', '#c83038'][k % 3]);
        rect(XE - 8, MUR, 1, BAS - MUR, 'rgba(255, 255, 255, 0.4)'); rect(XE - 1, MUR, 2, BAS - MUR, '#d8a838');
        for (let y = 80; y < BAS; y += 30) {                 // la rampe
            rect(XE + 4, y, 8, 12, '#1c1e24'); rect(XE + 4, y + 2, 3, 8, '#fff0b0');
            ombre(() => { g.fillStyle = '#ffe8a0'; g.beginPath(); g.moveTo(XE + 10, y + 2); g.lineTo(XE + 56, y - 8); g.lineTo(XE + 56, y + 20); g.lineTo(XE + 10, y + 10); g.fill(); }, 0.08);
        }
        for (const y of [186, 198, 210, 222]) { rect(XE - 22, y, 15, 10, '#6a4830'); rect(XE - 22, y, 15, 1, '#a87a50'); }   // les marches, au bout du tapis
        // Les enceintes
        for (const y of [82, 300]) {
            const x = XE + 34;
            ombre(() => rect(x + 4, y + 6, 34, 46, '#0c0806'), 0.5); rect(x, y, 34, 44, '#16171c'); rect(x, y, 34, 2, '#4a4e58'); rect(x, y, 2, 44, '#33363e');
            rond(x + 17, y + 11, 6, 5, '#3c4048'); rond(x + 17, y + 11, 3, 2.5, '#0c0d10'); rond(x + 17, y + 29, 12, 11, '#3c4048'); rond(x + 17, y + 29, 9, 8, '#101116'); rond(x + 17, y + 29, 4, 3.5, '#50555f'); rect(x + 27, y + 5, 2, 2, '#50e060');
            trait([[x + 2, y + 44], [x - 10, y + 56], [x + 20, y + 64]], '#101014', 2);
        }
        // Les drapeaux
        for (const y of [132, 262]) {
            const x = XE + 92;
            rond(x, y + 30, 7, 4, '#8a6a28'); rect(x - 1, y - 14, 3, 44, '#d8b050'); rect(x - 2, y - 18, 5, 5, '#f4dc88');
            for (let k = 0; k < 3; k++) { rect(x - 26 + k * 8, y - 12 + k * 2, 9, 24, ['#2f5fc0', '#ece8dc', '#c83038'][k]); rect(x - 26 + k * 8, y - 12 + k * 2, 2, 24, 'rgba(0, 0, 0, 0.18)'); }
        }
        // Le pupitre : le discours, deux micros, un verre d'eau
        {
            const x = XE + 44, y = 178;
            ombre(() => rect(x + 4, y + 6, 40, 62, '#0c0806'), 0.5); rect(x, y, 36, 58, '#6a4428'); rect(x, y, 36, 2, '#a87a50'); rect(x, y, 5, 58, '#2f5fc0'); rect(x + 5, y, 3, 58, '#ece8dc'); rect(x + 8, y, 3, 58, '#c83038');
            tourne(x + 22, y + 28, 0.1, () => { rect(-8, -12, 17, 23, '#f8f4e8'); for (let k = 0; k < 7; k++) rect(-6, -9 + k * 3, 9 + (k * 5) % 5, 1, '#5a5850'); rect(-6, 9, 8, 1, '#c83038'); });
            for (const dy of [12, 44]) { trait([[x + 14, y + dy], [x + 1, y + dy - 2]], '#18191e', 2); rect(x - 5, y + dy - 5, 6, 6, '#a8aeb8'); rect(x - 5, y + dy - 5, 6, 1, '#e8ecf0'); }
            rond(x + 29, y + 50, 4, 4, '#a8d0e0'); rond(x + 29, y + 50, 2.5, 2.5, '#d8f0f8');
        }

        /* ---------- Les objets de la fête ---------- */
        const assiette = (x, y) => { rond(x, y, 5, 4, '#d8dade'); rond(x, y, 3.4, 2.6, '#f4f4f2'); rect(x - 2, y - 1, 3, 2, choix(['#7a8a3a', '#6a4a2a', '#5a6a3a', '#8a5a3a'])); };
        const coupe = (x, y, pleine = true) => { rond(x, y, 2.6, 2.6, '#c8d8dc'); rond(x, y, 1.7, 1.7, pleine ? '#e8c860' : '#9aa8ac'); };
        const chaise = (x, y, a) => tourne(x, y, a, () => { ombre(() => rect(-6, -5, 16, 16, '#140a06')); rect(-8, -8, 15, 15, '#c8a050'); rect(-7, -7, 13, 13, '#9c2634'); rect(-7, -7, 13, 1, '#c04a56'); rect(-10, -8, 3, 15, '#e0bc68'); rect(-10, -8, 1, 15, '#f4dc98'); });
        const table = (x, y) => {
            for (let k = 0; k < 5; k++) { const a = k * 1.256 + r() * 0.5; if (r() < 0.8) chaise(x + Math.cos(a) * 33, y + Math.sin(a) * 23, a + Math.PI + (r() - 0.5) * 0.8); }
            ombre(() => rond(x + 4, y + 7, 27, 19, '#140a06'), 0.4); rond(x, y, 27, 19, '#d4cfc0'); rond(x, y - 1, 25, 17, '#f2eee2');
            for (let k = 0; k < 12; k++) { const a = k * 0.524; rect(x + Math.cos(a) * 25 - 1, y + Math.sin(a) * 17.5, 2, 2, '#bab4a2'); }
            for (let k = 0; k < 5; k++) { const a = k * 1.256 + 0.4; assiette(x + Math.cos(a) * 17, y + Math.sin(a) * 10); coupe(x + Math.cos(a + 0.5) * 12, y + Math.sin(a + 0.5) * 8, k % 2 === 0); }
            rond(x, y - 1, 5, 4, '#b8bec6'); rond(x, y - 1, 3.6, 2.8, '#6a747e'); trait([[x, y - 1], [x + 4, y - 8]], '#2f7a44', 3); rect(x + 3, y - 10, 2, 3, '#e8b830');   // le seau à champagne
            if (r() < 0.6) ombre(() => rond(x + 12, y + 5, 6, 3, '#7a1f22'), 0.7);
        };
        const ballon = (x, y, [t, l]) => { trait([[x, y + 7], [x + 2, y + 13], [x - 1, y + 20]], '#e0dccf'); ombre(() => rond(x + 3, y + 7, 6, 5, '#140a06')); rond(x, y, 6, 7, t); rond(x - 2, y - 3, 2, 2, l); rect(x - 1, y + 7, 2, 1, t); };
        const tract = (x, y) => tourne(x, y, r() * 6, () => { rect(-5, -7, 10, 14, '#f0ece0'); rect(-5, -7, 10, 8, '#3a68b8'); rect(-2, -5, 5, 5, '#e8b890'); rect(-3, -6, 6, 2, '#7a4a24'); rect(-1, -2, 3, 1, '#ffffff'); rect(-4, 3, 8, 1, '#c83038'); });
        const bulletin = (x, y) => tourne(x, y, r() * 6, () => { rect(-3, -2, 7, 5, choix(['#f4f0e4', '#e8e4d4', '#dfe6ec'])); rect(-2, 0, 4, 1, '#8a867c'); });

        for (const [f, y] of [[0.26, 132], [0.395, 118], [0.74, 132], [0.3, 296], [0.6, 300], [0.755, 288]]) if (W * f < XE - 46) table(Math.round(W * f), y);
        // Une table renversée, et sa nappe
        tourne(W * 0.185, 312, 0.5, () => {
            ombre(() => rond(6, 8, 26, 14, '#140a06'), 0.4); rond(0, 0, 25, 12, '#6a4428'); rond(0, -2, 23, 10, '#8a5c38'); rect(-3, -4, 24, 4, '#4a2c1a');
            g.fillStyle = '#e6e1d2'; g.beginPath(); g.moveTo(-24, 2); g.lineTo(-10, 8); g.lineTo(8, 9); g.lineTo(26, 4); g.lineTo(36, 20); g.lineTo(14, 26); g.lineTo(-14, 21); g.lineTo(-34, 18); g.fill();
            trait([[-18, 8], [-22, 18]], '#b8b2a0'); trait([[10, 10], [14, 24]], '#b8b2a0');
        });
        // Le buffet, contre le mur, et la pyramide de coupes que personne n'a touchée
        {
            const x = W * 0.555, y = 76;
            ombre(() => rect(x + 4, y + 6, 124, 24, '#140a06'), 0.4); rect(x, y, 124, 24, '#e8e2d2'); rect(x, y, 124, 2, '#ffffff'); rect(x, y + 20, 124, 4, '#c4bda8');
            for (let k = 0; k < 124; k += 8) rect(x + k, y + 20, 4, 5, ['#2f5fc0', '#f4f0e4', '#c83038'][(k / 8) % 3]);
            for (let k = 0; k < 4; k++) assiette(x + 12 + k * 13, y + 8 + (k % 2) * 4);
            rect(x + 64, y + 4, 22, 12, '#b8bec6'); rect(x + 66, y + 5, 18, 10, '#5a6a3a'); for (let k = 0; k < 6; k++) rect(x + 67 + k * 3, y + 6 + (k % 3) * 3, 2, 2, choix(['#8a9a5a', '#3c4a28', '#a8b070']));   // les petits fours, devenus verts
            for (let j = 0; j < 4; j++) for (let k = 0; k < 4 - j; k++) coupe(x + 96 + k * 6 + j * 3, y + 15 - j * 4);
            for (let k = 0; k < 4; k++) rect(x + 62 + k * 9, y + 1 - (k % 2), 1, 1, '#1a1a1a');          // les mouches
        }
        // La banderole tombée du plafond
        tourne(W * 0.4, 258, -0.04, () => { ombre(() => rect(-58, -4, 124, 20, '#140a06')); rect(-60, -10, 120, 20, '#f0ece0'); rect(-60, -10, 120, 3, '#2f5fc0'); rect(-60, 7, 120, 3, '#c83038'); ecrit('NOTRE ELU', -42, -5, '#26345c', 2); ecrit('!', 32, -5, '#c83038', 2); rect(-46, -10, 1, 20, '#c8c2b0'); rect(44, -10, 1, 20, '#c8c2b0'); trait([[-60, -10], [-74, -22]], '#d8d4c8'); trait([[60, 8], [78, 16], [84, 8]], '#d8d4c8'); });
        // L'urne renversée, et ses bulletins
        tourne(W * 0.675, 152, 0.5, () => { ombre(() => rect(-10, -8, 28, 24, '#140a06')); rect(-14, -12, 27, 22, '#a8c8d4'); rect(-12, -10, 23, 18, '#d0e6ee'); rect(-14, -12, 27, 3, '#5a7a88'); rect(-5, -12, 9, 1, '#16181c'); for (let k = 0; k < 8; k++) rect(-10 + r() * 18, -4 + r() * 10, 5, 3, '#f4f0e4'); });
        for (let k = 0; k < 34; k++) bulletin(W * 0.675 + (r() - 0.4) * 130, 158 + (r() - 0.5) * 60);
        for (let i = 0; i < W / 26; i++) tract(70 + r() * (XE - 90), choix([80, 150, 190, 244, 320]) + r() * 36);
        const COULEURS = [['#3a68b8', '#9cc0f0'], ['#f0ece0', '#ffffff'], ['#c83038', '#f09098']];
        for (const [f, y, t] of [[0.2, 106, 0], [0.222, 120, 1], [0.33, 92, 2], [0.47, 150, 0], [0.49, 162, 1], [0.69, 252, 2], [0.35, 330, 1], [0.365, 320, 0], [0.56, 340, 2], [0.7, 336, 0], [0.16, 260, 2]]) ballon(W * f, y, COULEURS[t]);
        for (let i = 0; i < W; i++) rect(64 + r() * (XE - 70), MUR + 8 + r() * 290, 2, 1, choix(['#3a68b8', '#f4f0e4', '#d84450', '#e8c050']));   // les confettis
        for (let i = 0; i < W / 90; i++) ombre(() => { const x = 120 + r() * (XE - 140), y = 84 + r() * 260; rond(x, y, 8 + r() * 10, 4 + r() * 3, '#5a1512'); for (let k = 0; k < 5; k++) rect(x + 12 + k * 6, y - 2 + (k % 2) * 4, 4, 2, '#5a1512'); }, 0.6);
        // Une chaussure à talon, un chapeau, l'accordéon de l'orchestre, un sac à main
        tourne(W * 0.43, 190, 0.6, () => { rect(-6, -2, 10, 4, '#e8c050'); rect(4, -2, 2, 7, '#a8842c'); });
        { const x = W * 0.56, y = 250; ombre(() => rond(x + 3, y + 3, 11, 7, '#140a06')); rond(x, y, 11, 7, '#26262c'); rond(x, y, 6.5, 4.5, '#8a2430'); rond(x, y - 1, 5.5, 4, '#34343c'); }
        tourne(W * 0.225, 252, -0.3, () => { ombre(() => rect(-14, -7, 36, 22, '#140a06')); rect(-18, -10, 8, 20, '#a02430'); rect(10, -10, 8, 20, '#a02430'); for (let k = 0; k < 10; k++) rect(-10 + k * 2, -9 + (k % 2), 1, 18, k % 2 ? '#f0ece0' : '#2a2a30'); for (let k = 0; k < 5; k++) { rect(12, -8 + k * 3.6, 4, 2, '#f4f0e4'); rect(-16, -8 + k * 3.6, 2, 2, '#f4f0e4'); } });
        tourne(W * 0.645, 222, 0.3, () => { ombre(() => rect(-6, -3, 18, 13, '#140a06')); rect(-8, -5, 16, 11, '#b8873a'); rect(-8, -5, 16, 2, '#e0b468'); trait([[-6, -5], [-2, -12], [4, -12], [7, -5]], '#7a5420', 1.5); rect(-1, -3, 3, 2, '#f4dc88'); });

        /* ---------- Les boîtiers électriques, et leurs câbles ---------- */
        for (const [f, y] of GALA.boitiers) {
            const x = Math.round(f * W), bout = Math.max(x + 130, XE - 4);
            trait([[x + 26, y + 14], [x + 60, y + 22], [x + 120, y + 16], [bout, y + 24]], '#17181c', 3); trait([[x + 26, y + 13], [x + 60, y + 21], [x + 120, y + 15]], '#3c3f48', 1);
            ombre(() => rect(x + 4, y - 14, 28, 40, '#140a06'), 0.45);
            rect(x, y - 20, 26, 40, '#23262c'); rect(x + 1, y - 19, 24, 38, '#5a626c'); rect(x + 1, y - 19, 24, 2, '#98a2ae'); rect(x + 1, y - 19, 2, 38, '#7c8692');
            rect(x + 6, y - 14, 14, 10, '#1a1c20'); rect(x + 10, y - 12, 6, 6, '#50e060');
            rect(x + 5, y, 16, 12, '#f0c830');
            g.fillStyle = '#1a1a1a'; g.beginPath(); g.moveTo(x + 14, y + 1); g.lineTo(x + 9, y + 7); g.lineTo(x + 13, y + 7); g.lineTo(x + 11, y + 11); g.lineTo(x + 17, y + 5); g.lineTo(x + 13, y + 5); g.fill();
            for (const [dx, dy] of [[-1, -21], [23, -21], [-1, 17], [23, 17]]) rect(x + dx, y + dy, 4, 4, '#b8c0ca');
        }

        /* ---------- Le dernier rang, en bas : les dossiers des chaises ---------- */
        ombre(() => rect(0, BAS - 6, W, 8, '#140a06'), 0.35);
        rect(0, BAS, W, H - BAS, '#3a2416');
        for (let x = 4; x < W; x += 34) {
            if (r() < 0.1) { tourne(x + 14, BAS + 18, 0.5, () => { rect(-13, -10, 26, 20, '#c8a050'); rect(-11, -8, 22, 16, '#8a1c2c'); }); continue; }
            rect(x, BAS, 28, 34, '#c8a050'); rect(x, BAS, 28, 2, '#f0d890'); rect(x + 3, BAS + 4, 22, 30, '#9c2634'); rect(x + 3, BAS + 4, 22, 2, '#c04a56');
            for (const [dx, dy] of [[9, 12], [18, 12], [13, 20], [9, 28], [18, 28]]) rect(x + dx, BAS + dy, 2, 2, '#6a1420');
            if (r() < 0.3) { rect(x + 7, BAS + 6, 14, 17, '#f0ece0'); affiche_candidat(rect, x + 8, BAS + 7, 0.7); }
        }
        return c;
    }

    return decor_en_cache(construire);
})();

// Le slogan allumé : deux tons et un halo ; une lettre fatigue de temps en temps
function dessiner_neon_gala(c, W, t) {
    const x0 = GALA.neon_x(W), p = GALA.pixel, rect = (x, y, l, h, couleur) => { c.fillStyle = couleur; c.fillRect(x, y, l, h); };
    c.save();
    const lueur = 0.16 + 0.03 * Math.sin(t * 5);
    c.fillStyle = '#ffd860';
    c.globalAlpha = lueur; c.fillRect(x0 - 14, 8, 296, 32);
    c.globalAlpha = lueur * 0.5; c.fillRect(x0 - 24, 41, 316, 26);
    c.globalAlpha = 1;
    [...GALA.slogan].forEach((l, k) => {
        if (k === 11 && Math.sin(t * 3) + Math.sin(t * 17) > 1.2) return;   // le U de « lumière » saute
        ecrire_pixels(rect, l, x0 + k * 4 * p, 15, '#ffb428', p);
        ecrire_pixels((x, y) => rect(x + 1, y + 1, p - 2, p - 2, '#fff6cc'), l, x0 + k * 4 * p, 15, '', p);
    });
    rect(x0 + 14 * 4 * p + 3, 10, 5, 3, '#ffe898');   // l'accent
    c.restore();
}
