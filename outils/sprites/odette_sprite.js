/* =========================================================================
   ODETTE (chapitre 4 : la contremaîtresse de la centrale)
   Pixel art généré au chargement (pixel_art.js). Une femme d'un certain âge,
   solide, qui fait tourner la centrale depuis l'apocalypse : casque de
   chantier jaune (cabossé, autocollant à l'éclair), chignon gris qui dépasse,
   lunettes de protection relevées sur le casque, joues rouges, gilet orange à
   bandes réfléchissantes sur un bleu de travail, gants, grosse clé à molette
   à la ceinture, chaussures de sécurité.
   - SPRITES_ODETTE : en pied, de face, poings sur les hanches. Grille 64×64.
     0 : bouche fermée ; 1 : elle parle.
   - SPRITES_ODETTE.portrait : son portrait dans la boîte de dialogue.
     Grille 40×40, ×2. 0 : bouche fermée ; 1 : elle parle.
   ========================================================================= */
const SPRITES_ODETTE = (() => {
    const { poser, ellipse, rect, trait, membre } = PixelArt;
    const COULEURS = {
        S: '#e8b48e', s: '#c08462',     // peau
        O: '#f07a1e', o: '#c0560e',     // gilet orange
        B: '#3a5a98', b: '#26406e',     // bleu de travail (bras, jambes)
        H: '#f0c830', h: '#c09a18',     // casque jaune
        G: '#c8c4bc', g: '#8e8a84',     // cheveux gris
        Y: '#f4f4a0',                   // bandes réfléchissantes
        L: '#9ad8e8', l: '#5a98a8',     // verres des lunettes de protection
        N: '#1a1612',                   // yeux, chaussures
        T: '#5a4a3a',                   // gants
        M: '#8e9298', m: '#5e6268',     // la clé à molette
        R: '#6a1a1a', W: '#ece6da',     // bouche ouverte, dents
        J: '#e07a6a',                   // joues rouges
        K: '#050403'
    };
    const PARTIES = {
        B: { rang: 0, base: 'B', ombre: 'b', bande: 'fine' },     // jambes
        O: { rang: 1, base: 'O', ombre: 'o', bande: 'large' },    // gilet
        A: { rang: 2, base: 'B', ombre: 'b', bande: 'fine' },     // bras (poings sur les hanches)
        V: { rang: 3, base: 'S', ombre: 's', bande: 'large' },    // tête
        X: { rang: 4, base: 'H', ombre: 'h', bande: 'fine' }      // casque
    };

    function en_pied(parle) {
        const g = PixelArt.grille(64);
        // Jambes un peu écartées, bien plantées
        rect(g, 24, 41, 30, 58, 'B'); rect(g, 34, 41, 40, 58, 'B');
        // Le gilet sur un buste solide
        ellipse(g, 32, 30, 11, 10, 'O', 0.03);
        rect(g, 21, 30, 43, 43, 'O');
        // Les bras pliés, poings sur les hanches (les coudes sortent)
        membre(g, 22, 23, 15, 32, 5, 'A'); membre(g, 15, 32, 22, 38, 5, 'A');
        membre(g, 42, 23, 49, 32, 5, 'A'); membre(g, 49, 32, 42, 38, 5, 'A');
        // Cou, tête ronde aux joues pleines
        rect(g, 29, 17, 35, 21, 'V');
        ellipse(g, 32, 13, 6.5, 6.5, 'V', 0.03);
        rect(g, 26, 13, 38, 17, 'V');
        // Le casque de chantier : calotte bombée, rebord
        ellipse(g, 32, 6, 8, 5, 'X', 0.02);
        rect(g, 23, 7, 41, 8, 'X');
        const res = PixelArt.finir(g, PARTIES);
        // Le chignon gris qui dépasse derrière, les mèches sur les tempes
        rect(res, 38, 9, 41, 11, 'G'); poser(res, 41, 12, 'g');
        for (const x of [26, 38]) { poser(res, x, 10, 'G'); poser(res, x, 11, 'g'); }
        // Les lunettes de protection relevées sur le casque, l'autocollant à l'éclair
        rect(res, 27, 3, 31, 4, 'L'); rect(res, 33, 3, 37, 4, 'L'); poser(res, 32, 4, 'N'); poser(res, 27, 4, 'l'); poser(res, 33, 4, 'l');
        trait(res, 24, 5, 40, 5, 'N');
        poser(res, 34, 1, 'N'); poser(res, 33, 2, 'N'); poser(res, 34, 2, 'N');
        rect(res, 23, 8, 41, 8, 'h');
        // Yeux, joues rouges, bouche
        poser(res, 29, 12, 'N'); poser(res, 35, 12, 'N');
        trait(res, 28, 10, 30, 10, 'g'); trait(res, 34, 10, 36, 10, 'g');
        poser(res, 27, 14, 'J'); poser(res, 28, 14, 'J'); poser(res, 36, 14, 'J'); poser(res, 37, 14, 'J');
        if (parle) { rect(res, 30, 15, 34, 16, 'R'); trait(res, 30, 15, 34, 15, 'W'); } else trait(res, 30, 16, 34, 16, 'N');
        // Les bandes réfléchissantes du gilet, la fermeture, le col du bleu
        rect(res, 22, 32, 42, 33, 'Y'); rect(res, 22, 39, 42, 40, 'Y');
        trait(res, 32, 22, 32, 43, 'o');
        rect(res, 29, 21, 35, 22, 'B');
        // Les gants sur les hanches
        rect(res, 21, 37, 24, 40, 'T'); rect(res, 40, 37, 43, 40, 'T');
        // La clé à molette pendue à la ceinture
        trait(res, 38, 43, 40, 52, 'M'); trait(res, 39, 43, 41, 52, 'm');
        rect(res, 39, 52, 42, 54, 'M'); poser(res, 40, 53, 'K');
        // Les plis du pantalon, les chaussures de sécurité (bout renforcé)
        trait(res, 27, 45, 27, 57, 'b'); trait(res, 37, 45, 37, 57, 'b');
        rect(res, 23, 58, 31, 61, 'N'); rect(res, 33, 58, 41, 61, 'N');
        rect(res, 23, 58, 25, 60, 'M'); rect(res, 39, 58, 41, 60, 'M');
        return res;
    }

    function portrait(parle) {
        const g = PixelArt.grille(40);
        // Les épaules et le gilet
        ellipse(g, 20, 40, 18, 9, 'O', 0.03);
        rect(g, 16, 30, 24, 34, 'V');                               // cou
        // Un visage rond aux joues pleines
        ellipse(g, 20, 21, 10, 10.5, 'V', 0.03);
        rect(g, 11, 20, 29, 28, 'V');
        rect(g, 9, 19, 10, 23, 'V'); rect(g, 30, 19, 31, 23, 'V');  // oreilles
        // Le casque de chantier
        ellipse(g, 20, 8, 12, 7, 'X', 0.02);
        rect(g, 6, 11, 34, 13, 'X');
        const res = PixelArt.finir(g, PARTIES);
        // Les cheveux gris sous le casque, le chignon qui dépasse
        for (const x of [10, 11, 29, 30]) { poser(res, x, 14, 'G'); poser(res, x, 15, 'G'); poser(res, x, 16, 'g'); }
        rect(res, 31, 12, 35, 15, 'G'); poser(res, 35, 16, 'g');
        // Les lunettes de protection relevées sur le casque
        rect(res, 11, 4, 18, 7, 'L'); rect(res, 22, 4, 29, 7, 'L');
        rect(res, 11, 6, 18, 7, 'l'); rect(res, 22, 6, 29, 7, 'l');
        rect(res, 19, 5, 21, 6, 'N');
        trait(res, 7, 8, 33, 8, 'N');
        rect(res, 6, 13, 34, 13, 'h');
        // L'autocollant à l'éclair, sur le côté du casque
        poser(res, 29, 9, 'N'); poser(res, 28, 10, 'N'); poser(res, 29, 10, 'N'); poser(res, 28, 11, 'N');
        // Sourcils, yeux rieurs, joues rouges, nez
        trait(res, 12, 16, 17, 16, 'g'); trait(res, 23, 16, 28, 16, 'g');
        trait(res, 13, 19, 16, 19, 'N'); trait(res, 24, 19, 27, 19, 'N');
        poser(res, 13, 18, 'N'); poser(res, 27, 18, 'N');
        rect(res, 11, 22, 14, 23, 'J'); rect(res, 26, 22, 29, 23, 'J');
        trait(res, 20, 20, 20, 24, 's'); poser(res, 19, 24, 's'); poser(res, 21, 24, 's');
        // La bouche : un grand sourire fermé, ou ouverte quand elle parle
        if (parle) { rect(res, 16, 26, 24, 29, 'R'); trait(res, 16, 26, 24, 26, 'W'); }
        else { trait(res, 16, 27, 24, 27, 'N'); poser(res, 15, 26, 'N'); poser(res, 25, 26, 'N'); }
        trait(res, 17, 31, 23, 31, 's');
        // Le col du bleu, les bandes réfléchissantes du gilet
        rect(res, 15, 34, 25, 35, 'B');
        rect(res, 3, 37, 13, 38, 'Y'); rect(res, 27, 37, 37, 38, 'Y');
        return res;
    }

    const sprites = [en_pied(false), en_pied(true)].map(g => PixelArt.en_image(g, COULEURS));
    sprites.portrait = [portrait(false), portrait(true)].map(g => PixelArt.en_image(g, COULEURS, 2));
    return sprites;
})();
