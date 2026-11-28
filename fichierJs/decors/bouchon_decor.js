/* =========================================================================
   DÉCOR DE LA NATIONALE (chapitre 3, mission 4 : « Bouchon »), vu de dessus
   comme la zone de combat : une route à quatre voies à travers le désert, le
   jour où toute la ville a voulu partir par là. Bas-côtés de sable, glissières
   de sécurité, marquage, traces de freinage, et partout des morceaux de
   voitures : portières, roues, enjoliveurs, pare-chocs… et de longues rayures
   sur l'asphalte, comme si quelqu'un traînait de la ferraille (le Ferrailleur,
   mission 5). Deux épaves sur les bas-côtés.
   Les voitures du bouchon (avec leur alarme) sont dessinées à part (voitures.js).
   La mission se joue en miroir : le décor est retourné avec le reste.
   Toujours le même (hasard à graine) ; recalculé si la largeur change.
   ========================================================================= */
const decor_bouchon = (() => {
    const caches = new Map();

    function hasard(graine) {
        let s = graine >>> 0;
        return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    }

    function construire(W, H) {
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        const r = hasard(4404);
        const rect = (x, y, l, h, couleur) => { g.fillStyle = couleur; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(h))); };
        const choix = liste => liste[Math.floor(r() * liste.length)];
        const ombre = (fn, a = 0.3) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
        const rond = (x, y, rx, ry, couleur) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = couleur; g.fill(); };
        const HAUT = 60, BAS = 392;                       // la chaussée (les pieds des personnages y restent)

        /* ---------- Bas-côtés : sable et cailloux ---------- */
        rect(0, 0, W, H, '#c8a46a');
        for (let i = 0; i < W * 2; i++) rect(r() * W, r() * H, 1, 1, choix(['#b8945c', '#d4b07a', '#bc9a62']));
        for (let i = 0; i < W * 0.08; i++) rect(r() * W, r() < 0.5 ? r() * HAUT : BAS + r() * (H - BAS), 2 + r() * 3, 2, choix(['#9a8a72', '#a89878']));

        /* ---------- La chaussée ---------- */
        rect(0, HAUT, W, BAS - HAUT, '#545458');
        for (let i = 0; i < W * 5; i++) rect(r() * W, HAUT + r() * (BAS - HAUT), 1, 1, choix(['#4a4a4e', '#5e5e62', '#58585c']));
        for (let i = 0; i < W * 0.03; i++) ombre(() => rect(r() * W, HAUT + 8 + r() * (BAS - HAUT - 30), 30 + r() * 60, 8 + r() * 14, choix(['#606064', '#48484c'])), 0.5);
        // Lignes de rive continues, ligne du milieu continue (double), pointillés entre les voies
        rect(0, HAUT + 4, W, 2, '#d8d4c8'); rect(0, BAS - 6, W, 2, '#d8d4c8');
        const MILIEU = Math.round((HAUT + BAS) / 2);
        rect(0, MILIEU - 3, W, 2, '#d8d4c8'); rect(0, MILIEU + 1, W, 2, '#d8d4c8');
        for (const y of [Math.round((HAUT + MILIEU) / 2), Math.round((MILIEU + BAS) / 2)]) for (let x = 10; x < W; x += 46) if (r() > 0.08) rect(x, y, 22, 2, '#cfcbbf');
        // Traces de freinage : le jour où tout le monde a pilé
        for (let k = 0; k < 6; k++) {
            const x = r() * W, y = HAUT + 20 + r() * (BAS - HAUT - 40), l = 40 + r() * 70;
            ombre(() => { rect(x, y, l, 3, '#2a2a2c'); rect(x, y + 14, l * 0.9, 3, '#2a2a2c'); }, 0.45);
        }
        // Les rayures : de longues griffures claires, comme de la ferraille qu'on a traînée
        g.strokeStyle = 'rgba(200, 196, 186, 0.35)'; g.lineWidth = 1;
        for (let k = 0; k < 5; k++) {
            let x = r() * W * 0.3, y = HAUT + 30 + r() * (BAS - HAUT - 60);
            g.beginPath(); g.moveTo(x, y);
            for (let p = 0; p < 8; p++) { x += 40 + r() * 50; y += (r() - 0.5) * 10; g.lineTo(x, y); }
            g.stroke();
        }

        /* ---------- Glissières de sécurité ---------- */
        for (const y of [HAUT - 8, BAS + 2]) {
            rect(0, y, W, 4, '#b8bcc4'); rect(0, y + 1, W, 1, '#e0e4ea'); rect(0, y + 4, W, 1, '#6a6e76');
            for (let x = 6; x < W; x += 36) { rect(x, y - 2, 3, 8, '#7a7e86'); }
            // Par endroits, la glissière est arrachée
            const trou = r() * W; rect(trou, y - 2, 40, 9, '#c8a46a');
        }

        /* ---------- Les morceaux de voitures, partout ---------- */
        const roue = (x, y) => { ombre(() => rond(x + 2, y + 2, 7, 7, '#1a1612')); rond(x, y, 7, 7, '#1c1c1e'); rond(x, y, 3.5, 3.5, '#9a9aa2'); rect(x - 1, y - 1, 2, 2, '#5a5a5e'); };
        const enjoliveur = (x, y) => { rond(x, y, 5, 5, '#c4c4cc'); rond(x, y, 2, 2, '#8a8a92'); rect(x - 4, y - 1, 2, 1, '#e8e8f0'); };
        const portiere = (x, y, couleur) => { ombre(() => rect(x + 3, y + 3, 22, 10, '#1a1612')); rect(x, y, 22, 10, couleur); rect(x + 3, y + 2, 10, 5, '#7a9aa8'); rect(x + 17, y + 4, 3, 1, '#d0d0d8'); ombre(() => rect(x, y, 22, 1, '#ffffff')); };
        const parechoc = (x, y) => { rect(x, y, 4, 24, '#b8b8c0'); rect(x + 1, y, 1, 24, '#e0e0e8'); rect(x - 1, y + 4, 2, 4, '#8a8a92'); };
        for (let k = 0; k < Math.round(W / 60); k++) {
            const x = r() * W, y = HAUT + 14 + r() * (BAS - HAUT - 30);
            const sorte = r();
            if (sorte < 0.3) roue(x, y);
            else if (sorte < 0.55) enjoliveur(x, y);
            else if (sorte < 0.8) portiere(x, y, choix(['#c8402e', '#3a6aa8', '#4a8a4e', '#d8c8a0']));
            else parechoc(x, y);
        }
        // Des éclats de verre qui brillent
        for (let i = 0; i < W * 0.15; i++) rect(r() * W, HAUT + r() * (BAS - HAUT), 1, 1, choix(['#d8eef0', '#a8c8d0']));

        /* ---------- Deux épaves sur les bas-côtés, désossées ---------- */
        const epave = (x, y, couleur) => {
            ombre(() => rect(x + 4, y + 4, 66, 28, '#1a1612'));
            rect(x, y, 66, 28, couleur); rect(x + 16, y + 4, 30, 20, '#3a2a22');          // plus de toit : on voit l'intérieur
            rect(x + 20, y + 8, 8, 12, '#5a3a2a'); rect(x + 32, y + 8, 8, 12, '#5a3a2a'); // les sièges
            for (const [rx, ry] of [[8, -3], [50, 27]]) rect(x + rx, y + ry, 3, 4, '#4a4a4a'); // plus de roues : les moyeux
            ombre(() => rect(x, y, 66, 28, '#6a3a1a'), 0.35);                              // la rouille
        };
        epave(Math.round(W * 0.22), 10, '#8a8a92');
        epave(Math.round(W * 0.7), BAS + 8 > H - 30 ? H - 32 : BAS + 8, '#6a8aa8');
        // Un panneau au bord de la route (vu de dessus : le pied et l'ombre du panneau)
        const PX = Math.round(W * 0.48);
        rect(PX, 30, 3, 20, '#7a7e86'); ombre(() => rect(PX + 3, 44, 26, 6, '#1a1612')); rect(PX - 10, 26, 24, 6, '#3a7a4a');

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
