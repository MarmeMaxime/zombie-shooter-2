/* =========================================================================
   SPRITES DU BOSS « LE FERRAILLEUR » (pixel art généré au chargement)
   Un mutant colossal qui se fabrique une armure avec de la ferraille.
   Nu : un colosse voûté à la peau grise de mutant, couturée de cicatrices,
   avec des agrafes plantées dans la chair (là où s'accroche l'armure). Grosse
   tête jetée en avant, arcade lourde, mâchoire prognathe, un œil orange ; cou
   de taureau, avant-bras énorme et gros poing qui se balance en marchant.
   Les membres de derrière sont plus sombres, pour que la silhouette se lise.
   Grille 64×64 affichée ×2 (comme le Mastodonte et le Fossoyeur), il regarde à gauche.
   - marche : 8 images (corps nu, pas lourds)
   - creuse : 4 images (à genoux, il arrache de la ferraille du sol)
   - portees : pour chacune des 6 pièces d'armure, 8 images (une par image de
     marche) où la pièce est posée exactement sur le corps ; le jeu les dessine
     par-dessus la marche, dans l'ordre, et les retire en partant de la fin :
     jupe de tôle ondulée, plaque d'immatriculation sur tôle, portière,
     enjoliveur sur l'épaule, pare-chocs autour de l'avant-bras, seau en casque.
   - plaques : chaque pièce seule (pour celles qui sautent quand on tire), avec
     ancres (coin haut-gauche sur l'image 1, en pixels de l'image 128).
   ========================================================================= */
const SPRITES_FERRAILLEUR = (() => {
    const { poser, ellipse, rect, trait, membre } = PixelArt;
    const COULEURS = {
        S: '#a39c8c', s: '#6f685a',     // peau grise de mutant
        F: '#6f685a', f: '#4b463c',     // la même, dans l'ombre (bras et jambe de derrière)
        Z: '#c69a8c', z: '#7a4a40',     // cicatrices (bourrelet, creux)
        V: '#c6cace', v: '#5e6268',     // rivets et agrafes dans la chair
        O: '#ff8c1a', o: '#ffe08a',     // yeux
        X: '#4a3a2c', x: '#2a2018',     // reste de pantalon
        W: '#d8cdb0',                   // dents
        M: '#a4aab0', m: '#666c74',     // tôle galvanisée
        C: '#cfd8e0', c: '#77838e',     // chrome
        R: '#b8352a', r: '#741f19',     // peinture rouge
        G: '#8cbccc', g: '#4b7484',     // vitre
        Y: '#f0c830', y: '#a8841a',     // plaque jaune
        U: '#9c5a2c', u: '#5a3218',     // rouille
        B: '#ece8dc', b: '#a8a498',     // blanc des panneaux
        D: '#6a4c2e', d: '#3e2c1a',     // terre
        E: '#1e140c',                   // fond du trou
        N: '#141414',
        K: '#050403'
    };
    const PARTIES = {
        q: { rang: 0, base: 'F', ombre: 'f', bande: 'large' },    // jambe arrière, dans l'ombre
        b: { rang: 0, base: 'F', ombre: 'f', bande: 'large' },    // bras arrière, dans l'ombre
        T: { rang: 1, base: 'S', ombre: 's', bande: 'large' },    // torse
        L: { rang: 2.5, base: 'X', ombre: 'x', bande: 'fine' },   // short
        J: { rang: 2, base: 'S', ombre: 's', bande: 'large' },    // jambe avant
        H: { rang: 3, base: 'S', ombre: 's', bande: 'large' },    // tête
        A: { rang: 4, base: 'S', ombre: 's', bande: 'large' },    // bras avant
        // La ferraille
        tole: { rang: 1, base: 'M', ombre: 'm', bande: 'fine' },
        rouille: { rang: 1, base: 'U', ombre: 'u', bande: 'fine' },
        peinture: { rang: 1, base: 'R', ombre: 'r', bande: 'fine' },
        blanc: { rang: 1, base: 'B', ombre: 'b', bande: 'fine' },
        jaune: { rang: 2, base: 'Y', ombre: 'y', bande: 'fine' },
        chrome: { rang: 2, base: 'C', ombre: 'c', bande: 'fine' },
        vitre: { rang: 2, base: 'G', ombre: 'g', bande: 'fine' },
        moyeu: { rang: 3, base: 'C', ombre: 'c', bande: 'fine' },
        sol: { rang: 6, base: 'D', ombre: 'd', bande: 'fine' }    // la terre, devant les bras qui creusent
    };

    // ---- Le squelette, image par image : le buste monte et descend (rebond), le bras
    // avant se balance à l'opposé de la jambe avant. Les pièces d'armure sont posées
    // sur ces mêmes points : elles suivent le corps à chaque image.
    const REBOND = [0, 1, 2, 1, 0, 1, 2, 1];                     // en pixels de la grille
    function squelette(i) {
        const a = (i / 8) * Math.PI * 2, r = REBOND[i], bal = Math.round(Math.sin(a) * 2);
        return {
            a, r, bal,
            hanche: [33, 40 + r],
            tete: [18, 20 + r],
            epaule: [26, 26 + r],
            coude: [22 + Math.round(bal * 0.5), 36 + r],
            poignet: [18 + bal, 45 + r],
            poing: [16 + bal, 49 + r],
            epauleAr: [42, 23 + r]
        };
    }

    // Coin haut-gauche de chaque pièce sur la grille du corps, et taille de sa grille.
    // Dans l'ordre où le jeu les pose : le seau en dernier, par-dessus tout.
    const PLAQUES = [
        { nom: 'jambes', n: 26, pos: k => [20, 37 + k.r] },
        { nom: 'ventre', n: 22, pos: k => [24, 29 + k.r] },
        { nom: 'plastron', n: 20, pos: k => [30, 14 + k.r] },
        { nom: 'epauliere', n: 16, pos: k => [k.epaule[0] - 8, k.epaule[1] - 9] },
        { nom: 'bras', n: 64, pos: () => [0, 0] },
        { nom: 'casque', n: 16, pos: k => [k.tete[0] - 7, k.tete[1] - 13] }
    ];

    function jambe(g, hx, hy, angle, plie, partie) {
        const gx = hx - Math.sin(angle) * 9, gy = hy + Math.cos(angle) * 9;
        const tibia = angle - plie;
        const px = gx - Math.sin(tibia) * 9, py = gy + Math.cos(tibia) * 9;
        membre(g, hx, hy, gx, gy, 9, partie);                     // cuisse énorme
        ellipse(g, gx - 0.5, gy, 4.2, 3.6, partie, 0);           // genou
        membre(g, gx, gy, px, py - 1, 7.5, partie);              // mollet
        ellipse(g, px - 1.8, py + 1.3, 5.2, 2.4, partie, 0);     // gros pied nu
        const ombre = partie === 'q' ? 'f' : 's';
        for (const k of [0, 2, 4]) poser(g, px - 6 + k, py + 2, 'K');   // orteils
        trait(g, gx - 3, gy - 1, gx - 2, gy + 1, ombre);        // la rotule
        trait(g, px + 2, py - 5, px + 2, py - 2, ombre);        // tendon
    }

    function tete(g, x, y) {
        ellipse(g, x + 1, y - 1, 6.4, 5.6, 'H', 0.06);           // gros crâne bosselé
        // Mâchoire prognathe et carrée, qui dépasse devant
        rect(g, x - 6, y + 2, x + 4, y + 6, 'H');
        rect(g, x - 5, y + 7, x + 2, y + 7, 'H');
        trait(g, x - 6, y + 4, x + 1, y + 4, 'N');                // la bouche, longue
        for (const k of [-6, -4, -1]) poser(g, x + k, y + 3, 'W'); // crocs du bas qui dépassent
        trait(g, x - 4, y + 6, x + 1, y + 6, 's');                // menton
        // Arcade lourde au-dessus d'un œil orange enfoncé
        trait(g, x - 6, y - 3, x - 1, y - 3, 'K'); trait(g, x - 6, y - 2, x - 2, y - 2, 's');
        rect(g, x - 5, y - 1, x - 3, y, 'O'); poser(g, x - 5, y - 1, 'o');
        poser(g, x - 7, y + 1, 'K'); poser(g, x - 6, y + 1, 's');  // le nez écrasé
        // Oreille déchirée, cicatrice et agrafe sur le crâne
        ellipse(g, x + 4, y + 1, 1.6, 2.2, 'H', 0); poser(g, x + 4, y + 1, 's'); poser(g, x + 5, y - 1, 'z');
        trait(g, x + 1, y - 6, x + 5, y - 3, 'Z'); poser(g, x + 2, y - 5, 'z'); poser(g, x + 4, y - 4, 'z');
        trait(g, x + 2, y + 3, x + 6, y + 6, 's');                // le cou dans l'ombre de la mâchoire
    }

    function agrafe(g, x, y) { poser(g, x, y, 'V'); poser(g, x + 1, y, 'v'); }

    function dessiner_marche(i) {
        const g = PixelArt.grille(64);
        const k = squelette(i), a = k.a, s = k.r;
        const [hx, hy] = k.hanche;
        // Jambe de derrière (dans l'ombre), pas lourd
        jambe(g, hx + 5, hy, 0.4 * Math.sin(a + Math.PI), 0.4 * Math.max(0, Math.cos(a + Math.PI)), 'q');

        // Bras de derrière, qui se balance à l'opposé de l'autre
        const [ax, ay] = k.epauleAr;
        membre(g, ax, ay, ax + 4 - k.bal * 0.5, ay + 10, 7, 'b');
        membre(g, ax + 4 - k.bal * 0.5, ay + 10, ax + 4 - k.bal, ay + 19, 8, 'b');
        ellipse(g, ax + 4 - k.bal, ay + 22, 4.2, 3.8, 'b', 0.05);

        // Le dos voûté : la bosse des trapèzes, le cou de taureau qui avance vers la tête
        ellipse(g, 40, 21 + s, 9, 7.5, 'T', 0.05);
        membre(g, 37, 19 + s, 24, 20 + s, 9, 'T');
        // Le torse : la poitrine bombée, puis la taille plus étroite
        ellipse(g, 33, 28 + s, 12.5, 9.5, 'T', 0.04);
        ellipse(g, 33, 36 + s, 9.5, 5.5, 'T', 0.04);
        // Muscles et cicatrices
        trait(g, 27, 32 + s, 37, 33 + s, 's'); trait(g, 37, 33 + s, 41, 30 + s, 's');   // sous les pectoraux
        trait(g, 32, 35 + s, 32, 37 + s, 's'); trait(g, 29, 36 + s, 35, 36 + s, 's');   // les abdos
        trait(g, 45, 20 + s, 45, 29 + s, 's');                    // le dos dans l'ombre
        trait(g, 38, 15 + s, 46, 21 + s, 'Z'); for (const x of [39, 41, 43, 45]) poser(g, x, 15 + s + Math.round((x - 38) * 0.75) + 1, 'z');   // grande balafre recousue
        trait(g, 35, 29 + s, 42, 27 + s, 'Z');
        for (const [x, y] of [[34, 17], [44, 18], [31, 31], [41, 31]]) agrafe(g, x, y + s);

        // Le short en lambeaux, tenu par une corde
        rect(g, 23, 38 + s, 43, 43 + s, 'L');
        for (let x = 23; x <= 43; x += 3) { poser(g, x, 44 + s, 'L'); poser(g, x + 1, 45 + s, 'L'); }
        trait(g, 23, 38 + s, 43, 38 + s, 'U');                    // la corde
        poser(g, 25, 39 + s, 'U'); poser(g, 25, 40 + s, 'U');
        for (const x of [27, 33, 39]) poser(g, x, 41 + s, 'x');
        // Jambe avant
        jambe(g, hx - 4, hy, 0.4 * Math.sin(a), 0.4 * Math.max(0, Math.cos(a)), 'J');

        tete(g, k.tete[0], k.tete[1]);

        // Bras avant : deltoïde, biceps, avant-bras énorme, gros poing ; il se balance
        const [ex, ey] = k.epaule, [cx, cy] = k.coude, [px, py] = k.poignet, [fx, fy] = k.poing;
        ellipse(g, ex, ey, 6, 5.6, 'A', 0.05);
        membre(g, ex - 1, ey + 3, cx, cy, 6.5, 'A');
        membre(g, cx, cy, px, py, 7, 'A');
        membre(g, cx + 0.5, cy + 2, px + 0.5, py - 2, 8, 'A');     // l'avant-bras gonflé
        ellipse(g, fx, fy, 4.8, 4.2, 'A', 0.04);                  // poing
        trait(g, ex - 4, ey + 2, cx - 2, cy - 2, 's');            // le biceps
        trait(g, cx + 3, cy + 1, px + 4, py - 2, 's');            // le dessous de l'avant-bras
        for (const d of [0, 2, 4]) poser(g, fx - 5 + d, fy + 1 + Math.round(d / 2), 'K');   // les doigts repliés
        trait(g, fx - 4, fy - 3, fx + 1, fy - 4, 's');            // les phalanges
        trait(g, ex + 2, ey - 5, ex + 5, ey, 'Z');                // couture sur l'épaule
        for (const [x, y] of [[ex - 1, ey - 3], [cx, cy + 1], [px + 3, py - 3]]) agrafe(g, x, y);
        return PixelArt.finir(g, PARTIES);
    }

    // ---- Les plaques d'armure (coordonnées locales à leur petite grille)
    const DESSIN_PLAQUE = {
        // Un seau galvanisé renversé, cabossé, enfoncé sur le crâne
        casque(g) {
            for (let y = 1; y <= 8; y++) {
                const l = 4 - Math.round((y - 1) * 0.45);
                rect(g, l, y, 16 - l - (y < 3 ? 1 : 0), y, 'tole');
            }
            rect(g, 1, 8, 14, 9, 'tole');                         // le bord roulé
            trait(g, 1, 9, 14, 9, 'm');
            trait(g, 5, 3, 7, 5, 'm'); poser(g, 6, 3, 'C');       // la bosse
            trait(g, 11, 2, 11, 6, 'U'); poser(g, 12, 7, 'U'); poser(g, 3, 8, 'u');   // coulures de rouille
            poser(g, 13, 4, 'N'); poser(g, 9, 6, 'N');            // trous de balle
            trait(g, 14, 9, 15, 12, 'tole'); trait(g, 13, 10, 14, 12, 'tole');        // l'anse, tordue derrière
        },
        // Un enjoliveur chromé vissé sur l'épaule
        epauliere(g) {
            ellipse(g, 8, 8.4, 6.6, 6.4, 'chrome', 0);
            ellipse(g, 8, 8, 4.6, 4.3, 'tole', 0);
            for (let k = 0; k < 5; k++) {                          // les rayons
                const t = k / 5 * Math.PI * 2 + 0.3;
                trait(g, 8 + Math.cos(t) * 2, 8 + Math.sin(t) * 2, 8 + Math.cos(t) * 5.5, 8 + Math.sin(t) * 5.2, 'c');
            }
            ellipse(g, 8, 8, 1.8, 1.8, 'moyeu', 0);
            poser(g, 7, 7, 'R');                                  // le logo du centre
            poser(g, 3, 4, 'B'); poser(g, 4, 3, 'B');             // reflet
            poser(g, 13, 11, 'N'); poser(g, 12, 12, 'm');         // éclat
        },
        // Une portière rouge avec sa vitre, sangle de travers sur le torse
        plastron(g) {
            for (let y = 1; y <= 16; y++) {
                const gauche = y < 8 ? Math.round(6 - (y - 1) * 0.75) : 1;
                rect(g, gauche, y, 16 - (y > 13 ? y - 13 : 0), y, 'peinture');
            }
            for (let y = 2; y <= 7; y++) rect(g, Math.round(6.5 - (y - 1) * 0.75), y, 14, y, 'vitre');
            trait(g, 8, 3, 11, 6, 'B'); trait(g, 10, 2, 13, 5, 'B');   // reflet sur la vitre
            poser(g, 12, 3, 'N'); poser(g, 11, 4, 'g'); poser(g, 13, 4, 'g');   // impact étoilé
            trait(g, 1, 11, 16, 11, 'r');                         // nervure
            rect(g, 11, 9, 14, 9, 'c'); poser(g, 11, 9, 'C');     // poignée
            poser(g, 4, 13, 'U'); rect(g, 6, 14, 7, 15, 'U'); poser(g, 7, 16, 'u'); poser(g, 12, 14, 'U');   // rouille
            poser(g, 5, 9, 'N'); poser(g, 9, 13, 'N');            // trous de balle
            trait(g, 3, 12, 6, 13, 'r');                          // bosse
        },
        // Une plaque d'immatriculation jaune boulonnée sur une tôle rouillée
        ventre(g) {
            rect(g, 2, 2, 21, 9, 'rouille');
            for (let x = 3; x <= 20; x += 4) poser(g, x, 10, 'rouille');   // bord déchiqueté
            trait(g, 2, 5, 5, 3, 'u'); trait(g, 17, 8, 20, 6, 'u');
            rect(g, 5, 3, 18, 8, 'jaune');
            // « 75 ZMB 13 » en tout petits caractères
            const lettres = [[6, 1], [8, 1], [11, 0], [13, 1], [15, 0], [17, 1]];
            for (const [x, h] of lettres) { trait(g, x, 4, x, 7, 'N'); poser(g, x + 1, 4 + h * 3, 'N'); }
            poser(g, 4, 3, 'V'); poser(g, 19, 3, 'V'); poser(g, 4, 8, 'V'); poser(g, 19, 8, 'V');   // boulons
        },
        // Un pare-chocs chromé enroulé autour de l'avant-bras, jusqu'aux phalanges
        bras(g, k = squelette(0)) {
            const c = k.coude, p = k.poignet, f = k.poing;
            membre(g, c[0] + 0.3, c[1] + 1, p[0], p[1], 8, 'chrome');
            // Les spires du pare-chocs, avec leur bande de caoutchouc
            for (let k = 0; k < 4; k++) {
                const t = (k + 0.6) / 4;
                const x = c[0] + (p[0] - c[0]) * t, y = c[1] + 1 + (p[1] - c[1]) * t;
                trait(g, x - 4, y - 1, x + 4, y + 1, k % 2 ? 'N' : 'c');
            }
            rect(g, c[0] + 2, c[1] - 1, c[0] + 4, c[1], 'R');       // le catadioptre
            // Sur les phalanges : le bout du pare-chocs, replié en coup-de-poing
            rect(g, f[0] - 6, f[1] - 2, f[0] - 3, f[1] + 2, 'chrome');
            trait(g, f[0] - 6, f[1], f[0] - 3, f[1], 'N');
            poser(g, f[0] - 5, f[1] - 2, 'B');
        },
        // Une jupe de tôle ondulée tenue par une ceinture de sécurité
        jambes(g) {
            for (let x = 2; x <= 25; x++) {
                const bas = 12 + (x % 5 === 1 ? -2 : 0) + (x > 20 ? 21 - x : 0) + (x % 7 === 3 ? 1 : 0);
                rect(g, x, 3, x, bas, x % 3 === 0 ? 'm' : 'tole');
            }
            for (const x of [5, 6, 14, 22]) poser(g, x, 11, 'U');
            rect(g, 13, 9, 15, 10, 'U');
            rect(g, 1, 2, 25, 3, 'N');                             // la sangle
            rect(g, 7, 1, 10, 4, 'chrome'); rect(g, 8, 2, 9, 3, 'N');   // la boucle
        }
    };

    // La pièce seule, sur sa petite grille (le pare-chocs : recadré autour du bras de l'image 1)
    function dessiner_plaque(k) {
        const p = PLAQUES[k];
        if (p.nom !== 'bras') { const g = PixelArt.grille(p.n); DESSIN_PLAQUE[p.nom](g); return PixelArt.finir(g, PARTIES); }
        const grand = PixelArt.grille(64); DESSIN_PLAQUE.bras(grand);
        const g = PixelArt.grille(26);
        for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) g[y][x] = grand[y + 30] ? grand[y + 30][x + 4] : null;
        return PixelArt.finir(g, PARTIES);
    }
    // La pièce posée sur l'image i de la marche, à sa place exacte (grille 64)
    function porter_plaque(k, i) {
        const p = PLAQUES[k], sq = squelette(i), g = PixelArt.grille(64);
        if (p.nom === 'bras') { DESSIN_PLAQUE.bras(g, sq); return PixelArt.finir(g, PARTIES); }
        const petite = PixelArt.grille(p.n); DESSIN_PLAQUE[p.nom](petite);
        const [ox, oy] = p.pos(sq);
        for (let y = 0; y < p.n; y++) for (let x = 0; x < p.n; x++) if (petite[y][x]) PixelArt.poser(g, ox + x, oy + y, petite[y][x]);
        return PixelArt.finir(g, PARTIES);
    }

    // ---- Creuser : à genoux, il plonge les bras dans le sol et en arrache la ferraille
    // Panneau STOP planté au bout de son poteau
    function panneau(g, x, y, px, py) {
        trait(g, px, py, x, y + 3, 'M'); trait(g, px + 1, py, x + 1, y + 3, 'm');
        ellipse(g, x + 0.5, y, 5, 5, 'peinture', 0);
        ellipse(g, x + 0.5, y, 3.6, 3.6, 'blanc', 0); ellipse(g, x + 0.5, y, 2.6, 2.6, 'peinture', 0);
        trait(g, x - 1, y, x + 2, y, 'B');                        // « STOP », en tout petit
    }

    function ferraille(g, i) {
        if (i === 2) {
            // Le panneau STOP sort de terre, tordu, avec un enjoliveur
            panneau(g, 8, 41, 13, 58);
            ellipse(g, 3, 55, 2.6, 2.4, 'chrome', 0); poser(g, 3, 55, 'm');
        }
        if (i === 3) {
            // Le pare-chocs dépasse du trou, un enjoliveur vole en l'air
            membre(g, 5, 59, 17, 53, 3.5, 'chrome'); trait(g, 6, 59, 17, 54, 'c'); poser(g, 5, 58, 'R');
            ellipse(g, 6, 20, 3.6, 3.4, 'chrome', 0); ellipse(g, 6, 20, 1.6, 1.6, 'tole', 0); poser(g, 5, 19, 'B');
            trait(g, 11, 19, 13, 18, 'b'); trait(g, 10, 23, 12, 24, 'b');   // traînées : il vole
        }
    }

    // La portière qu'il vient d'arracher, tenue à deux mains au-dessus du trou
    function portiere(g) {
        for (let y = 27; y <= 43; y++) {
            const gauche = y < 33 ? Math.round(6 - (y - 27) * 0.8) : 1;
            rect(g, gauche, y, 13 - (y > 40 ? y - 40 : 0), y, 'peinture');
        }
        for (let y = 28; y <= 32; y++) rect(g, Math.round(6.5 - (y - 27) * 0.8), y, 11, y, 'vitre');
        trait(g, 6, 29, 8, 31, 'B'); poser(g, 10, 29, 'N');
        trait(g, 1, 36, 13, 36, 'r'); rect(g, 8, 34, 10, 34, 'c');
        poser(g, 3, 40, 'U'); rect(g, 5, 41, 6, 42, 'U');
        for (const [x, y] of [[3, 46], [7, 47], [10, 50], [2, 51], [6, 54]]) ellipse(g, x, y, 1.2, 1.2, 'sol', 0);   // la terre qui retombe
        poser(g, 4, 43, 'D'); poser(g, 9, 43, 'D');
    }
    function dessiner_creuse(i) {
        const g = PixelArt.grille(64);
        const s = [0, 2, 1, -1][i];                               // il plonge, s'enfonce, tire, se redresse
        // Genoux à terre, tibias à plat derrière lui, plantes de pied vers le ciel
        const jambe_au_sol = (hx, hy, partie) => {
            membre(g, hx, hy, hx - 6, 55, 9, partie);
            membre(g, hx - 5, 56, hx + 9, 58, 7, partie);
            ellipse(g, hx + 12, 56, 2.2, 3.5, partie, 0);
        };
        jambe_au_sol(42, 45 + s * 0.5, 'q');

        // Bras arrière : il plonge dans le trou derrière le bras avant
        const mainAr = [[21, 56], [19, 60], [20, 58], [14, 30]][i];
        membre(g, 42, 30 + s, 34, 42 + s, 8, 'b');
        membre(g, 34, 42 + s, mainAr[0], mainAr[1], 8, 'b');

        ellipse(g, 34, 36 + s, 14, 11.5, 'T', 0.05);              // dos voûté
        ellipse(g, 40, 27 + s, 8.5, 7, 'T', 0.06);
        trait(g, 36, 24 + s, 44, 30 + s, 'Z');
        for (const [x, y] of [[33, 27], [44, 26], [41, 39], [28, 43]]) agrafe(g, x, y + s);
        rect(g, 28, 44 + s * 0.5, 46, 50, 'L');
        jambe_au_sol(36, 46 + s * 0.5, 'J');

        tete(g, 20, 30 + s);

        ferraille(g, i);

        // Bras avant
        if (i === 3) portiere(g);
        const mainAv = [[14, 56], [12, 61], [13, 57], [13, 38]][i];
        const coude = [[19, 46], [17, 50], [16, 47], [21, 43]][i];
        ellipse(g, 27, 34 + s, 7.5, 7, 'A', 0.05);
        membre(g, 26, 36 + s, coude[0], coude[1] + s, 9, 'A');
        membre(g, coude[0], coude[1] + s, mainAv[0], mainAv[1], 10, 'A');
        if (i === 3) {
            ellipse(g, mainAv[0], mainAv[1], 4.8, 4.4, 'A', 0.04);    // les poings serrés sur la portière
            trait(g, mainAv[0] - 4, mainAv[1], mainAv[0], mainAv[1] + 3, 's');
        }
        for (const [x, y] of [[27, 31], [21, 44]]) agrafe(g, x, y + (y < 40 ? s : 0));

        // Le sol retourné : il cache les mains enfouies
        ellipse(g, 16, 59, 13, 3.8, 'sol', 0.18);
        ellipse(g, 15, 58.5, 6, 1.6, 'E', 0.1);
        if (i < 3) rect(g, 9, 60, 23, 63, 'sol');
        // Mottes de terre qui volent
        const mottes = [
            [[6, 52], [25, 51], [10, 49]],
            [[4, 50], [27, 47], [9, 44], [22, 42]],
            [[3, 54], [28, 50], [26, 44]],
            [[11, 38], [24, 36], [32, 54], [1, 52], [14, 33]]
        ][i];
        for (const [x, y] of mottes) { ellipse(g, x, y, 1.6, 1.4, 'sol', 0.2); }
        return PixelArt.finir(g, PARTIES);
    }

    const image = g => PixelArt.en_image(g, COULEURS, 2);
    return {
        marche: Array.from({ length: 8 }, (_, i) => image(dessiner_marche(i))),
        creuse: Array.from({ length: 4 }, (_, i) => image(dessiner_creuse(i))),
        portees: PLAQUES.map((_, k) => Array.from({ length: 8 }, (_, i) => image(porter_plaque(k, i)))),
        plaques: PLAQUES.map((_, k) => image(dessiner_plaque(k))),
        // Coin haut-gauche de chaque pièce seule sur l'image 1, en pixels de l'image 128 (le pare-chocs : son recadrage)
        ancres: PLAQUES.map(p => (p.nom === 'bras' ? [8, 60] : p.pos(squelette(0)).map(v => v * 2)))
    };
})();
