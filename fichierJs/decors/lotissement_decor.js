/* =========================================================================
   DÉCOR DU LOTISSEMENT (chapitre 3, mission 3), vu de dessus comme la zone de
   combat, au coucher du soleil (il se couche à l'ouest, à gauche : les ombres
   partent vers la droite).
   De haut en bas : les toits des maisons, leurs jardins (pelouse, massifs de
   fleurs, nains, boîtes aux lettres, niche, piscine gonflable…), le trottoir,
   la rue (sans marquage, une plaque d'égout, un vélo couché), le trottoir d'en
   face, d'autres jardins et le bord des toits d'en face.
   Les murets de pierre entre les jardins sont dessinés à part (murets.js) :
   ils s'abîment et tombent. LOTISSEMENT donne les bandes, en hauteur des pieds.
   Toujours le même (hasard à graine) ; recalculé si la largeur change.
   ========================================================================= */
const LOTISSEMENT = {
    jardinsHaut: [30, 186],      // pelouses du haut (y)
    rue: [196, 286],             // la chaussée
    jardinsBas: [296, 400]       // pelouses du bas
};

const decor_lotissement = (() => {
    const caches = new Map();

    function hasard(graine) {
        let s = graine >>> 0;
        return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    }

    function construire(W, H) {
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        const r = hasard(2207);
        const rect = (x, y, l, h, couleur) => { g.fillStyle = couleur; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(h))); };
        const choix = liste => liste[Math.floor(r() * liste.length)];
        const ombre = (fn, a = 0.28) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
        const rond = (x, y, rx, ry, couleur) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = couleur; g.fill(); };
        const [JH0, JH1] = LOTISSEMENT.jardinsHaut, [R0, R1] = LOTISSEMENT.rue, [JB0] = LOTISSEMENT.jardinsBas;

        /* ---------- Pelouses ---------- */
        const pelouse = (y0, y1) => {
            rect(0, y0, W, y1 - y0, '#6a8a3e');
            for (let i = 0; i < W * (y1 - y0) / 30; i++) rect(r() * W, y0 + r() * (y1 - y0), 1, 2, choix(['#5e7e36', '#78984a', '#628438', '#82a052']));
            // Les bandes de tonte, une par jardin
            for (let x = 0; x < W; x += 90) ombre(() => rect(x, y0, 45, y1 - y0, '#8aaa58'), 0.12);
        };
        pelouse(JH0, JH1);
        pelouse(JB0, H);

        /* ---------- Toits des maisons (en haut, et le bord de ceux d'en face) ---------- */
        const toit = (x, y, l, h, couleur, fonce) => {
            rect(x, y, l, h, couleur);
            for (let ty = y + 3; ty < y + h; ty += 5) for (let tx = x + ((ty / 5) % 2 ? 0 : 4); tx < x + l; tx += 8) rect(tx, ty, 7, 1, fonce);   // tuiles
            rect(x, y + h - 2, l, 2, '#3a2a22');                                     // gouttière
        };
        for (let x = -20; x < W; x += 150) {
            const l = 110 + Math.round(r() * 20), couleur = choix([['#b4553a', '#8e3e2a'], ['#9a4a36', '#76362a'], ['#7a6a62', '#5a4c46']]);
            toit(x, -4, l, 30, couleur[0], couleur[1]);
            rect(x + l - 26, 2, 8, 12, '#8a7a70'); rect(x + l - 26, 2, 8, 2, '#5a4a40');   // cheminée
            ombre(() => rect(x + 8, 26, l, 6, '#1e1a14'));
        }
        for (let x = -60; x < W; x += 150) {
            const couleur = choix([['#b4553a', '#8e3e2a'], ['#9a4a36', '#76362a']]);
            toit(x, H - 8, 120, 12, couleur[0], couleur[1]);
        }

        /* ---------- Trottoirs et rue ---------- */
        for (const [y0, y1] of [[JH1, R0], [R1, JB0]]) {
            rect(0, y0, W, y1 - y0, '#b8b2a6');
            for (let x = 0; x < W; x += 24) rect(x, y0, 1, y1 - y0, '#9e988c');
            for (let i = 0; i < W * 0.3; i++) rect(r() * W, y0 + r() * (y1 - y0), 1, 1, choix(['#aaa498', '#c4beb2']));
        }
        rect(0, R0, W, R1 - R0, '#55555a');
        for (let i = 0; i < W * 3; i++) rect(r() * W, R0 + r() * (R1 - R0), 1, 1, choix(['#4c4c52', '#606066', '#5a5a5e']));
        for (let i = 0; i < W * 0.02; i++) ombre(() => rect(r() * W, R0 + 6 + r() * (R1 - R0 - 20), 30 + r() * 50, 8 + r() * 10, '#626268'), 0.5);
        rect(0, R0, W, 2, '#d6d0c4'); rect(0, R1 - 2, W, 2, '#d6d0c4');            // bordures
        // Plaque d'égout, et un vélo d'enfant couché sur la chaussée
        const PE = Math.round(W * 0.66);
        rond(PE, R0 + 46, 11, 7, '#3e3e44'); for (let k = -8; k <= 8; k += 4) rect(PE + k, R0 + 42, 1, 8, '#2e2e34');
        const VX = Math.round(W * 0.3), VY = R0 + 30;
        g.strokeStyle = '#2a2a2e'; g.lineWidth = 2;
        for (const dx of [0, 26]) { g.beginPath(); g.ellipse(VX + dx, VY, 8, 5, 0, 0, Math.PI * 2); g.stroke(); }
        rect(VX, VY - 1, 26, 2, '#d0403a'); rect(VX + 8, VY - 6, 2, 6, '#d0403a'); rect(VX + 22, VY - 7, 6, 2, '#2a2a2e');

        /* ---------- Les jardins ---------- */
        // Haies basses le long du trottoir (elles ne gênent personne, mais on s'en sert pour viser)
        const haie = (y) => { for (let x = 0; x < W; x += 6) { rect(x, y, 6, 6, choix(['#3e5e2a', '#46682e', '#365424'])); rect(x + 1, y, 3, 1, '#5e8040'); } };
        haie(JH1 - 8);
        haie(JB0);
        // Massifs de fleurs, nains de jardin, boîtes aux lettres, une niche, une piscine gonflable
        const fleurs = (x, y) => { rect(x, y, 30, 10, '#5a3e28'); for (let k = 0; k < 9; k++) rect(x + 2 + r() * 26, y + 1 + r() * 7, 2, 2, choix(['#e8484a', '#f0d040', '#e870b0', '#f4f0e8', '#8a5ad0'])); };
        const nain = (x, y) => {
            ombre(() => rect(x + 4, y + 9, 6, 3, '#1e1a14'));
            rect(x + 1, y + 6, 6, 5, '#3a6ac0'); rect(x + 2, y + 3, 4, 3, '#f0c8a0'); rect(x + 2, y + 5, 4, 3, '#f4f0e8');   // corps, visage, barbe
            rect(x + 2, y, 4, 3, '#d0302a'); rect(x + 3, y - 2, 2, 2, '#d0302a');                                         // bonnet
        };
        const boite = (x, y) => { rect(x + 3, y + 6, 2, 10, '#5a4a3a'); rect(x, y, 9, 7, '#2e5a8a'); rect(x, y, 9, 2, '#3e6e9e'); rect(x + 7, y - 2, 1, 4, '#d0302a'); };
        const niche = (x, y) => {
            ombre(() => rect(x + 4, y + 4, 24, 20, '#1e1a14'));
            rect(x, y, 22, 18, '#a0603a'); for (let k = 2; k < 18; k += 4) rect(x, y + k, 22, 1, '#7a4628');
            rect(x - 1, y - 2, 24, 4, '#6a3a26'); rect(x + 7, y + 8, 8, 10, '#2a1a12');                            // toit, entrée
            rond(x + 30, y + 15, 4, 3, '#b0b0b8'); rond(x + 30, y + 15, 2.5, 1.8, '#5a3a22');                        // la gamelle
        };
        const piscine = (x, y) => { rond(x, y, 22, 13, '#3a8ad0'); rond(x, y, 18, 10, '#6ab8f0'); rect(x - 6, y - 2, 8, 2, '#a8dcff'); for (let a = 0; a < 6; a++) rect(x - 22 + a * 8, y - 13 + (a % 2) * 24, 6, 3, a % 2 ? '#f0d040' : '#e8484a'); };
        for (let x = 30; x < W; x += 90) {
            fleurs(x + r() * 20, JH0 + 8 + r() * 14);
            if (r() < 0.6) nain(x + 40 + r() * 20, JH0 + 60 + r() * 40);
            boite(x + 60, JH1 - 22);
            fleurs(x + r() * 30, H - 30 + r() * 6);
        }
        niche(Math.round(W * 0.52), JH0 + 70);
        piscine(Math.round(W * 0.84), JH0 + 54);
        nain(Math.round(W * 0.2), JB0 + 40);
        // Lampadaires sur les trottoirs, déjà allumés
        for (let x = 70; x < W; x += 180) for (const [y, sens] of [[JH1 + 2, 1], [R1 + 2, 1]]) {
            ombre(() => rect(x + 4, y + 4, 14, 3, '#1e1a14'));
            rect(x, y, 4, 4, '#3a3a40'); rect(x + 1, y - 18 * sens + 2, 2, 18, '#4a4a52'); rect(x - 2, y - 18, 8, 4, '#f4e08a');
            ombre(() => rond(x + 2, y - 10, 22, 14, '#ffe8a0'), 0.12);
        }

        /* ---------- Le coucher de soleil : tout est doré à gauche, plus bleu à droite ---------- */
        const ciel = g.createLinearGradient(0, 0, W, 0);
        ciel.addColorStop(0, 'rgba(255, 150, 60, 0.22)');
        ciel.addColorStop(0.5, 'rgba(230, 110, 80, 0.12)');
        ciel.addColorStop(1, 'rgba(60, 50, 110, 0.22)');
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
