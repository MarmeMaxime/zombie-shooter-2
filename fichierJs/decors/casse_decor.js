/* =========================================================================
   DÉCOR DE LA CASSE (chapitre 3, mission 5), vu de dessus comme la zone de
   combat : le bout de la nationale passe devant une casse auto, au crépuscule.
   En haut, derrière un grillage, les piles de voitures écrasées, une grue et
   des montagnes de pneus ; la route de terre et de gravier, tachée d'huile,
   jonchée de pièces ; en bas, un autre grillage et d'autres piles. Le portail
   est ouvert, arraché : c'est par là que le Ferrailleur sort et rentre.
   Toujours le même (hasard à graine) ; recalculé si la largeur change.
   ========================================================================= */
const decor_casse = (() => {
    const caches = new Map();

    function hasard(graine) {
        let s = graine >>> 0;
        return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    }

    function construire(W, H) {
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        const r = hasard(5150);
        const rect = (x, y, l, h, couleur) => { g.fillStyle = couleur; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(h))); };
        const choix = liste => liste[Math.floor(r() * liste.length)];
        const ombre = (fn, a = 0.3) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
        const rond = (x, y, rx, ry, couleur) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = couleur; g.fill(); };
        const GRILLE_H = 62, GRILLE_B = 386;                 // les deux grillages ; la route entre eux

        /* ---------- Le sol : terre battue et gravier, taches d'huile ---------- */
        rect(0, 0, W, H, '#8a7a62');
        for (let i = 0; i < W * 6; i++) rect(r() * W, r() * H, 1, 1, choix(['#7e6e56', '#968670', '#84745c', '#a09078']));
        for (let i = 0; i < W * 0.015; i++) ombre(() => rond(r() * W, GRILLE_H + 20 + r() * (GRILLE_B - GRILLE_H - 40), 6 + r() * 12, 3 + r() * 5, '#2a2420'), 0.3);   // huile
        // Les ornières de la route
        for (const y of [150, 196, 262, 308]) for (let x = 0; x < W; x += 3) if (r() > 0.2) rect(x, y + Math.sin(x / 40) * 2, 3, 3, '#6e604c');

        /* ---------- Les piles de voitures écrasées (vues de dessus : des plaques empilées) ---------- */
        const COULEURS = ['#8e3a2a', '#3a5a88', '#6a6a72', '#4a6a3e', '#a08a50', '#5a4a6a'];
        const pile = (x, y, n) => {
            ombre(() => rect(x + 6, y + 6, 46, 22 + n * 4, '#1a1612'));
            for (let k = n - 1; k >= 0; k--) {
                const cy = y + k * 4, col = choix(COULEURS);
                rect(x + (k % 2) * 3, cy, 44, 20, col);
                rect(x + (k % 2) * 3, cy, 44, 2, '#c8c0b4'); rect(x + (k % 2) * 3 + 6, cy + 5, 10, 8, '#5a6a72');   // l'arête, une vitre écrasée
                ombre(() => rect(x + (k % 2) * 3, cy + 14, 44, 6, '#6a3a1a'), 0.4);                                  // la rouille
            }
        };
        const pneus = (x, y) => { for (let k = 0; k < 6; k++) { const px = x + (k % 3) * 13, py = y + Math.floor(k / 3) * 12; rond(px, py, 7, 6, '#1c1c1e'); rond(px, py, 3, 2.5, '#5a5a5e'); } };
        for (let x = -10; x < W; x += 70) { pile(x + r() * 10, 4 + r() * 8, 3 + Math.floor(r() * 3)); }
        for (let x = 20; x < W; x += 160) pneus(x + 40, GRILLE_H - 20);
        for (let x = 10; x < W; x += 90) pile(x + r() * 20, GRILLE_B + 6, 2);

        /* ---------- La grue (son bras, vu de dessus, qui traverse le haut de l'écran) ---------- */
        const GX = Math.round(W * 0.62);
        ombre(() => rect(GX - 40, 30, 160, 6, '#1a1612'));
        rect(GX - 14, 8, 28, 28, '#c8a020'); rect(GX - 12, 10, 24, 24, '#e0b830'); rect(GX - 6, 14, 10, 8, '#5a6a72');   // la cabine
        for (let x = GX + 14; x < GX + 150; x += 6) { rect(x, 18, 6, 2, '#c8a020'); rect(x, 26, 6, 2, '#c8a020'); rect(x + 2, 20, 2, 6, '#a07a10'); }   // le bras en treillis
        rect(GX + 148, 18, 3, 26, '#4a4a4e'); rond(GX + 150, 48, 9, 6, '#3a3a3e'); rond(GX + 150, 47, 6, 3.5, '#6a6a70');   // le câble et l'aimant

        /* ---------- Les grillages, avec le portail arraché ---------- */
        const PORTAIL = Math.round(W * 0.78);
        const grillage = (y, avecPortail) => {
            for (let x = 0; x < W; x += 2) {
                if (avecPortail && x > PORTAIL && x < PORTAIL + 56) continue;
                rect(x, y + ((x / 2) % 2), 1, 1, '#b8bcc0');
                rect(x, y + 3 - ((x / 2) % 2), 1, 1, '#8a8e92');
            }
            for (let x = 0; x < W; x += 40) { if (avecPortail && x > PORTAIL - 4 && x < PORTAIL + 60) continue; rect(x, y - 3, 3, 9, '#6a6e72'); }
        };
        grillage(GRILLE_H, true);
        grillage(GRILLE_B, false);
        // Le portail : un battant arraché, couché dans la terre, l'autre tordu
        rect(PORTAIL - 4, GRILLE_H - 6, 4, 14, '#4a4e52'); rect(PORTAIL + 56, GRILLE_H - 6, 4, 14, '#4a4e52');
        ombre(() => rect(PORTAIL + 6, GRILLE_H + 18, 40, 6, '#1a1612'));
        for (let k = 0; k < 40; k += 4) rect(PORTAIL + 4 + k, GRILLE_H + 10, 2, 12, '#7a7e82');
        rect(PORTAIL + 4, GRILLE_H + 10, 42, 2, '#5a5e62'); rect(PORTAIL + 4, GRILLE_H + 20, 42, 2, '#5a5e62');
        // Les traces de ce qu'on traîne : des sillons qui sortent du portail et partent vers la droite (la nationale)
        g.strokeStyle = 'rgba(60, 50, 40, 0.55)'; g.lineWidth = 2;
        for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(PORTAIL + 14 + k * 12, GRILLE_H + 6); g.quadraticCurveTo(PORTAIL + 40 + k * 8, GRILLE_H + 80, W + 10, 160 + k * 30); g.stroke(); }

        /* ---------- Des pièces partout sur la route ---------- */
        for (let k = 0; k < Math.round(W / 50); k++) {
            const x = r() * W, y = GRILLE_H + 16 + r() * (GRILLE_B - GRILLE_H - 30), s = r();
            if (s < 0.35) { rond(x, y, 6, 6, '#1c1c1e'); rond(x, y, 3, 3, '#8a8a92'); }                                // une roue
            else if (s < 0.6) { rect(x, y, 18, 4, '#9a9aa2'); rect(x, y, 18, 1, '#d0d0d8'); }                            // une barre
            else if (s < 0.8) { rond(x, y, 5, 5, '#c4c4cc'); rond(x, y, 2, 2, '#8a8a92'); }                             // un enjoliveur
            else { rect(x, y, 10, 8, '#7a4a2a'); rect(x + 1, y + 1, 8, 2, '#9a6a3a'); }                                  // un bidon
        }

        /* ---------- Le crépuscule : bleu froid, un peu de rouille à l'horizon ---------- */
        const ciel = g.createLinearGradient(0, 0, W, 0);
        ciel.addColorStop(0, 'rgba(255, 120, 60, 0.14)');
        ciel.addColorStop(1, 'rgba(40, 40, 90, 0.26)');
        g.fillStyle = ciel;
        g.fillRect(0, 0, W, H);
        return c;
    }

    return (largeur = MONDE.largeur, hauteur = MONDE.hauteur) => {
        const W = Math.round(largeur), cle = W + 'x' + hauteur;
        if (!caches.has(cle)) {
            if (caches.size > 3) caches.clear();
            caches.set(cle, construire(W, hauteur));
        }
        return caches.get(cle);
    };
})();
