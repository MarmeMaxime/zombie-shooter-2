/* =========================================================================
   LA RÉSERVE DU TORRÉFACTEUR (les dessins de la caisse au café, lootbox.js)
   Un comptoir en pixel art : le sac se remplit avec les grains du joueur, le
   moulin tourne, son tiroir s'ouvre et l'objet gagné en sort.
   Derrière le comptoir, Monsieur Andrée, qui tient le magasin.
   La scène fait 100 pixels de haut ; sa largeur suit celle de l'écran.
   ========================================================================= */
const Cafe = (() => {
    const H = 100, SOL = 78;          // hauteur de la scène, dessus du comptoir
    const OUVERTURE = 4.3;            // secondes entre le départ du moulin et l'objet (calé sur le suspense)
    const GRAINS = ['#3a2014', '#5a3420', '#7a4a2c', '#4a2a1a'];

    /* ---------- Petites images (boutons, soldes) ---------- */
    const COULEURS = { k: '#140a06', b: '#4a2a1a', m: '#6e4026', c: '#b07a4c', j: '#c8a06a', J: '#e6c690', o: '#8a5a2c', O: '#b07a40', g: '#6a7078', G: '#a0a8b0', w: '#e8e0d0' };
    function image(lignes) {
        const c = document.createElement('canvas');
        c.width = Math.max(...lignes.map(l => l.length)); c.height = lignes.length;
        const g = c.getContext('2d');
        lignes.forEach((l, y) => [...l].forEach((p, x) => { if (COULEURS[p]) { g.fillStyle = COULEURS[p]; g.fillRect(x, y, 1, 1); } }));
        return c.toDataURL();
    }
    const IMAGES = {
        grain: image([
            '....kkkkk...',
            '..kkmccmmkk.',
            '.kmccmmmkbmk',
            '.kccmmmkbmmk',
            'kmcmmmkbmmbk',
            'kmmmmkbmmmbk',
            'kmmmkbmmmbbk',
            'kmmkbmmmbbk.',
            'kmkbmmmbbbk.',
            '.kkbbbbbkk..',
            '...kkkkk....']),
        caisse: image([
            'kkkkkkkkkkkkkkkk',
            'kOOOOOOOOOOOOOOk',
            'kOookOookOookOok',
            'kkkkkkkkkkkkkkkk',
            'kgOOOOOOOOOOOOgk',
            'kGooookwwkooooGk',
            'kgoookwwwwkooogk',
            'kgoookkwwkkooogk',
            'kgoookwwwwkooogk',
            'kGooookwwkooooGk',
            'kgoooookkooooogk',
            'kgOOOOOOOOOOOOgk',
            'kkkkkkkkkkkkkkkk']),
        sac: image([
            '...kkkkkkkkkk...',
            '..kbmcmbmcmmbk..',
            '.kmcmbmcmbmcmmk.',
            '.kJJJJJJJJJJJjk.',
            '.kkjjjjjjjjjjkk.',
            '..kJjjjjjjjjok..',
            '.kJjjjjkkjjjjok.',
            '.kJjjjkmbkjjjok.',
            'kJjjjkmkbmkjjjok',
            'kJjjjkkbmbkjjjok',
            'kJjjjjkbmkjjjjok',
            'kJjjjjjkkjjjjook',
            '.kjjjjjjjjjjook.',
            '..kkkkkkkkkkkk..'])
    };

    /* ---------- L'état de la scène ---------- */
    let toile = null, ctx = null, W = 300, fond = null, animation = null, dernier = 0, t = 0;
    let grains_en_poche = () => 0;
    let mouture = null;               // { debut, t, couleur, objet: { image, filtre, anime } } : le moulin tourne, puis l'objet sort
    let angle = 0;                    // de la manivelle
    let parole = 0;                   // Monsieur Andrée parle jusqu'à cet instant (t)
    let poussieres = [];              // { x, y, vx, vy, age, vie, couleur, taille, poids, voile }
    const r = (g, x, y, l, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), l, h); };
    const entre = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
    // La manivelle accélère, puis s'arrête net
    const elan = () => (mouture ? entre(mouture.t, 0.6, 2.4) * (1 - entre(mouture.t, 3.1, 3.35)) : 0);

    function jeter(x, y, couleur, o = {}) {
        if (poussieres.length < 260) poussieres.push({ x, y, vx: 0, vy: 0, age: 0, vie: 1, taille: 2, poids: 0, couleur, ...o });
    }

    /* ---------- Le décor fixe (préparé une fois par largeur) ---------- */
    // Une étagère de bocaux de grains, du plus clair au plus noir
    function etagere(g, x0, x1, y) {
        if (x1 - x0 < 16) return;
        r(g, x0, y, x1 - x0, 3, '#6a4426'); r(g, x0, y, x1 - x0, 1, '#90603a'); r(g, x0, y + 3, x1 - x0, 2, 'rgba(0,0,0,0.35)');
        for (let x = x0 + 4, k = 0; x + 12 < x1; x += 15, k++) {
            const h = 11 + (k * 5 + y) % 5;
            r(g, x, y - h, 11, h, '#120a06'); r(g, x + 1, y - h + 1, 9, h - 1, '#4c5450'); r(g, x + 1, y - h + 4, 9, h - 4, GRAINS[(k + y) % 4]);
            for (let p = 0; p < 7; p++) r(g, x + 1 + (p * 4) % 9, y - h + 5 + (p * 3) % (h - 5), 1, 1, GRAINS[(k + p + 1) % 4]);
            r(g, x + 2, y - h + 2, 1, h - 4, 'rgba(255,255,255,0.35)');                         // le reflet du verre
            r(g, x + 1, y - h - 2, 9, 3, '#a87a30'); r(g, x + 1, y - h - 2, 9, 1, '#e0b860');   // le couvercle
        }
    }
    function preparer_fond() {
        fond = document.createElement('canvas');
        fond.width = W; fond.height = H;
        const g = fond.getContext('2d'), cx = W >> 1;
        // Le mur en planches
        for (let x = cx % 18 - 18, k = 0; x < W; x += 18, k++) {
            r(g, x, 0, 18, SOL, k % 2 ? '#2c1b13' : '#281811');
            r(g, x, 0, 1, SOL, '#180d08'); r(g, x + 1, 0, 1, SOL, '#362217');
            r(g, x + 6, 12 + (k * 17) % 40, 1, 9, '#22140d'); r(g, x + 12, 30 + (k * 11) % 34, 1, 7, '#22140d');
        }
        for (const y of [24, 48]) { etagere(g, 6, cx - 53, y); etagere(g, cx + 53, W - 6, y); }
        // Le comptoir
        r(g, 0, SOL, W, H - SOL, '#4c2e1a'); r(g, 0, SOL, W, 3, '#9a6840'); r(g, 0, SOL, W, 1, '#c89060'); r(g, 0, SOL + 3, W, 2, '#22120a');
        for (let x = cx % 30 - 30; x < W; x += 30) { r(g, x, SOL + 5, 1, H, '#2a170c'); r(g, x + 1, SOL + 5, 1, H, '#63402a'); }
        r(g, 0, H - 5, W, 2, '#b07a34'); r(g, 0, H - 5, W, 1, '#e8bc68');   // le filet de cuivre
        // Des grains oubliés sur le comptoir
        for (let k = 0; k < 14; k++) r(g, (k * 53 + 17) % W, SOL - 1, 2, 1, GRAINS[k % 4]);
    }

    /* ---------- Ce qui bouge ---------- */
    // Deux lampes, de part et d'autre du moulin
    function lampes(g) {
        const cx = W >> 1;
        for (const s of [-1, 1]) {
            const x = cx + s * 42 + Math.round(Math.sin(t * 0.9 + s) * 1.2);
            r(g, cx + s * 42, 0, 1, 9, '#0c0604');
            r(g, x - 3, 8, 7, 2, '#8a2e20'); r(g, x - 6, 10, 13, 3, '#a83c2a'); r(g, x - 6, 10, 13, 1, '#d0624a'); r(g, x - 2, 13, 5, 2, '#fff0b8');
            const lueur = g.createRadialGradient(x, 14, 2, x, 30, 62);
            lueur.addColorStop(0, 'rgba(255, 196, 110, 0.42)'); lueur.addColorStop(1, 'rgba(255, 170, 80, 0)');
            g.fillStyle = lueur; g.fillRect(x - 64, 0, 128, H);
        }
    }

    // Le sac de jute : il se remplit avec les grains du joueur
    const LARGEURS_SAC = [28, 30, 29, 28, 29, 31, 32, 33, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 33, 33, 32, 32, 31, 30, 28];
    const TAMPON = ['..####..', '.##..##.', '##..####', '##.##.##', '####..##', '.##..##.', '..####..'];   // un grain au pochoir
    function sac(g, x) {
        const haut = SOL - 26, tas = Math.round(Math.min(1, grains_en_poche() / LOOT.cafe.prix) * 9);
        for (let k = 0; k < tas; k++) {   // le tas de grains qui dépasse
            const l = 26 - k * 2 - (k > 5 ? (k - 5) * 2 : 0);
            for (let i = 0; i < l; i++) r(g, x + 17 - (l >> 1) + i, haut - k, 1, 1, GRAINS[(i * 7 + k * 5) % 11 % 4]);
        }
        LARGEURS_SAC.forEach((l, y) => {
            const x0 = x + 17 - (l >> 1);
            r(g, x0, haut + y, l, 1, '#160c06');
            for (let i = 1; i < l - 1; i++) r(g, x0 + i, haut + y, 1, 1, y < 3 ? ((i + y) % 2 ? '#d8b884' : '#c4a06a') : i < 5 ? '#c8a26c' : i > l - 7 ? '#7e5c34' : (i + y) % 3 ? '#ac8550' : '#9c7644');
        });
        r(g, x + 5, haut + 3, 24, 1, '#5a3c1e');
        TAMPON.forEach((l, j) => [...l].forEach((p, i) => { if (p === '#') r(g, x + 13 + i, haut + 10 + j, 1, 1, '#5a3418'); }));
    }

    /* ---------- Monsieur Andrée : soixante-dix ans, une moustache cirée et un monocle ---------- */
    const PEAU = { k: '#1c1210', h: '#dedad2', H: '#a8a29c', w: '#faf7f0', l: '#f0c8a4', s: '#dca47e', S: '#ac7454', e: '#fdfdfd', m: '#e8bc58', v: '#d4ecf0', g: '#c8963c' };
    const TETE = [
        '......kkkkkkkk......',
        '....kkhhhhhhhhkk....',
        '...khhhwhhhhhhhHk...',
        '..khhwhhhhhhhhhhHk..',
        '..khhhHhhhhhhHhhHk..',
        '..khhHllllllllsHHk..',
        '..khHlllllllllssHk..',
        '..kHllllllllllssHk..',
        '..kHlwwwllwwwwlsHk..',
        '..kslllllmmmmmlsSk..',
        '.kslleklmvvekvmssSsk',
        '.kSlleklmvvekvmsSsk.',
        '..kslllSlmmmmmgsSk..',
        '..kslllSssSllllgSk..',
        '..kswwwwSSwwwwlgSk..',
        '.wwwwwwwwwwwwwwsgk..',
        'wwHwwwHkkkHwwwHwwk..',
        'w.kHssllllllsHsSk...',
        '...ksswwwwwsssSk....',
        '....ksswwwwssSk.....',
        '.....kksHHsskk......'];
    const EPAULES = [7, 10, 13, 15, 16, 17, 17];   // demi-largeur du buste, ligne par ligne (puis la dernière)
    // x : le milieu du buste ; y : le haut de la tête ; hauteur : celle du buste
    // coudeG, coudeD : la ligne du buste où le bras se plie (plus bas, il ne pend plus le long du corps)
    function andree(g, x, y, hauteur, { cligne = false, parle = false, regard = 0, surpris = false, coudeG = 99, coudeD = 99 } = {}) {
        const b = y + TETE.length - 1;
        for (let j = 0; j < hauteur; j++) {
            const l0 = EPAULES[Math.min(j, EPAULES.length - 1)], l = j > coudeG ? 11 : l0, d = j > coudeD ? 11 : l0;
            r(g, x - l - 1, b + j, l + d + 2, 1, '#1c1210');
            // La chemise, plus sombre à droite, et ses plis
            r(g, x - l, b + j, l + d, 1, '#ece6da'); r(g, x + d - 5, b + j, 5, 1, '#c0b8ac');
            if (j > 5) { if (l > 11) r(g, x - 12, b + j, 1, 1, '#8c857c'); if (d > 11) r(g, x + 11, b + j, 1, 1, '#8c857c'); }
            // Le gilet rayé, ouvert en V sur la chemise
            const v = Math.max(0, 7 - (j >> 1)), large = Math.min(l0 - 1, 10);
            if (j > 0) for (let i = -large; i < large; i++) if (Math.abs(i + 0.5) > v) r(g, x + i, b + j, 1, 1, (i + 20) % 4 === 0 ? '#54506a' : i > 5 ? '#23212e' : '#332f42');
            if (j > 0 && v) { r(g, x - v - 1, b + j, 1, 1, '#6c6888'); r(g, x + v, b + j, 1, 1, '#6c6888'); }
        }
        if (hauteur > 16) {
            for (const j of [16, 20, 24, 28]) if (j < hauteur) r(g, x, b + j, 1, 1, '#f0cc78');
            for (let i = 0; i < 8; i++) r(g, x + 1 + i, b + 20 + Math.round(Math.sin(i / 7 * Math.PI) * 2), 1, 1, '#e8bc58');   // la chaîne de montre
            for (const s of coudeD < 15 ? [-17] : [-17, 12]) { r(g, x + s, b + 13, 5, 2, '#8a2434'); r(g, x + s, b + 13, 5, 1, '#b84050'); }              // les élastiques de manches
        }
        // Le nœud papillon
        r(g, x - 6, b + 1, 12, 5, '#1c1210'); r(g, x - 5, b + 2, 4, 3, '#a82c40'); r(g, x + 1, b + 2, 4, 3, '#8a2434'); r(g, x - 1, b + 2, 2, 3, '#d8586a'); r(g, x - 5, b + 2, 4, 1, '#d04c5e');
        TETE.forEach((ligne, j) => [...ligne].forEach((p, i) => {
            if (PEAU[p]) r(g, x - 10 + i, y + j, 1, 1, PEAU[p]);
        }));
        // Les yeux : ils suivent le moulin, et clignent
        r(g, x - 6, y + 10, 3, 2, cligne ? PEAU.l : PEAU.e); r(g, x - 1, y + 10, 5, 2, cligne ? PEAU.s : PEAU.v);
        if (cligne) { r(g, x - 6, y + 11, 3, 1, PEAU.S); r(g, x, y + 11, 3, 1, PEAU.S); }
        else { r(g, x - 5 + regard, y + 10, 2, 2, PEAU.k); r(g, x + 1 + regard, y + 10, 2, 2, PEAU.k); r(g, x + 3, y + 10, 1, 1, PEAU.e); }
        if (surpris) { r(g, x - 5, y + 8, 3, 1, PEAU.l); r(g, x, y + 8, 4, 1, PEAU.l); r(g, x - 5, y + 7, 3, 1, PEAU.w); r(g, x, y + 7, 4, 1, PEAU.w); }
        if (parle) { r(g, x - 3, y + 17, 3, 1, '#5a1c1c'); r(g, x - 4, y + 16, 5, 1, PEAU.k); }
    }
    // Une main, et la tasse en porcelaine qu'il ne quitte jamais
    const main = (g, x, y) => { r(g, x - 1, y - 1, 7, 6, '#1c1210'); r(g, x, y, 5, 4, PEAU.l); r(g, x, y + 3, 5, 1, PEAU.s); };
    // Un avant-bras, du coude au poignet, avec sa manchette
    function avant_bras(g, x0, y0, x1, y1) {
        const n = 16, trait = (dx, dy, l, h, c, fin = n) => { for (let k = 0; k <= fin; k++) r(g, x0 + (x1 - x0) * k / n + dx, y0 + (y1 - y0) * k / n + dy, l, h, c); };
        trait(-1, -1, 6, 8, '#1c1210');
        trait(0, 0, 4, 6, '#b4aca0');
        trait(0, 0, 4, 4, '#ece6da');
        r(g, x1, y1, 4, 6, '#faf7f0'); r(g, x1 + 1, y1 + 2, 1, 1, '#e8bc58');   // la manchette et son bouton doré
    }
    function porcelaine(g, x, y) {
        r(g, x - 1, y - 1, 11, 8, '#1c1210'); r(g, x, y, 9, 6, '#faf7f0'); r(g, x + 6, y, 3, 6, '#c8c0b4'); r(g, x, y + 2, 9, 1, '#4a6ea8'); r(g, x, y, 9, 1, '#e8bc58');
    }
    function marchand(g, x, m) {
        const trinque = m > OUVERTURE, y = SOL - 50 + (Math.sin(t * 1.6) > 0.4 ? 1 : 0);
        andree(g, x, y, SOL - y - TETE.length + 1, {
            coudeG: trinque ? 99 : 23, coudeD: trinque ? 9 : 23,
            cligne: !trinque && t % 3.7 < 0.13, parle: parole > t && Math.floor(t * 9) % 2 === 0,
            regard: mouture ? -1 : Math.sin(t * 0.5) > 0.6 ? -1 : 0, surpris: m > 3.4
        });
        if (trinque) {   // il lève sa tasse au nouveau venu
            const haut = Math.round(entre(m, OUVERTURE, OUVERTURE + 0.3) * 16), my = SOL - 22 - haut;
            avant_bras(g, x + 12, SOL - 24, x + 20, my + 3);
            main(g, x + 20, my); porcelaine(g, x + 18, my - 6);
        } else {         // il essuie sa tasse
            const va = mouture ? 0 : Math.round(Math.sin(t * 5) * 2 * (Math.sin(t * 0.7) > -0.3 ? 1 : 0));
            avant_bras(g, x - 17, SOL - 12, x - 11, SOL - 17);
            avant_bras(g, x + 13, SOL - 12, x + 9 + va, SOL - 17);
            porcelaine(g, x - 6, SOL - 21);
            main(g, x - 8, SOL - 16);
            r(g, x + 2 + va, SOL - 21, 6, 11, '#1c1210'); r(g, x + 3 + va, SOL - 20, 4, 9, '#f4f0e6'); r(g, x + 4 + va, SOL - 18, 1, 7, '#c8c0b4');   // le torchon
            main(g, x + 5 + va, SOL - 17);
        }
    }
    // Son portrait, à côté de ses répliques : au repos, et la bouche ouverte
    const portrait = parle => {
        const c = document.createElement('canvas');
        c.width = c.height = 32;
        const g = c.getContext('2d');
        r(g, 0, 0, 32, 32, '#4a2c1a'); for (let x = 4; x < 32; x += 9) r(g, x, 0, 1, 32, '#38200f');
        andree(g, 16, 2, 14, { parle });
        return c.toDataURL();
    };
    const PORTRAITS = { repos: portrait(false), parle: portrait(true) };

    // La tasse du client, à droite du moulin
    function tasse(g, x) {
        r(g, x - 4, SOL - 2, 24, 2, '#160c06'); r(g, x - 3, SOL - 2, 22, 1, '#d8d0c0');
        r(g, x, SOL - 13, 16, 11, '#160c06'); r(g, x + 1, SOL - 12, 14, 9, '#e8e0d0'); r(g, x + 10, SOL - 12, 5, 9, '#b8ae9c'); r(g, x + 2, SOL - 10, 2, 6, '#ffffff');
        r(g, x + 1, SOL - 12, 14, 2, '#3a2014'); r(g, x + 3, SOL - 12, 6, 1, '#7a4a2c');
        r(g, x + 16, SOL - 10, 4, 1, '#160c06'); r(g, x + 19, SOL - 9, 1, 4, '#160c06'); r(g, x + 16, SOL - 5, 4, 1, '#160c06'); r(g, x + 16, SOL - 9, 3, 1, '#e8e0d0'); r(g, x + 18, SOL - 8, 1, 3, '#b8ae9c');
    }

    // Le moulin : une boîte en bois, un bol en laiton, la manivelle, et le tiroir d'où sort l'objet
    function moulin(g, cx, tiroir, lueur) {
        const x = cx - 16, m = mouture ? mouture.t : 0;
        r(g, x - 2, SOL - 3, 36, 3, '#160c06'); r(g, x - 1, SOL - 3, 34, 2, '#6a4020');
        r(g, x, SOL - 25, 32, 22, '#160c06'); r(g, x + 1, SOL - 24, 30, 20, '#8a5630');
        r(g, x + 1, SOL - 24, 30, 2, '#b87a48'); r(g, x + 1, SOL - 24, 2, 20, '#a66a3c'); r(g, x + 27, SOL - 24, 4, 20, '#64391c');
        for (const y of [6, 11, 16]) r(g, x + 4, SOL - 24 + y, 4, 1, '#744626');
        // Les grains dans le bol : ils tombent, puis descendent pendant la mouture
        const tas = Math.round(20 * entre(m, 0.15, 0.8) * (1 - entre(m, 0.9, 3)));
        for (let k = 0; k < 3; k++) for (let i = 0; i < tas - k * 5; i++) r(g, cx - ((tas - k * 5) >> 1) + i, SOL - 36 - k, 1, 1, GRAINS[(i * 5 + k * 3) % 4]);
        for (let k = 0; k < 10; k++) {
            const l = 26 - k, x0 = cx - (l >> 1);
            r(g, x0, SOL - 35 + k, l, 1, '#160c06'); r(g, x0 + 1, SOL - 35 + k, l - 2, 1, k < 2 ? '#f0cc78' : '#c08e38');
            r(g, x0 + 3, SOL - 35 + k, 2, 1, '#f8e0a0'); r(g, x0 + l - 6, SOL - 35 + k, 5, 1, '#86601e');
        }
        // La manivelle (vue de côté : elle tourne à plat)
        const mx = Math.round(Math.cos(angle) * 17), my = Math.round(Math.sin(angle) * 3), ay = SOL - 43;
        const bras = () => {
            for (let k = 0; k <= 17; k++) r(g, cx + mx * k / 17 - 1, ay + my * k / 17, 2, 2, k % 5 ? '#8a9098' : '#c8ced6');
            r(g, cx + mx - 2, ay + my - 7, 5, 8, '#160c06'); r(g, cx + mx - 1, ay + my - 6, 3, 6, '#b03c28'); r(g, cx + mx - 1, ay + my - 6, 1, 6, '#e0705a');
        };
        if (my < 0) bras();
        r(g, cx - 1, ay, 3, 9, '#565c64'); r(g, cx - 1, ay, 1, 9, '#c8ced6');
        if (my >= 0) bras();
        // Le tiroir : fermé, une lueur filtre par la fente ; ouvert, il déborde de lumière
        const d = Math.round(tiroir * 6), large = 22 + (d >> 2) * 2, x0 = x + 5 - (d >> 2);
        r(g, x + 5, SOL - 14, 22, 11, '#160c06');
        if (lueur) { g.globalAlpha = 0.35 + 0.65 * Math.max(tiroir, 0.5 + 0.5 * Math.sin(t * 22)); r(g, x + 6, SOL - 14, 20, 2 + d, lueur); g.globalAlpha = 1; }
        r(g, x0, SOL - 13 + d, large, 10, '#160c06'); r(g, x0 + 1, SOL - 12 + d, large - 2, 8, '#a0683a'); r(g, x0 + 1, SOL - 12 + d, large - 2, 1, '#d09860');
        r(g, cx - 2, SOL - 9 + d, 4, 3, '#e8bc58'); r(g, cx - 2, SOL - 9 + d, 2, 1, '#fff0b8');
    }

    /* ---------- L'objet : des rayons, puis le skin qui sort du tiroir ---------- */
    function rayons(g, cx, y, force) {
        g.save();
        g.translate(cx, y);
        g.fillStyle = mouture.couleur;
        for (let k = 0; k < 12; k++) {
            const a = k * Math.PI / 6 + t * 0.35, b = a + 0.24;
            g.globalAlpha = force * (k % 2 ? 0.16 : 0.3);
            g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * W, Math.sin(a) * W); g.lineTo(Math.cos(b) * W, Math.sin(b) * W); g.fill();
        }
        const halo = g.createRadialGradient(0, 0, 4, 0, 0, 56);
        halo.addColorStop(0, mouture.couleur); halo.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = force * 0.6; g.fillStyle = halo; g.fillRect(-60, -60, 120, 120);
        g.restore();
    }
    function sortie_objet(g, cx) {
        const { image: img, filtre, anime } = mouture.objet;
        const k = entre(mouture.t, OUVERTURE, OUVERTURE + 0.55);
        const taille = Math.round(64 * k * (1 + Math.sin(k * Math.PI) * 0.25)), y = SOL - 12 - (SOL - 48) * k + Math.sin(t * 2) * 1.5;
        if (!taille || !(img.naturalWidth > 0)) return;
        const couleurs = Loot.filtre_skin({ filtre, anime }, t);
        g.drawImage(couleurs ? image_filtree(img, couleurs) : img, Math.round(cx - taille * 0.3), Math.round(y - taille / 2), taille, taille);   // (le corps est un peu à gauche dans l'image)
    }

    /* ---------- Une image de l'animation ---------- */
    const hasard = (a, b) => a + Math.random() * (b - a);
    function avancer(dt) {
        t += dt;
        const cx = W >> 1;
        if (Math.random() < 0.12) jeter(cx + hasard(29, 37), SOL - 14, '#f4ece0', { vx: hasard(-2, 2), vy: -9, vie: 2.2, taille: 3, voile: 0.22 });   // la tasse fume
        if (mouture) {
            // (l'heure réelle, pas la somme des images : un ordinateur qui rame reste calé sur le son)
            const avant = mouture.t, m = mouture.t = (dernier - mouture.debut) / 1000, e = elan(), tours = Math.floor(angle / Math.PI);
            if (m < 0.8) for (let k = 0; k < 2; k++) jeter(cx + hasard(-8, 8), -4, GRAINS[Math.floor(hasard(0, 4))], { vy: 70, poids: 160, vie: 0.42 });
            angle += e * 24 * dt;
            if (e > 0.05 && Math.floor(angle / Math.PI) !== tours) SonLoot.tick(entre(m, 0.6, 3.1));
            if (e > 0.3 && Math.random() < 0.5) jeter(cx + hasard(-12, 12), SOL - 36, '#a87c50', { vx: hasard(-15, 15), vy: -14, vie: 0.7, voile: 0.6 });
            if (avant < OUVERTURE && m >= OUVERTURE) for (let k = 0; k < 90; k++) {
                const a = hasard(0, Math.PI * 2), v = hasard(30, 140);
                jeter(cx, SOL - 20, k % 3 ? mouture.couleur : k % 2 ? '#fff0b8' : GRAINS[k % 4], { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, poids: 130, vie: hasard(0.9, 1.7), taille: 1 + k % 3 });
            }
            if (m > OUVERTURE && Math.random() < 0.3) jeter(cx + hasard(-35, 35), SOL - hasard(0, 66), Math.random() < 0.5 ? '#ffffff' : mouture.couleur, { vy: -8, vie: 0.7, taille: 1 });
        }
        for (const p of poussieres) { p.age += dt; p.vy += p.poids * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
        poussieres = poussieres.filter(p => p.age < p.vie);
    }

    function dessiner() {
        const g = ctx, cx = W >> 1, m = mouture ? mouture.t : 0, e = elan();
        const sorti = m > OUVERTURE, tiroir = entre(m, 3.4, 4.2);
        g.globalAlpha = 1;
        g.drawImage(fond, 0, 0);
        lampes(g);
        sac(g, cx - 74);
        if (!tiroir) marchand(g, cx + 62, m);
        tasse(g, cx + 25);
        if (tiroir) { r(g, 0, 0, W, H, `rgba(8, 4, 2, ${0.6 * tiroir})`); rayons(g, cx, sorti ? 44 : SOL - 12, sorti ? 1 : tiroir * 0.5); marchand(g, cx + 62, m); }   // (lui reste bien visible)
        // Pendant la mouture, la lueur passe par toutes les couleurs : la vraie n'apparaît qu'à l'ouverture du tiroir
        const defile = Object.keys(LOOT.cafe.poids).map(Loot.rarete);
        const lueur = m < 0.8 ? null : m < 3.4 ? defile[Math.floor(m * 9) % defile.length].couleur : mouture.couleur;
        moulin(g, cx + (e > 0.1 ? Math.round(hasard(-1.2, 1.2) * e) : 0), tiroir, lueur);
        if (sorti) sortie_objet(g, cx);
        for (const p of poussieres) {
            g.globalAlpha = (p.voile || 1) * (1 - p.age / p.vie);
            r(g, p.x, p.y, p.taille, p.taille, p.couleur);
        }
        g.globalAlpha = 1;
    }

    function boucle(instant) {
        if (!toile.offsetParent) { animation = null; return; }   // l'écran est fermé : on s'arrête
        const dt = Math.max(0, Math.min(0.1, (instant - dernier) / 1000));
        dernier = instant;
        const largeur = Math.max(170, Math.round(H * toile.clientWidth / (toile.clientHeight || 1)));
        if (largeur !== W || !fond) { W = toile.width = largeur; toile.height = H; preparer_fond(); }
        avancer(dt);
        dessiner();
        animation = requestAnimationFrame(boucle);
    }

    return {
        IMAGES, PORTRAITS, OUVERTURE,
        // grains : une fonction qui dit combien le joueur en a (le sac se remplit)
        montrer(canvas, grains) {
            toile = canvas; ctx = canvas.getContext('2d'); grains_en_poche = grains;
            if (!animation) { dernier = performance.now(); animation = requestAnimationFrame(boucle); }
        },
        // objet : { image, filtre, anime } ; couleur : celle de sa rareté
        moudre(objet, couleur) { poussieres = []; mouture = { debut: performance.now(), t: 0, objet, couleur }; },
        parler(secondes) { parole = t + secondes; },
        ranger() { mouture = null; poussieres = []; }
    };
})();
