/* =========================================================================
   DÉCORS DE LA CENTRALE (chapitre 4, mission 1), vus de dessus comme la zone
   de combat, en fin d'après-midi.
   - decor_ligne(W, H) : la route qui mène à la centrale. Elle se répète sans
     raccord visible (tout ce qui dépasse à droite revient à gauche) : la
     mission la fait défiler quand on avance (centrale.js). En haut, la ligne à
     haute tension et ses pylônes ; au milieu, la route goudronnée, fissurée ;
     en bas, le bas-côté, la glissière et les buissons secs.
   - decor_centrale(H) : l'entrée de la centrale, qui arrive par la droite au
     bout de la route : le grillage et son portail ouvert, la salle des
     turbines aux fenêtres allumées (le seul endroit de la zone qui a encore du
     courant), les deux tours de refroidissement, le poste électrique.
     Les fumées des tours et le clignotement des lampes sont animés à part.
   Toujours les mêmes (hasard à graine) ; recalculés si la taille change.
   ========================================================================= */
const ROUTE_LIGNE = { haut: 78, bas: 352, milieu: 215 };   // la chaussée (le terrain de la mission)
const CENTRALE = {
    largeur: 560,          // l'entrée de la centrale (decor_centrale)
    grillage: 44,          // x du grillage (depuis le bord gauche de l'image)
    portail: [168, 262],   // y du portail ouvert : la route passe par là
    tours: [{ x: 430, y: 104, r: 62 }, { x: 448, y: 300, r: 58 }]
};

// Un hasard à graine : toujours les mêmes tirages
const hasard_centrale = graine => { let s = graine >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

const decor_ligne = (() => {
    const caches = new Map();

    function construire(W, H) {
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        const r = hasard_centrale(2611);
        const rect = (x, y, l, h, couleur) => {
            g.fillStyle = couleur;
            // Ce qui dépasse à droite revient à gauche (et inversement) : l'image se répète sans raccord
            for (const d of [-W, 0, W]) g.fillRect(Math.round(x + d), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(h)));
        };
        const choix = liste => liste[Math.floor(r() * liste.length)];
        const ombre = (fn, a = 0.3) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
        const { haut: RH, bas: RB, milieu: RM } = ROUTE_LIGNE;

        /* ---------- Le sable, de part et d'autre de la route ---------- */
        rect(0, 0, W, H, '#c4956a');
        for (let i = 0; i < W * 0.04; i++) ombre(() => rect(r() * W, r() * H, 20 + r() * 50, 5 + r() * 10, choix(['#b07a52', '#d4a87c', '#a86c48'])), 0.35);
        for (let i = 0; i < W * 2.5; i++) rect(r() * W, r() * H, 1 + r() * 2, 1, choix(['#b8885e', '#d2a57a', '#ad7c55', '#c99c70']));

        /* ---------- La route : le goudron, ses bords effrités, ses fissures, la ligne du milieu ---------- */
        rect(0, RH, W, RB - RH, '#5a5652');
        for (let i = 0; i < W * 4; i++) rect(r() * W, RH + r() * (RB - RH), 1, 1, choix(['#4e4a46', '#66625c', '#605c56', '#52504c']));
        for (let i = 0; i < W * 0.03; i++) ombre(() => rect(r() * W, RH + 6 + r() * (RB - RH - 12), 16 + r() * 40, 4 + r() * 8, choix(['#4a4642', '#6a665e'])), 0.4);
        // Les bords rongés par le sable
        for (let x = 0; x < W; x += 2) {
            rect(x, RH - 2 + Math.round(r() * 3), 2, 3, '#b8885e');
            rect(x, RB - 2 + Math.round(r() * 3), 2, 3, '#b8885e');
        }
        // Les lignes blanches du bord (usées) et les tirets du milieu (un tous les 50 : ils se raccordent)
        for (let x = 0; x < W; x += 1) {
            if (r() > 0.18) rect(x, RH + 8, 1, 2, '#d8d4c8');
            if (r() > 0.18) rect(x, RB - 10, 1, 2, '#d8d4c8');
        }
        const pas = W / Math.max(1, Math.round(W / 50));
        for (let x = 0; x < W; x += pas) rect(x + 6, RM - 2, pas * 0.5, 3, r() > 0.25 ? '#e8d890' : '#a8a080');
        // Fissures, nids-de-poule, traces de pneus
        for (let i = 0; i < W * 0.025; i++) {
            let x = r() * W, y = RH + 14 + r() * (RB - RH - 28);
            for (let k = 0; k < 10 + r() * 14; k++) { rect(x, y, 1, 1, '#2e2c2a'); x += r() < 0.6 ? 1 : 0; y += r() < 0.5 ? 1 : -1; }
        }
        for (let i = 0; i < W * 0.006; i++) {
            const x = r() * W, y = RH + 20 + r() * (RB - RH - 40), l = 8 + r() * 10;
            rect(x, y, l, l * 0.5, '#3a3836'); rect(x + 1, y, l - 2, 1, '#2a2826'); rect(x + 2, y + l * 0.5 - 1, l - 3, 1, '#77726a');
        }
        for (const y of [RH + 40, RB - 46]) for (let x = 0; x < W; x += 3) if (r() > 0.55) rect(x, y + Math.round(Math.sin(x / 60) * 2), 3, 2, '#4a4642');

        /* ---------- En haut : la ligne à haute tension ---------- */
        // Un pylône tous les W/3 (ils se raccordent), vu de dessus : un carré en treillis, son ombre
        const ecart = W / Math.max(1, Math.round(W / 270));
        const CABLES = [24, 34, 44];
        for (let x = ecart * 0.3; x < W; x += ecart) {
            ombre(() => rect(x + 4, 46, 24, 26, '#3a2414'), 0.25);
            rect(x - 2, 20, 28, 28, '#6a6e72');
            rect(x, 22, 24, 24, '#9a9ea2');
            for (let k = 0; k < 24; k += 2) { rect(x + k, 22 + k, 2, 2, '#5a5e62'); rect(x + 22 - k, 22 + k, 2, 2, '#5a5e62'); }
            rect(x + 9, 31, 6, 6, '#4a4e52');
            rect(x - 8, 22, 40, 2, '#7a7e82');   // la traverse qui tient les câbles
            for (const y of CABLES) { rect(x - 9, y - 1, 3, 4, '#d8e0e8'); rect(x + 30, y - 1, 3, 4, '#d8e0e8'); }   // les isolateurs
        }
        // Les câbles (et leur ombre sur le sable, plus bas)
        for (const y of CABLES) {
            for (let x = 0; x < W; x++) {
                const creux = Math.round(Math.sin(((x - ecart * 0.3) / ecart) * Math.PI) * 2);
                rect(x, y + Math.abs(creux), 1, 1, '#2a2c30');
                if (x % 2) ombre(() => rect(x, y + 26 + Math.abs(creux), 1, 1, '#3a2414'), 0.2);
            }
        }

        /* ---------- En bas : la glissière, les bornes, les buissons ---------- */
        for (let x = 0; x < W; x++) { rect(x, RB + 14, 1, 2, '#a8acb0'); rect(x, RB + 16, 1, 1, '#6a6e72'); }
        for (let x = 0; x < W; x += W / Math.max(1, Math.round(W / 40))) rect(x, RB + 12, 3, 8, '#5a5e62');
        for (let i = 0; i < W * 0.012; i++) {
            const x = r() * W, y = RB + 26 + r() * (H - RB - 34);
            for (let k = 0; k < 9; k++) rect(x + Math.cos(k) * 4 * r(), y + Math.sin(k) * 3 * r(), 2, 2, choix(['#7a6a3a', '#8e7c44', '#5e5028']));
        }
        for (let i = 0; i < W * 0.01; i++) {
            const x = r() * W, y = 4 + r() * 10;
            rect(x, y, 3, 2, choix(['#8a6a4a', '#7a5a3a']));
        }

        /* ---------- Fin d'après-midi : une lumière chaude qui vient de la droite ---------- */
        g.fillStyle = 'rgba(255, 150, 70, 0.1)';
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

const decor_centrale = (() => {
    const caches = new Map();

    function construire(H) {
        const W = CENTRALE.largeur, G = CENTRALE.grillage, [P0, P1] = CENTRALE.portail;
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        const r = hasard_centrale(7711);
        const rect = (x, y, l, h, couleur) => { g.fillStyle = couleur; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(h))); };
        const rond = (x, y, rx, ry, couleur) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = couleur; g.fill(); };
        const ombre = (fn, a = 0.3) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; };
        const { haut: RH, bas: RB } = ROUTE_LIGNE;

        /* ---------- Le sol : du béton derrière le grillage (la route arrive par la gauche) ---------- */
        rect(G, 0, W - G, H, '#8e8a84');
        for (let i = 0; i < W * 5; i++) rect(G + r() * (W - G), r() * H, 1, 1, ['#86827c', '#96928c', '#7e7a74'][Math.floor(r() * 3)]);
        for (let y = 0; y < H; y += 40) rect(G, y, W - G, 1, '#7a766f');           // les joints des dalles
        for (let x = G + 30; x < W; x += 60) rect(x, 0, 1, H, '#7a766f');
        rect(G, P0 + 6, W - G, P1 - P0 - 12, '#5a5652');                           // l'allée goudronnée
        for (let x = G + 10; x < W; x += 30) rect(x, (P0 + P1) / 2 - 1, 14, 3, '#e8d890');

        /* ---------- La salle des turbines (en haut) et ses fenêtres de toit allumées ---------- */
        ombre(() => rect(118, 30, 214, 118, '#2a2420'));
        rect(108, 18, 214, 118, '#a8a49c');
        rect(108, 18, 214, 4, '#c8c4bc'); rect(108, 132, 214, 4, '#7a766e');
        for (let x = 120; x < 310; x += 26) for (const y of [34, 78]) {
            rect(x, y, 18, 30, '#3a3a40');
            rect(x + 2, y + 2, 14, 26, '#ffd870');                                  // la lumière : il y a du courant ici
            rect(x + 2, y + 2, 14, 3, '#fff0b0');
        }
        for (let x = 112; x < 318; x += 34) { rect(x, 122, 10, 10, '#6a6e72'); rect(x + 2, 124, 6, 6, '#3a3e42'); }   // les ventilations

        /* ---------- Le poste électrique (en bas) : transformateurs, isolateurs, barres ---------- */
        rect(118, 276, 196, 104, '#9a968e');
        for (let x = 118; x <= 314; x += 4) { rect(x, 276, 1, 1, '#c8ccd0'); rect(x, 379, 1, 1, '#c8ccd0'); }
        for (let y = 276; y <= 380; y += 4) { rect(118, y, 1, 1, '#c8ccd0'); rect(314, y, 1, 1, '#c8ccd0'); }
        for (let k = 0; k < 4; k++) {
            const x = 132 + k * 46;
            ombre(() => rect(x + 4, 300, 30, 40, '#2a2420'));
            rect(x, 292, 30, 40, '#5a6a5e'); rect(x, 292, 30, 3, '#7a8a7e');
            for (let i = 0; i < 3; i++) { rect(x + 5 + i * 9, 286, 4, 8, '#d8e0e8'); rect(x + 5 + i * 9, 286, 4, 2, '#ffffff'); }
            for (let y = 300; y < 330; y += 5) rect(x + 2, y, 26, 1, '#4a5a4e');   // les ailettes
        }
        for (const y of [346, 356, 366]) rect(124, y, 186, 2, '#3a3c40');           // les barres

        /* ---------- Les deux tours de refroidissement (vues de dessus : un anneau de béton) ---------- */
        for (const t of CENTRALE.tours) {
            ombre(() => rond(t.x + 10, t.y + 12, t.r, t.r * 0.95, '#2a2420'), 0.35);
            rond(t.x, t.y, t.r, t.r * 0.95, '#b8b4ac');
            rond(t.x - 6, t.y - 6, t.r * 0.9, t.r * 0.86, '#c8c4bc');
            rond(t.x, t.y, t.r * 0.72, t.r * 0.68, '#3a3a3e');                       // le trou de la tour
            rond(t.x, t.y, t.r * 0.62, t.r * 0.58, '#5a6a74');                       // l'eau chaude au fond
        }

        /* ---------- Le grillage, avec son portail ouvert (les deux battants rabattus) ---------- */
        for (let y = 0; y < H; y += 2) {
            if (y > P0 && y < P1) continue;
            rect(G + ((y / 2) % 2), y, 1, 1, '#c8ccd0');
            rect(G + 3 - ((y / 2) % 2), y, 1, 1, '#8a8e92');
        }
        for (let y = 0; y < H; y += 36) if (y < P0 - 4 || y > P1 + 4) rect(G - 1, y, 6, 4, '#5a5e62');
        rect(G - 2, P0 - 6, 8, 8, '#4a4e52'); rect(G - 2, P1 - 2, 8, 8, '#4a4e52');      // les piliers
        for (const [y0, sens] of [[P0, 1], [P1, -1]]) for (let k = 0; k < 40; k += 2) rect(G + 4 + k, y0 + sens * (2 + k * 0.08), 2, 2, k % 4 ? '#9a9ea2' : '#6a6e72');
        // Le panneau jaune à l'éclair, à côté du portail
        rect(G - 34, P0 - 34, 26, 20, '#3a3a3a'); rect(G - 32, P0 - 32, 22, 16, '#f0c830');
        g.fillStyle = '#1a1a1a';
        g.beginPath(); g.moveTo(G - 20, P0 - 31); g.lineTo(G - 26, P0 - 23); g.lineTo(G - 21, P0 - 23); g.lineTo(G - 24, P0 - 17); g.lineTo(G - 16, P0 - 26); g.lineTo(G - 21, P0 - 26); g.closePath(); g.fill();
        rect(G - 22, P0 - 14, 2, 10, '#5a5e62');

        /* ---------- Les câbles de la route arrivent sur un dernier portique ---------- */
        rect(G + 10, 18, 30, 30, '#6a6e72'); rect(G + 12, 20, 26, 26, '#9a9ea2');
        for (let k = 0; k < 26; k += 2) { rect(G + 12 + k, 20 + k, 2, 2, '#5a5e62'); rect(G + 36 - k, 20 + k, 2, 2, '#5a5e62'); }
        for (const y of [24, 34, 44]) { for (let x = 0; x < G + 10; x++) rect(x, y, 1, 1, '#2a2c30'); for (let x = G + 40; x < 108; x++) rect(x, y, 1, 1, '#2a2c30'); }

        /* ---------- La même lumière de fin d'après-midi que la route ---------- */
        g.fillStyle = 'rgba(255, 150, 70, 0.1)';
        g.fillRect(G, 0, W - G, H);
        return c;
    }

    return (hauteur = MONDE.hauteur) => {
        const cle = String(hauteur);
        if (!caches.has(cle)) caches.set(cle, construire(hauteur));
        return caches.get(cle);
    };
})();

// Les fumées des tours et les lampes du portail (animées), sur l'entrée de la centrale posée en x
function animer_centrale(ctx, x, t) {
    ctx.save();
    for (const tour of CENTRALE.tours) {
        for (let k = 0; k < 7; k++) {
            const a = (t * 0.18 + k / 7) % 1;
            ctx.globalAlpha = 0.45 * (1 - a);
            ctx.fillStyle = '#f4f4f0';
            ctx.beginPath();
            ctx.ellipse(x + tour.x + a * 60 + Math.sin(t + k) * 4, tour.y - a * 30, tour.r * (0.35 + a * 0.5), tour.r * (0.3 + a * 0.4), 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    // Les deux lampes du portail (elles grésillent un peu)
    const [P0, P1] = CENTRALE.portail, allume = Math.sin(t * 23) > -0.85;
    for (const y of [P0 - 10, P1 + 10]) {
        ctx.globalAlpha = allume ? 0.25 : 0.12;
        ctx.fillStyle = '#ffe080';
        ctx.beginPath(); ctx.arc(x + CENTRALE.grillage + 2, y, 26, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = allume ? '#fff4b0' : '#c8b060';
        ctx.fillRect(Math.round(x + CENTRALE.grillage), y - 2, 4, 4);
    }
    ctx.restore();
}
