/* =========================================================================
   ZOMBIES DÉRIVÉS DES SPRITES D'ORIGINE (comme la Magical girl, tirée du Tank)
   Pour garder le style des zombies du jeu (trois quarts, bras tendus, peau à
   deux tons, contour presque noir), ces monstres sont fabriqués pixel par pixel
   à partir des images du Zombie (assets/monstres/zombie/) et du Tank
   (assets/monstres/tank/) :
   - le Pourri : le Zombie qui pourrit (peau verdâtre, côtes et genoux à l'os)
   - le Rampant : sa tête, sur un buste couché qui se traîne (dessiné dans sa palette)
   - le Promeneur : le Zombie en robe de chambre, pyjama, pantoufles et bonnet de nuit
   - la Diva : le Tank en robe longue, gants, perles, boa et chignon ; elle chante
   Les fonctions travaillent sur des images { w, h, d } (pixels RGBA) : elles
   tournent aussi bien dans le navigateur (exporter.html) que sous Node.
   Elles renvoient aussi les points utiles au jeu (main de la laisse, bouche).
   ========================================================================= */
const ZOMBIES_DERIVES = (() => {
    const K = '050403';   // le contour des sprites d'origine

    /* ---------- Outils sur les pixels ---------- */
    const copie = im => ({ w: im.w, h: im.h, d: new Uint8ClampedArray(im.d) });
    const vide = (w, h) => ({ w, h, d: new Uint8ClampedArray(w * h * 4) });
    const dedans = (im, x, y) => x >= 0 && y >= 0 && x < im.w && y < im.h;
    function lire(im, x, y) {
        if (!dedans(im, x, y)) return null;
        const o = (y * im.w + x) * 4;
        if (im.d[o + 3] < 128) return null;
        return [0, 1, 2].map(k => im.d[o + k].toString(16).padStart(2, '0')).join('');
    }
    function poser(im, x, y, hex) {
        x = Math.round(x); y = Math.round(y);
        if (!dedans(im, x, y)) return;
        const o = (y * im.w + x) * 4;
        if (hex === null) { im.d[o + 3] = 0; return; }
        im.d[o] = parseInt(hex.slice(0, 2), 16); im.d[o + 1] = parseInt(hex.slice(2, 4), 16); im.d[o + 2] = parseInt(hex.slice(4, 6), 16); im.d[o + 3] = 255;
    }
    // Remplace des couleurs par d'autres, éventuellement seulement là où test(x, y) est vrai
    function recolorer(im, table, test = () => true) {
        for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
            const c = lire(im, x, y);
            if (c && table[c] !== undefined && test(x, y)) poser(im, x, y, table[c]);
        }
    }
    // Contour d'un pixel autour de tout ce qui n'en a pas (formes ajoutées : chignon, robe…)
    function contourer(im) {
        const a = [];
        for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
            if (lire(im, x, y)) continue;
            const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => lire(im, x + dx, y + dy));
            if (v.some(c => c && c !== K)) a.push([x, y]);
        }
        for (const [x, y] of a) poser(im, x, y, K);
    }
    // Pseudo-hasard stable (les mêmes taches à chaque export)
    const hasard = (x, y, g = 0) => { let s = (x * 374761393 + y * 668265263 + g * 2147483647) >>> 0; s = (s ^ (s >>> 13)) * 1274126177 >>> 0; return ((s ^ (s >>> 16)) >>> 0) / 4294967296; };
    // Lignes / colonnes où apparaît une couleur
    function boite(im, couleurs) {
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (couleurs.includes(lire(im, x, y))) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        return x1 < 0 ? null : { x0, y0, x1, y1 };
    }

    // Palette du Zombie d'origine
    const Z = { peau: 'c7b08b', ombre: 'a08662', short: '4f342f', shortO: '271f1b', bouche: '3b1725', bouche2: '5b3138', oeil: 'fef3c0', bracelet: 'b9bffb', bracelet2: '242234' };
    const PEAU = [Z.peau, Z.ombre];

    /* ======================= LE POURRI ======================= */
    const POURRI = { peau: 'a5a77c', ombre: '767a52', tache: '5d6341', os: 'e8e0c8', osO: 'b8ae90', chair: '7a2a2a', chairO: '4a1418', short: '4a4438', shortO: '2a2620' };
    function pourri(src) {
        const im = copie(src);
        const sh = boite(im, [Z.short, Z.shortO]);
        // Le bas du short, colonne par colonne (pour trouver les genoux)
        const basShort = [];
        for (let x = 0; x < im.w; x++) { basShort[x] = -1; for (let y = 0; y < im.h; y++) if ([Z.short, Z.shortO].includes(lire(im, x, y))) basShort[x] = y; }
        // Genoux à l'os : les 3 premières lignes de peau sous le short
        for (let x = 0; x < im.w; x++) {
            if (basShort[x] < 0) continue;
            for (let k = 1; k <= 3; k++) {
                const y = basShort[x] + k, c = lire(im, x, y);
                if (!PEAU.includes(c)) continue;
                const bord = !PEAU.includes(lire(im, x - 1, y)) || !PEAU.includes(lire(im, x + 1, y));
                poser(im, x, y, k === 1 ? POURRI.chair : bord ? POURRI.osO : POURRI.os);
            }
        }
        // Tibias à nu : le devant de chaque jambe, sous les genoux
        for (let y = sh.y1 + 5; y < im.h - 3; y++) {
            for (let x = 1; x < im.w; x++) {
                if (PEAU.includes(lire(im, x, y)) && lire(im, x - 1, y) === K) poser(im, x, y, (y % 3) ? POURRI.os : POURRI.osO);
            }
        }
        // Peau verdâtre, avec des taches de pourriture (accrochées au short : elles suivent le corps)
        recolorer(im, { [Z.peau]: POURRI.peau, [Z.ombre]: POURRI.ombre, [Z.bracelet]: POURRI.ombre, [Z.bracelet2]: POURRI.tache });
        for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
            const c = lire(im, x, y);
            if (c !== POURRI.peau && c !== POURRI.ombre) continue;
            if (hasard(x - sh.x0, y - sh.y0, 3) < 0.07) poser(im, x, y, POURRI.tache);
        }
        // Le flanc ouvert : un trou aux bords irréguliers, de la chair rouge, et trois côtes qui s'incurvent
        const fx = sh.x0 + 5, fy = sh.y0 - 11;
        const chairs = [POURRI.peau, POURRI.ombre, POURRI.tache];
        const trou = (x, y) => { const dx = (x + 0.5 - (fx + 3)) / 3.4, dy = (y + 0.5 - (fy + 4)) / 4.6; return dx * dx + dy * dy <= 1 + (hasard(x - fx, y - fy, 11) - 0.5) * 0.5; };
        for (let y = fy; y < fy + 9; y++) for (let x = fx - 1; x < fx + 8; x++) if (chairs.includes(lire(im, x, y)) && trou(x, y)) poser(im, x, y, POURRI.chairO);
        for (let y = fy; y < fy + 9; y++) for (let x = fx - 1; x < fx + 8; x++) if (lire(im, x, y) === POURRI.chairO && (!trou(x - 1, y) || !trou(x, y - 1))) poser(im, x, y, POURRI.chair);
        for (const dy of [2, 4, 6]) for (let k = 0; k < 4; k++) { const x = fx + 1 + k, y = fy + dy + (k === 0 ? 1 : 0); if (lire(im, x, y) === POURRI.chairO || lire(im, x, y) === POURRI.chair) poser(im, x, y, k === 3 ? POURRI.osO : POURRI.os); }
        // Short délavé et déchiré en bas
        recolorer(im, { [Z.short]: POURRI.short, [Z.shortO]: POURRI.shortO });
        for (let x = 0; x < im.w; x++) if (basShort[x] >= 0 && hasard(x - sh.x0, 1, 9) < 0.45) {
            const y = basShort[x];
            if (lire(im, x, y - 1) === POURRI.short || lire(im, x, y - 1) === POURRI.shortO) poser(im, x, y, lire(im, x, y + 1) ? POURRI.peau : K);
        }
        // La bouche qui pend un peu plus
        const b = boite(im, [Z.bouche, Z.bouche2]);
        if (b) for (let x = b.x0; x <= b.x1; x++) if (lire(im, x, b.y1 + 1) === K || PEAU.includes(lire(im, x, b.y1 + 1))) poser(im, x, b.y1 + 1, POURRI.chairO);
        contourer(im);
        return im;
    }

    /* ======================= LE RAMPANT =======================
       La tête du Zombie (même visage, même œil), posée près du sol et levée vers
       l'avant, sur un buste couché dans la palette du Pourri ; les bras se tirent
       vers l'avant à tour de rôle ; le bas du short déchiré et les tripes traînent. */
    function rampant(teteSrc, i, n = 8) {
        const im = vide(48, 48);
        const a = (i / n) * Math.PI * 2;
        const leve = Math.round(Math.max(0, Math.sin(a)) * 1);           // le buste se soulève à chaque traction
        const P = POURRI;
        const disque = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) poser(im, x, y, c); };
        const membre = (x0, y0, x1, y1, e, c) => { const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let k = 0; k <= m; k++) disque(x0 + (x1 - x0) * k / m, y0 + (y1 - y0) * k / m, e / 2, e / 2, c); };
        // Les tripes et la colonne qui traînent derrière
        for (let k = 0; k < 7; k++) disque(36 + k * 1.6, 42 + Math.sin(k * 1.3 + a) * 0.8, 1.6, 1.3, k % 2 ? P.chair : P.chairO);
        for (let k = 0; k < 4; k++) poser(im, 35 + k * 2, 39 - (k % 2), P.os);
        // Le buste couché : les épaules plus hautes que la taille, l'ombre en bas et des traits
        // de muscles (comme le Zombie), le dos un peu bossu ; le short en lambeaux à la taille
        for (let x = 12; x <= 37; x++) {
            const p = (x - 12) / 25;
            // Épaule arrondie près de la tête, le dos qui descend vers la taille, le ventre au sol
            const haut = Math.round(34 + p * 4 - Math.sin(p * Math.PI) * 1.2 + (x < 14 ? 2 - (x - 12) : 0)) - leve;
            const bas = 44 - (x < 14 ? 1 : 0) - (x > 35 ? 1 : 0);
            for (let y = haut; y <= bas; y++) poser(im, x, y, y >= bas - 1 ? P.ombre : P.peau);
        }
        for (const [x, y] of [[17, 37], [18, 38], [23, 38], [24, 39], [29, 40], [20, 41], [26, 42]]) poser(im, x, y - leve, P.ombre);
        for (let x = 32; x <= 37; x++) for (let y = 36; y <= 44; y++) if (lire(im, x, y - leve)) poser(im, x, y - leve, (x * 7 + y * 3) % 5 ? P.short : P.shortO);
        for (let y = 38; y <= 43; y += 2) poser(im, 38, y, P.shortO);
        poser(im, 23, 39 - leve, P.chair); poser(im, 24, 39 - leve, P.chairO); poser(im, 25, 40 - leve, P.chair);
        // Les bras : l'un se tend loin devant, l'autre tire le corps
        const bras = (phase, devant) => {
            const p = (Math.sin(a + phase) + 1) / 2;                     // 0 : main ramenée, 1 : bras tendu
            const ex = 16, ey = 36 - leve;
            const mx = ex - 6 - p * 9, my = 44 - (1 - p) * 1;
            const cx = (ex + mx) / 2 - 1, cy = Math.min(ey, my) - 2 - (1 - p) * 3;
            membre(ex, ey, cx, cy, 4, devant ? P.peau : P.ombre);
            membre(cx, cy, mx, my, 3, devant ? P.peau : P.ombre);
            if (devant) poser(im, cx, cy + 1, P.ombre);
            poser(im, mx - 1, my + 1, devant ? P.peau : P.ombre); poser(im, mx - 2, my + 1, P.ombre);
        };
        bras(Math.PI, false);
        // La tête du Zombie, collée devant le buste et levée vers l'avant
        let tx0 = 1e9; for (let y = 0; y <= 13; y++) for (let x = 0; x < teteSrc.w; x++) if (lire(teteSrc, x, y)) tx0 = Math.min(tx0, x);
        for (let y = 0; y <= 13; y++) for (let x = tx0; x < tx0 + 14; x++) {
            const c = lire(teteSrc, x, y);
            if (!c || c === K) continue;
            const t = { [Z.peau]: P.peau, [Z.ombre]: P.ombre }[c] || c;
            poser(im, 4 + (x - tx0), 22 + y - leve, t);
        }
        bras(0, true);
        contourer(im);
        return im;
    }

    /* ======================= LE PROMENEUR ======================= */
    const ROBE = { base: '7c4a52', ombre: '58303a', carreau: '94606a', cordon: 'd2c29a', cordonO: '9a8a64', pyjama: '8a96a8', pyjamaO: '5e6a7c', rayure: 'b4c0d0', pantoufle: '7a3a2e', pantoufleO: '4a221a', bonnet: 'a9bedc', bonnetO: '6f88ac', bonnetR: 'e8eef6' };
    function promeneur(src) {
        const im = copie(src);
        const sh = boite(im, [Z.short, Z.shortO]);
        const cou = 15;
        // La main avant (le point le plus à gauche des bras) reste de la peau : c'est elle qui tient la laisse
        let mainX = 1e9, mainY = 0;
        for (let y = cou + 6; y < sh.y0 + 4; y++) for (let x = 0; x < im.w; x++) if ([...PEAU, Z.bracelet, Z.bracelet2].includes(lire(im, x, y)) && x < mainX) { mainX = x; mainY = y; }
        const main = (x, y) => x <= mainX + 3 && Math.abs(y - mainY) <= 3;
        // Bas de la robe : 4 lignes sous le short
        const basRobe = sh.y1 + 4;
        // Robe de chambre : tout le corps du cou au bas de la robe (les plis des muscles deviennent ceux du tissu)
        recolorer(im, { [Z.peau]: ROBE.base, [Z.ombre]: ROBE.ombre, [Z.short]: ROBE.base, [Z.shortO]: ROBE.ombre, [Z.bracelet]: ROBE.ombre, [Z.bracelet2]: ROBE.ombre }, (x, y) => y >= cou && y <= basRobe && !main(x, y));
        recolorer(im, { [Z.bracelet]: Z.peau, [Z.bracelet2]: Z.ombre }, main);
        // Sous la taille, la robe tombe d'un seul pan : on remplit l'espace entre les deux cuisses
        for (let y = sh.y0 + 2; y <= basRobe; y++) {
            let x0 = -1, x1 = -1;
            for (let x = 0; x < im.w; x++) if ([ROBE.base, ROBE.ombre].includes(lire(im, x, y))) { if (x0 < 0) x0 = x; x1 = x; }
            if (x0 < 0) continue;
            const ev = Math.round((y - sh.y0) * 0.12);
            for (let x = x0 - ev; x <= x1 + ev; x++) poser(im, x, y, x >= x1 - 1 + ev ? ROBE.ombre : ROBE.base);
            if (lire(im, x0 - ev - 1, y)) poser(im, x0 - ev - 1, y, K);
        }
        // Les carreaux, accrochés au short (ils suivent le corps)
        for (let y = cou; y <= basRobe; y++) for (let x = 0; x < im.w; x++) if (lire(im, x, y) === ROBE.base && ((x - sh.x0) % 5 === 0 || (y - sh.y0) % 5 === 0)) poser(im, x, y, ROBE.carreau);
        // L'ourlet, et le cordon noué à la taille, qui pend devant
        for (let x = 0; x < im.w; x++) if ([ROBE.base, ROBE.carreau].includes(lire(im, x, basRobe))) poser(im, x, basRobe, ROBE.ombre);
        for (let x = sh.x0; x <= sh.x1; x++) if (lire(im, x, sh.y0) && lire(im, x, sh.y0) !== K) poser(im, x, sh.y0, x % 2 ? ROBE.cordon : ROBE.cordonO);
        for (let k = 1; k <= 4; k++) poser(im, sh.x0 + 2 - (k > 2 ? 1 : 0), sh.y0 + k, k % 2 ? ROBE.cordon : ROBE.cordonO);
        // Pyjama rayé en dessous, et pantoufles
        recolorer(im, { [Z.peau]: ROBE.pyjama, [Z.ombre]: ROBE.pyjamaO }, (x, y) => y > basRobe && y < im.h - 3);
        for (let y = basRobe + 1; y < im.h - 3; y++) for (let x = 0; x < im.w; x++) if (lire(im, x, y) === ROBE.pyjama && (x - sh.x0) % 3 === 0) poser(im, x, y, ROBE.rayure);
        recolorer(im, { [Z.peau]: ROBE.pantoufle, [Z.ombre]: ROBE.pantoufleO }, (x, y) => y >= im.h - 3);
        // Bonnet de nuit : le haut du crâne, et la pointe qui retombe derrière avec son pompon
        const tete = boite(im, [Z.peau, Z.ombre, Z.oeil]);
        recolorer(im, { [Z.peau]: ROBE.bonnet, [Z.ombre]: ROBE.bonnetO }, (x, y) => y <= tete.y0 + 4);
        for (let x = 0; x < im.w; x++) if (lire(im, x, tete.y0 + 4) === ROBE.bonnet || lire(im, x, tete.y0 + 4) === ROBE.bonnetO) poser(im, x, tete.y0 + 4, ROBE.bonnetR);   // le revers
        for (let x = 0; x < im.w; x++) if (lire(im, x, tete.y0 + 2) === ROBE.bonnet) poser(im, x, tete.y0 + 2, ROBE.bonnetR);
        let droite = 0; for (let x = 0; x < im.w; x++) if (lire(im, x, tete.y0 + 3) && lire(im, x, tete.y0 + 3) !== K) droite = x;
        for (let k = 0; k < 6; k++) for (let e = 0; e <= Math.max(0, 2 - Math.floor(k / 2)); e++) poser(im, droite + 1 + k, tete.y0 + 2 + k + e, k % 2 ? ROBE.bonnetO : ROBE.bonnet);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1], [1, 2], [1, -1]]) poser(im, droite + 7 + dx, tete.y0 + 8 + dy, dy === 2 || dx === 2 ? ROBE.bonnetO : 'f4f0e2');
        contourer(im);
        return { image: im, main: [mainX, mainY] };
    }

    /* ======================= LA DIVA ======================= */
    const T = { blouse: 'ddcebf', blouseO: '696682', jupe: '242234', jupeO: '14121d', collant: '36282b', collantO: '2d1b1e', chaussure: '4f342f', chaussure2: '452a1b', cheveux: '271f1b', cheveuxO: '0e0c0c', peau: 'c7b08b', ombre: 'a08662', peau2: '4c3d2e', bouche: '3b1725', bouche2: '5b3138' };
    const DIVA = { robe: '8a1e34', robeO: '5c1222', volant: '3e0a16', gant: 'e8dfcc', gantO: 'b4a894', perle: 'f6f2e8', boa: 'e8a2c2', boaO: 'b8708e', or: 'e8c040', orO: 'a8841c', gemme: '4a8ae0', plume: 'efe6d2', levres: 'c41e3a', gorge: '2a0a10' };
    function diva(src, chante = false, etape = 0) {
        // Tout descend de 3 pixels pour laisser la place au chignon (les pieds, eux, sont sous la robe)
        const im = vide(src.w, src.h);
        for (let y = 0; y < src.h - 3; y++) for (let x = 0; x < src.w; x++) { const c = lire(src, x, y); if (c) poser(im, x, y + 3, c); }
        const corsage = boite(im, [T.blouse, T.blouseO]);
        const jupe = boite(im, [T.jupe, T.jupeO]);
        // Gants longs : les bras devant le corsage
        recolorer(im, { [T.peau]: DIVA.gant, [T.ombre]: DIVA.gantO, [T.peau2]: DIVA.gantO }, (x, y) => y > corsage.y0 && x < corsage.x0 + 1);
        // Corsage et jupe en velours bordeaux
        recolorer(im, { [T.blouse]: DIVA.robe, [T.blouseO]: DIVA.robeO, [T.jupe]: DIVA.robe, [T.jupeO]: DIVA.robeO });
        // La robe descend jusqu'au sol en s'évasant depuis la taille (courbe douce, pas de marche) ;
        // des volants qui ondulent, l'ombre à droite, l'ourlet déchiré
        const ondule = Math.sin(etape * Math.PI / 3);
        const taille0 = jupe.y0, haut = im.h - taille0;
        const largeurTaille = jupe.x1 - jupe.x0;
        for (let y = taille0; y < im.h; y++) {
            const p = (y - taille0) / haut, e = Math.pow(p, 0.8);
            const x0 = Math.round(jupe.x0 + 1 - e * 9 + ondule * p * 1.5), x1 = Math.round(jupe.x0 + largeurTaille - 1 + e * 7 + ondule * p * 2);
            for (let x = 0; x < im.w; x++) {
                const c = lire(im, x, y);
                if (x >= x0 && x <= x1) {
                    const ombre = x >= x1 - 1 - Math.round(p * 3) || (x - x0) % 9 === 4 && p > 0.3;   // ombre sur la droite, et des plis
                    poser(im, x, y, ombre ? DIVA.robeO : DIVA.robe);
                } else if (c && c !== K && y > taille0) poser(im, x, y, null);   // jambes et chaussures disparaissent sous la robe
                else if (c === K && y > taille0 + 1) poser(im, x, y, null);
            }
            // Volants : une bande claire puis sombre, qui ondule
            const r = (y - taille0) % 8;
            if (p > 0.25 && (r === 0 || r === 1)) for (let x = x0; x <= x1; x++) {
                const v = Math.round(Math.sin((x + etape * 2) * 0.9));
                if (r + v === 0 || r + v === 1) poser(im, x, y, r + v === 0 ? 'a8344a' : DIVA.volant);
            }
            if (y === im.h - 1) for (let x = x0; x <= x1; x++) if (hasard(x, etape, 5) < 0.35) poser(im, x, y, null);
        }
        // Perles au ras du cou, boa rose sur les épaules
        for (let x = corsage.x0 + 2; x <= corsage.x1 - 2; x += 2) poser(im, x, corsage.y0 + 1, DIVA.perle);
        for (let x = corsage.x0; x <= corsage.x1 + 1; x++) {
            const y = corsage.y0 + 2 + (x % 3 === 0 ? 1 : 0);
            poser(im, x, y, hasard(x, y, 7) < 0.5 ? DIVA.boa : DIVA.boaO);
            if (hasard(x, y, 8) < 0.6) poser(im, x, y + 1, hasard(x, y, 9) < 0.5 ? DIVA.boa : DIVA.boaO);
            if (hasard(x, y, 10) < 0.3) poser(im, x, y - 1, DIVA.boa);
            if (x > corsage.x1 - 3) poser(im, x + 1, y + 2, DIVA.boa);
        }
        // Rouge à lèvres ; en chantant, une bouche grande ouverte
        const b = boite(im, [T.bouche]);
        let bouche = b ? [Math.round((b.x0 + b.x1) / 2), Math.round((b.y0 + b.y1) / 2)] : [30, 12];
        recolorer(im, { [T.bouche]: DIVA.levres });
        if (chante && b) {
            const [bx, by] = bouche;
            for (let y = by - 1; y <= by + 2; y++) for (let x = bx - 1; x <= bx + 1; x++) poser(im, x, y, (y === by - 1 || y === by + 2 || x === bx - 1 && y > by - 1 && y < by + 2 && false) ? DIVA.levres : DIVA.gorge);
            poser(im, bx - 2, by, DIVA.levres); poser(im, bx - 2, by + 1, DIVA.levres);
            bouche = [bx, by + 1];
        }
        // Chignon haut, diadème et plume
        const tete = boite(im, [T.cheveux, T.cheveuxO]);
        const cx = Math.round((tete.x0 + tete.x1) / 2) + 2, cy = tete.y0 - 2;
        for (let y = cy - 4; y <= cy + 2; y++) for (let x = cx - 4; x <= cx + 4; x++) if (((x - cx) / 4.5) ** 2 + ((y - cy + 1) / 3.6) ** 2 <= 1) poser(im, x, y, x > cx + 1 ? T.cheveuxO : T.cheveux);
        for (let x = tete.x0 + 1; x <= tete.x0 + 7; x++) poser(im, x, tete.y0 + 1, x % 2 ? DIVA.or : DIVA.orO);
        poser(im, tete.x0 + 4, tete.y0, DIVA.gemme); poser(im, tete.x0 + 4, tete.y0 - 1, DIVA.or);
        for (let k = 0; k < 6; k++) poser(im, cx + 3 + Math.round(k * 0.6), cy - 4 - k + Math.round(k * k * 0.08), DIVA.plume);
        contourer(im);
        return { image: im, bouche };
    }

    // Lignes de la bouche (points utiles au jeu) et point de la main, pour chaque image
    return { pourri, rampant, promeneur, diva, copie, lire, poser, vide };
})();
if (typeof module !== 'undefined') module.exports = ZOMBIES_DERIVES;
