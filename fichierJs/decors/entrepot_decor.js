/* =========================================================================
   DÉCOR DE L'ENTREPÔT (chapitre 4, mission 4 : « Retour à l'envoyeur »), vu de
   dessus comme la zone de combat. Tout s'y est arrêté un soir de fête : le pot
   de départ de Raymond.
   - En haut : le mur de briques. La porte du personnel (Brutus y est coincé), un
     pan de mur nu (il finira par y faire un trou), et, juste à côté, le quai de
     chargement, grand ouvert. Puis les rayonnages, pleins jusqu'au plafond.
   - À gauche : le bureau vitré du chef d'équipe, sa porte et sa serrure électrique.
   - Au milieu : trois tapis roulants et leur trappe, le béton peint et ses
     allées, des chariots élévateurs, des palettes éventrées, le buffet de la fête,
     sa banderole, ses ballons, des cartons, des bons de livraison partout.
   - En bas : d'autres rayonnages, vus du dessus.
   Toujours le même (hasard à graine) ; recalculé si la taille change.
   Ce qui bouge est dessiné à part, par la règle (tapis.js) et la scène (scenes.js) :
   dessiner_tapis, dessiner_brutus_coince, dessiner_mur_brutus, dessiner_pile, dessiner_serrure.
   ========================================================================= */
const ENTREPOT = {
    lignes: [52, 170, 288],                                     // la hauteur (y) d'un perso au milieu de chaque tapis
    demi: 26,                                                   // un zombie est sur le tapis à cette distance de la ligne
    fin: CONFIG.joueur.x + CONFIG.joueur.taille + 10,           // là où les tapis s'arrêtent, devant Lassie
    porte: 142, mur: 214, quai: 268, rayons: 374, bureau: 42    // le mur du fond, de gauche à droite (x) ; la largeur du bureau
};

// Une petite écriture en pixels (3 × 5) pour les panneaux (et pour le slogan du Candidat : gala_decor.js)
const LETTRES_PIXELS = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111',
    J: '001001001101010', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', '!': '010010010000010', '-': '000000111000000', ' ': '000000000000000'
};
// « p » : la taille d'un pixel ; rect(x, y, largeur, hauteur, couleur) le pose
function ecrire_pixels(rect, texte, x, y, couleur, p = 1) {
    for (const l of texte) {
        [...(LETTRES_PIXELS[l] || LETTRES_PIXELS[' '])].forEach((b, i) => b === '1' && rect(x + (i % 3) * p, y + Math.floor(i / 3) * p, p, p, couleur));
        x += 4 * p;
    }
}

const decor_entrepot = (() => {
    const MUR = 62, BAS = 366;

    function construire(W, H) {
        const { c, g, r, rect, choix, ombre, rond, trait, tourne } = toile_decor(W, H, 2024);
        const ecrit = (texte, x, y, couleur, p = 1) => ecrire_pixels(rect, texte, x, y, couleur, p);
        const E = ENTREPOT, carton_ = ['#b98e58', '#a87e4a', '#c79c66', '#9c7442'];

        /* ---------- Le sol : de grandes dalles de béton, cirées puis usées ---------- */
        rect(0, 0, W, H, '#6f7378');
        for (let y = MUR; y < BAS; y += 38) for (let x = 0; x < W; x += 64) {
            rect(x, y, 63, 37, choix(['#757a80', '#6d7278', '#7b8086', '#71767b']));
            rect(x, y, 63, 1, '#888d93'); rect(x, y + 37, 64, 1, '#555a5f'); rect(x + 63, y, 1, 38, '#555a5f');
        }
        for (let i = 0; i < W * 3; i++) rect(r() * W, MUR + r() * (BAS - MUR), 1, 1, choix(['#82878d', '#62676c', '#8c9197', '#5a5f64']));
        // Le reflet des néons du plafond sur le béton
        for (let x = 90; x < W; x += 170) for (const y of [146, 264]) ombre(() => { rond(x, y, 52, 9, '#dce8ee'); rond(x, y, 34, 4, '#f4fcff'); }, 0.1);
        // Les allées peintes : lignes jaunes écaillées, flèches, passage des piétons
        for (const y of [132, 184, 250, 302]) for (let x = E.fin - 10; x < W; x += 3) if (r() < 0.9) rect(x, y + (y === 132 || y === 250 ? 0 : -2), 3, 3, choix(['#d8b02c', '#cfa828', '#e0bc40']));
        for (let x = 240; x < W; x += 260) for (const y of [158, 276]) {
            g.fillStyle = 'rgba(232, 234, 228, 0.5)';
            g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y - 9); g.lineTo(x + 14, y - 3); g.lineTo(x + 36, y - 3); g.lineTo(x + 36, y + 3); g.lineTo(x + 14, y + 3); g.lineTo(x + 14, y + 9); g.fill();
        }
        for (let k = 0; k < 8; k++) ombre(() => rect(W * 0.5 + k * 9, 134, 5, 48, '#e8eae4'), 0.4);
        // Les grandes lettres des zones, au pochoir
        [['A1', 0.28, 146], ['B2', 0.62, 264], ['C3', 0.86, 146]].forEach(([t, f, y]) => { g.globalAlpha = 0.45; ecrit(t, W * f, y, '#e8eae4', 4); g.globalAlpha = 1; });
        // L'usure : traces de pneus des chariots, huile, fissures, sang séché, traces de pas
        for (let i = 0; i < W / 110; i++) { const x = 150 + r() * W, y = MUR + 20 + r() * 260, a = (r() - 0.5) * 0.7; for (const d of [0, 11]) ombre(() => tourne(x, y + d, a, () => { for (let k = 0; k < 70; k += 4) rect(k, Math.sin(k / 22) * 5, 3, 3, '#26282a'); }), 0.28); }
        for (let i = 0; i < W / 80; i++) ombre(() => rond(130 + r() * W, MUR + 14 + r() * 280, 5 + r() * 17, 3 + r() * 6, choix(['#2c2a2e', '#3a3640', '#44403a'])), 0.35);
        for (let i = 0; i < W / 70; i++) { let x = r() * W, y = MUR + r() * 290; for (let k = 0; k < 20; k++) { rect(x, y, 1, 1, '#45494e'); x += 1; y += Math.round(r() * 2 - 1); } }
        for (let i = 0; i < W / 130; i++) { const x = 170 + r() * (W - 180), y = choix([146, 158, 264, 276]) + r() * 10; ombre(() => { rond(x, y, 9 + r() * 8, 4, '#561512'); for (let k = 0; k < 5; k++) rect(x + 12 + k * 7, y - 2 + (k % 2) * 5, 4, 2, '#561512'); }, 0.55); }

        /* ---------- Le mur du fond : briques, tuyaux, gaines ---------- */
        rect(0, 0, W, MUR, '#70403a');
        for (let y = 0, rang = 0; y < MUR - 4; y += 6, rang++) for (let x = -(rang % 2) * 7; x < E.rayons + 20; x += 14) { rect(x, y, 13, 5, choix(['#8a5046', '#7f483f', '#95594d', '#86503f', '#774238'])); rect(x, y, 13, 1, '#a66a5c'); }
        rect(0, 0, W, 5, '#3a3d42'); rect(0, 5, W, 2, '#22252a');                       // la poutre du toit
        for (let x = 12; x < W; x += 36) { rect(x, 1, 2, 2, '#7c8087'); }
        trait([[0, 12], [E.quai - 8, 12]], '#4c5258', 4); trait([[0, 11], [E.quai - 8, 11]], '#8e959c', 1);      // le tuyau d'incendie
        for (const x of [62, 180, 250]) { rect(x, 9, 4, 7, '#b03428'); }
        rect(0, MUR - 4, W, 4, '#494d52'); rect(0, MUR - 4, W, 1, '#777c82');            // la plinthe
        ombre(() => rect(0, MUR, W, 9, '#0e1013'), 0.35);
        // Un extincteur, un panneau de sécurité, l'horloge arrêtée
        rect(50, 16, 12, 9, '#e8e4d8'); rect(51, 17, 10, 7, '#2c7a4a'); rect(55, 18, 2, 5, '#f0f4ee'); rect(53, 19, 6, 2, '#f0f4ee');
        rect(53, 34, 7, 18, '#c03428'); rect(53, 34, 2, 18, '#e86a58'); rect(54, 30, 5, 4, '#26282a'); trait([[59, 32], [64, 38], [62, 46]], '#1a1a1c', 1.5);
        rond(88, 22, 9, 9, '#26282c'); rond(88, 22, 7.5, 7.5, '#f0ece0'); trait([[88, 22], [88, 17]], '#26282c', 1.5); trait([[88, 22], [92, 25]], '#26282c', 1.5); rect(88, 15.5, 1, 1, '#26282c'); rect(88, 27.5, 1, 1, '#26282c');
        // « Sans accident depuis 0 jour »
        rect(70, 34, 62, 20, '#1e4a7a'); rect(71, 35, 60, 18, '#e8ecee'); rect(71, 35, 60, 7, '#1e4a7a'); ecrit('SANS ACCIDENT', 75, 36, '#f4f8fa');
        ecrit('DEPUIS', 74, 45, '#38424a'); rect(99, 44, 9, 8, '#26282a'); ecrit('0', 102, 45, '#ff5a3a'); ecrit('JOUR', 111, 45, '#38424a');

        // La porte du personnel (ouverte : c'est la largeur qui manque)
        rect(E.porte - 3, 13, 34, MUR - 13, '#c8ccd0'); rect(E.porte - 3, 13, 34, 2, '#eef2f4'); rect(E.porte, 16, 28, MUR - 16, '#12151a');
        rect(E.porte + 2, 18, 24, 20, '#1b2836'); for (let k = 0; k < 9; k++) rect(E.porte + 3 + r() * 22, 18 + r() * 16, 1, 1, '#cfe0f0');   // la nuit, dehors
        rect(E.porte + 31, 17, 5, MUR - 19, '#5c7a94'); rect(E.porte + 31, 17, 1, MUR - 19, '#8caac2'); rect(E.porte + 32, 38, 3, 2, '#e0c050');
        rect(E.porte - 2, 7, 32, 7, '#2c7a4a'); ecrit('SORTIE', E.porte + 2, 8, '#f0f4ee');

        // Le quai de chargement, grand ouvert, juste à côté du pan de mur : le rideau levé, la nuit, l'arrière d'un camion
        const Q = E.quai;
        rect(Q - 6, 8, 98, MUR - 8, '#d8b02c'); for (let y = 10; y < MUR; y += 8) { for (const x of [Q - 6, Q + 86]) { rect(x, y, 6, 4, '#26241e'); } }
        rect(Q, 8, 86, MUR - 8, '#10141c'); for (let k = 0; k < 22; k++) rect(Q + r() * 86, 16 + r() * 20, 1, 1, '#b8c8d8');
        for (let k = 0; k < 3; k++) { rect(Q, 8 + k * 3, 86, 2, '#9aa2aa'); rect(Q, 10 + k * 3, 86, 1, '#5c636b'); }
        rect(Q + 16, 22, 52, 32, '#d8dcde'); rect(Q + 16, 22, 52, 2, '#f4f6f6'); rect(Q + 19, 26, 22, 26, '#20242a'); rect(Q + 43, 26, 22, 26, '#c4c8ca'); rect(Q + 60, 36, 2, 7, '#5a5e62');   // le camion, une porte ouverte
        rect(Q + 22, 38, 10, 10, '#a87e4a'); rect(Q + 29, 43, 10, 9, '#b98e58'); rect(Q + 12, 50, 6, 4, '#d04030'); rect(Q + 66, 50, 6, 4, '#d04030');
        rect(Q, 54, 86, 8, '#5f656b'); for (let x = Q; x < Q + 86; x += 5) rect(x, 55, 3, 1, '#868d94'); rect(Q + 34, 8, 18, 9, '#26282a'); ecrit('Q1', Q + 39, 10, '#ffe060');

        /* ---------- Les rayonnages du fond, de face : trois niveaux pleins à craquer ---------- */
        rect(E.rayons, 7, W, MUR - 9, '#20242a');
        for (let x = E.rayons; x < W; x += 74) {
            for (const [y, h] of [[8, 13], [26, 13], [44, 14]]) {
                for (let px = x + 5; px < x + 68;) {
                    const l = 8 + r() * 13, ht = h * (0.6 + r() * 0.4), genre = r();
                    if (genre < 0.12) { px += l; continue; }                                                           // un trou dans le rayon
                    if (genre < 0.22) { for (let k = 0; k < 3; k++) { rond(px + 3 + k * 4, y + h - 3, 2.5, 3, choix(['#3a6aa0', '#b04434', '#4a8a5a'])); } px += 14; continue; }
                    const t = genre < 0.34 ? ['#6a8296', '#8ea6ba', '#4a5e70'] : [choix(carton_), '#d8b07a', '#7e5c34'];
                    rect(px, y + h - ht, l, ht, t[0]); rect(px, y + h - ht, l, 1, t[1]); rect(px + l - 1, y + h - ht, 1, ht, t[2]);
                    rect(px + l / 2 - 1, y + h - ht, 2, ht, genre < 0.34 ? t[2] : '#d8c49a');
                    if (r() < 0.4) rect(px + 1, y + h - 5, 4, 3, '#f0ece0');
                    px += l + 1;
                }
                rect(x, y + h, 74, 3, '#d86a28'); rect(x, y + h, 74, 1, '#f09050');
            }
            for (const dx of [0, 70]) { rect(x + dx, 7, 4, MUR - 9, '#2c5a8c'); rect(x + dx, 7, 1, MUR - 9, '#5a8cc0'); for (let y = 11; y < MUR - 6; y += 5) rect(x + dx + 1.5, y, 1, 2, '#16304c'); }
            rect(x + 26, 21, 20, 8, '#f0d040'); ecrit('R' + (1 + Math.floor((x - E.rayons) / 74) % 3), x + 32, 22, '#26241e');
        }

        /* ---------- Les rayonnages du bas, vus du dessus ---------- */
        ombre(() => rect(0, BAS - 6, W, 8, '#0e1013'), 0.3);
        rect(0, BAS, W, H - BAS, '#2a2e34');
        for (let x = 0; x < W; x += 92) {
            rect(x, BAS, 88, 34, '#8a6a42'); for (let k = 0; k < 88; k += 8) rect(x + k, BAS, 1, 34, '#6c5030');
            for (let px = x + 4; px < x + 80;) { const l = 12 + r() * 16, h = 16 + r() * 14, y = BAS + 3 + r() * 4, t = choix([...carton_, '#6a8296']); rect(px + 2, y + 2, l, h, '#1c1e22'); rect(px, y, l, h, t); rect(px, y, l, 1, '#dcb684'); rect(px, y + h / 2 - 1, l, 2, '#d8c49a'); if (r() < 0.4) rect(px + 3, y + 3, 5, 4, '#f0ece0'); px += l + 3; }
            rect(x - 2, BAS, 4, 34, '#2c5a8c'); rect(x - 2, BAS, 1, 34, '#5a8cc0'); rect(x, BAS, 92, 3, '#d86a28'); rect(x, BAS, 92, 1, '#f09050');
        }

        /* ---------- Les tapis roulants : le châssis, les pieds, les rouleaux, la trappe ---------- */
        for (const ligne of E.lignes) {
            const y = ligne + 22, h = 48;
            ombre(() => rect(E.fin - 4, y + 6, W, h + 4, '#0c0e11'), 0.4);
            rect(E.fin - 4, y - 3, W, h + 6, '#4c5258'); rect(E.fin - 4, y - 3, W, 1, '#a6adb4'); rect(E.fin - 4, y + h + 2, W, 1, '#24272b');
            rect(E.fin, y, W, 2, '#d8b02c'); rect(E.fin, y + h - 2, W, 2, '#d8b02c');
            for (let x = E.fin + 6; x < W; x += 12) { rect(x, y, 6, 2, '#26241e'); rect(x, y + h - 2, 6, 2, '#26241e'); }
            for (let x = E.fin + 30; x < W; x += 58) { for (const b of [y - 3, y + h + 1]) { rect(x, b, 3, 2, '#c8ced4'); } }
            rect(E.fin, y + 2, W, h - 4, '#23262a');
            // La trappe, au bout : un trou noir bordé de rouge
            rect(E.fin - 22, y + 2, 20, h - 4, '#8a2a20'); rect(E.fin - 20, y + 4, 17, h - 8, '#08090b'); rect(E.fin - 20, y + 4, 17, 3, '#1c1f24');
            for (let k = y + 4; k < y + h - 6; k += 8) rect(E.fin - 22, k, 2, 4, '#f0e8d8');
        }

        /* ---------- Les objets ---------- */
        const carton = (x, y, a, l = 20, h = 16, ouvert = false) => tourne(x, y, a, () => {
            ombre(() => rect(-l / 2 + 3, -h / 2 + 4, l, h, '#0e1013'));
            const t = choix(carton_); rect(-l / 2, -h / 2, l, h, t); rect(-l / 2, -h / 2, l, 1, '#dcb684'); rect(-l / 2, h / 2 - 1, l, 1, '#74542e');
            if (ouvert) { rect(-l / 2 + 2, -h / 2 + 2, l - 4, h - 4, '#3c2c1a'); rect(-l / 2 - 5, -h / 2 + 1, 5, h - 2, '#cfa470'); rect(l / 2, -h / 2 + 1, 5, h - 2, '#c79c66'); for (let k = 0; k < 9; k++) rect(-l / 2 + 3 + r() * (l - 8), -h / 2 + 3 + r() * (h - 8), 3, 2, '#f0ece4'); }
            else { rect(-2, -h / 2, 4, h, '#d8c49a'); rect(l / 2 - 8, -h / 2 + 3, 5, 4, '#f0ece0'); }
        });
        const palette = (x, y, a) => tourne(x, y, a, () => { ombre(() => rect(-19, -13, 44, 34, '#0e1013')); rect(-20, -15, 3, 30, '#6c4e2c'); rect(17, -15, 3, 30, '#6c4e2c'); rect(-2, -15, 4, 30, '#6c4e2c'); for (let k = 0; k < 5; k++) { if (r() < 0.12) continue; rect(-21, -15 + k * 6.5, 42, 4, choix(['#a27c4c', '#94703f', '#b08a58'])); rect(-21, -15 + k * 6.5, 42, 1, '#c8a26c'); } });
        const bon = (x, y) => tourne(x, y, r() * 3, () => { rect(-4, -3, 8, 6, choix(['#ece8dc', '#f4f0e6', '#dce4ec', '#f0e0a0'])); rect(-3, -2, 5, 1, '#8a867c'); rect(-3, 0, 4, 1, '#a8a49a'); });
        const chariot = (x, y, a) => tourne(x, y, a, () => {       // un chariot élévateur, vu du dessus
            ombre(() => rect(-40, -15, 78, 38, '#0c0e11'), 0.4);
            rect(-46, -11, 24, 4, '#9aa0a6'); rect(-46, 7, 24, 4, '#9aa0a6'); rect(-46, -11, 24, 1, '#d0d6da'); rect(-46, 7, 24, 1, '#d0d6da');
            rect(-23, -16, 5, 32, '#3a3e44'); for (const [wx, wy] of [[-15, -19], [-15, 14], [18, -18], [18, 13]]) rect(wx, wy, 12, 6, '#141518');
            rect(-18, -15, 52, 30, '#e8a420'); rect(-18, -15, 52, 2, '#ffd060'); rect(-18, 13, 52, 2, '#9a6a10');
            rect(-10, -11, 24, 22, '#2a2d32'); for (let k = -8; k < 14; k += 6) rect(k, -11, 1, 22, '#70767c'); rect(0, -6, 11, 12, '#54302a'); rond(-5, 0, 4, 5, '#16181b'); rond(-5, 0, 2.5, 3.5, '#2a2d32');
            rect(18, -12, 14, 24, '#c88a18'); ecrit('3T', 21, -2, '#26241e'); rect(33, -10, 2, 5, '#d83a2c'); rect(33, 5, 2, 5, '#d83a2c');
        });
        const ballon = (x, y, couleur, clair) => { trait([[x, y + 6], [x + 2, y + 13], [x - 1, y + 20]], '#d8d4c8'); ombre(() => rond(x + 3, y + 6, 6, 5, '#0e1013')); rond(x, y, 6, 7, couleur); rond(x - 2, y - 3, 2, 2, clair); };
        const gobelet = (x, y) => tourne(x, y, r() * 6, () => { rect(-3, -2, 7, 5, '#e8e8ea'); rect(3, -2, 1, 5, '#c03a30'); rect(-3, -2, 7, 1, '#ffffff'); });

        // Le pot de départ de Raymond : une table, la nappe, un gâteau, des chaises, la banderole tombée par terre
        const XF = W * 0.4;
        tourne(XF, 151, -0.05, () => {
            ombre(() => rect(-38, -11, 84, 30, '#0e1013')); rect(-40, -14, 80, 27, '#f0ece2'); rect(-40, -14, 80, 2, '#ffffff'); for (let k = -38; k < 40; k += 8) rect(k, 10, 4, 4, '#d84a5a');
            rond(-12, 0, 12, 9, '#d8dce0'); rond(-12, -1, 10, 7, '#f4d8c0'); rond(-12, -2, 8, 5, '#e8889a'); g.fillStyle = '#f0ece2'; g.beginPath(); g.moveTo(-12, -2); g.lineTo(0, -6); g.lineTo(0, 4); g.fill(); for (const k of [-17, -13, -9]) { rect(k, -6, 1, 4, '#ffe060'); }
            for (const [x, y] of [[8, -7], [14, -2], [20, -8], [26, 0], [11, 4], [32, -6]]) { rond(x, y, 2.5, 2.5, '#e4e4e8'); rond(x, y, 1.5, 1.5, '#a83a28'); }
            rect(28, 3, 5, 7, '#2a6a3a'); rect(29, 1, 3, 2, '#1a4a26'); rond(-30, -4, 5, 4, '#d8dce0'); for (let k = 0; k < 6; k++) rect(-33 + r() * 7, -6 + r() * 4, 2, 1, '#d8a840');
        });
        for (const [x, y, a] of [[XF - 52, 158, 0.7], [XF + 54, 146, 2.2], [XF + 30, 174, 1.2]]) tourne(x, y, a, () => { ombre(() => rect(-6, -5, 16, 15, '#0e1013')); rect(-8, -7, 15, 14, '#3a5a80'); rect(-8, -7, 15, 2, '#5c80a8'); rect(-10, -7, 3, 14, '#28405c'); });
        tourne(W * 0.57, 271, 0.05, () => {
            ombre(() => rect(-92, -7, 190, 20, '#0e1013'));
            g.fillStyle = '#f0e8d0'; g.beginPath(); g.moveTo(-95, -10); g.lineTo(-30, -7); g.lineTo(40, -11); g.lineTo(96, -8); g.lineTo(93, 10); g.lineTo(34, 8); g.lineTo(-38, 12); g.lineTo(-94, 9); g.fill();
            ecrit('BONNE RETRAITE RAYMOND', -87, -5, '#c03848', 2); for (const x of [-60, 4, 66]) rect(x, -9, 1, 19, '#d0c6a8'); ombre(() => rond(58, 4, 12, 4, '#561512'), 0.5);
            trait([[-95, -10], [-112, -20], [-120, -8]], '#d8d4c8'); trait([[96, -8], [110, 2]], '#d8d4c8');
        });
        for (const [f, y, a, b] of [[0.35, 140, '#d84a5a', '#f4a0a8'], [0.465, 156, '#4a88c8', '#a0c8f0'], [0.49, 142, '#e8c040', '#fff0a0'], [0.69, 258, '#5aa860', '#a8e0a8'], [0.46, 262, '#d84a5a', '#f4a0a8']]) ballon(W * f, y, a, b);
        for (let i = 0; i < 14; i++) gobelet(W * (0.32 + r() * 0.2), 136 + r() * 46);
        for (let i = 0; i < W / 8; i++) rect(W * (0.3 + r() * 0.35), 134 + r() * 50, 2, 1, choix(['#e84a7a', '#ffe060', '#5ac8e0', '#7ad070', '#f4f0e0']));   // les confettis

        // Les chariots, les palettes, les cartons renversés
        chariot(W * 0.78, 157, 0.12); chariot(W * 0.33, 274, 3.0);
        palette(W * 0.7, 160, 0.2); palette(W * 0.9, 276, -0.3); palette(W * 0.9 + 6, 268, 0.12); palette(W * 0.24, 152, 0.5);
        carton(W * 0.7 - 7, 154, 0.3); carton(W * 0.7 + 9, 163, 0.1, 16, 13); carton(W * 0.9, 264, 0.2, 24, 18); carton(W * 0.94, 282, 0.9, 18, 14, true); carton(W * 0.24 + 2, 148, 0.6, 18, 14, true);
        carton(W * 0.97, 152, -0.4, 22, 16, true); carton(W * 0.45, 284, 0.5, 18, 14); carton(W * 0.83, 284, 1.1, 20, 15); carton(W * 0.55, 142, -0.7, 16, 12, true);
        // Un transpalette, un rouleau de film, un balai, un casque de chantier, un lecteur de codes-barres
        tourne(W * 0.62, 150, 0.5, () => { ombre(() => rect(-20, -6, 48, 20, '#0e1013')); rect(-24, -8, 34, 5, '#c83a2c'); rect(-24, 4, 34, 5, '#c83a2c'); rect(-24, -8, 34, 1, '#f07060'); rect(8, -9, 9, 19, '#a02a20'); rect(17, -1, 18, 3, '#3a3e44'); rect(33, -6, 3, 13, '#1c1e22'); });
        { const x = W * 0.74, y = 278; ombre(() => rond(x + 3, y + 4, 9, 7, '#0e1013')); rond(x, y, 9, 8, '#b8d0dc'); rond(x, y, 6, 5, '#d8ecf4'); rond(x, y, 3, 2.5, '#8a6a42'); trait([[x + 8, y + 2], [x + 26, y + 6], [x + 40, y]], 'rgba(216, 236, 244, 0.6)', 4); }
        tourne(W * 0.5, 290, -0.5, () => { rect(-30, -1, 46, 2, '#b08a50'); rect(16, -6, 7, 12, '#3a8a5a'); for (let k = -6; k < 6; k += 2) rect(23, k, 5, 1, '#c8b070'); });
        for (const [f, y, t, l] of [[0.66, 138, '#f0c020', '#fff080'], [0.29, 290, '#e8e8e4', '#ffffff']]) { const x = W * f; ombre(() => rond(x + 2, y + 3, 7, 5, '#0e1013')); rond(x, y, 7, 6, t); rond(x - 2, y - 2, 3, 2, l); rect(x - 1, y - 6, 2, 11, l); }
        tourne(W * 0.385, 286, 0.8, () => { rect(-5, -4, 11, 6, '#26282c'); rect(-2, 2, 4, 8, '#3a3e44'); rect(-5, -3, 2, 4, '#e03a2a'); });
        // Deux bidons, une flaque de ce qu'ils contenaient
        { const x = W * 0.96, y = 262; ombre(() => rond(x - 22, y + 6, 24, 7, '#5a3a78'), 0.45); for (const [dx, dy] of [[0, 0], [13, 5]]) { ombre(() => rond(x + dx + 3, y + dy + 3, 8, 7, '#0e1013')); rond(x + dx, y + dy, 8, 7, '#2c6a9a'); rond(x + dx, y + dy, 6, 5, '#4a8cc0'); rond(x + dx + 2, y + dy - 2, 1.5, 1.5, '#16304c'); } }
        // Une caisse marquée, éventrée, et ses cartouches : il y en a eu d'autres
        tourne(W * 0.86, 170, 0.5, () => { ombre(() => rect(-14, -11, 36, 30, '#0e1013')); rect(-17, -14, 34, 28, '#9a7040'); rect(-14, -11, 28, 22, '#2c2014'); for (let k = 0; k < 4; k++) { rect(-17, -14 + k * 9, 34, 1, '#c89a60'); } rect(-20, -10, 4, 24, '#b08850'); rect(16, -16, 4, 22, '#8a6434'); });
        for (const [dx, dy, a] of [[-2, 0, 0.3], [8, 6, 1.2], [24, 4, 2], [32, -8, 0.6], [-26, 8, 2.6]]) tourne(W * 0.86 + dx, 168 + dy, a, () => { rect(-6, -3, 12, 6, '#2a2e2a'); rect(-5, -2, 10, 4, '#8a9488'); rect(-2, -2, 2, 4, '#6fa040'); });
        for (let i = 0; i < W / 13; i++) bon(E.fin + r() * (W - E.fin), choix([136, 254, 72]) + r() * 46);
        for (let i = 0; i < W / 5; i++) rect(E.bureau + r() * W, MUR + 6 + r() * 296, 1 + r() * 2, 1, choix(['#d8d4c8', '#4a4e54', '#c8a470']));

        // Le grand pan « MERCI DE FERMER LES PORTES » peint au sol devant le quai
        ombre(() => { for (let k = 0; k < 11; k++) { g.fillStyle = k % 2 ? '#e0bc40' : '#26241e'; g.beginPath(); g.moveTo(Q + k * 8, MUR + 2); g.lineTo(Q + 8 + k * 8, MUR + 2); g.lineTo(Q + 2 + k * 8, MUR + 10); g.lineTo(Q - 6 + k * 8, MUR + 10); g.fill(); } }, 0.6);

        /* ---------- Le bureau vitré, tout à gauche ---------- */
        const B = E.bureau;
        ombre(() => rect(B, MUR, 7, BAS - MUR, '#0e1013'), 0.35);
        rect(0, MUR, B, BAS - MUR, '#c4c8c6'); rect(B - 4, MUR, 4, BAS - MUR, '#8e9492'); rect(B - 4, MUR, 1, BAS - MUR, '#eef2f0');
        for (const [y, h] of [[70, 34], [108, 34], [242, 34], [280, 34], [318, 38]]) {      // les vitres : on devine le bureau derrière
            rect(2, y, B - 8, h, '#4c5658'); rect(4, y + 2, B - 12, h - 4, '#24343c'); rect(6, y + h - 12, 22, 8, '#5a4630');
            for (let k = 0; k < 5; k++) rect(4, y + 3 + k * 4, B - 12, 1, '#7c8c90');                 // les stores
            g.fillStyle = 'rgba(200, 230, 240, 0.16)'; g.beginPath(); g.moveTo(8, y + 2); g.lineTo(18, y + 2); g.lineTo(8, y + h - 4); g.lineTo(4, y + h - 4); g.fill();
        }
        rect(8, 82, 8, 12, '#e8e0c8'); rect(9, 84, 5, 1, '#7a7468'); rect(9, 87, 6, 1, '#7a7468'); trait([[18, 124], [26, 132], [21, 138]], '#b8d0d8');
        // La porte et sa serrure (son voyant : dessiner_serrure)
        rect(1, 150, B - 5, 86, '#5a6468'); rect(4, 153, B - 11, 80, '#34566e'); rect(4, 153, B - 11, 2, '#5c86a4'); rect(8, 158, B - 19, 26, '#1c2c38'); rect(10, 160, 6, 20, '#3c5668');
        rect(6, 144, 30, 8, '#26282a'); ecrit('BUREAU', 9, 145, '#f0ece0');
        rect(B - 15, 192, 8, 22, '#1c1e22'); rect(B - 15, 192, 8, 1, '#5a6066'); for (let k = 0; k < 6; k++) rect(B - 14 + (k % 2) * 3, 203 + Math.floor(k / 2) * 3, 2, 2, '#8a9096');
        return c;
    }

    return decor_en_cache(construire);
})();

// Une caisse marquée : bois clair, coins en métal, le signe au pochoir, l'étiquette « fragile »
const SPRITE_CAISSE = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 34;
    const g = c.getContext('2d'), rect = (x, y, l, h, couleur) => { g.fillStyle = couleur; g.fillRect(x, y, l, h); };
    rect(0, 0, 34, 34, '#4e3418'); rect(1, 1, 32, 32, '#b98a50');
    for (let k = 0; k < 4; k++) { rect(1, 1 + k * 8, 32, 7, ['#c4965a', '#b88a4e', '#c09256', '#ae8046'][k]); rect(1, 1 + k * 8, 32, 1, '#dcb47a'); rect(5 + k * 6, 4 + k * 8, 7, 1, '#9a6e38'); }
    rect(1, 1, 4, 32, '#a87a40'); rect(29, 1, 4, 32, '#a87a40'); rect(1, 1, 1, 32, '#dcb47a');
    for (const [x, y] of [[0, 0], [28, 0], [0, 28], [28, 28]]) { rect(x, y, 6, 6, '#5c646c'); rect(x, y, 6, 1, '#98a2ac'); rect(x + 2, y + 2, 2, 2, '#22262a'); }
    // Le signe : deux chevrons et un point
    for (const x of [9, 14]) for (let k = 0; k < 4; k++) { rect(x + k, 7 + k, 2, 2, '#2e1a0c'); rect(x + k, 14 - k, 2, 2, '#2e1a0c'); }
    rect(22, 10, 3, 3, '#2e1a0c');
    // « Fragile » : le verre, sur fond rouge
    rect(8, 20, 18, 10, '#c8382c'); rect(8, 20, 18, 1, '#ee7a68'); rect(11, 22, 4, 3, '#f8f0e4'); rect(12, 25, 2, 2, '#f8f0e4'); rect(11, 27, 4, 1, '#f8f0e4'); rect(17, 23, 7, 1, '#f8f0e4'); rect(17, 25, 5, 1, '#f8f0e4'); rect(17, 27, 6, 1, '#f8f0e4');
    return c;
})();

// La bande d'un tapis, qui défile (defile : px parcourus vers la gauche), et son voyant de chaque côté
function dessiner_tapis(c, W, k, defile, voyant) {
    const y = ENTREPOT.lignes[k] + 24, h = 44, x0 = ENTREPOT.fin, pas = 28;
    c.fillStyle = '#2e3237'; c.fillRect(x0, y, W - x0, h);
    c.fillStyle = '#383d43'; c.fillRect(x0, y + 4, W - x0, h - 10);
    const phase = ((defile % pas) + pas) % pas;
    for (let x = x0 - phase; x < W; x += pas) {
        const gauche = Math.max(x0, Math.round(x));
        if (x >= x0 - 2) { c.fillStyle = '#1e2124'; c.fillRect(gauche, y, 2, h); c.fillStyle = '#50565d'; c.fillRect(gauche + 2, y, 1, h); }
        // Un chevron, dans le sens de la marche
        if (x + 8 < x0) continue;
        c.fillStyle = '#6a7178';
        for (let j = 0; j < 5; j++) { c.fillRect(Math.round(x) + 8 + j * 2, y + 21 - j * 2, 3, 2); c.fillRect(Math.round(x) + 8 + j * 2, y + 21 + j * 2, 3, 2); }
    }
    // Le rouleau du bout
    c.fillStyle = '#8a9198'; c.fillRect(x0, y, 4, h); c.fillStyle = '#c8ced4'; c.fillRect(x0 + 1, y, 1, h);
    const grain = ((Math.round(defile) % 8) + 8) % 8;
    c.fillStyle = '#4c5258'; for (let j = y + grain; j < y + h; j += 8) c.fillRect(x0, j, 4, 1);
    // Les voyants : au bout, au milieu et au fond (on les voit de partout)
    for (const x of [x0 + 10, Math.round((x0 + W) / 2), W - 26]) {
        c.fillStyle = '#16181b'; c.fillRect(x, y - 13, 16, 9);
        c.globalAlpha = 0.25; c.fillStyle = voyant; c.fillRect(x - 3, y - 16, 22, 15); c.globalAlpha = 1;
        c.fillRect(x + 2, y - 11, 12, 5); c.fillStyle = 'rgba(255, 255, 255, 0.6)'; c.fillRect(x + 3, y - 11, 4, 1);
    }
}

// Brutus, coincé dans la porte du personnel : on n'en voit que ce qui passe, et ça se tortille
function dessiner_brutus_coince(c, t) {
    const x = ENTREPOT.porte, effort = Math.sin(t * 0.9) > 0.3;
    c.save();
    c.beginPath(); c.rect(x, 16, 28, 46); c.clip();
    c.translate(x - 13 + (effort ? Math.round(Math.sin(t * 22)) : 0), 4 + Math.round((Math.sin(t * 2) + 1) / 2));
    Loot.dessiner(c, 'brute', Loot.sprites('brute').arret, 0, 0, 64, 64, t);
    c.restore();
    if (effort) { c.fillStyle = '#e8f0f4'; for (const [dx, dy] of [[-6, 22], [-8, 32], [33, 24], [36, 34]]) c.fillRect(x + dx, dy + Math.round(Math.sin(t * 9 + dx)), 4, 1); }   // ça force
}

// Le pan de mur où Brutus cogne : des fissures, puis un trou (ouverture : de 0 à 1 ; secousse : le coup qui vient de tomber)
function dessiner_mur_brutus(c, ouverture, secousse = 0) {
    if (ouverture <= 0) return;
    const X = ENTREPOT.mur, Y = 37, tremble = secousse > 0 ? Math.round(Math.sin(secousse * 70) * 2) : 0;
    c.save();
    c.translate(X + tremble, Y);
    c.strokeStyle = '#2a1512'; c.lineWidth = 1.5;
    for (let k = 0; k < 9; k++) {
        const a = k * 0.7 + 0.2, l = (12 + (k * 7) % 11) * Math.min(1.3, 0.5 + ouverture);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l * 0.5 + 2, Math.sin(a) * l * 0.45 - 1); c.lineTo(Math.cos(a) * l, Math.max(-28, Math.min(22, Math.sin(a) * l))); c.stroke();
    }
    if (ouverture > 0.3) {
        const f = (ouverture - 0.3) / 0.7, n = 14, bord = k => 0.82 + ((k * 37) % 10) / 28;
        for (const [gros, couleur] of [[1.14, '#b87a68'], [1, '#0e1118']]) {
            c.fillStyle = couleur; c.beginPath();
            for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; c.lineTo(Math.cos(a) * 25 * f * gros * bord(k), Math.max(-29, Math.min(21, Math.sin(a) * 29 * f * gros * bord(k)))); }
            c.fill();
        }
        // Les briques tombées au pied du mur
        for (let k = 0; k < Math.floor(f * 12); k++) { const bx = -32 + (k * 29) % 62, by = 24 + (k * 13) % 12; c.fillStyle = 'rgba(14, 16, 19, 0.35)'; c.fillRect(bx + 1, by + 2, 10, 5); c.fillStyle = k % 2 ? '#95594d' : '#7f483f'; c.fillRect(bx, by, 10, 5); c.fillStyle = '#b87a68'; c.fillRect(bx, by, 10, 1); }
    }
    // La poussière du coup
    if (secousse > 0) { c.globalAlpha = secousse; c.fillStyle = '#d8c4b8'; for (let k = 0; k < 9; k++) c.fillRect(Math.round(Math.cos(k * 2.3) * (36 - secousse * 40)), Math.round(Math.sin(k * 1.7) * 16 + (0.5 - secousse) * 30), 3, 3); }
    c.restore();
}

// Les caisses récupérées, empilées contre le bureau
function dessiner_pile(c, n) {
    for (let k = 0; k < n; k++) c.drawImage(SPRITE_CAISSE, 1 + (k % 2) * 21 + (k > 3 ? 2 : 0), 322 - Math.floor(k / 2) * 18, 22, 22);
}

// La serrure du bureau : un voyant rouge, puis une colonne de voyants verts qui monte (part : de 0 à 1 ; -1 : elle dort)
function dessiner_serrure(c, part, t) {
    const x = ENTREPOT.bureau - 14, y = 194;
    c.fillStyle = part < 0 ? '#701c14' : part >= 1 || Math.floor(t * 4) % 2 ? '#60f070' : '#1c5a28';
    c.fillRect(x, y, 6, 5);
    if (part < 0) return;
    for (let k = 0; k < 10; k++) { c.fillStyle = part * 10 > k ? '#60f070' : '#24402a'; c.fillRect(ENTREPOT.bureau - 4, 232 - k * 8, 4, 6); }
    c.globalAlpha = 0.18; c.fillStyle = '#60f070'; c.fillRect(ENTREPOT.bureau - 10, 232 - part * 76, 14, part * 80); c.globalAlpha = 1;
}
