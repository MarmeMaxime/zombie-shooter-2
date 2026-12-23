/* =========================================================================
   LE COMPTOIR DE LA CAISSE DOUTEUSE (la boutique, lootbox.js)
   L'arrière-boutique de Monsieur Andrée en petits pixels : le comptoir, la caisse
   avec sa tête de mort, et tout ce qu'il n'arrive pas à vendre. La caisse
   tremble, grogne ou regarde entre ses planches, une souris traverse, et on peut
   toucher à tout avec la souris de l'ordinateur (la même scène que le café, cafe.js).
   ========================================================================= */
const Comptoir = (() => {
    const { sc, L, CX, r, clair, halo, jeter, eclats, vieillir, hasard, entre, depuis, bruit, viser, toucher, TETE, andree, main, avant_bras } = scene_andree();
    const H = 82, SOL = 64, BOITE = CX - 30, LUI = CX + 34, NOIR = '#120c0a';   // BOITE, LUI : le milieu de la caisse, et le sien
    let fond = null;                      // le décor fixe

    /* ---------- Ce qui se passe tout seul, de temps en temps ---------- */
    let frisson = null, ageFrisson = 0, prochainFrisson = hasard(3, 6), dernierCri = -99;   // la caisse : 'tremble', 'grogne' ou 'regarde'
    let secousse = -1;                    // il la secoue depuis… (négatif : non ; pareil pour les suivants)
    let gresille = -1, prochainGresille = hasard(5, 9);                  // l'ampoule
    let ombre = -1, prochaineOmbre = hasard(10, 18);                     // quelqu'un passe derrière la fenêtre
    let touche = -1, prochaineTouche = hasard(4, 8), laquelle = 0;       // une touche du piano s'enfonce
    let sourisX = 0, sourisVers = 0, arret = 0, halte = 0, peur = false, prochaineSouris = hasard(7, 14);   // sourisVers : 0 quand elle n'est pas là
    let noir = false;                     // on a éteint l'ampoule : il la rallume au bout d'un moment, ou dès qu'on achète
    let coups = 0, rabais = 0;
    const eteintes = [false, false];      // les bougies
    const GAMME = [0, 2, 4, 5, 7, 9, 11], RABAIS = ['90', '95', '99', '50'], MANQUANTES = [5, 13, 14];
    const effrayer = () => { if (sourisVers && Math.abs(sourisX - BOITE) < 70) peur = true; };

    // Ce qu'on peut toucher, du fond vers l'avant (scene_andree, andree.js)
    function choses() {
        const l = [
            ['stock', 0, 2, 84, 62, q => { bruit('coupBloque', 1, 0.3); eclats(q * 84, 34, 8, '#8a7a60', '#5e442a'); }],
            ['affiche', 91, 3, 26, 32, () => bruit('tick', 0.7, 0.5)],
            ['fenetre', 124, 4, 42, 31, () => { if (ombre < 0 || ombre > 4) ombre = 0.9; bruit('grognement', 1, 0.25); }],
            ['araignee', L - 15, 0, 14, 40, () => {}],
            ['ampoule', CX - 4, 4, 16, 16, () => { noir = !noir; bruit('bouton', 1, 0.7); }],
            ['piano', 350, SOL - 53, 88, 52, () => { rabais = (rabais + 1) % RABAIS.length; bruit('tick', 1.3, 0.6); }],
            ['clavier', 351, SOL - 21, 86, 11, q => {
                laquelle = Math.min(20, Math.floor(q * 21.5)); touche = 0;
                if (MANQUANTES.includes(laquelle)) { bruit('coupBloque', 1.4, 0.25); return; }
                bruit('piano', Math.pow(2, (GAMME[laquelle % 7] + 12 * (Math.floor(laquelle / 7) - 1)) / 12), 0.9);
                note(353 + laquelle * 4, SOL - 24);
            }],
            ...[0, 1].map(k => ['bougie' + k, 364 + k * 52, SOL - 50, 9, 18, () => { eteintes[k] = !eteintes[k]; bruit('pschitt', 1.5, 0.15); }]),
            ['crane', 364, SOL - 63, 13, 11, () => { for (let k = 0; k < 3; k++) bruit('tick', 0.8 + k * 0.2, 0.4); }],
            ['gramophone', 297, SOL - 48, 38, 48, () => {   // il a gardé un disque de la Diva
                Son.extrait('chant', 0.35, 1.8);
                for (let k = 0; k < 7; k++) note(294 + hasard(-8, 14), SOL - 46 + hasard(-4, 6));
            }],
            ['bocal', 86, SOL - 31, 22, 31, () => bruit('eclatement', 1.3, 0.2)],
            ['enregistreuse', 111, SOL - 34, 50, 34, () => bruit('pose', 1.2, 0.8)],
            ['', LUI - 19, SOL - 52, 38, 52, null],
            ['caisse', BOITE - 31, SOL - 37, 62, 41, () => {
                if (secousse >= 0) return;
                ageFrisson = 0; prochainFrisson = hasard(5, 11);
                frisson = ['grogne', 'tremble', 'regarde'][++coups % 3];
                if (frisson === 'grogne') { dernierCri = sc.t; bruit('grognement', 1, 0.4); } else bruit('coupBloque', 0.9, 0.3);
                effrayer();
            }]
        ];
        if (sourisVers && sourisX > 8 && sourisX < L - 8) l.push(['souris', sourisX - 11, SOL - 6, 22, 12, () => { peur = true; bruit('couinement', 2, 0.2); }]);
        return l;
    }

    function avancer(dt) {
        sc.t += dt;
        if (noir && depuis('ampoule') > 7) { noir = false; bruit('bouton', 1, 0.7); }
        if (secousse >= 0 && (secousse += dt) > 0.9) secousse = -1;
        if (frisson) { if ((ageFrisson += dt) > (frisson === 'regarde' ? 2.6 : 0.9)) frisson = null; }
        else if (secousse < 0 && (prochainFrisson -= dt) < 0) {
            prochainFrisson = hasard(5, 11);
            ageFrisson = 0;
            frisson = ['tremble', 'grogne', 'regarde'][Math.floor(Math.random() * 3)];
            if (frisson === 'grogne' && sc.t - dernierCri < 25) frisson = 'regarde';    // (rare, sinon ça lasse)
            if (frisson === 'grogne') { dernierCri = sc.t; bruit('grognement', 1, 0.3); }
            if (frisson !== 'regarde') effrayer();
        }
        if (gresille >= 0) { if ((gresille += dt) > 0.5) gresille = -1; } else if ((prochainGresille -= dt) < 0) { gresille = 0; prochainGresille = hasard(6, 14); }
        if (ombre >= 0) { if ((ombre += dt) > 6) ombre = -1; } else if ((prochaineOmbre -= dt) < 0) { ombre = 0; prochaineOmbre = hasard(18, 34); }
        if (touche >= 0) { if ((touche += dt) > 0.35) touche = -1; }
        else if ((prochaineTouche -= dt) < 0) { touche = 0; laquelle = Math.floor(Math.random() * 20); prochaineTouche = Math.random() < 0.5 ? 0.25 : hasard(5, 10); note(356 + laquelle * 4, SOL - 20); }
        trotter(dt);
        if (Math.random() < 0.7 * dt) note(294, SOL - 46);   // le gramophone
        if (Math.random() < 5 * dt) jeter(CX + hasard(-60, 60), hasard(10, 40), '#ffe8b0', { vx: hasard(-3, 3), vy: 3, vie: 3, taille: 1, voile: 0.5 });   // la poussière sous l'ampoule
        vieillir(dt);
    }
    function note(x, y) { jeter(x, y, Math.random() < 0.5 ? '#f0c868' : '#e8e0d0', { vx: hasard(-7, 3), vy: -11, vie: 1.8, voile: 0.9, note: true }); }
    // La souris de la maison traverse le comptoir : elle file, s'arrête pour renifler, et détale si la caisse bouge
    function trotter(dt) {
        if (!sourisVers) {
            if ((prochaineSouris -= dt) > 0) return;
            sourisVers = Math.random() < 0.5 ? 1 : -1;
            sourisX = sourisVers > 0 ? -14 : L + 14;
            halte = hasard(90, L - 90); arret = 0; peur = false;
            return;
        }
        if (peur) { peur = false; arret = 0; halte = null; if (Math.random() < 0.6) sourisVers = -sourisVers; }
        if (arret > 0) { if ((arret -= dt) <= 0) halte = Math.random() < 0.5 ? sourisX + sourisVers * hasard(50, 130) : null; return; }
        const avant = sourisX;
        sourisX += sourisVers * (halte === null ? 130 : 85) * dt;
        if (halte !== null && (avant - halte) * (sourisX - halte) <= 0) arret = hasard(0.9, 2);
        if (sourisX < -16 || sourisX > L + 16) { sourisVers = 0; prochaineSouris = hasard(16, 34); }
    }

    // Une image de l'animation, dans la toile
    function image(toile, dt) {
        avancer(dt);
        if (!fond) {
            fond = document.createElement('canvas');
            fond.width = L; fond.height = H;
            sc.g = fond.getContext('2d');
            preparer_fond();
        }
        if (toile.width !== L) { toile.width = L; toile.height = H; }
        const g = sc.g = toile.getContext('2d');
        g.drawImage(fond, 0, 0);
        fenetre();
        affiche(92, 4);
        dessus_du_piano(352);
        araignee();
        lampe(noir ? 0 : gresille < 0 || effets_reduits() ? 1 : Math.sin(gresille * 60) > 0 || (gresille > 0.35 && gresille < 0.42) ? 0.25 : 1);
        tiroir_caisse(112);
        bocal(87);
        gramophone(298);
        const remue = frisson === 'tremble' || frisson === 'grogne';
        const force = secousse >= 0 ? 3 * (1 - secousse / 0.9) : remue ? 1.5 * Math.sin(Math.PI * ageFrisson / 0.9) : 0;
        const dx = Math.round(doux(force * Math.sin(sc.t * 55)));
        const ouverte = secousse >= 0 ? 0.4 + 0.6 * Math.abs(Math.sin(secousse * 16)) : remue ? 0.35 * Math.abs(Math.sin(ageFrisson * 12)) : 0;
        const pres = sourisVers && Math.abs(sourisX - BOITE) < 95;   // la souris passe devant la caisse : on la suit du regard
        const ouvert = frisson === 'regarde' ? (Math.abs(ageFrisson - 1.4) < 0.08 ? 0 : Math.min(entre(ageFrisson, 0, 0.25), 1 - entre(ageFrisson, 2.3, 2.6)))
            : noir ? (sc.t % 2.3 < 0.12 ? 0 : 1) : pres ? 0.7 : 0;
        marchand(dx);
        caisse(BOITE + dx, SOL + 3, ouverte, ouvert, pres ? (sourisX < BOITE - 14 ? -1 : 1) : Math.round(Math.sin(ageFrisson * 4)));
        if (secousse >= 0) main(BOITE + 24 + dx, SOL - 26);
        if (sourisVers) souris(Math.round(sourisX), SOL + 4);
        for (const p of sc.poussieres) {
            if (!p.note) { r(p.x, p.y, p.taille, p.taille, clair(p.couleur, p.voile * Math.sin(Math.PI * p.age / p.vie))); continue; }
            const c = clair(p.couleur, p.voile * (1 - p.age / p.vie));
            r(p.x, p.y, 2, 2, c); r(p.x + 2, p.y - 4, 1, 5, c); r(p.x + 3, p.y - 4, 1, 2, c);
        }
        if (noir) {                                // dans le noir, il ne reste que ce qui luit
            r(0, 0, L, H, 'rgba(4, 5, 12, 0.65)');
            oeil(BOITE + dx - 18, SOL + 3 - 17, ouvert, Math.round(Math.sin(sc.t * 1.5)));
            halo(97, SOL - 13, 26, 'rgba(110, 230, 120, 0.35)');
            for (let k = 0; k < 2; k++) if (!eteintes[k]) { halo(368.5 + k * 52, SOL - 46, 24, 'rgba(255, 180, 80, 0.43)'); r(368 + k * 52, SOL - 47, 1, 3, '#fff0b0'); }
        }
        if (depuis('stock') < 1.2 && depuis('stock') % 0.6 > 0.08) for (let k = 0; k < 2; k++) r(52 + k * 7, SOL - 25, 3, 2, '#e8d84a');   // tiens, c'est habité
    }

    const SOURIS = ['.......kk....', '......kPgk...', '..kkkkkggggk.', '.kggggggkggpk', '.kgggggggggk.', '..kkkkkkkkk..'];
    function souris(x, bas) {
        const court = arret <= 0;
        const saut = court && Math.floor(sc.t * 16) % 2 === 0 ? 1 : 0, nez = !court && Math.floor(sc.t * 7) % 2 === 0 ? 1 : 0;
        for (let j = 0; j < SOURIS.length; j++) for (let i = 0; i < 13; i++) {
            const c = SOURIS[j].charAt(sourisVers > 0 ? i : 12 - i);
            if (c !== '.') r(x - 6 + i, bas - 7 + j - saut - (nez > 0 && (sourisVers > 0 ? i : 12 - i) > 7 ? 1 : 0), 1, 1, c === 'k' ? '#1a1614' : c === 'g' ? '#9a9088' : '#e8a0a0');
        }
        for (let k = 0; k < 7; k++) r(x - sourisVers * (6 + k), bas - 3 - saut - Math.round(Math.sin(k * 0.8 + sc.t * (court ? 20 : 4)) * 1.2), 1, 1, '#c88888');   // la queue
        if (court) { r(x - 3 + saut * 2, bas - 1, 2, 1, '#e8a0a0'); r(x + 3 - saut * 2, bas - 1, 2, 1, '#e8a0a0'); } else { r(x - 3, bas - 1, 2, 1, '#e8a0a0'); r(x + 2, bas - 1, 2, 1, '#e8a0a0'); }
    }
    // Une fenêtre condamnée : la nuit passe entre les planches, et quelqu'un passe dans la nuit.
    function fenetre() {
        r(126, 5, 38, 29, NOIR); r(128, 7, 34, 25, '#1c3458'); r(144, 7, 2, 25, NOIR); r(134, 10, 5, 5, '#c8d4e0'); r(136, 10, 3, 3, '#1c3458');
        if (ombre >= 0) {
            sc.g.save();
            sc.g.beginPath(); sc.g.rect(128, 7, 34, 25); sc.g.clip();
            const x = Math.round(120 + ombre * 8), y = 12 + (Math.sin(ombre * 5) > 0 ? 1 : 0);
            r(x, y, 8, 9, '#0a1420'); r(x - 3, y + 9, 13, 14, '#0a1420'); r(x + 9, y + 10, 8, 3, '#0a1420'); r(x + 5, y + 4, 1, 1, '#d84030');
            sc.g.restore();
        }
        for (let k = 0; k < 3; k++) for (let i = 0; i < 42; i++) { const y = 8 + k * 9 + (k === 1 ? Math.trunc(i / 11) : 2 - Math.trunc(i / 13)); r(124 + i, y, 1, 6, NOIR); r(124 + i, y + 1, 1, 4, '#5a4228'); r(124 + i, y + 1, 1, 1, '#765a38'); }
    }
    function dessus_du_piano(x) {
        const y = SOL - 54, bal = Math.round(Math.sin(sc.t * 1.1) * 1.3 + (depuis('piano') < 1.5 ? Math.sin(depuis('piano') * 14) * 3 * (1 - depuis('piano') / 1.5) : 0)), dents = frisson === 'grogne' || secousse >= 0 || depuis('crane') < 0.8 ? Math.floor(sc.t * 14) % 2 : 0;
        for (const k of [14, 66]) {                              // les bougies
            if (eteintes[k > 60 ? 1 : 0]) { const f = sc.t * 0.7 % 1; r(x + k + 2 + Math.sin(sc.t * 3) * 1.5, y + 9 - f * 10, 1, 3, clair('#c8c8c8', 0.35 * (1 - f))); continue; }
            const h = 3 + Math.sin(sc.t * 11 + k) * 0.8 + Math.sin(sc.t * 17 + k) * 0.6;
            r(x + k + 1, y + 10 - h, 3, h, '#ff9a30'); r(x + k + 2, y + 10 - h + 1, 1, h, '#fff0b0'); halo(x + k + 2.5, y + 8, 13, 'rgba(255, 180, 80, 0.31)');
        }
        if (touche >= 0 && !MANQUANTES.includes(laquelle)) r(x + laquelle * 4, y + 36, 3, 6, '#8c8474');   // une touche s'enfonce toute seule
        r(x + 43 + Math.trunc(bal / 2), y + 2, 1, 4, '#c8c0a0'); r(x + 33 + bal, y + 5, 22, 13, NOIR); r(x + 34 + bal, y + 6, 20, 11, '#e8dcb0'); r(x + 34 + bal, y + 6, 20, 1, '#fff6d0');
        pixels('moins', x + 36 + bal, y + 9, '#b02818'); pixels(RABAIS[rabais][0], x + 40 + bal, y + 9, '#b02818'); pixels(RABAIS[rabais][1], x + 44 + bal, y + 9, '#b02818'); pixels('pourcent', x + 48 + bal, y + 9, '#b02818');
        r(366, SOL - 61 - dents, 9, 8, NOIR); r(367, SOL - 60 - dents, 7, 7, '#a8a898'); r(368, SOL - 58 - dents, 2, 2, NOIR); r(371, SOL - 58 - dents, 2, 2, NOIR); r(369, SOL - 55 - dents, 3, 1, NOIR); if (dents > 0) r(367, SOL - 55, 7, 1, '#c8c8b8');   // un crâne, qui claque des dents
    }
    function araignee() {
        const monte = entre(depuis('araignee'), 0, 0.4) * (1 - entre(depuis('araignee'), 2.5, 4));   // elle remonte si on la touche
        const y = 5 + Math.round((5 + (0.5 + 0.5 * Math.sin(sc.t * 0.45)) * 24) * (1 - monte)), x = L - 9;
        r(x, 3, 1, y - 3, 'rgba(210, 210, 210, 0.35)');
        r(x - 1, y, 3, 3, '#0a0808'); for (let k = 0; k < 2; k++) { const b = Math.floor(sc.t * 5 + k) % 2; r(x - 3, y + k * 2 - b, 2, 1, '#0a0808'); r(x + 2, y + k * 2 - 1 + b, 2, 1, '#0a0808'); } r(x, y + 2, 1, 1, '#c03828');
    }

    /* ---------- Le décor fixe ---------- */
    // Une caisse du stock : des planches, un cadre, et parfois un tampon. x : la gauche ; bas : le dessous.
    function stock(x, bas, l, h, bois, tampon) {
        const tons = [['#4a3420', '#5e442a', '#33220f'], ['#3e3026', '#504034', '#291d16'], ['#4c3a1c', '#665028', '#33260f']];
        const c = tons[bois];
        const y = bas - h;
        r(x, y, l, h, NOIR); r(x + 1, y + 1, l - 2, h - 2, c[0]);
        for (let k = y + 5; k < bas - 2; k += 5) { r(x + 1, k, l - 2, 1, c[2]); r(x + 4 + k * 7 % Math.max(1, l - 12), k - 2, 5, 1, c[2]); }
        r(x + 1, y + 1, l - 2, 1, c[1]);
        for (const s of [x + 1, x + l - 5]) { r(s, y + 1, 4, h - 2, c[1]); r(s + 3, y + 1, 1, h - 2, c[2]); r(s + 1, y + 3, 1, 1, '#9a9890'); r(s + 1, bas - 4, 1, 1, '#9a9890'); }
        pixels(tampon, x + Math.trunc(l / 2) - 3, y + Math.trunc(h / 2) - 3, '#1e140c');
    }
    const TAMPONS = {
        crane: ['.#####.', '#######', '#..#..#', '#..#..#', '###.###', '.#####.', '.#.#.#.'],
        point: ['.####..', '##..##.', '....##.', '...##..', '..##...', '.......', '..##...'],
        haut: ['...#...', '..###..', '.#####.', '...#...', '...#...', '.......', '.#####.'],
        moins: ['...', '...', '###', '...', '...'], pourcent: ['#..#', '..#.', '.#..', '#...', '#..#'],
        9: ['###', '#.#', '###', '..#', '###'], 0: ['###', '#.#', '#.#', '#.#', '###'], 5: ['###', '#..', '###', '..#', '###']
    };
    function pixels(nom, x, y, c) {
        const d = TAMPONS[nom];
        if (d) for (let j = 0; j < d.length; j++) for (let i = 0; i < d[j].length; i++) if (d[j][i] === '#') r(x + i, y + j, 1, 1, c);
    }
    // Le piano invendu : droit, poussiéreux, avec des touches en moins et une étiquette qui n'aide pas.
    function piano(x) {
        const y = SOL - 54;
        r(x, y, 84, 56, NOIR); r(x + 1, y + 1, 82, 54, '#3a1c18'); r(x - 2, y, 88, 4, NOIR); r(x - 1, y + 1, 86, 2, '#6a3428'); r(x - 1, y + 1, 86, 1, '#8a4a38');
        for (let k = 0; k < 2; k++) { r(x + 6 + k * 38, y + 8, 34, 18, '#2a120f'); r(x + 7 + k * 38, y + 9, 32, 16, '#48241d'); r(x + 7 + k * 38, y + 9, 32, 1, '#5e3026'); }
        for (const k of [14, 66]) { r(x + k, y + 18, 5, 2, '#b08838'); r(x + k + 1, y + 11, 3, 7, '#d8d0b8'); r(x + k + 2, y + 10, 1, 1, NOIR); }   // les bougeoirs
        r(x - 4, y + 32, 92, 12, NOIR); r(x - 3, y + 33, 90, 3, '#6a3428'); r(x - 3, y + 33, 90, 1, '#8a4a38'); r(x - 1, y + 36, 86, 6, '#d8d0bc');
        for (let k = 0; k < 21; k++) { r(x - 1 + k * 4, y + 36, 1, 6, '#8c8474'); if (k % 7 !== 2 && k % 7 !== 6) r(x + 2 + k * 4, y + 36, 2, 4, '#1a1412'); }
        for (const k of MANQUANTES) r(x + k * 4, y + 36, 3, 6, '#1a0e0c');   // celles qui manquent
        r(x + 4, y + 47, 76, 8, '#2a120f'); r(x + 5, y + 48, 74, 1, '#48241d');
        r(x, y, 84, 1, 'rgba(210, 205, 190, 0.24)');
    }
    // Un avis de recherche : une ombre, un prix, et rien d'autre.
    function affiche(x, y) {
        r(x, y, 24, 30, NOIR); r(x + 1, y + 1, 22, 28, '#c8b484'); r(x + 1, y + 1, 22, 1, '#e8d8a8'); r(x + 18, y + 24, 5, 5, '#a08c60');
        r(x + 4, y + 3, 16, 2, '#7a2418'); r(x + 5, y + 7, 14, 13, '#8c7a50'); r(x + 9, y + 8, 6, 6, '#1e1610'); r(x + 6, y + 15, 12, 5, '#1e1610'); r(x + 7, y + 10, 10, 1, '#1e1610');   // un chapeau, des épaules
        r(x + 4, y + 23, 12, 2, '#3a2a1a'); r(x + 6, y + 26, 8, 1, '#7a6640'); r(x + 11, y, 2, 2, '#c03028');
        if (depuis('affiche') < 1.6) { r(x + 10, y + 11, 2, 1, '#fdfdfd'); if (depuis('affiche') < 0.8 || depuis('affiche') > 1.1) r(x + 13, y + 11, 2, 1, '#fdfdfd'); }   // l'ombre fait un clin d'œil
        if (Math.sin(sc.t * 0.7) > 0.3) { const k = Math.sin(sc.t * 6) > 0 ? 6 : 5; r(x + 24 - k, y + 30 - k, k, k, '#262625'); r(x + 23 - k, y + 29 - k, k - 1, k - 1, '#e8d8a8'); }   // le coin se soulève
    }
    // La caisse enregistreuse, en laiton fatigué.
    function tiroir_caisse(x) {
        const y = SOL - 33;
        r(x + 9, y, 24, 10, NOIR); r(x + 10, y + 1, 22, 8, '#1c2620'); r(x + 9, y, 24, 1, '#d8b050');
        const encaisse = secousse >= 0 || depuis('enregistreuse') < 0.7;
        for (let k = 0; k < 3; k++) { const n = Math.floor(sc.t * (encaisse ? 25 : 0.4) + k * 2) % 4; r(x + 13 + k * 6, y + 3, 4, 4, '#c8e0b0'); if (n > 0) r(x + 13 + k * 6 + (n === 2 ? 1 : 0), y + 3 + n, n === 2 ? 3 : 2, 1, '#1c2620'); }
        for (let k = 0; k < 14; k++) { const l = 28 + k; r(x + 21 - (l >> 1), y + 9 + k, l, 1, NOIR); r(x + 22 - (l >> 1), y + 9 + k, l - 2, 1, k < 2 ? '#f0cc78' : '#a87c30'); r(x + 16 - (l >> 1) + l, y + 9 + k, 4, 1, '#765418'); }
        for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { r(x + 7 - j + i * 5, y + 12 + j * 4, 3, 3, NOIR); r(x + 7 - j + i * 5, y + 12 + j * 4, 2, 2, (i + j) % 5 === 0 ? '#d04838' : '#f0e8d4'); }
        r(x - 1, y + 22, 45, 11, NOIR); r(x, y + 23, 43, 9, '#5c3a20'); r(x, y + 23, 43, 1, '#8a5c34'); const sort = encaisse ? 3 : 0; if (sort > 0) { r(x + 3, y + 25, 37, 9, NOIR); r(x + 4, y + 26, 35, 7, '#7a5030'); r(x + 6, y + 26, 31, 2, '#f0e8c8'); }
        r(x + 17, y + 26 + sort, 9, 3, '#e8bc58'); r(x + 17, y + 26 + sort, 9, 1, '#fff0b8');
        const m = encaisse ? 7 : 0; r(x + 43, y + 10, 5, 3, NOIR); r(x + 46, y + 3 + m, 3, 9 - m, '#8a9098'); r(x + 45, y + m, 5, 5, NOIR); r(x + 46, y + 1 + m, 3, 3, '#c03828');   // la manivelle
    }
    // Un bocal qui luit : quelque chose flotte dedans, et regarde.
    function bocal(x) {
        const y = SOL - 27, o = Math.round(Math.sin(sc.t * 1.3) * 2), vers = depuis('bocal') < 1.2 ? Math.round(Math.sin(sc.t * 24) * 2) : sourisVers ? sourisX < x ? -1 : 1 : Math.round(Math.sin(sc.t * 0.6) * 1.4);
        halo(x + 10, y + 14, 26, 'rgba(110, 230, 120, 0.24)');
        r(x + 1, y - 3, 18, 5, NOIR); r(x + 2, y - 2, 16, 3, '#8a8070'); r(x + 2, y - 2, 16, 1, '#c0b8a4');
        r(x, y + 2, 20, 25, NOIR); r(x + 1, y + 3, 18, 23, '#2c5a38'); r(x + 1, y + 6, 18, 20, '#4a9a52'); r(x + 1, y + 6, 18, 1, '#a0e890');
        r(x + 5, y + 11 + o, 10, 8, NOIR); r(x + 4, y + 12 + o, 12, 6, NOIR); r(x + 5, y + 12 + o, 10, 6, '#f4f0dc'); r(x + 6, y + 11 + o, 8, 8, '#f4f0dc'); r(x + 8 + vers, y + 13 + o, 4, 4, '#b03828'); r(x + 9 + vers, y + 14 + o, 2, 2, NOIR); if (sc.t % 5.3 < 0.14) { r(x + 5, y + 12 + o, 10, 7, '#c88a78'); r(x + 5, y + 15 + o, 10, 1, '#7a3a30'); }   // (il cligne aussi)
        r(x + 9, y + 19 + o, 1, 4, '#c04840'); r(x + 11, y + 19 + o, 1, 3, '#c04840');
        for (let k = 0; k < 3; k++) r(x + 4 + k * 5, y + 24 - (sc.t * (5 + k) * (depuis('bocal') < 1.2 ? 4 : 1) + k * 7) % 17, 1, 1, '#d0ffc0');
        r(x + 2, y + 5, 2, 19, 'rgba(255, 255, 255, 0.35)');
    }
    // Le gramophone, dont le disque tourne dans le vide.
    function gramophone(x) {
        r(x, SOL - 12, 34, 12, NOIR); r(x + 1, SOL - 11, 32, 10, '#6a3c20'); r(x + 1, SOL - 11, 32, 1, '#a06a3c'); r(x + 5, SOL - 8, 24, 5, '#4c2814'); r(x + 15, SOL - 7, 4, 3, '#e8bc58');
        r(x + 2, SOL - 15, 24, 3, NOIR); r(x + 3, SOL - 14, 22, 1, '#3a3a44'); r(x + 6 + Math.floor(Math.abs(sc.t * (depuis('gramophone') < 1.8 ? 6 : 1.4) % 2 - 1) * 14), SOL - 14, 3, 1, '#8a8a9a'); r(x + 12, SOL - 14, 4, 1, '#c03828');
        for (let k = 0; k < 15; k++) { r(x + 27 - Math.trunc(k / 5), SOL - 14 - k, 4, 1, NOIR); r(x + 28 - Math.trunc(k / 5), SOL - 14 - k, 2, 1, '#d8a848'); }   // le bras
        for (let k = 0; k < 20; k++) { const l = 6 + (k * k >> 4), m = x + 25 - Math.trunc(k * 2 / 3); r(m - (l >> 1) - 1, SOL - 28 - k, l + 2, 1, NOIR); r(m - (l >> 1), SOL - 28 - k, l, 1, k > 17 ? '#ffe8a0' : '#c89038'); r(m - (l >> 1) + 1, SOL - 28 - k, Math.max(1, l >> 2), 1, '#f0c868'); r(m + (l >> 2), SOL - 28 - k, l >> 2, 1, '#8a5c20'); }
    }
    function preparer_fond() {
        r(0, 0, L, SOL, '#16181a');                                     // le mur de briques, sale et mal éclairé
        for (let y = 0, k = 0; y < SOL; y += 7, k++) for (let x = k % 2 * 8 - 16; x < L; x += 16) {
            const h = (((x * 31 + k * 57) % 11) + 11) % 11;
            r(x, y, 15, 6, h < 2 ? '#2c2a28' : h < 7 ? '#262625' : '#212223'); r(x, y, 15, 1, '#302e2b');
        }
        // Le stock, à gauche, empilé sans méthode
        stock(-8, SOL, 44, 30, 1, ''); stock(38, SOL, 46, 34, 2, 'point'); stock(-2, SOL - 30, 36, 26, 0, 'crane'); stock(42, SOL - 34, 34, 22, 1, 'haut');
        // À droite : le piano dans son coin, et ce qu'on a posé dessus
        piano(352); stock(404, SOL - 54, 27, 9, 0, '');
        for (let k = 0; k < 9; k++) { r(L - 1 - k * 3, k, 1, 9 - k, 'rgba(200, 200, 200, 0.24)'); r(L - 27 + k * 3, 9 - k, 3, 1, 'rgba(200, 200, 200, 0.18)'); }   // une toile d'araignée
        for (let x = 0; x < 80; x += 4) r(x, 0, 4, SOL, clair('#000000', (80 - x) / 255));   // les bords se perdent dans l'ombre
        for (let x = 0; x < 80; x += 4) r(L - 4 - x, 0, 4, SOL, clair('#000000', (80 - x) / 255));
        // Le comptoir : une porte couchée sur des caisses
        r(0, SOL, L, H - SOL, '#33261c'); r(0, SOL, L, 4, '#7a5a3c'); r(0, SOL, L, 1, '#a07c54'); r(0, SOL + 4, L, 2, '#150d08');
        for (let x = 6; x < L; x += 64) { r(x, SOL + 8, 54, 12, '#1c130c'); r(x + 1, SOL + 9, 52, 11, '#3e2e22'); r(x + 1, SOL + 9, 52, 1, '#54402e'); }
        for (let k = 0; k < 22; k++) r((k * 97 + 31) % L, SOL + 1 + k % 3, 6 + k % 5, 1, k % 2 === 0 ? '#64482e' : '#8c6a48');
        r(CX + 124, SOL + 10, 7, 7, NOIR); r(CX + 125, SOL + 11, 5, 5, '#c8a040'); r(CX + 125, SOL + 11, 5, 1, '#f0d080');   // la poignée est restée
    }

    /* ---------- Ce qui bouge ---------- */
    // L'ampoule nue, au bout de son fil. force : 1 allumée, 0 éteinte.
    function lampe(force) {
        const x = CX + 4 + Math.round(Math.sin(sc.t * 0.8) * 1.5);
        r(CX + 4, 0, 1, 7, '#08080a'); r(x - 1, 6, 4, 4, '#3a3a3e'); r(x - 1, 6, 4, 1, '#6a6a70');
        r(x - 2, 10, 6, 6, force > 0.5 ? '#fff0b0' : '#8a7440'); r(x - 1, 16, 4, 1, force > 0.5 ? '#fff0b0' : '#8a7440'); r(x, 11, 2, 3, force > 0.5 ? '#ffffff' : '#c08a30');
        if (force <= 0) return;
        halo(x, 14, 26, clair('#ffecaa', 0.47 * force));
        halo(x, 40, 170, clair('#ffc46e', 0.34 * force));
    }
    function marchand(dx) {
        const y = SOL - 51 + (Math.sin(sc.t * 1.6) > 0.4 ? 1 : 0);
        const tour = sc.t % 11;   // il regarde autour de lui, et surveille tout ce qui remue
        const regard = secousse >= 0 || frisson ? -1 : sourisVers ? sourisX < LUI ? -1 : 1 : tour > 9.5 ? 1 : tour > 5 && tour < 6.6 ? -1 : 0;
        const surpris = frisson === 'grogne' || (sourisVers && Math.abs(sourisX - LUI) < 40);
        andree(LUI, y, SOL - y - TETE.length + 1, {
            cligne: sc.t % 3.7 < 0.13, parle: Andree.parle() && Math.floor(sc.t * 9) % 2 === 0, regard, surpris, coudeG: secousse >= 0 ? 9 : 23, coudeD: 23
        });
        if (secousse >= 0) avant_bras(LUI - 17, SOL - 26, BOITE + 28 + dx, SOL - 27);
        else avant_bras(LUI - 17, SOL - 12, LUI - 13, SOL - 7);
        avant_bras(LUI + 13, SOL - 12, LUI + 9, SOL - 7);
        const tape = !sourisVers && sc.t % 6 > 4.4 && Math.floor(sc.t * 7) % 2 === 0 ? 1 : 0;   // il pianote
        if (secousse < 0) main(LUI - 10, SOL - 4);
        main(LUI + 6, SOL - 4 - tape);
    }

    // La caisse douteuse, avec sa tête de mort. cx : son milieu ; bas : le dessous ; ouverte : de combien le couvercle se soulève ; ouvert : l'œil, de fermé (0) à grand ouvert (1).
    function caisse(cx, bas, ouverte, ouvert, pupille) {
        const l = 58, h = 38, x = cx - 29;
        let y = bas - h;
        r(x - 3, bas - 1, l + 6, 2, 'rgba(0, 0, 0, 0.47)');
        r(x, y, l, h, NOIR); r(x + 1, y + 1, l - 2, h - 2, '#8a5a2c');
        for (let k = 0; k < 4; k++) { const py = y + 9 + k * 7; r(x + 1, py, l - 2, 6, k % 2 === 0 ? '#94622f' : '#825328'); r(x + 1, py, l - 2, 1, '#b07a40'); r(x + 1, py + 6, l - 2, 1, '#2a160a'); r(x + 12 + k * 13 % 30, py + 3, 9, 1, '#6a421e'); }
        // Le couvercle, un peu de travers
        const leve = Math.round(ouverte * 6);
        if (leve > 0) { r(x + 1, y + 5 - leve, l - 2, leve + 3, '#080404'); r(x + 3, y + 7 - (leve >> 1), l - 6, Math.max(1, leve >> 1), '#c8e85a'); halo(cx, y + 4, 34, clair('#c8e85a', 0.43 * ouverte)); y -= leve; }
        r(x - 2, y - 1, l + 4, 8, NOIR); r(x - 1, y, l + 2, 6, '#a87038'); r(x - 1, y, l + 2, 1, '#d49a58'); r(x - 1, y + 5, l + 2, 1, '#6a421e');
        y += leve;
        for (const s of [x + 1, x + l - 8]) {                  // les ferrures
            r(s, y + 7, 7, h - 8, '#5c4426'); r(s, y + 7, 1, h - 8, '#8a6a3e'); r(s + 6, y + 7, 1, h - 8, '#33220f');
            for (const k of [10, 22, 33]) { r(s + 2, y + k, 2, 2, '#c8c0a8'); r(s + 3, y + k + 1, 1, 1, '#7a7464'); }
        }
        r(cx - 8, y + 11, 16, 18, NOIR); r(cx - 7, y + 12, 14, 16, '#c8a86a'); r(cx - 7, y + 12, 14, 1, '#ecd094');   // l'étiquette
        pixels('crane', cx - 3, y + 16, '#3a1810');
        oeil(x + 11, y + 21, ouvert, pupille);
    }
    // Quelqu'un regarde entre deux planches.
    function oeil(ox, oy, ouvert, pupille) {
        if (ouvert <= 0) return;
        const o = Math.round(ouvert * 3);
        r(ox - 1, oy - o, 10, 2 * o + 1, '#0a0505');
        if (o > 0) { r(ox, oy - o + 1, 8, 2 * o - 1, '#e8d84a'); r(ox + 3 + pupille * 2, oy - o + 1, 2, 2 * o - 1, '#120808'); r(ox + 1, oy - o + 1, 1, 1, '#fffbc0'); }
    }

    return {
        image,
        viser: (x, y) => viser(choses(), x, y, H),
        toucher,
        // On achète : il secoue la caisse
        secouer() { secousse = 0; noir = false; frisson = null; if (sourisVers) peur = true; }
    };
})();
