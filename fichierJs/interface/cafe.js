/* =========================================================================
   LA RÉSERVE DU TORRÉFACTEUR (les dessins de la caisse au café, lootbox.js)
   Un comptoir en pixel art : le sac se remplit avec les grains du joueur, le
   moulin tourne, son tiroir s'ouvre et l'objet gagné en sort.
   Derrière le comptoir, Monsieur Andrée, qui tient le magasin.
   Tout autour, le torréfacteur, le percolateur et le chat : on peut toucher à tout avec
   la souris (la même scène que la caisse, comptoir.js ; ce qu'elles partagent : andree.js).
   ========================================================================= */
const Cafe = (() => {
    const H = 70, SOL = 55;           // hauteur de la scène, dessus du comptoir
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
    const { sc, L, CX, r, clair, halo, figer, jeter, eclats, vieillir, hasard, entre, depuis, bruit, viser, toucher, TETE, andree, main, avant_bras } = scene_andree();
    let fond = null;                  // le décor fixe
    let mouture = -1, debut = 0;      // depuis combien de temps le moulin tourne (négatif : à l'arrêt), puis l'objet sort
    let objet = null;                 // celui qui sort : { image, filtre, anime, couleur }
    let angle = 0;                    // de la manivelle
    // La manivelle accélère, puis s'arrête net
    const elan = () => entre(mouture, 0.6, 2.4) * (1 - entre(mouture, 3.1, 3.35));
    const grain = () => GRAINS[Math.floor(Math.random() * 4)];

    // Ce qu'on peut toucher, du fond vers l'avant (scene_andree, andree.js)
    const CHOSES = [
        ['bocauxG', 88, 4, 84, 35, q => tinter(88 + q * 84)],
        ['bocauxD', 372, 4, 80, 26, q => tinter(372 + q * 80)],
        ...[-1, 1].map(s => ['lampe' + s, CX + s * 42 - 8, 0, 16, 17, () => bruit('bouton', 1, 0.4)]),
        ['torrefacteur', 7, SOL - 53, 78, 53, () => { bruit('fumigene', 1.4, 0.8); eclats(38, SOL - 50, 14, ...GRAINS); }],
        ['bol', 81, SOL - 9, 19, 9, () => { bruit('tick', 1.2, 0.5); eclats(90, SOL - 7, 8, ...GRAINS); }],
        ['sacs', 102, SOL - 31, 50, 31, q => { bruit('pelletee', 1, 0.25); eclats(102 + q * 50, SOL - 26, 10, ...GRAINS); }],
        ['jute', CX - 75, SOL - 34, 36, 34, () => { bruit('pelletee', 1.2, 0.25); eclats(CX - 57, SOL - 30, 12, ...GRAINS); }],
        ['sacsD', 384, SOL - 15, 64, 15, q => { bruit('pelletee', 0.9, 0.25); eclats(384 + q * 64, SOL - 13, 8, ...GRAINS); }],
        ['percolateur', 323, SOL - 53, 50, 53, () => { bruit('pschitt', 0.8, 0.3); vapeur(347, SOL - 50, 26, 30); }],
        ['chat', 400, SOL - 28, 32, 16, () => { bruit('ronron', 1, 1); for (let k = 0; k < 3; k++) jeter(403 + k * 8, SOL - 28 - k * 3, '#ff7a90', { vx: hasard(-2, 2), vy: -11, vie: 1.5, coeur: true }); }],
        ['', CX + 43, SOL - 51, 38, 51, null],
        ['tasse', CX + 20, SOL - 15, 24, 15, () => { bruit('pschitt', 1.6, 0.12); vapeur(CX + 33, SOL - 14, 14, 14); }],
        ['moulin', CX - 18, SOL - 51, 37, 51, () => bruit('tick', 1, 0.8)]   // (un tour de manivelle pour rien)
    ];
    function tinter(x) {
        Son.ton(660 * hasard(1.6, 2.4), 0, 0.25, { type: 'triangle', vol: 0.06 });
        for (let k = 0; k < 6; k++) jeter(x + hasard(-6, 6), hasard(8, 30), '#ffffff', { vy: -5, vie: hasard(0.3, 0.7), taille: 1 });
    }
    function vapeur(x, y, n, force) {
        for (let k = 0; k < n; k++) jeter(x + hasard(-3, 3), y, '#f4ece0', { vx: hasard(-force, force) * 0.7, vy: -force * hasard(0.4, 1.2), vie: hasard(0.7, 1.5), taille: 3, voile: 0.35 });
    }

    /* ---------- Le décor fixe ---------- */
    // Une étagère de bocaux de grains, du plus clair au plus noir
    function etagere(x0, x1, y) {
        r(x0, y, x1 - x0, 3, '#6a4426'); r(x0, y, x1 - x0, 1, '#90603a'); r(x0, y + 3, x1 - x0, 2, 'rgba(0, 0, 0, 0.35)');
        for (let x = x0 + 4, k = 0; x + 12 < x1; x += 15, k++) {
            const h = 11 + (k * 5 + y) % 5;
            r(x, y - h, 11, h, '#120a06'); r(x + 1, y - h + 1, 9, h - 1, '#4c5450'); r(x + 1, y - h + 4, 9, h - 4, GRAINS[(k + y) % 4]);
            for (let p = 0; p < 7; p++) r(x + 1 + (p * 4) % 9, y - h + 5 + (p * 3) % (h - 5), 1, 1, GRAINS[(k + p + 1) % 4]);
            r(x + 2, y - h + 2, 1, h - 4, 'rgba(255, 255, 255, 0.35)');                   // le reflet du verre
            r(x + 1, y - h - 2, 9, 3, '#a87a30'); r(x + 1, y - h - 2, 9, 1, '#e0b860');   // le couvercle
        }
    }
    function preparer_fond() {
        for (let x = CX % 18 - 18, k = 0; x < L; x += 18, k++) {   // le mur en planches
            r(x, 0, 18, SOL, k % 2 ? '#2c1b13' : '#281811');
            r(x, 0, 1, SOL, '#180d08'); r(x + 1, 0, 1, SOL, '#362217');
            r(x + 6, 12 + (k * 17) % 40, 1, 9, '#22140d'); r(x + 12, 30 + (k * 11) % 34, 1, 7, '#22140d');
        }
        for (const y of [19, 39]) { etagere(4, CX - 53, y); etagere(CX + 53, L - 4, y); }
        torrefacteur(8);
        reserve(102, 0); reserve(116, 0); reserve(108, 15);
        percolateur(326); reserve(384, 0); reserve(412, 0);
        r(0, SOL, L, H - SOL, '#4c2e1a'); r(0, SOL, L, 3, '#9a6840'); r(0, SOL, L, 1, '#c89060'); r(0, SOL + 3, L, 2, '#22120a');   // le comptoir
        for (let x = CX % 30 - 30; x < L; x += 30) { r(x, SOL + 5, 1, H, '#2a170c'); r(x + 1, SOL + 5, 1, H, '#63402a'); }
        r(0, H - 5, L, 2, '#b07a34'); r(0, H - 5, L, 1, '#e8bc68');                       // le filet de cuivre
        for (let k = 0; k < 12; k++) r((k * 53 + 17) % L, SOL - 1, 2, 1, GRAINS[k % 4]);  // des grains oubliés
    }

    // Le grand torréfacteur : un tambour de cuivre au-dessus du feu, et la trémie pleine de grains.
    function torrefacteur(x) {
        const y = SOL - 52;
        for (let k = 0; k < 11; k++) { const l = 34 - k * 2; r(x + 13 + k, y + k, l, 1, '#120a06'); r(x + 14 + k, y + k, l - 2, 1, k < 2 ? GRAINS[k + 1] : '#7c8088'); r(x + 15 + k, y + k, 3, 1, '#b8bec6'); }   // la trémie
        r(x + 68, 0, 9, SOL - 30, '#120a06'); r(x + 69, 0, 7, SOL - 30, '#5c626a'); r(x + 69, 0, 2, SOL - 30, '#949ca6'); r(x + 60, SOL - 34, 17, 8, '#120a06'); r(x + 60, SOL - 33, 16, 6, '#5c626a');   // la cheminée
        r(x, y + 10, 64, 28, '#120a06'); r(x + 1, y + 11, 62, 26, '#a85c2c');                                                      // le tambour
        for (let k = 0; k < 26; k++) r(x + 1, y + 11 + k, 62, 1, k < 2 ? '#e8a468' : k < 6 ? '#d08444' : k < 15 ? '#b46830' : k < 21 ? '#8c4c22' : '#683616');
        for (const k of [3, 22, 42, 59]) { r(x + k, y + 11, 2, 26, '#e8bc58'); r(x + k + 1, y + 11, 1, 26, '#8a6424'); }
        r(x + 26, y + 15, 14, 14, '#120a06'); r(x + 27, y + 16, 12, 12, '#e8bc58'); r(x + 28, y + 17, 10, 10, '#2a1810');         // le hublot
        r(x + 2, y + 38, 60, 14, '#120a06'); r(x + 3, y + 39, 58, 12, '#3c3c42'); r(x + 3, y + 39, 58, 1, '#6a6a72'); r(x + 14, y + 42, 36, 8, '#120a06');   // le foyer
        r(x + 7, y + 43, 4, 4, '#e8e0d0'); r(x + 8, y + 44, 2, 1, '#c03828'); r(x + 53, y + 43, 4, 4, '#e8bc58');
        r(x + 60, y + 24, 16, 5, '#120a06'); r(x + 60, y + 25, 15, 3, '#d08444');                                                  // le bec
    }
    // Un sac de la réserve, couché.
    function reserve(x, leve) {
        const l = [24, 30, 33, 35, 36, 36, 36, 36, 36, 36, 36, 35, 34, 32, 28];
        for (let k = 0; k < l.length; k++) { const x0 = x + 18 - (l[k] >> 1); r(x0, SOL - 15 - leve + k, l[k], 1, '#160c06'); if (k > 0) { r(x0 + 1, SOL - 15 - leve + k, l[k] - 2, 1, k < 3 ? '#c8a26c' : k < 10 ? '#a88050' : '#7e5c34'); for (let i = 2 + k % 3; i < l[k] - 2; i += 5) r(x0 + i, SOL - 15 - leve + k, 1, 1, '#8c683c'); } }
        r(x + 13, SOL - 10 - leve, 10, 6, '#6a4826'); r(x + 15, SOL - 9 - leve, 6, 4, '#c8a26c'); r(x + 17, SOL - 9 - leve, 1, 4, '#5a3418');
    }
    // Le percolateur : une cloche de cuivre, un aigle qui a connu mieux, et deux robinets.
    function percolateur(x) {
        const y = SOL - 48;
        r(x + 18, y - 4, 6, 6, '#120a06'); r(x + 12, y - 3, 18, 2, '#e8bc58'); r(x + 19, y - 4, 4, 5, '#f0cc78'); r(x + 14, y - 5, 4, 2, '#e8bc58'); r(x + 24, y - 5, 4, 2, '#e8bc58');
        for (let k = 0; k < 10; k++) { const l = Math.round(38 * Math.sqrt(1 - Math.pow((9 - k) / 10, 2))) + 4; r(x + 21 - (l >> 1) - 1, y + 2 + k, l + 2, 1, '#120a06'); r(x + 21 - (l >> 1), y + 2 + k, l, 1, '#c87840'); r(x + 21 - (l >> 1) + Math.trunc(l / 6), y + 2 + k, l >> 2, 1, '#f8c898'); r(x + 21 + (l >> 2), y + 2 + k, l >> 2, 1, '#884820'); }
        r(x, y + 12, 43, 28, '#120a06'); r(x + 1, y + 13, 41, 26, '#c87840'); r(x + 6, y + 13, 9, 26, '#f0b078'); r(x + 8, y + 13, 3, 26, '#ffdcb8'); r(x + 31, y + 13, 11, 26, '#884820');
        r(x - 1, y + 14, 45, 3, '#e8bc58'); r(x - 1, y + 16, 45, 1, '#8a6424'); r(x - 1, y + 35, 45, 3, '#e8bc58'); r(x - 1, y + 37, 45, 1, '#8a6424');
        r(x + 17, y + 19, 11, 11, '#120a06'); r(x + 18, y + 20, 9, 9, '#f4ece0');  // le manomètre
        for (const k of [5, 33]) { r(x + k, y + 30, 6, 4, '#120a06'); r(x + k + 1, y + 31, 4, 6, '#a0a8b0'); r(x + k + 1, y + 28, 4, 3, '#2a1810'); }
        r(x - 3, y + 40, 49, 8, '#120a06'); r(x - 2, y + 41, 47, 6, '#6a4020'); r(x - 2, y + 41, 47, 1, '#a66a3c');
        for (const k of [4, 32]) { r(x + k, y + 37, 8, 5, '#120a06'); r(x + k + 1, y + 37, 6, 4, '#f4ece0'); r(x + k + 1, y + 37, 6, 1, '#3a2014'); }
    }

    /* ---------- Ce qui bouge ---------- */
    // Le feu sous le tambour, et les grains qui y tournent.
    function feu(x) {
        const y = SOL - 52;
        for (let k = 0; k < 9; k++) { const h = (depuis('torrefacteur') < 1.6 ? 2 : 0) + 3 + 2.5 * Math.sin(sc.t * 9 + k * 2.1) + 1.5 * Math.sin(sc.t * 14 + k); r(x + 15 + k * 4, y + 50 - h, 3, h, '#e85a1c'); if (h > 3) r(x + 16 + k * 4, y + 50 - h + 2, 1, h - 2, '#ffd060'); }
        halo(x + 32, y + 46, 30, 'rgba(255, 120, 40, 0.27)');
        for (let k = 0; k < 9; k++) { const a = sc.t * 1.8 + k * 0.7; r(x + 32.5 + Math.cos(a) * 3.6, y + 21.5 + Math.sin(a) * 3.6, 2, 2, GRAINS[k % 4]); }
    }
    // L'aiguille du manomètre, toujours un peu dans le rouge.
    function aiguille(x) {
        const a = -0.6 + Math.sin(sc.t * 1.3) * 0.5 + Math.sin(sc.t * 23) * 0.12 + (mouture >= 0 || depuis('percolateur') < 1.5 ? 0.9 : 0);
        for (let k = 0; k < 4; k++) r(x + 22 + Math.sin(a) * k, SOL - 24 - Math.cos(a) * k, 1, 1, '#c03828');
    }
    function bol(x) { r(x, SOL - 7, 17, 7, '#120a06'); r(x + 1, SOL - 6, 15, 5, '#8a9098'); r(x + 1, SOL - 6, 15, 1, '#c8ced6'); for (let k = 0; k < 13; k++) r(x + 2 + k, SOL - 7 - (k > 3 && k < 9 ? 1 : 0), 1, 1, GRAINS[k * 5 % 4]); }
    const CHAT = [
        '..k...k...................', '.kok.kok..................', '.kokkkok....kkkkkkk.......', '.koooook..kkoooooookk.....', 'koooooookkooOoooOooookk...', 'kokkokkookoOoooOoooOoook..',
        'koooooookooOoooOoooOooook.', 'kowwpwwooooooooooooooooook', '.kowwwookoooooooooooooooOk', '..kkkkkwwwooooooooooooooOk', '....kwwwwwkkkkkkkkkkkkkkk.'];
    // Le chat de la maison dort sur les sacs. Il a tout vu.
    function chat(x) {
        const y = SOL - 25, souffle = Math.sin(sc.t * 1.7) > 0 ? 1 : 0;
        figer('chat' + souffle, x, y - 1, 26, 13, () => {
            for (let j = 0; j < CHAT.length; j++) for (let i = 0; i < 26; i++) {
                const q = CHAT[j][i];
                if (q !== '.') r(i, 1 + j - (i > 9 && j < 5 ? souffle : 0), 1, q !== 'k' && i > 9 && j === 4 ? 2 : 1, q === 'k' ? '#1c1210' : q === 'o' ? '#d08838' : q === 'O' ? '#9c5c20' : q === 'w' ? '#f4e8d4' : '#d87878');
            }
        });
        if (mouture >= 0 || sc.t % 13 > 11 || depuis('chat') < 3) { r(x + 2, y + 5, 2, 1, '#c8f060'); r(x + 6, y + 5, 2, 1, '#c8f060'); }   // il ouvre un œil quand ça moud
        if (sc.t % 7 < 0.3) { r(x + 6, y, 1, 1, '#4c2e1a'); r(x + 7, y + 1, 2, 1, '#1c1210'); }                    // une oreille remue
        const q = Math.sin(sc.t * 0.9) > 0.7 ? Math.sin(sc.t * 8) * 2 : 0;   // la queue, qui pend et bat de temps en temps
        for (let k = 0; k < 11; k++) { const dx = q * k / 11; r(x + 24 + dx, y + 8 + k, 4, 1, '#1c1210'); r(x + 25 + dx, y + 8 + k, 2, 1, k % 4 === 2 ? '#9c5c20' : '#d08838'); }
    }
    function lampes() {
        for (const s of [-1, 1]) {
            const x = CX + s * 42 + Math.round(Math.sin(sc.t * 0.9 + s) * 1.2 + (depuis('lampe' + s) < 2.5 ? Math.sin(depuis('lampe' + s) * 7) * 5 * (1 - depuis('lampe' + s) / 2.5) : 0));
            r(CX + s * 42, 0, 1, 9, '#0c0604');
            r(x - 3, 8, 7, 2, '#8a2e20'); r(x - 6, 10, 13, 3, '#a83c2a'); r(x - 6, 10, 13, 1, '#d0624a'); r(x - 2, 13, 5, 2, '#fff0b8');
            halo(x, 28, 62, 'rgba(255, 190, 104, 0.42)');
        }
    }

    // Le sac de jute se remplit avec les grains du joueur
    const LARGEURS_SAC = [28, 30, 29, 28, 29, 31, 32, 33, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 33, 33, 32, 32, 31, 30, 28];
    const TAMPON = ['..####..', '.##..##.', '##..####', '##.##.##', '####..##', '.##..##.', '..####..'];
    function sac(x) {
        const tas = Math.round(Math.min(1, Loot.grains() / LOOT.cafe.prix) * 9);
        figer('sac' + tas, x, SOL - 36, 34, 36, () => toile_de_jute(tas));
    }
    function toile_de_jute(tas) {
        const x = 0, haut = 10;
        for (let k = 0; k < tas; k++) {
            const l = 26 - k * 2 - (k > 5 ? (k - 5) * 2 : 0);
            for (let i = 0; i < l; i++) r(x + 17 - (l >> 1) + i, haut - k, 1, 1, GRAINS[(i * 7 + k * 5) % 11 % 4]);
        }
        for (let y = 0; y < LARGEURS_SAC.length; y++) {
            const l = LARGEURS_SAC[y], x0 = x + 17 - (l >> 1);
            r(x0, haut + y, l, 1, '#160c06');
            for (let i = 1; i < l - 1; i++) r(x0 + i, haut + y, 1, 1, y < 3 ? (i + y) % 2 !== 0 ? '#d8b884' : '#c4a06a' : i < 5 ? '#c8a26c' : i > l - 7 ? '#7e5c34' : (i + y) % 3 !== 0 ? '#ac8550' : '#9c7644');
        }
        r(x + 5, haut + 3, 24, 1, '#5a3c1e');
        for (let j = 0; j < TAMPON.length; j++) for (let i = 0; i < 8; i++) if (TAMPON[j][i] === '#') r(x + 13 + i, haut + 10 + j, 1, 1, '#5a3418');
    }

    function porcelaine(x, y) {
        r(x - 1, y - 1, 11, 8, '#1c1210'); r(x, y, 9, 6, '#faf7f0'); r(x + 6, y, 3, 6, '#c8c0b4'); r(x, y + 2, 9, 1, '#4a6ea8'); r(x, y, 9, 1, '#e8bc58');
    }
    function marchand(x) {
        const trinque = mouture > OUVERTURE, moud = mouture >= 0;
        const y = SOL - 50 + (Math.sin(sc.t * 1.6) > 0.4 ? 1 : 0);
        andree(x, y, SOL - y - TETE.length + 1, {
            cligne: !trinque && sc.t % 3.7 < 0.13, parle: Andree.parle() && Math.floor(sc.t * 9) % 2 === 0,
            regard: moud || Math.sin(sc.t * 0.5) > 0.6 ? -1 : 0, surpris: mouture > 3.4, coudeG: trinque ? 99 : 23, coudeD: trinque ? 9 : 23
        });
        if (trinque) {   // il lève sa tasse au nouveau venu
            const my = SOL - 22 - Math.round(entre(mouture, OUVERTURE, OUVERTURE + 0.3) * 16);
            avant_bras(x + 12, SOL - 24, x + 20, my + 3);
            main(x + 20, my); porcelaine(x + 18, my - 6);
        } else {         // il essuie sa tasse
            const va = moud ? 0 : Math.round(Math.sin(sc.t * 5) * 2 * (Math.sin(sc.t * 0.7) > -0.3 ? 1 : 0));
            avant_bras(x - 17, SOL - 12, x - 11, SOL - 17);
            avant_bras(x + 13, SOL - 12, x + 9 + va, SOL - 17);
            porcelaine(x - 6, SOL - 21);
            main(x - 8, SOL - 16);
            r(x + 2 + va, SOL - 21, 6, 11, '#1c1210'); r(x + 3 + va, SOL - 20, 4, 9, '#f4f0e6'); r(x + 4 + va, SOL - 18, 1, 7, '#c8c0b4');   // le torchon
            main(x + 5 + va, SOL - 17);
        }
    }

    function tasse(x) {
        r(x - 4, SOL - 2, 24, 2, '#160c06'); r(x - 3, SOL - 2, 22, 1, '#d8d0c0');
        r(x, SOL - 13, 16, 11, '#160c06'); r(x + 1, SOL - 12, 14, 9, '#e8e0d0'); r(x + 10, SOL - 12, 5, 9, '#b8ae9c'); r(x + 2, SOL - 10, 2, 6, '#ffffff');
        r(x + 1, SOL - 12, 14, 2, '#3a2014'); r(x + 3, SOL - 12, 6, 1, '#7a4a2c');
        r(x + 16, SOL - 10, 4, 1, '#160c06'); r(x + 19, SOL - 9, 1, 4, '#160c06'); r(x + 16, SOL - 5, 4, 1, '#160c06'); r(x + 16, SOL - 9, 3, 1, '#e8e0d0'); r(x + 18, SOL - 8, 1, 3, '#b8ae9c');
    }

    // Le moulin : une boîte en bois, un bol en laiton, la manivelle, et le tiroir d'où sort l'objet
    function moulin(cx, tiroir, lueur) {
        const x = cx - 16;
        r(x - 2, SOL - 3, 36, 3, '#160c06'); r(x - 1, SOL - 3, 34, 2, '#6a4020');
        r(x, SOL - 25, 32, 22, '#160c06'); r(x + 1, SOL - 24, 30, 20, '#8a5630');
        r(x + 1, SOL - 24, 30, 2, '#b87a48'); r(x + 1, SOL - 24, 2, 20, '#a66a3c'); r(x + 27, SOL - 24, 4, 20, '#64391c');
        for (const y of [6, 11, 16]) r(x + 4, SOL - 24 + y, 4, 1, '#744626');
        const tas = Math.round(20 * entre(mouture, 0.15, 0.8) * (1 - entre(mouture, 0.9, 3)));   // les grains dans le bol
        for (let k = 0; k < 3; k++) for (let i = 0; i < tas - k * 5; i++) r(cx - ((tas - k * 5) >> 1) + i, SOL - 36 - k, 1, 1, GRAINS[(i * 5 + k * 3) % 4]);
        for (let k = 0; k < 10; k++) {
            const l = 26 - k, x0 = cx - (l >> 1);
            r(x0, SOL - 35 + k, l, 1, '#160c06'); r(x0 + 1, SOL - 35 + k, l - 2, 1, k < 2 ? '#f0cc78' : '#c08e38');
            r(x0 + 3, SOL - 35 + k, 2, 1, '#f8e0a0'); r(x0 + l - 6, SOL - 35 + k, 5, 1, '#86601e');
        }
        // La manivelle, vue de côté : elle tourne à plat
        const mx = Math.round(Math.cos(angle) * 17), my = Math.round(Math.sin(angle) * 3), ay = SOL - 43;
        if (my < 0) bras(cx, ay, mx, my);
        r(cx - 1, ay, 3, 9, '#565c64'); r(cx - 1, ay, 1, 9, '#c8ced6');
        if (my >= 0) bras(cx, ay, mx, my);
        // Le tiroir : fermé, une lueur filtre par la fente ; ouvert, il déborde de lumière
        const d = Math.round(tiroir * 6), large = 22 + (d >> 2) * 2, x0 = x + 5 - (d >> 2);
        r(x + 5, SOL - 14, 22, 11, '#160c06');
        if (lueur) r(x + 6, SOL - 14, 20, 2 + d, clair(lueur, 0.35 + 0.65 * Math.max(tiroir, 0.5 + 0.5 * Math.sin(sc.t * 22))));
        r(x0, SOL - 13 + d, large, 10, '#160c06'); r(x0 + 1, SOL - 12 + d, large - 2, 8, '#a0683a'); r(x0 + 1, SOL - 12 + d, large - 2, 1, '#d09860');
        r(cx - 2, SOL - 9 + d, 4, 3, '#e8bc58'); r(cx - 2, SOL - 9 + d, 2, 1, '#fff0b8');
    }
    function bras(cx, ay, mx, my) {
        for (let k = 0; k <= 17; k++) r(cx + mx * k / 17 - 1, ay + my * k / 17, 2, 2, k % 5 !== 0 ? '#8a9098' : '#c8ced6');
        r(cx + mx - 2, ay + my - 7, 5, 8, '#160c06'); r(cx + mx - 1, ay + my - 6, 3, 6, '#b03c28'); r(cx + mx - 1, ay + my - 6, 1, 6, '#e0705a');
    }

    /* ---------- L'objet : des rayons, puis la tenue qui sort du tiroir ---------- */
    function rayons(y, force) {
        const g = sc.g;
        for (let k = 0; k < 12; k++) {
            const a = k * Math.PI / 6 + sc.t * 0.35, b = a + 0.24;
            g.fillStyle = clair(objet.couleur, force * (k % 2 ? 0.16 : 0.3));
            g.beginPath(); g.moveTo(CX, y); g.lineTo(CX + Math.cos(a) * L, y + Math.sin(a) * L); g.lineTo(CX + Math.cos(b) * L, y + Math.sin(b) * L); g.fill();
        }
        halo(CX, y, 56, clair(objet.couleur, force * 0.6));
    }
    function sortie_objet() {
        const { image: img, filtre, anime } = objet;
        const k = entre(mouture, OUVERTURE, OUVERTURE + 0.55);
        const taille = Math.round(64 * k * (1 + Math.sin(k * Math.PI) * 0.25)), y = SOL - 12 - (SOL - 48) * k + Math.sin(sc.t * 2) * 1.5;
        if (!taille || !(img.naturalWidth > 0)) return;
        const couleurs = Loot.filtre_skin({ filtre, anime }, sc.t);
        sc.g.drawImage(couleurs ? image_filtree(img, couleurs) : img, Math.round(CX - taille * 0.3), Math.round(y - taille / 2), taille, taille);   // (le corps est un peu à gauche dans l'image)
    }

    /* ---------- Une image de l'animation ---------- */
    function avancer(dt) {
        sc.t += dt;
        const fume = (x, y, vx, vy, vie, voile) => jeter(x, y, '#f4ece0', { vx: hasard(-vx, vx), vy, vie, taille: 3, voile });
        if (Math.random() < 7 * dt) fume(CX + hasard(29, 37), SOL - 14, 2, -9, 2.2, 0.22);          // la tasse fume
        if (Math.random() < 5 * dt) fume(341 + hasard(-3, 3), SOL - 50, 6, -14, 1.4, 0.28);         // le percolateur soupire
        for (const x of [334, 362]) if (Math.random() < 1.6 * dt) jeter(x, SOL - 13, '#5a3018', { vy: 20, vie: 0.16, taille: 1 });   // et goutte dans les tasses
        if (Math.random() < (mouture >= 0 ? 16 : 5) * dt) jeter(84, SOL - 25, grain(), { vx: hasard(4, 12), vie: 0.52, poids: 150 });   // les grains grillés tombent du bec
        if (Math.random() < 3 * dt) jeter(38 + hasard(-12, 12), SOL - 52, grain(), { vx: hasard(-6, 6), vy: -28, vie: 0.4, poids: 140 });   // et sautent dans la trémie
        if (mouture < 0 && depuis('moulin') < 0.55) angle += 12 * dt;
        if (mouture >= 0) {
            // (l'heure réelle, pas la somme des images : un ordinateur qui rame reste calé sur le son)
            const avant = mouture, m = mouture = (performance.now() - debut) / 1000, e = elan(), tours = Math.floor(angle / Math.PI);
            if (m < 0.8) for (let k = 0; k < 2; k++) jeter(CX + hasard(-8, 8), -4, grain(), { vy: 70, poids: 160, vie: 0.42 });
            angle += e * 24 * dt;
            if (e > 0.05 && Math.floor(angle / Math.PI) !== tours) SonLoot.tick(entre(m, 0.6, 3.1));
            if (e > 0.3 && Math.random() < 30 * dt) jeter(CX + hasard(-12, 12), SOL - 36, '#a87c50', { vx: hasard(-15, 15), vy: -14, vie: 0.7, voile: 0.6 });
            if (avant < OUVERTURE && m >= OUVERTURE) for (let k = 0; k < 90; k++) {
                const a = hasard(0, Math.PI * 2), v = hasard(30, 140);
                jeter(CX, SOL - 20, k % 3 ? objet.couleur : k % 2 ? '#fff0b8' : GRAINS[k % 4], { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, poids: 130, vie: hasard(0.9, 1.7), taille: 1 + k % 3 });
            }
            if (m > OUVERTURE && Math.random() < 18 * dt) jeter(CX + hasard(-35, 35), SOL - hasard(0, 66), Math.random() < 0.5 ? '#ffffff' : objet.couleur, { vy: -8, vie: 0.7, taille: 1 });
        }
        vieillir(dt);
    }
    function image_scene(toile, dt) {
        avancer(dt);
        if (!fond) {
            fond = document.createElement('canvas');
            fond.width = L; fond.height = H;
            sc.g = fond.getContext('2d');
            preparer_fond();
        }
        if (toile.width !== L) { toile.width = L; toile.height = H; }
        sc.g = toile.getContext('2d');
        const e = elan(), sorti = mouture > OUVERTURE, tiroir = entre(mouture, 3.4, 4.2);
        sc.g.drawImage(fond, 0, 0);
        feu(8);
        aiguille(326);
        bol(82);
        chat(402);
        lampes();
        sac(CX - 74);
        if (!tiroir) marchand(CX + 62);
        tasse(CX + 25);
        if (tiroir) { r(0, 0, L, H, `rgba(8, 4, 2, ${0.6 * tiroir})`); rayons(sorti ? 36 : SOL - 12, sorti ? 1 : tiroir * 0.5); marchand(CX + 62); }   // (lui reste bien visible)
        // Pendant la mouture, la lueur passe par toutes les couleurs : la vraie n'apparaît qu'à l'ouverture du tiroir
        const defile = Object.keys(LOOT.cafe.poids).map(Loot.rarete);
        const lueur = mouture < 0.8 ? null : mouture < 3.4 ? defile[Math.floor(mouture * 9) % defile.length].couleur : objet.couleur;
        moulin(CX + (e > 0.1 ? Math.round(hasard(-1.2, 1.2) * e) : 0), tiroir, lueur);
        if (sorti) sortie_objet();
        for (const p of sc.poussieres) {
            const c = clair(p.couleur, p.voile * (1 - p.age / p.vie));
            if (!p.coeur) { r(p.x, p.y, p.taille, p.taille, c); continue; }
            r(p.x, p.y, 2, 2, c); r(p.x + 3, p.y, 2, 2, c); r(p.x, p.y + 2, 5, 1, c); r(p.x + 1, p.y + 3, 3, 1, c); r(p.x + 2, p.y + 4, 1, 1, c);
        }
    }

    return {
        IMAGES, OUVERTURE,
        image: image_scene,
        viser: (x, y) => viser(CHOSES, x, y, H),
        toucher,
        // o : { image, filtre, anime, couleur } ; couleur : celle de sa rareté
        moudre(o) { sc.poussieres = []; debut = performance.now(); mouture = 0; objet = o; },
        ranger() { mouture = -1; sc.poussieres = []; }
    };
})();
