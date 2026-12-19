/* =========================================================================
   LE CAMP (derrière le soldat, à gauche de l'écran)
   Dessiné par-dessus le désert de combat_decor.js, dans le même pixel art :
   terre battue, fin des voies ferrées (heurtoirs), mur de sacs de sable,
   tentes, entrée du labo, groupe électrogène, caisses, bidons, bois.
   decor_camp(largeur, hauteur, etape) : etape = avancement de la campagne
   (Campagne.etape()) : 1 palissade et tour de guet, 2 la tente de Brutus,
   3 celle de Mira et ses explosifs, 4 celle de Lassie, 5 le courant de la
   centrale (poteau et guirlandes d'ampoules, à la place du groupe électrogène).
   Le feu de camp est animé à part : dessiner_feu(ctx, t).
   ========================================================================= */
const CAMP = {
    bord: 236,                       // x du mur de sacs de sable (le soldat se tient devant)
    feu: { x: 172, y: 318 },         // feu de camp
    labo: { x: 84, y: 142 },         // coin haut-gauche de l'entrée du labo (64×64)
    sergent: { x: 150, y: 120 },     // place du Sergent devant le labo (64×64)
    jeep: { x: 26, y: 214 },         // jeep garée (96×96)
    poteau: { x: 160, y: 58 },       // haut du poteau électrique (étape 5)
    // Guirlandes d'ampoules (étape 5) : [x, y] de départ, [x, y] d'arrivée, creux du fil
    guirlandes: [[[158, 64], [46, 144], 16], [[46, 144], [136, 218], 14], [[134, 218], [122, 350], 10], [[122, 350], [180, 350], 8]]
};

// Les ampoules des guirlandes (aussi des lumières dans les scènes de nuit : campagne.js).
// Calculées une fois : les guirlandes ne bougent pas, et les scènes de nuit les lisent à chaque image.
const AMPOULES_CAMP = CAMP.guirlandes.flatMap(([a, b, creux]) => Array.from({ length: 7 }, (_, k) => {
    const p = (k + 0.5) / 7;
    return { x: Math.round(a[0] + (b[0] - a[0]) * p), y: Math.round(a[1] + (b[1] - a[1]) * p + Math.sin(p * Math.PI) * creux) + 1 };
}));
const ampoules_camp = () => AMPOULES_CAMP;

const decor_camp = (() => {
    const caches = new Map();

    function construire(W, H, etape) {
        const { c, g, r, rect, choix, ombre } = toile_decor(W, H, 7);
        g.imageSmoothingEnabled = false;
        g.drawImage(decor_combat(W, H), 0, 0);
        const B = CAMP.bord;

        // Terre battue du camp (elle recouvre la fin des rails), grain et traces de pas
        rect(0, 0, B, H, '#b28456');
        for (let i = 0; i < B * H * 0.012; i++) rect(r() * B, r() * H, 1 + r() * 2, 1, choix(['#a27448', '#c0946a', '#9a6c42', '#b88c60']));
        for (let i = 0; i < 40; i++) { g.globalAlpha = 0.35; rect(r() * (B - 10), r() * H, 2, 3, '#7e5634'); g.globalAlpha = 1; }
        // Traces de pneus de la jeep jusqu'au mur
        for (const yt of [262, 274]) for (let x = 0; x < B; x += 2) { g.globalAlpha = 0.3; rect(x, yt + Math.round(Math.sin(x / 30) * 2), 1, 3, '#7e5634'); g.globalAlpha = 1; }

        // Fin des voies : heurtoirs rouges et blancs juste devant le mur
        for (const yv of [118, 202]) {
            ombre(() => rect(B + 17, yv + 2, 8, 28, '#5a3420'));
            rect(B + 14, yv, 6, 28, '#6a4a2e');
            for (let y = yv; y < yv + 28; y += 4) rect(B + 14, y, 6, 2, Math.floor((y - yv) / 4) % 2 ? '#ece6da' : '#c83030');
            rect(B + 14, yv, 6, 1, '#f0e8dc');
        }

        // Mur de sacs de sable (deux rangées décalées), avec une entrée pour la jeep
        for (let y = 4; y < H - 6; y += 7) {
            if (y > 250 && y < 290) continue;
            for (const dx of [-16, -4]) {
                const x = B + dx + ((y / 7) % 2 ? 3 : 0);
                ombre(() => rect(x + 3, y + 4, 12, 3, '#5a3420'));
                rect(x, y, 12, 6, '#b9a578'); rect(x, y, 12, 1, '#d6c49a'); rect(x, y + 5, 12, 1, '#8a7a54');
                rect(x + 5, y + 1, 1, 4, '#9a8a60');
            }
        }
        // Chevaux de frise en bois dans l'entrée
        for (const y of [254, 282]) { rect(B - 18, y, 22, 2, '#6a4a2e'); for (let k = 0; k < 4; k++) rect(B - 16 + k * 6, y - 3, 2, 8, '#5a3a24'); }

        // Objets, du fond vers le devant
        const poser = (img, x, y, ombreL = 0) => {
            if (ombreL) ombre(() => { g.beginPath(); g.ellipse(x + img.width / 2 + 4, y + img.height - 3, ombreL, 4, 0, 0, Math.PI * 2); g.fillStyle = '#5a3420'; g.fill(); });
            g.drawImage(img, Math.round(x), Math.round(y));
        };
        poser(OBJETS_CAMP.tente, 6, 8, 26);
        poser(OBJETS_CAMP.tente, 96, 22, 26);
        // Caisses de munitions et bidons près des tentes
        const caisse = (x, y) => { ombre(() => rect(x + 3, y + 3, 14, 10, '#5a3420')); rect(x, y, 14, 10, '#6a7040'); rect(x, y, 14, 1, '#8a9258'); rect(x, y + 4, 14, 1, '#4a5030'); rect(x + 5, y + 6, 4, 2, '#e8c24a'); };
        const bidon = (x, y) => { ombre(() => rect(x + 2, y + 2, 7, 11, '#5a3420')); rect(x, y, 7, 11, '#4e5a30'); rect(x + 1, y + 1, 5, 1, '#6e7a44'); rect(x + 4, y - 2, 2, 2, '#2a2a2a'); };
        caisse(70, 70); caisse(74, 60); bidon(188, 82); bidon(197, 86);

        // Entrée du labo, câble du groupe électrogène, groupe électrogène
        poser(PORTE_LABO.camp, CAMP.labo.x, CAMP.labo.y, 30);
        if (etape < 5) {   // (ensuite, le camp est raccordé à la centrale)
            for (let x = CAMP.labo.x + 56; x < 190; x += 2) rect(x, 196 + Math.round(Math.sin(x / 9) * 2), 2, 1, '#1a1a1a');
            ombre(() => rect(193, 192, 26, 14, '#5a3420'));
            rect(188, 186, 24, 16, '#c8a030'); rect(188, 186, 24, 2, '#e8c050'); rect(190, 190, 8, 8, '#3a3a3a'); rect(200, 190, 9, 2, '#3a3a3a'); rect(200, 194, 9, 2, '#3a3a3a');
            rect(209, 180, 2, 6, '#2a2a2a');
        }

        // Tente de commandement du Sergent, avec son fanion
        poser(OBJETS_CAMP.tenteCommandement, 8, 286, 30);
        caisse(80, 348); caisse(82, 338);

        // Feu de camp : cercle de pierres, bûches (les flammes sont animées à part)
        const { x: fx, y: fy } = CAMP.feu;
        ombre(() => { g.beginPath(); g.ellipse(fx + 2, fy + 4, 15, 6, 0, 0, Math.PI * 2); g.fillStyle = '#3a2010'; g.fill(); });
        for (let a = 0; a < 10; a++) {
            const x = fx + Math.cos(a / 10 * Math.PI * 2) * 12, y = fy + Math.sin(a / 10 * Math.PI * 2) * 5;
            rect(x - 2, y - 2, 4, 3, '#8a8478'); rect(x - 2, y - 2, 4, 1, '#b4aea0');
        }
        rect(fx - 8, fy - 2, 16, 3, '#5a3a24'); rect(fx - 3, fy - 5, 3, 9, '#4a2e1c'); rect(fx - 6, fy, 12, 2, '#2a1a10');
        // Bûches de réserve et rondins pour s'asseoir
        for (let k = 0; k < 3; k++) { rect(fx + 24, fy - 6 + k * 4, 14, 3, '#6a4a2e'); rect(fx + 24, fy - 6 + k * 4, 2, 3, '#c8a070'); }
        rect(fx - 30, fy + 6, 16, 5, '#6a4a2e'); rect(fx - 30, fy + 6, 3, 5, '#c8a070');

        // Étape 1 (après « La Brèche ») : palissade de pieux derrière les sacs, et une tour de guet
        if (etape >= 1) {
            for (let y = 2; y < H - 4; y += 5) {
                if (y > 248 && y < 292) continue;                 // l'entrée de la jeep reste libre
                ombre(() => rect(B - 23, y + 2, 4, 5, '#5a3420'));
                rect(B - 26, y, 4, 5, '#7a5232'); rect(B - 26, y, 1, 5, '#9a6e44'); rect(B - 23, y, 1, 5, '#4a2e1c');
            }
            const tx = 136, ty = 218;                              // entre la jeep et le labo (le haut est caché par le titre du menu)
            ombre(() => rect(tx + 10, ty + 66, 34, 6, '#5a3420'));
            for (const lx of [tx + 2, tx + 28]) { rect(lx, ty + 14, 4, 56, '#6a4a2e'); rect(lx, ty + 14, 1, 56, '#8a6440'); }
            for (let k = 0; k < 3; k++) {                          // croisillons
                const y0 = ty + 20 + k * 16;
                for (let i = 0; i <= 26; i++) { rect(tx + 4 + i, y0 + Math.round(i * 0.55), 1, 2, '#5a3a24'); rect(tx + 30 - i, y0 + Math.round(i * 0.55), 1, 2, '#5a3a24'); }
            }
            for (let y = ty + 18; y < ty + 70; y += 5) rect(tx + 14, y, 6, 1, '#8a6440');   // échelle
            rect(tx + 13, ty + 16, 1, 54, '#5a3a24'); rect(tx + 20, ty + 16, 1, 54, '#5a3a24');
            rect(tx - 2, ty + 10, 38, 5, '#7a5232'); rect(tx - 2, ty + 10, 38, 1, '#a07848');   // plateforme
            for (const lx of [tx - 2, tx + 34]) rect(lx, ty + 2, 2, 9, '#6a4a2e');            // garde-corps
            rect(tx - 2, ty + 3, 38, 2, '#6a4a2e');
            rect(tx - 4, ty - 4, 42, 4, '#5e6a3a'); rect(tx - 4, ty - 4, 42, 1, '#7e8a50');    // toit en toile
        }
        // Étape 2 (après « La Débandade ») : la tente rapiécée de Brutus, près du feu
        if (etape >= 2) poser(OBJETS_CAMP.tenteBrutus, 14, 126, 26);
        // Étape 3 (après « La Casse ») : la tente de Mira près du feu ; ses explosifs au fond du camp, loin
        // des flammes, derrière un panneau… et un cratère (elle a fait un essai)
        if (etape >= 3) {
            poser(OBJETS_CAMP.tenteMira, 90, 334, 26);
            const explosifs = (x, y) => { ombre(() => rect(x + 3, y + 3, 16, 11, '#5a3420')); rect(x, y, 16, 11, '#a83a2a'); rect(x, y, 16, 1, '#d06048'); rect(x, y + 10, 16, 1, '#702018'); rect(x, y + 4, 16, 3, '#e8c24a'); for (let k = 0; k < 4; k++) rect(x + 1 + k * 4, y + 4, 2, 3, '#2a2a2a'); };
            explosifs(172, 30); explosifs(189, 32); explosifs(180, 20);
            rect(163, 34, 2, 14, '#6a4a2e'); rect(158, 26, 12, 9, '#2a2a2a'); rect(159, 27, 10, 7, '#e8c24a'); rect(163, 28, 2, 3, '#2a2a2a'); rect(163, 32, 2, 1, '#2a2a2a');
            const rond = (x, y, l, h, coul) => { g.beginPath(); g.ellipse(x, y, l, h, 0, 0, Math.PI * 2); g.fillStyle = coul; g.fill(); };
            rond(190, 64, 15, 7, '#8a5c38'); rond(190, 64, 12, 5, '#4a2e1c'); rond(191, 65, 8, 3, '#2a1a10');
            for (const [x, y] of [[171, 60], [207, 58], [176, 72], [204, 71], [190, 54], [212, 66]]) rect(x, y, 3, 2, '#4a2e1c');
        }
        // Étape 4 (après « Le Courant ») : la tente de Lassie, de l'autre côté du feu
        if (etape >= 4) poser(OBJETS_CAMP.tenteLassie, 148, 336, 26);
        // Étape 5 (après « Dispersez-vous ») : la ligne de la centrale arrive au camp
        if (etape >= 5) {
            const { x: px, y: py } = CAMP.poteau;
            const fil = (a, b, creux) => { const n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); for (let k = 0; k <= n; k++) { const p = k / n; rect(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p + Math.sin(p * Math.PI) * creux, 1, 1, '#1e1a18'); } };
            fil([px - 8, py + 5], [B + 20, 0], 8); fil([px + 9, py + 5], [B + 40, 0], 8);   // elle vient de la route
            ombre(() => rect(px + 3, py + 58, 14, 3, '#5a3420'));
            rect(px - 1, py, 4, 60, '#6a4a2e'); rect(px - 1, py, 1, 60, '#8a6440');
            rect(px - 10, py + 6, 22, 3, '#5a3a24'); rect(px - 10, py + 6, 22, 1, '#8a6440');
            for (const x of [px - 9, px + 9]) rect(x, py + 3, 2, 3, '#b8c8c8');           // isolateurs
            rect(px - 4, py + 18, 9, 11, '#6a7278'); rect(px - 4, py + 18, 9, 1, '#9aa4aa'); rect(px, py + 21, 2, 4, '#f0d060');   // coffret
            fil([px - 4, py + 28], [CAMP.labo.x + 57, CAMP.labo.y + 5], 6);               // … et nourrit le labo
            for (const [a, b, creux] of CAMP.guirlandes) fil(a, b, creux);
            for (const { x, y } of ampoules_camp()) {
                g.globalAlpha = 0.28; rect(x - 2, y - 1, 5, 5, '#ffe080'); g.globalAlpha = 1;
                rect(x, y, 2, 3, '#ffe890'); rect(x, y - 1, 2, 1, '#2a2a2a');
            }
        }
        return c;
    }

    return (largeur = MONDE.largeur, hauteur = MONDE.hauteur, etape = 0) => {
        // (refait une fois les images du camp chargées : le menu le dessine dès le départ)
        const pret = [OBJETS_CAMP.tente, OBJETS_CAMP.tenteCommandement, OBJETS_CAMP.tenteBrutus, OBJETS_CAMP.tenteMira, OBJETS_CAMP.tenteLassie, PORTE_LABO.camp].every(i => i.complete && i.naturalWidth);
        const W = Math.round(largeur), cle = W + 'x' + hauteur + ':' + etape + (pret ? '' : ':chargement');
        if (!caches.has(cle)) {
            if (caches.size > 4) caches.clear();
            caches.set(cle, construire(W, hauteur, etape));
        }
        return caches.get(cle);
    };
})();

// Flammes du feu de camp (t en secondes) : quelques langues de feu qui dansent, et des braises
function dessiner_feu(ctx, t) {
    const { x, y } = CAMP.feu;
    const couleurs = ['#ff5a1a', '#ff8a2a', '#ffc040', '#fff0a0'];
    for (let k = 0; k < 4; k++) {
        const h = 9 - k * 2 + Math.round(Math.sin(t * 9 + k * 1.7) * 2);
        const l = 10 - k * 2.5;
        ctx.fillStyle = couleurs[k];
        ctx.fillRect(Math.round(x - l / 2 + Math.sin(t * 7 + k) * 1.5), Math.round(y - 3 - h), Math.round(l), h);
    }
    ctx.fillStyle = '#ffb040';
    for (let k = 0; k < 3; k++) {
        const age = (t * 0.8 + k / 3) % 1;
        ctx.globalAlpha = 1 - age;
        ctx.fillRect(Math.round(x - 2 + Math.sin(t * 3 + k * 2) * 4), Math.round(y - 12 - age * 18), 1, 1);
    }
    ctx.globalAlpha = 1;
}

/* La nuit : un voile sombre sur le monde, percé par des lumières.
   lumieres : [{ x, y, r, force }] (cercles qui éclairent, force de 0 à 1)
   ou [{ cone: true, x, y, longueur, angle, force }] (faisceau d'une lampe vers la droite).
   Dessiné en coordonnées du monde, sur un petit canvas : le voile reste en pixel art. */
const nuit = (() => {
    let voile = null;
    return function dessiner_nuit(ctx, largeur, hauteur, lumieres, opacite = 0.88) {
        const W = Math.max(1, Math.round(largeur)), H = Math.max(1, Math.round(hauteur));
        if (!voile || voile.width !== W || voile.height !== H) { voile = document.createElement('canvas'); voile.width = W; voile.height = H; }
        const v = voile.getContext('2d');
        v.globalCompositeOperation = 'source-over';
        v.clearRect(0, 0, W, H);
        v.fillStyle = `rgba(6, 10, 28, ${opacite})`;
        v.fillRect(0, 0, W, H);
        v.globalCompositeOperation = 'destination-out';
        for (const l of lumieres) {
            const f = l.force ?? 1;
            if (l.cone) {
                // Faisceau : un triangle qui s'ouvre vers la droite, plus faible au bout
                const d = v.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.longueur);
                d.addColorStop(0, `rgba(0,0,0,${f})`); d.addColorStop(0.7, `rgba(0,0,0,${f * 0.85})`); d.addColorStop(1, 'rgba(0,0,0,0)');
                v.fillStyle = d;
                v.beginPath();
                v.moveTo(l.x, l.y);
                v.lineTo(l.x + l.longueur, l.y - Math.tan(l.angle) * l.longueur);
                v.lineTo(l.x + l.longueur, l.y + Math.tan(l.angle) * l.longueur);
                v.closePath();
                v.fill();
            } else {
                const d = v.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
                d.addColorStop(0, `rgba(0,0,0,${f})`); d.addColorStop(0.6, `rgba(0,0,0,${f * 0.7})`); d.addColorStop(1, 'rgba(0,0,0,0)');
                v.fillStyle = d;
                v.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
            }
        }
        ctx.drawImage(voile, 0, 0, W, H);
    };
})();

/* Le Sergent au camp (menu et intros de la campagne) : il respire (un pixel
   de haut en bas) et la fumée de son cigare monte en volutes. */
function dessiner_sergent(c, x, y, t, images = SPRITES_SERGENT, parle = false) {
    const sy = y + Math.round((Math.sin(t * 2.6) + 1) / 2);
    c.drawImage(images[parle ? 1 : 0], x, sy);
    c.fillStyle = '#c8c8c8';
    for (let k = 0; k < 4; k++) {
        const age = (t * 0.6 + k / 4) % 1;
        c.globalAlpha = 0.7 * (1 - age);
        c.fillRect(Math.round(x + 42 + Math.sin(t * 2 + k * 1.7) * 2 + age * 4), Math.round(sy + 12 - age * 22), age > 0.5 ? 2 : 1, age > 0.5 ? 2 : 1);
    }
    c.globalAlpha = 1;
}
