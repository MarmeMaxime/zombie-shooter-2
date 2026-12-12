/* =========================================================================
   DÉCOR DE LA PLACE DE LA PRÉFECTURE (chapitre 4, mission 3 : « Dispersez-vous »),
   vu de dessus comme la zone de combat. La dernière émeute s'y est arrêtée net
   le premier soir, et personne n'a rangé.
   - À gauche : le poste électrique de la ville, dans son enclos. Trois armoires
     (les disjoncteurs que Lassie réarme : en haut, en bas, au milieu), deux
     transformateurs, leurs isolateurs, les câbles au sol, un grillage couché.
   - En haut : la préfecture, sa corniche, ses colonnes, son perron, ses drapeaux,
     ses fenêtres condamnées ; devant, la fourgonnette de police au mégaphone.
   - Au milieu : les pavés et leur grande rosace, des barrières renversées, un
     barrage de pneus brûlés, des pavés arrachés (et leur tas), des pancartes, une
     banderole, des boucliers et des casques perdus, des cartouches vides, du
     verre, des tracts partout, des bacs à arbre, des bancs, un kiosque à journaux.
   - En bas : le trottoir, une voiture brûlée, un abribus, des vélos, les toits.
   - Les réverbères, éteints : la mission les rallume (PREFECTURE.reverberes).
   Toujours le même (hasard à graine) ; recalculé si la taille change.
   ========================================================================= */
const PREFECTURE = {
    // Les armoires des disjoncteurs (leur coin) : en haut, en bas, au milieu
    armoires: [{ x: 6, y: 30, l: 30, h: 44 }, { x: 6, y: 326, l: 30, h: 44 }, { x: 6, y: 178, l: 30, h: 44 }],
    // Les réverbères (part de la largeur, hauteur) : deux par disjoncteur, puis les derniers à la fin
    reverberes: [[0.27, 74], [0.46, 342], [0.2, 342], [0.6, 74], [0.4, 74], [0.74, 342], [0.95, 74], [0.92, 342]],
    fourgon: { f: 0.79, y: 74 }   // la fourgonnette de police (son milieu) : le mégaphone est sur son toit
};

const decor_prefecture = (() => {
    function construire(W, H) {
        const { c, g, r, rect, choix, ombre, rond, trait, tourne } = toile_decor(W, H, 1789);
        const PLACE_H = 56, PLACE_B = 350, TOIT_B = 382, ENCLOS = 48;

        /* ---------- Les pavés : rangs décalés, teintes mêlées, joints moussus ---------- */
        rect(0, 0, W, H, '#77726a');
        for (let y = PLACE_H, rang = 0; y < PLACE_B; y += 8, rang++) for (let x = -(rang % 2) * 6; x < W; x += 12) {
            const teinte = choix(['#918b80', '#8a8479', '#989287', '#857f75', '#9c968b', '#8e887d']);
            rect(x, y, 11, 7, teinte);
            rect(x, y, 11, 1, '#a8a296');
            rect(x, y + 6, 11, 1, '#6e695f');
            if (r() < 0.06) rect(x + r() * 8, y + r() * 5, 2, 2, '#a49e92');
            if (r() < 0.05) rect(x - 1, y + 7, 4 + r() * 6, 1, '#5e6e46');       // la mousse des joints
        }
        // Deux bandes de dalles claires qui traversent la place
        for (const y of [PLACE_H + 34, PLACE_B - 44]) {
            rect(ENCLOS, y, W, 10, '#b4aea2'); rect(ENCLOS, y, W, 1, '#cac4b8'); rect(ENCLOS, y + 9, W, 1, '#7c766c');
            for (let x = ENCLOS; x < W; x += 24) rect(x, y, 1, 10, '#8e887c');
        }
        /* La grande rosace de pierre, au milieu de la place */
        const RX = Math.round(W * 0.54), RY = 206;
        for (const [rayon, couleur] of [[66, '#6a645a'], [64, '#b8b0a2'], [56, '#6a645a'], [55, '#a39b8d'], [32, '#6a645a'], [31, '#c0b8aa'], [13, '#6a645a'], [12, '#8a4438']]) rond(RX, RY, rayon, rayon * 0.82, couleur);
        for (let k = 0; k < 16; k++) {
            const a = k * Math.PI / 8, b = a + Math.PI / 16;
            g.fillStyle = k % 2 ? '#8a4438' : '#5c6470';
            g.beginPath(); g.moveTo(RX + Math.cos(a) * 33, RY + Math.sin(a) * 27); g.lineTo(RX + Math.cos(b) * 54, RY + Math.sin(b) * 44); g.lineTo(RX + Math.cos(a + Math.PI / 8) * 33, RY + Math.sin(a + Math.PI / 8) * 27); g.fill();
        }
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; trait([[RX + Math.cos(a) * 13, RY + Math.sin(a) * 11], [RX + Math.cos(a) * 31, RY + Math.sin(a) * 25]], '#8a8274'); }
        rond(RX, RY, 5, 4, '#d8b860'); rond(RX - 1, RY - 1, 2, 1.5, '#f0dc98');
        for (let i = 0; i < 160; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 62; ombre(() => rect(RX + Math.cos(a) * d, RY + Math.sin(a) * d * 0.8, 1 + r() * 3, 1, '#4a453c'), 0.35); }

        /* ---------- L'usure : taches, brûlures, fissures, sang séché ---------- */
        for (let i = 0; i < W / 60; i++) ombre(() => rond(ENCLOS + r() * W, PLACE_H + 12 + r() * 270, 8 + r() * 20, 4 + r() * 9, choix(['#2e2a26', '#4e4a42', '#3a3630'])), 0.22 + r() * 0.2);
        for (let i = 0; i < W / 90; i++) { const x = 80 + r() * (W - 90), y = PLACE_H + 30 + r() * 240; ombre(() => { rond(x, y, 8 + r() * 9, 4 + r() * 4, '#4e1614'); rond(x + 9, y + 3, 3, 2, '#4e1614'); rect(x + 12, y + 2, 10 + r() * 14, 2, '#4e1614'); }, 0.55); }
        for (let i = 0; i < W / 45; i++) { let x = ENCLOS + r() * W, y = PLACE_H + r() * 280; for (let k = 0; k < 16; k++) { rect(x, y, 1, 1, '#46423a'); x += 1; y += Math.round(r() * 2 - 1); } }
        // Les brûlures des cocktails lancés ce soir-là : un noyau noir, des coulures, du verre
        for (const [f, y] of [[0.3, 258], [0.48, 118], [0.66, 300], [0.86, 214]]) {
            const x = W * f;
            for (let k = 5; k > 0; k--) ombre(() => rond(x, y, k * 6, k * 3.4, '#14100e'), 0.2);
            for (let k = 0; k < 9; k++) { const a = r() * 6.3; trait([[x, y], [x + Math.cos(a) * (20 + r() * 16), y + Math.sin(a) * (10 + r() * 9)]], 'rgba(20, 16, 14, 0.4)', 2); }
            for (let k = 0; k < 12; k++) rect(x + (r() - 0.5) * 34, y + (r() - 0.5) * 18, 1 + r() * 2, 1, choix(['#a8d0b0', '#d8f0e0', '#6a9a78']));
        }

        /* ---------- La préfecture : toit d'ardoise, corniche, colonnes, perron ---------- */
        rect(0, 0, W, 24, '#414852');
        for (let y = 0, k = 0; y < 22; y += 4, k++) for (let x = (k % 2) * -4; x < W; x += 8) { rect(x, y, 7, 3, choix(['#4c5460', '#464e5a', '#535b68', '#3e4650'])); rect(x, y + 3, 7, 1, '#2c323a'); }
        rect(0, 20, W, 3, '#2a2f36');
        for (let x = 30; x < W; x += 86) {   // les lucarnes et les cheminées
            rect(x, 4, 18, 14, '#b4aa98'); rect(x, 4, 18, 2, '#d2c8b4'); rect(x + 4, 8, 10, 9, '#20262e'); rect(x + 8, 8, 2, 9, '#b4aa98');
            rect(x + 44, 2, 14, 11, '#7a4a3c'); rect(x + 44, 2, 14, 2, '#9a6450'); rect(x + 47, 5, 3, 5, '#1a1614'); rect(x + 52, 5, 3, 5, '#1a1614');
        }
        rect(0, 23, W, 4, '#d4cbb8'); rect(0, 26, W, 1, '#9a917e');
        rect(0, 27, W, 21, '#b6ab96');                                             // la façade, en raccourci
        for (let x = 0; x < W; x += 30) {
            rect(x, 27, 6, 21, '#d8cfbc'); rect(x + 5, 27, 1, 21, '#8e8472'); rect(x - 1, 27, 8, 2, '#e6decc'); rect(x - 1, 46, 8, 2, '#e6decc');
            rect(x + 11, 30, 13, 15, '#8e8472'); rect(x + 12, 31, 11, 14, '#1c2229');
            if (r() < 0.65) { tourne(x + 17, 38, (r() - 0.5) * 0.5, () => { rect(-8, -2, 16, 4, '#8a6238'); rect(-8, -2, 16, 1, '#a87c4c'); rect(-7, 0, 1, 1, '#2a2a2a'); rect(6, 0, 1, 1, '#2a2a2a'); }); }
            else { trait([[x + 13, 32], [x + 18, 38], [x + 15, 44]], '#7a8c9a'); trait([[x + 18, 38], [x + 22, 34]], '#7a8c9a'); }   // un carreau étoilé
        }
        rect(0, 48, W, 2, '#8e8472');
        ombre(() => rect(0, 50, W, 10, '#1a1816'), 0.35);
        // Le perron et la grande porte, barricadée avec les meubles des bureaux
        const XP = Math.round(W * 0.54);
        for (let k = 0; k < 5; k++) { rect(XP - 50 - k * 4, 46 + k * 5, 100 + k * 8, 5, ['#cfc6b4', '#c4bba8', '#b9b09d', '#aea592', '#a39a88'][k]); rect(XP - 50 - k * 4, 50 + k * 5, 100 + k * 8, 1, '#7e7666'); }
        rect(XP - 18, 25, 36, 23, '#e0d7c4'); rect(XP - 14, 28, 28, 20, '#3a2618'); rect(XP - 1, 28, 2, 20, '#20140c');
        for (const x of [XP - 11, XP + 3]) { rect(x, 31, 8, 6, '#4e3422'); rect(x, 40, 8, 6, '#4e3422'); }
        tourne(XP - 4, 44, 0.12, () => { rect(-16, -5, 26, 9, '#7a5a3a'); rect(-16, -5, 26, 2, '#9a7850'); rect(-12, -1, 6, 3, '#5a4028'); rect(0, -1, 6, 3, '#5a4028'); });
        tourne(XP + 11, 45, -0.5, () => { rect(-5, -5, 10, 10, '#4a5460'); rect(-5, -5, 10, 2, '#6a7480'); rect(-1, -1, 3, 1, '#c8ccd0'); });
        rect(XP - 30, 20, 60, 7, '#e8e0ce'); rect(XP - 30, 26, 60, 1, '#9a917e');
        for (let k = 0; k < 10; k++) rect(XP - 25 + k * 5 + (k % 2), 22, 3, 3, '#6a6252');   // l'inscription, illisible
        for (const [x, ...bandes] of [[XP - 38, '#2c4c8c', '#e4e0d4', '#b83a34'], [XP + 30, '#2c4c8c', '#e4e0d4', '#b83a34']]) {
            rect(x, 18, 2, 22, '#4a4a4e'); rect(x - 1, 16, 4, 3, '#d8b860');
            bandes.forEach((b, k) => rect(x + 2 + k * 4, 20 + k, 4, 12 - k * 2 + (k === 2 ? 2 : 0), b));   // un drapeau en loques
        }

        /* ---------- Le trottoir du bas, la rue, les toits ---------- */
        rect(0, PLACE_B, W, 3, '#cbc5b9'); rect(0, PLACE_B + 3, W, 1, '#55504a');
        rect(0, PLACE_B + 4, W, TOIT_B - PLACE_B - 4, '#474850');
        for (let i = 0; i < W * 0.9; i++) rect(r() * W, PLACE_B + 4 + r() * 27, 1, 1, choix(['#54555d', '#3c3d44', '#5e5f66']));
        for (let x = 10; x < W; x += 40) rect(x, PLACE_B + 17, 20, 2, '#c8c8c0');
        for (let x = 0; x < W;) {
            const l = 70 + r() * 90, t = choix(['#6e5a4c', '#5a5e68', '#74564a', '#66625a']);
            rect(x, TOIT_B, l, H - TOIT_B, t); rect(x, TOIT_B, l, 2, '#b0a898'); rect(x, TOIT_B, 2, H, '#2e2a28');
            rect(x + 14, TOIT_B + 6, 16, 10, '#a8acb0'); rect(x + 16, TOIT_B + 8, 9, 6, '#5a5e62'); rect(x + l - 24, TOIT_B + 5, 9, 9, '#26262a');
            x += l;
        }

        /* ---------- Les objets ---------- */
        const barriere = (x, y, a) => tourne(x, y, a, () => {
            ombre(() => rect(-22, -5, 46, 14, '#14120f'));
            rect(-24, -7, 48, 2, '#c4c8cc'); rect(-24, 5, 48, 2, '#8e9296'); rect(-24, -7, 2, 14, '#a8acb0'); rect(22, -7, 2, 14, '#a8acb0');
            for (let k = -19; k < 22; k += 5) rect(k, -5, 1, 10, '#b0b4b8');
            rect(-8, -3, 16, 6, '#2c4c8c'); rect(-6, -1, 12, 1, '#e8e8ec');
        });
        const pneu = (x, y, n = 8) => { ombre(() => rond(x + 2, y + 3, n + 1, n * 0.8, '#0c0a08')); rond(x, y, n, n * 0.8, '#1c1a1a'); rond(x, y, n - 1.5, n * 0.65, '#2c2a2a'); rond(x, y, n * 0.45, n * 0.35, '#100e0e'); for (let k = 0; k < 8; k++) { const a = k * 0.785; rect(x + Math.cos(a) * (n - 1), y + Math.sin(a) * (n - 1) * 0.8, 1, 1, '#4a4644'); } };
        const paves = (x, y, n) => { for (let k = 0; k < n; k++) { const px = x + (r() - 0.5) * n * 2.2, py = y + (r() - 0.5) * n; ombre(() => rect(px + 1, py + 2, 7, 5, '#14120f')); rect(px, py, 7, 5, choix(['#a29c90', '#8c867a', '#b0aa9e'])); rect(px, py, 7, 1, '#c4beb2'); rect(px, py + 4, 7, 1, '#645f56'); } };
        const pancarte = (x, y, a, fond, encre, motif) => tourne(x, y, a, () => {
            ombre(() => rect(-13, -7, 30, 20, '#14120f'));
            rect(-1, 6, 3, 24, '#8a6a42'); rect(-1, 6, 1, 24, '#a8865a');
            rect(-15, -10, 30, 18, fond); rect(-15, -10, 30, 1, '#ffffff'); rect(-15, 7, 30, 1, '#8a857a');
            motif === 'eclair' ? (g.fillStyle = encre, g.beginPath(), g.moveTo(2, -8), g.lineTo(-6, 0), g.lineTo(-1, 0), g.lineTo(-3, 6), g.lineTo(6, -2), g.lineTo(1, -2), g.fill())
                : motif === '?' ? (rect(-3, -7, 7, 2, encre), rect(3, -6, 2, 4, encre), rect(-1, -2, 4, 2, encre), rect(-1, 0, 2, 2, encre), rect(-1, 4, 2, 2, encre))
                    : (rect(-11, -6, 19, 2, encre), rect(-11, -2, 22, 2, encre), rect(-11, 2, 12, 2, encre));
        });
        const bouclier = (x, y, a) => tourne(x, y, a, () => { ombre(() => rect(-8, -14, 20, 34, '#14120f')); rect(-10, -17, 20, 34, '#5a6c7c'); rect(-9, -16, 18, 32, '#8ea2b2'); rect(-7, -14, 5, 16, '#b8cad6'); rect(-8, 4, 16, 6, '#22304c'); rect(-6, 6, 11, 2, '#d8dce0'); trait([[4, -15], [0, -6], [6, 0], [1, 14]], '#4a5a68'); });
        const casque = (x, y) => { ombre(() => rond(x + 2, y + 3, 7, 5, '#14120f')); rond(x, y, 7, 6, '#1e2638'); rond(x - 2, y - 2, 3, 2, '#4a5674'); rect(x - 6, y + 2, 11, 2, '#9ab0c0'); };
        const bac = (x, y) => { ombre(() => rect(x - 13, y - 10, 34, 32, '#14120f')); rect(x - 16, y - 15, 32, 30, '#7c766a'); rect(x - 16, y - 15, 32, 2, '#a09a8c'); rect(x - 13, y - 12, 26, 24, '#3a2c20'); for (let k = 0; k < 26; k++) trait([[x, y], [x + Math.cos(k * 1.7) * (8 + r() * 15), y + Math.sin(k * 1.7) * (7 + r() * 13)]], choix(['#4a3826', '#5e4a32', '#382a1c'])); for (let k = 0; k < 18; k++) rect(x + (r() - 0.5) * 34, y + (r() - 0.5) * 30, 2, 2, choix(['#8a6a30', '#6a5a2a', '#a07c3a'])); };   // un arbre mort, ses feuilles sèches
        const banc = (x, y, a) => tourne(x, y, a, () => { ombre(() => rect(-19, -3, 42, 14, '#14120f')); for (let k = 0; k < 4; k++) { rect(-21, -7 + k * 4, 42, 3, ['#8a6238', '#7a5630', '#906a40', '#6e4c2a'][k]); rect(-21, -7 + k * 4, 42, 1, '#a88050'); } rect(-17, -8, 2, 17, '#2c2c30'); rect(15, -8, 2, 17, '#2c2c30'); });
        const cartouche = (x, y, a) => tourne(x, y, a, () => { rect(-6, -3, 12, 6, '#2a2e2a'); rect(-5, -2, 10, 4, '#8a9488'); rect(-2, -2, 2, 4, '#6fa040'); });

        // Le barrage des émeutiers : pneus brûlés, planches, tôle, un chariot de supermarché
        const XB = W * 0.37;
        ombre(() => rond(XB, 170, 34, 62, '#14100e'), 0.45);
        for (const [dx, dy, n] of [[-8, 122, 9], [8, 128, 8], [-2, 140, 9], [12, 148, 8], [-10, 156, 9], [2, 196, 9], [-12, 204, 8], [10, 210, 9], [-2, 220, 8]]) pneu(XB + dx, dy, n);
        tourne(XB + 2, 170, 0.5, () => { rect(-20, -4, 40, 7, '#7a5a38'); rect(-20, -4, 40, 1, '#a07c50'); rect(-18, 6, 36, 5, '#5c4228'); rect(-12, -12, 4, 26, '#8a6842'); });
        tourne(XB - 8, 184, -0.3, () => { rect(-14, -9, 28, 17, '#6e7a80'); for (let k = -13; k < 14; k += 4) rect(k, -9, 1, 17, '#8e9aa0'); rect(-4, -2, 9, 6, '#7a4426'); });
        tourne(XB + 24, 190, 0.9, () => { ombre(() => rect(-10, -6, 26, 19, '#14120f')); rect(-13, -9, 26, 18, '#8a8e92'); rect(-11, -7, 22, 14, '#57534c'); for (let k = -11; k < 12; k += 4) rect(k, -8, 1, 16, '#c0c4c8'); for (let k = -6; k < 8; k += 4) rect(-12, k, 24, 1, '#c0c4c8'); rect(12, -9, 3, 18, '#b83a34'); });
        paves(XB + 30, 150, 13); paves(XB - 30, 232, 9);

        // La ligne de police : barrières renversées, boucliers et casques abandonnés, ruban
        const XL = W * 0.7;
        for (const [dx, y, a] of [[0, 112, 1.5], [12, 160, 1.2], [-8, 214, 1.75], [10, 262, 1.4], [-2, 306, 1.9]]) barriere(XL + dx, y, a);
        barriere(W * 0.2, 130, 0.4); barriere(W * 0.46, 318, -0.15);
        bouclier(XL + 34, 138, 0.6); bouclier(XL - 26, 244, -1.1); bouclier(W * 0.9, 284, 1.5);
        casque(XL + 26, 188); casque(XL - 24, 186); casque(W * 0.58, 284); casque(W * 0.88, 148);
        { const p = []; for (let k = 0; k <= 24; k++) p.push([XL + 30 + Math.sin(k * 0.7) * 9, 104 + k * 9]); trait(p, '#d8c030', 3); for (let k = 0; k < p.length - 1; k += 2) trait([p[k], p[k + 1]], '#24221e', 3); }
        const mat = (x, y, a) => tourne(x, y, a, () => { rect(-12, -2, 24, 3, '#1c1c20'); rect(-12, -2, 24, 1, '#3e3e46'); rect(5, -5, 2, 4, '#1c1c20'); });
        mat(XL + 48, 226, 0.4); mat(XL - 34, 154, 2.2); mat(W * 0.62, 252, -0.6);

        // Les pancartes, et la grande banderole piétinée
        pancarte(W * 0.26, 196, -0.4, '#ece6d6', '#b83028', 'eclair'); pancarte(W * 0.45, 276, 0.5, '#d8c898', '#2a2a30', '?');
        pancarte(W * 0.57, 134, 1.2, '#e4e0d8', '#2a2a30', ''); pancarte(W * 0.32, 300, 0.2, '#e8d858', '#2a2a30', ''); pancarte(W * 0.8, 300, -0.9, '#ece6d6', '#b83028', '?');
        tourne(W * 0.25, 104, -0.06, () => {
            ombre(() => rect(-46, -8, 98, 24, '#14120f'));
            g.fillStyle = '#ddd6c4'; g.beginPath(); g.moveTo(-48, -11); g.lineTo(-10, -8); g.lineTo(20, -12); g.lineTo(48, -9); g.lineTo(46, 12); g.lineTo(14, 9); g.lineTo(-20, 13); g.lineTo(-47, 10); g.fill();
            for (const x of [-30, -4, 24]) rect(x, -9, 1, 20, '#b8b09c');
            const lettre = { R: ['11 ', '1 1', '11 ', '1 1', '1 1'], E: ['111', '1  ', '11 ', '1  ', '111'], N: ['111', '1 1', '1 1', '1 1', '1 1'], D: ['11 ', '1 1', '1 1', '1 1', '11 '], Z: ['111', '  1', ' 1 ', '1  ', '111'], L: ['1  ', '1  ', '1  ', '1  ', '111'], A: [' 1 ', '1 1', '111', '1 1', '1 1'], U: ['1 1', '1 1', '1 1', '1 1', '111'], ' ': [] };
            let lx = -43; for (const l of 'RENDEZ LA LU') { (lettre[l] || []).forEach((ligne, j) => [...ligne].forEach((p, i) => p === '1' && rect(lx + i * 2, -5 + j * 2, 2, 2, '#a82c24'))); lx += l === ' ' ? 4 : 8; }
            ombre(() => { rond(20, 4, 8, 4, '#4e1614'); rect(-34, 4, 9, 5, '#3a342c'); rect(-18, 5, 9, 5, '#3a342c'); }, 0.45);   // du sang, des traces de bottes
        });

        // La fourgonnette de police, en travers devant la préfecture, son mégaphone sur le toit
        const F = PREFECTURE.fourgon;
        tourne(W * F.f, F.y, -0.04, () => {
            ombre(() => rect(-52, -18, 112, 46, '#100e0c'), 0.45);
            for (const x of [-40, 26]) { rect(x, -24, 15, 4, '#161618'); rect(x, 20, 15, 4, '#161618'); }
            rect(-56, -21, 112, 42, '#e0e2e4'); rect(-56, -21, 112, 2, '#f8f8fa'); rect(-56, 18, 112, 3, '#a0a4a8');
            rect(-56, -14, 112, 4, '#2c4c8c'); rect(-56, 10, 112, 4, '#2c4c8c');
            rect(-50, -16, 12, 32, '#26303c'); rect(-48, -14, 3, 12, '#5a6c7e'); rect(-58, -17, 3, 8, '#f0e6b0'); rect(-58, 9, 3, 8, '#f0e6b0');   // pare-brise grillagé, phares
            for (let y = -15; y < 16; y += 4) rect(-50, y, 12, 1, '#8a8e92');
            rect(-30, -18, 5, 36, '#3a3e44'); rect(-30, -18, 5, 14, '#2c62c8'); rect(-30, 4, 5, 14, '#c83a34'); rect(-29, -16, 1, 8, '#8ab4f0');   // le gyrophare
            rect(-14, -8, 18, 16, '#c8cacc'); rect(-12, -6, 14, 12, '#4a4e52'); for (let y = -5; y < 6; y += 3) rect(-11, y, 12, 1, '#8a8e92');
            rect(16, -3, 8, 7, '#2a2c30'); g.fillStyle = '#d8d8d4'; g.beginPath(); g.moveTo(18, -3); g.lineTo(18, 4); g.lineTo(6, 10); g.lineTo(6, -9); g.fill(); rond(6, 0.5, 2.5, 9.5, '#8a8a88'); rond(6, 0.5, 1.5, 7, '#2a2a2c');   // le mégaphone
            for (let k = 0; k < 6; k++) rect(30 + k * 4, -4 + (k % 2), 3, 7, '#2c4c8c');
            for (const [x, y] of [[40, -8], [-6, 13], [10, -15]]) { rond(x, y, 4, 3, '#8a8e92'); rond(x, y, 2, 1.5, '#4a4e52'); }   // les bosses des pavés
            ombre(() => rect(36, 10, 18, 9, '#1a1614'), 0.5);
        });
        paves(W * F.f - 74, 100, 7);

        // Le kiosque à journaux, pillé ; ses journaux partout
        { const x = W * 0.13 + 8, y = 84; ombre(() => rect(x + 4, y + 4, 44, 34, '#14120f')); rect(x, y, 44, 34, '#2e5a44'); rect(x, y, 44, 3, '#4a7c62'); rect(x + 3, y + 5, 38, 24, '#234636'); for (let k = 0; k < 5; k++) rect(x + 5 + k * 8, y + 5, 1, 24, '#3a6a52'); rond(x + 22, y + 17, 8, 7, '#3a6a52'); rond(x + 22, y + 17, 4, 3.5, '#d8b860'); rect(x + 2, y + 31, 40, 3, '#16302a'); for (let k = 0; k < 7; k++) tourne(x + r() * 54, y + 38 + r() * 14, r() * 3, () => { rect(-5, -4, 10, 8, '#d4cfc0'); rect(-4, -3, 8, 2, '#4a463e'); rect(-4, 0, 4, 3, '#8a857a'); rect(1, 0, 3, 1, '#8a857a'); }); }
        bac(W * 0.31, 330 - 6); bac(W * 0.66, 92); bac(W * 0.98, 250); bac(W * 0.17, 250);
        banc(W * 0.24, 324, 0.1); banc(W * 0.46, 92, -0.2); banc(W * 0.87, 112, 2.9);
        // Une fontaine à boire, une poubelle renversée et ses déchets
        { const x = W * 0.6, y = 322; ombre(() => rect(x + 2, y + 2, 26, 17, '#14120f')); tourne(x + 12, y + 8, 0.3, () => { rect(-13, -8, 26, 16, '#3a5a3e'); rect(-13, -8, 26, 2, '#56785a'); rect(11, -7, 3, 14, '#141a14'); }); for (let k = 0; k < 18; k++) rect(x + 28 + r() * 26, y + r() * 18, 2 + r() * 3, 2, choix(['#b83a34', '#d8d4c8', '#8a6238', '#4a7aa0', '#c8a030'])); }

        // Dans la rue du bas : une voiture brûlée, un abribus effondré, des vélos
        tourne(W * 0.66, 366, 0.05, () => { ombre(() => rect(-42, -14, 92, 30, '#0c0a08'), 0.6); rect(-44, -15, 88, 28, '#3a302a'); rect(-44, -15, 88, 2, '#5c4636'); rect(-18, -12, 26, 22, '#221c18'); for (let k = 0; k < 30; k++) rect(-42 + r() * 84, -13 + r() * 24, 2 + r() * 5, 1 + r() * 2, choix(['#6e4224', '#241c18', '#8a5430', '#4a3a30'])); rect(-36, 12, 12, 3, '#141214'); rect(24, 12, 12, 3, '#141214'); });
        { const x = W * 0.36, y = 356; ombre(() => rect(x + 3, y + 3, 66, 16, '#0c0a08')); rect(x, y, 66, 15, '#6a8290'); rect(x, y, 66, 2, '#a8bcc8'); for (const k of [0, 21, 43, 64]) rect(x + k, y, 2, 15, '#3a4046'); trait([[x + 24, y + 2], [x + 32, y + 8], [x + 28, y + 14]], '#c0d4e0'); trait([[x + 32, y + 8], [x + 41, y + 5]], '#c0d4e0'); }
        for (const x of [W * 0.82, W * 0.82 + 24]) { for (const d of [0, 17]) { g.strokeStyle = '#1a1a1c'; g.lineWidth = 2; g.beginPath(); g.arc(x + d, 364, 6, 0, 7); g.stroke(); } trait([[x, 364], [x + 7, 357], [x + 14, 358], [x + 8, 364], [x + 7, 357]], '#b83a34', 2); trait([[x + 14, 358], [x + 17, 364]], '#b83a34', 2); }

        // Les cartouches vides de ce soir-là (Lassie en ramassera une), une basket, des tracts par dizaines
        for (let i = 0; i < 9; i++) cartouche(W * (0.3 + r() * 0.6), 110 + r() * 200, r() * 6);
        for (let i = 0; i < 5; i++) tourne(W * (0.25 + r() * 0.7), 110 + r() * 210, r() * 6, () => { rect(-5, -2, 10, 5, choix(['#e4e0d6', '#b83a34', '#2c3a5a'])); rect(-5, 2, 10, 1, '#f4f0e6'); });
        for (let i = 0; i < W / 9; i++) tourne(ENCLOS + r() * (W - ENCLOS), PLACE_H + 14 + r() * 290, r() * 3, () => { rect(-3, -2, 6, 5, choix(['#d8d2c2', '#e8e2d4', '#c4bca8', '#e0d070'])); rect(-2, -1, 4, 1, '#7a7468'); rect(-2, 1, 3, 1, '#9a9486'); });
        for (let i = 0; i < W / 5; i++) rect(ENCLOS + r() * W, PLACE_H + 10 + r() * 290, 1 + r() * 2, 1, choix(['#c0bab0', '#55504a', '#a8c8b8', '#3a3630']));

        /* ---------- Le poste électrique, dans son enclos, tout à gauche ---------- */
        rect(0, 24, ENCLOS, PLACE_B - 20, '#6c6e70');
        for (let i = 0; i < 700; i++) rect(r() * ENCLOS, 24 + r() * 330, 1, 1, choix(['#787a7c', '#606264', '#828486', '#56585a']));
        for (let y = 24; y < 354; y += 40) rect(0, y, ENCLOS, 1, '#55575a');
        for (let y = 22; y < 356; y += 8) { rect(ENCLOS - 3, y, 4, 4, '#e0b828'); rect(ENCLOS - 3, y + 4, 4, 4, '#26241e'); }   // la bande de danger
        // Le grillage couché (la foule l'a renversé)
        tourne(ENCLOS + 9, 138, 1.5, () => { g.globalAlpha = 0.75; for (let k = -26; k < 26; k += 4) { trait([[k, -7], [k + 8, 8]], '#a8acb0'); trait([[k + 8, -7], [k, 8]], '#8a8e92'); } g.globalAlpha = 1; rect(-28, -9, 64, 2, '#c0c4c8'); rect(-28, 8, 64, 2, '#80848a'); });
        // Les câbles qui relient tout
        for (const [x, couleur] of [[40, '#1c1c20'], [42, '#7a2420'], [44, '#1c1c20']]) trait([[x, 70], [x - 1, 120], [x, 180], [x + 1, 260], [x, 330]], couleur, 1.5);
        const transfo = y => {
            ombre(() => rect(4, y + 4, 36, 54, '#14120f'));
            rect(2, y, 34, 52, '#5c7466'); rect(2, y, 34, 2, '#86a092'); rect(2, y + 49, 34, 3, '#34463c');
            for (let k = 0; k < 8; k++) { rect(4, y + 6 + k * 5, 8, 3, '#7c9486'); rect(4, y + 8 + k * 5, 8, 1, '#3c5046'); rect(27, y + 6 + k * 5, 8, 3, '#7c9486'); rect(27, y + 8 + k * 5, 8, 1, '#3c5046'); }
            for (const k of [0, 1, 2]) { const iy = y + 10 + k * 15; rond(19.5, iy, 5, 4.5, '#5a2c1c'); rond(19.5, iy, 3.5, 3, '#a05a38'); rond(19.5, iy, 1.5, 1.2, '#e0c8a0'); trait([[19, iy], [40, iy + 4]], '#1c1c20', 1.5); }
            g.fillStyle = '#f0c828'; g.beginPath(); g.moveTo(8, y + 47); g.lineTo(13, y + 39); g.lineTo(18, y + 47); g.fill(); rect(12.5, y + 41, 1, 3, '#1a1a1a'); rect(12.5, y + 45, 1, 1, '#1a1a1a');
        };
        transfo(100); transfo(246);
        for (const a of PREFECTURE.armoires) {
            ombre(() => rect(a.x + 3, a.y + 4, a.l, a.h, '#14120f'), 0.45);
            rect(a.x, a.y, a.l, a.h, '#b4b8b8'); rect(a.x, a.y, a.l, 2, '#dce0e0'); rect(a.x, a.y + a.h - 3, a.l, 3, '#787c7c'); rect(a.x, a.y, 1, a.h, '#dce0e0');
            rect(a.x + 4, a.y + 5, a.l - 8, 16, '#24282c'); for (let k = 0; k < 4; k++) { rect(a.x + 6 + k * 5, a.y + 8, 3, 10, '#4a5056'); rect(a.x + 6 + k * 5, a.y + 14, 3, 4, '#b83a34'); }   // les manettes, toutes tombées
            rect(a.x + 4, a.y + 24, 12, 8, '#e8e4d4'); rect(a.x + 5, a.y + 26, 8, 1, '#6a6a6a'); rect(a.x + 5, a.y + 28, 6, 1, '#6a6a6a');
            g.fillStyle = '#f0c828'; g.beginPath(); g.moveTo(a.x + 18, a.y + 33); g.lineTo(a.x + 22.5, a.y + 24); g.lineTo(a.x + 27, a.y + 33); g.fill(); rect(a.x + 22, a.y + 27, 1, 3, '#1a1a1a');
            for (let k = 0; k < 4; k++) rect(a.x + 4, a.y + 35 + k * 2, a.l - 8, 1, '#7e8282');
            rect(a.x + a.l, a.y + a.h / 2 - 4, 4, 8, '#8a5a30'); rect(a.x + a.l + 1, a.y + a.h / 2 - 2, 4, 4, '#e0a050');   // la borne de cuivre
        }

        /* ---------- Les réverbères (éteints), en fonte, à deux globes ---------- */
        for (const [f, y] of PREFECTURE.reverberes) {
            const x = Math.round(W * f);
            ombre(() => rond(x + 4, y + 5, 10, 6, '#100e0c'));
            rond(x, y, 7, 6, '#1e2824'); rond(x, y, 5, 4, '#3a4a42'); rond(x - 1, y - 1, 2, 1.5, '#6a7e74');
            rect(x - 12, y - 1, 24, 3, '#26322c'); rect(x - 12, y - 1, 24, 1, '#4a5c52');
            for (const d of [-13, 13]) { rond(x + d, y, 5, 5, '#1e2824'); rond(x + d, y, 4, 4, '#6e746c'); rond(x + d - 1, y - 1, 1.5, 1.5, '#a0a69c'); }
        }
        return c;
    }

    return decor_en_cache(construire);
})();

// Un réverbère rallumé : ses deux globes brillants, et un peu de jaune sur les pavés (le jeu et les scènes)
function allumer_reverbere(c, W, i, force = 1) {
    const [f, y] = PREFECTURE.reverberes[i], x = Math.round(W * f);
    c.save();
    c.globalAlpha = force * 0.22;
    for (const [rayon, couleur] of [[46, '#ffd070'], [26, '#ffe09a']]) { c.fillStyle = couleur; c.beginPath(); c.ellipse(x, y + 8, rayon * 1.2, rayon * 0.8, 0, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = force;
    for (const d of [-13, 13]) { c.fillStyle = '#ffd070'; c.fillRect(x + d - 4, y - 4, 8, 8); c.fillStyle = '#fffbe0'; c.fillRect(x + d - 2, y - 2, 5, 5); }
    c.restore();
}

// Les ondes qui sortent du mégaphone (le jeu et la scène de fin)
function ondes_megaphone(c, W, t, force = 1) {
    c.save();
    c.strokeStyle = '#ffe9a0'; c.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
        const f = (t * 1.2 + k / 3) % 1;
        c.globalAlpha = (1 - f) * force;
        c.beginPath(); c.arc(W * PREFECTURE.fourgon.f + 6, PREFECTURE.fourgon.y, 12 + f * 46, Math.PI * 0.72, Math.PI * 1.28); c.stroke();
    }
    c.restore();
}

// Le portrait du mégaphone (la boîte de dialogue : tutoriel.js) ; [1] : il hurle
const SPRITES_MEGAPHONE = [0, 1].map(hurle => {
    const c = document.createElement('canvas');
    c.width = c.height = 22;
    const g = c.getContext('2d'), rect = (x, y, l, h, couleur) => { g.fillStyle = couleur; g.fillRect(x, y, l, h); };
    rect(0, 0, 22, 22, '#16203a'); rect(0, 18, 22, 4, '#e0e2e4'); rect(0, 18, 22, 1, '#f8f8fa'); rect(0, 20, 22, 1, '#2c4c8c');
    rect(13, 13, 3, 5, '#2a2c30');                                         // le pied, sur le toit de la fourgonnette
    for (let k = 0; k < 9; k++) { const h = 13 - k, y = 10 - (h >> 1); rect(5 + k, y, 1, h, k < 2 ? '#f4f4ee' : '#c8c8c2'); rect(5 + k, y + h - 1, 1, 1, '#7a7a76'); }
    rect(14, 7, 5, 6, '#4a4e56'); rect(14, 7, 5, 1, '#767c86'); rect(18, 9, 1, 2, '#c83a34');
    rect(4, 4, 1, 12, '#8a8a86'); rect(5, 6, 1, 8, '#2a2a2c');
    if (hurle) { rect(2, 7, 1, 6, '#ffe9a0'); rect(0, 5, 1, 10, '#ffe9a0'); }
    return c;
});
