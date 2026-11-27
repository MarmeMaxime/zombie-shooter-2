/* =========================================================================
   SPRITE DU CHIEN DU PROMENEUR (pixel art généré au chargement)
   Un bâtard zombie galeux, pelé, côtes saillantes, oreille déchirée, yeux
   jaunes, langue pendante, collier rouge. Il galope. Le Promeneur lui-même
   est tiré du Zombie d'origine (zombies_derives.js).
   Grille 48×48, affichée en 48 : même taille de pixel que le reste.
   - chien : 8 images
   - collier : pour chaque image, [x, y] de l'anneau du collier (en pixels de
     la grille 48) : c'est là que le jeu accroche la laisse
   ========================================================================= */
const SPRITES_CHIEN = (() => {
    const { poser, ellipse, rect, trait, membre } = PixelArt;
    const COULEURS = {
        S: '#b9b08f', s: '#8a7f64',     // peau de zombie
        V: '#7a5a5a', v: '#523a3c',     // robe de chambre (bordeaux délavé)
        X: '#94746a', x: '#5e4244',     // carreaux de la robe
        h: '#9a968c',                   // mèches grises
        U: '#c8c0a4', u: '#948c74',     // pyjama
        Z: '#7a8aa0',                   // rayures du pyjama
        W: '#d8d2c0', w: '#a09a88',     // bonnet de nuit
        T: '#6a4a32', t: '#42301e',     // pantoufles, poignée de laisse
        F: '#7a6c56', f: '#4e4434',     // pelage du chien
        E: '#5a4e3e', e: '#3a3226',     // oreille, pattes du côté loin
        L: '#b08878',                   // peau pelée du chien
        Q: '#c02a2a', q: '#7a1818',     // collier
        G: '#c4ccd4',                   // anneau du collier
        O: '#c86a7a',                   // langue
        Y: '#fef3c0', y: '#e8d040',     // œil (homme), œil jaune (chien)
        R: '#3b1725', r: '#6a2a2a',     // bouche, sang
        N: '#1a1a1a',
        K: '#050403'
    };
    const PARTIES = {
        j: { rang: 0, base: 'U', ombre: 'u', bande: 'fine' },     // jambe arrière (pyjama)
        J: { rang: 1, base: 'U', ombre: 'u', bande: 'fine' },     // jambe avant (pyjama)
        D: { rang: 2, base: 'V', ombre: 'v', bande: 'fine' },     // robe de chambre
        H: { rang: 3, base: 'S', ombre: 's', bande: 'large' },    // tête
        B: { rang: 3.5, base: 'W', ombre: 'w', bande: 'fine' },   // bonnet
        A: { rang: 4, base: 'V', ombre: 'v', bande: 'fine' },     // bras avant (manche)
        P: { rang: 4.5, base: 'S', ombre: 's', bande: 'fine' },   // main
        // Le chien
        p: { rang: 0, base: 'E', ombre: 'e', bande: 'fine' },     // pattes du côté loin
        C: { rang: 1, base: 'F', ombre: 'f', bande: 'large' },    // corps
        M: { rang: 2, base: 'F', ombre: 'f', bande: 'fine' },     // pattes du côté proche
        c: { rang: 1.5, base: 'F', ombre: 'f', bande: 'fine' },   // queue
        I: { rang: 2.5, base: 'F', ombre: 'f', bande: 'large' },  // tête
        o: { rang: 3, base: 'E', ombre: 'e', bande: 'fine' }      // oreille
    };

    /* ---------- Le chien ---------- */

    // Patte avant : épaule -> coude -> patte. angle > 0 : la patte part vers l'avant
    // (vers la gauche). replie : quand elle revient vers l'avant, le bas se replie en arrière.
    function patte_avant(g, x, y, angle, replie, partie) {
        const cx = x - Math.sin(angle) * 5, cy = y + Math.cos(angle) * 5;
        const b = angle - replie;
        const px = cx - Math.sin(b) * 6, py = cy + Math.cos(b) * 6;
        membre(g, x, y, cx, cy, 2.6, partie);
        membre(g, cx, cy, px, py, 2, partie);
        poser(g, px - 1, py + 1, partie);                          // patte, orteils vers l'avant
        return [px, py];
    }

    // Patte arrière : hanche -> genou (vers l'avant) -> jarret (vers l'arrière) -> patte
    function patte_arriere(g, x, y, angle, replie, partie) {
        const gx = x - Math.sin(angle + 0.5) * 5, gy = y + Math.cos(angle + 0.5) * 5;
        const t = angle - 0.7 - replie * 0.6;
        const jx = gx - Math.sin(t) * 5, jy = gy + Math.cos(t) * 5;
        const m = angle + replie * 0.9;
        const px = jx - Math.sin(m) * 4, py = jy + Math.cos(m) * 4;
        membre(g, x, y, gx, gy, 3.6, partie);
        membre(g, gx, gy, jx, jy, 2.4, partie);
        membre(g, jx, jy, px, py, 2, partie);
        poser(g, px - 1, py + 1, partie);
    }

    // Angle des pattes selon la phase : grande foulée vers l'avant, repli plus court sous le ventre
    const avant = a => Math.sin(a) * (Math.sin(a) > 0 ? 0.8 : 0.45);
    const arriere = a => -Math.sin(a) * (Math.sin(a) > 0 ? 0.8 : 0.45);

    function chien(i) {
        const g = PixelArt.grille(48);
        const a = (i / 8) * Math.PI * 2;
        const e = Math.sin(a);                                     // 1 = étendu, -1 = ramassé
        const by = 29 + Math.round(e * 0.9);                       // ramassé, il est en l'air
        const ex = 18, hx = 32 + Math.round(e);                    // épaules, hanches (elles se rapprochent quand il se ramasse)
        const voute = Math.round(Math.max(0, -e) * 1.5);           // le dos se voûte quand il se ramasse

        // Pattes du côté loin (en décalé : c'est un galop, pas un trot)
        patte_avant(g, ex + 2, by + 1, avant(a - 0.7), 1.1 * Math.max(0, Math.cos(a - 0.7)), 'p');
        patte_arriere(g, hx + 1, by - 1, arriere(a - 0.7), 0.8 * Math.max(0, -Math.cos(a - 0.7)), 'p');

        // Queue maigre et pelée, qui fouette derrière
        const qy = Math.round(Math.cos(a) * 1.5);
        membre(g, hx + 3, by - 3, hx + 7, by - 5 + qy, 2, 'c');
        membre(g, hx + 7, by - 5 + qy, hx + 10, by - 5 + qy * 2, 1.6, 'c');

        // Corps : poitrail profond, ventre creux, arrière-train osseux
        ellipse(g, ex + 1, by, 5.5, 5, 'C', 0.06);
        ellipse(g, (ex + hx) / 2 + 1, by - 2 - voute, 6.5, 3, 'C', 0.05);
        ellipse(g, hx, by - 1, 4.5, 4.5, 'C', 0.06);
        // Côtes qui ressortent, plaques pelées, plaie
        for (let k = 0; k < 3; k++) trait(g, ex + 3 + k * 2, by - 2, ex + 3 + k * 2, by + 2, 'f');
        rect(g, (ex + hx) / 2 + 1, by - 3 - voute, (ex + hx) / 2 + 3, by - 2 - voute, 'L');
        poser(g, hx + 1, by, 'L'); poser(g, hx + 2, by, 'L'); poser(g, hx + 1, by + 1, 'L');
        poser(g, ex - 1, by + 2, 'r'); poser(g, ex, by + 3, 'r');

        // Pattes du côté proche
        patte_avant(g, ex, by + 2, avant(a), 1.1 * Math.max(0, Math.cos(a)), 'M');
        patte_arriere(g, hx, by, arriere(a), 0.8 * Math.max(0, -Math.cos(a)), 'M');

        // Tête tendue en avant, gueule ouverte
        const tx = ex - 8, ty = by - 4 + Math.round(e * 0.6);
        membre(g, tx + 2, ty, ex, by - 1, 5, 'C');                  // cou
        ellipse(g, tx + 1, ty - 0.5, 3.6, 3.2, 'I', 0.05);         // crâne
        rect(g, tx - 6, ty - 1, tx - 1, ty + 1, 'I');              // museau
        rect(g, tx - 4, ty + 3, tx, ty + 3, 'I');                  // mâchoire du bas
        rect(g, tx - 5, ty + 2, tx, ty + 2, 'R');                  // gueule ouverte
        poser(g, tx - 5, ty + 2, 'Y'); poser(g, tx - 3, ty + 2, 'Y');   // crocs
        poser(g, tx - 6, ty - 1, 'N');                             // truffe
        poser(g, tx - 1, ty + 4, 'O'); poser(g, tx - 1, ty + 5, 'O'); poser(g, tx, ty + 4, 'O');   // langue pendante
        poser(g, tx - 1, ty - 1, 'y'); poser(g, tx, ty - 1, 'y');  // yeux jaunes
        poser(g, tx - 1, ty - 2, 'N'); poser(g, tx, ty - 2, 'N');  // sourcil froncé
        // Oreille dressée, déchirée au bout
        membre(g, tx + 2, ty - 3, tx + 4, ty - 7, 2.5, 'o');
        poser(g, tx + 3, ty - 7, null);
        // Collier rouge autour du cou, anneau sur le dessus
        const kx = tx + 5, ky = ty;
        trait(g, kx, ky - 1, kx + 1, ky + 4, 'Q');
        trait(g, kx + 1, ky - 1, kx + 2, ky + 4, 'q');
        poser(g, kx, ky - 2, 'G');
        return { g: PixelArt.finir(g, PARTIES), collier: [kx, ky - 2] };
    }

    const galop = Array.from({ length: 8 }, (_, i) => chien(i));
    return {
        chien: galop.map(d => PixelArt.en_image(d.g, COULEURS)),
        collier: galop.map(d => d.collier)
    };
})();
