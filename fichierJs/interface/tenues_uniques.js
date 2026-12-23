/* =========================================================================
   LES TENUES UNIQUES
   Chaque perso en a une, et elle bouge toute seule (LOOT.skins : « unique ») :
   - le Prototype du labo : de l'énergie court le long des coutures, la visière balaie ;
     pendant la Rafale, toute l'armure entre en surcharge ;
   - le Vétéran des Trois Collines : le corps, le béret, les médailles et la chèvre
     bougent chacun à leur rythme (assets/skins/brutus/veteran/pieces/) ;
   - Kasane Teto : elle respire, cligne des yeux, et ses anglaises forent pendant le Tapis de bombes ;
   - la Renarde céleste : sa queue ondule, une étoile file parfois derrière elle, et son Orage
     fait tomber le ciel.
   Rien que pour les yeux : aucune ne change la partie.
   Tout est dessiné dans un carré de 64 (la taille d'un sprite), agrandi ensuite.
   ========================================================================= */
const TenuesUniques = (() => {
    const COTE = 64, TAU = Math.PI * 2;
    const modulo = (a, n) => ((a % n) + n) % n;
    const toile = (l, h) => { const c = document.createElement('canvas'); c.width = l; c.height = h; return c; };

    /* ---------- Le Prototype du labo ---------- */
    const TOUR = 24, VISIERE = 0x3CF0FF;                 // une vague d'énergie tous les 24 pixels
    const COUTURES = new Set([0x6A7684, 0xA8B4C2]);      // les ombres et les bords de l'armure
    function meler(a, b, t) {
        let r = 0;
        for (const d of [16, 8, 0]) r |= Math.round((a >> d & 255) * (1 - t) + (b >> d & 255) * t) << d;
        return r;
    }
    // Un pixel en surcharge : l'armure devient de la lumière, le contour bleuit, la flamme du canon aussi (vague : 0 à 1)
    function surcharger(p, vague) {
        const r = p >> 16 & 255, v = p >> 8 & 255, b = p & 255, clair = Math.max(r, v, b);
        if (r > 200 && v > 90 && b < 170) return v > 190 ? 0xE8FFFF : 0x2ED8FF;                                       // la flamme
        if (clair < 40) return meler(0x06335C, 0x18B4FF, vague * 0.8);                                                // le contour
        if (clair > 95 && clair - Math.min(r, v, b) < 60) return meler(meler(p, 0x35D6FF, 0.6), 0xFFFFFF, vague * 0.85);   // l'armure
        return meler(meler(p, 0x1478D8, 0.5), 0x7CEBFF, vague * 0.6);
    }
    // phase : les tours déjà faits par l'énergie ; force : 0 au calme, 1 en pleine Rafale
    function charger(img, phase, force) {
        const pas = modulo(Math.floor(phase * TOUR), TOUR), forte = force > 0.5;
        return image_derivee(img, pas + (forte ? 'forte' : ''), (p, poser) => {
            for (let y = 0; y < p.h; y++) for (let x = 0; x < p.l; x++) {
                const c = p.couleur(x, y), a = p.alpha(x, y), loin = Math.hypot(x - 16, y - 18);   // elle part de la poitrine
                if (forte) {
                    if (a <= 100 || (y < 12 && c === VISIERE)) continue;
                    const q = modulo(pas * 2 - Math.floor(loin * 1.2), TOUR);
                    poser(x, y, surcharger(c, q < 3 ? 1 : q < 10 ? 1 - (q - 3) / 7 : 0));
                } else if (y > 11 && a > 200 && COUTURES.has(c)) {
                    const q = modulo(pas - Math.floor(loin), TOUR);   // 0 : la tête de la vague, puis sa traînée
                    poser(x, y, meler(c, q < 1 ? 0xE8FFFF : 0x2ED8FF, q < 2 ? 1 : q < 8 ? 0.75 * (1 - (q - 2) / 6) : 0));
                }
            }
        });
    }
    // Son halo : la silhouette floue, sans le sprite (préparée une fois par image, trois fois plus grande)
    const HALOS = new WeakMap();
    function halo(img, couleur) {
        if (!HALOS.has(img)) {
            const c = toile(252, 252), g = c.getContext('2d');
            g.imageSmoothingEnabled = false;
            g.shadowColor = couleur; g.shadowBlur = 10.6; g.shadowOffsetX = 500;   // (dessiné hors de la toile : il ne reste que l'ombre)
            g.drawImage(img, 30 - 500, 30, 192, 192);
            HALOS.set(img, c);
        }
        return HALOS.get(img);
    }
    // Un trait de lumière va et vient dans la visière
    const VISIERES = new WeakMap();
    function visiere(ctx, img, buste, t, force) {
        const p = pixels_image(img);
        if (!p) return;
        if (!VISIERES.has(img)) {
            const l = [];
            const bas = p.h === 80 ? 21 : 12;   // (la toile du boxeur a 8 lignes de plus au-dessus, et il se baisse)
            for (let y = 0; y < bas; y++) for (let x = 0; x < p.l; x++) if (p.couleur(x, y) === VISIERE && p.alpha(x, y) > 200) l.push([x, y]);
            VISIERES.set(img, l);
        }
        const v = VISIERES.get(img);
        if (!v.length) return;
        const xs = v.map(q => q[0]), de = Math.min(...xs), a = Math.max(...xs);
        const q = t * (force > 0.5 ? 1.6 : 0.55) % 2, tete = de + (a - de) * (q < 1 ? q : 2 - q);
        ctx.fillStyle = '#ffffff';
        for (const [x, y] of v) {
            const pres = 1 - Math.abs(x - tete) / 2.6;
            if (pres > 0) { ctx.globalAlpha = pres; ctx.fillRect(x, y + buste, 1, 1); }
        }
        ctx.globalAlpha = 1;
    }
    // Pendant la Rafale : des arcs électriques qui sautent autour de lui (nouveaux 14 fois par seconde)
    function arcs_electriques(ctx, buste, t) {
        const n = Math.floor(t * 14);
        ctx.lineCap = ctx.lineJoin = 'round';
        for (let k = 0; k < 4; k++) {
            let graine = n * 31 + k * 977;
            const hasard = () => { const v = Math.sin(++graine * 12.9898) * 43758.5453; return v - Math.floor(v); };
            let a = hasard() * TAU, x = 17 + Math.cos(a) * 15, y = 32 + buste + Math.sin(a) * 26;
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                ctx.lineTo(x, y);
                a += (hasard() - 0.5) * 2;
                x += Math.cos(a) * 6; y += Math.sin(a) * 6;
            }
            ctx.globalAlpha = 0.6; ctx.strokeStyle = '#1ea0ff'; ctx.lineWidth = 3; ctx.stroke();
            ctx.globalAlpha = 1; ctx.strokeStyle = '#f0ffff'; ctx.lineWidth = 1.2; ctx.stroke();
        }
    }
    function prototype(ctx, skin, img, t, buste, { energie = t * 0.8, force = 0 }) {
        ctx.globalAlpha = Math.max(force, 0.7 + 0.3 * Math.sin(t * 4));
        for (let k = 0; k < (force > 0.5 ? 3 : 1); k++) ctx.drawImage(halo(img, skin.aura), -10, -10, 84, 84);
        ctx.globalAlpha = 1;
        dessiner_corps(ctx, charger(img, energie, force), 0, 0, COTE, buste);
        visiere(ctx, img, buste, t, force);
        if (force > 0.5) arcs_electriques(ctx, buste, t);
    }
    // Autour de lui pendant la Rafale : une aura qui bat, et une onde quand elle se déclenche (age : depuis combien de temps)
    function aura_rafale(ctx, cx, cy, age, t) {
        const bat = 1 + 0.08 * Math.sin(t * 16);
        ctx.save();
        ctx.globalAlpha = 0.16;
        for (let k = 0; k < 4; k++) {
            ctx.fillStyle = k < 2 ? '#1e8cff' : '#5ae6ff';
            ctx.beginPath(); ctx.ellipse(cx, cy, (54 - k * 9) * bat, (60 - k * 9) * bat, 0, 0, TAU); ctx.fill();
        }
        const q = age / 0.4;
        if (q < 1) {
            ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#d8fbff'; ctx.lineWidth = 7 * (1 - q) + 1;
            ctx.beginPath(); ctx.ellipse(cx, cy, 30 + 90 * q, 30 + 70 * q, 0, 0, TAU); ctx.stroke();
        }
        ctx.restore();
    }

    /* ---------- Le Vétéran des Trois Collines ---------- */
    const MARGE = 10, HAUT = 36;      // de la place autour de lui, pour une chèvre qui saute
    const BELE = 1.12;                // après l'onde de choc, la chèvre retombe et proteste
    const PENDULE = [3, 3, 2, 1, 1, 1, 2, 3];
    const DOSSIER_PIECES = 'skins/brutus/veteran/pieces/';
    const NOMS_PIECES = ['corps-arret', 'corps-inspire', 'corps-tir', ...[1, 2, 3, 4, 5, 6, 7, 8].map(k => 'pas' + k), ...[1, 2, 3, 4].flatMap(k => ['beret' + k, 'medailles' + k, 'visage' + k]),
        'medailles-cote1', 'medailles-cote2', 'medailles-cote3',
        ...['assise', 'bele', 'cligne', 'dort', 'dort-souffle', 'ecrasee', 'fiere', 'mache', 'mord', 'oreille', 'penche', 'queue', 'queue-mache', 'sursaut', 'tire', 'tire-fort', 'vol', 'vol2'].map(n => 'chevre/' + n)];
    let pieces = null, piecesPretes = false;
    function pieces_pretes() {
        pieces ??= Object.fromEntries(NOMS_PIECES.map(n => [n, image(DOSSIER_PIECES + n)]));
        return piecesPretes || (piecesPretes = Object.values(pieces).every(image_prete));
    }
    // Les morceaux d'une image, de l'arrière vers l'avant ; la même pile n'est montée qu'une fois
    const PILES = new Map();
    function monter(morceaux) {
        const cle = morceaux.join('|');
        let c = PILES.get(cle);
        if (!c) {
            c = toile(COTE + 2 * MARGE, COTE + HAUT);
            const g = c.getContext('2d');
            for (const [nom, x, y, de, a] of morceaux) {
                const l = pieces[nom].naturalWidth || pieces[nom].width;
                g.drawImage(pieces[nom], 0, de, l, a - de, MARGE + x, HAUT + y + de, l, a - de);
            }
            PILES.set(cle, c);
        }
        return c;
    }
    // Elle mâche, mordille le béret, le lâche, fait la fière, puis s'endort (12 s, en boucle)
    function chevre_calme(t) {
        const queue = Math.floor(t * 1.1) % 2 === 1;
        if (t < 4.4) return t % 2.3 < 0.12 ? 'cligne' : (t > 2 && t < 2.3) || (t > 2.45 && t < 2.7) ? 'oreille' : Math.floor(t * 3.2) % 2 ? (queue ? 'queue-mache' : 'mache') : queue ? 'queue' : 'assise';
        if (t < 7.15) return t < 4.8 ? 'assise' : t < 5.2 ? 'penche' : t < 5.6 ? 'mord' : t < 6.1 || (t >= 6.4 && t < 6.7) ? 'tire' : 'tire-fort';
        if (t < 8.6) return t < 7.9 ? 'fiere' : Math.floor(t * 5) % 2 ? 'queue-mache' : 'mache';
        return t < 9 ? 'cligne' : t > 11.6 ? 'oreille' : Math.floor(t * 0.9) % 2 ? 'dort' : 'dort-souffle';
    }
    // pas : l'image de la marche, ou -1 debout ; tir, onde : depuis combien de secondes (99 : pas récemment)
    function image_veteran(pas, tir, onde, t) {
        const u = onde - 0.12, idee = t % 12;   // u : depuis qu'il crie ; idee : sa petite histoire, au repos
        const feu = tir < 0.3, marche = pas >= 0 && !feu, saute = onde < 2.2, remis = tir < 0.9, calme = !feu && !marche && !saute && !remis;
        const souffle = Math.sin(t * Math.PI) > 0.2, tiraille = calme && idee >= 5 && idee < 7.4;
        const pile = [];
        const poser = (nom, x, y) => pile.push([nom, Math.round(x), Math.round(y), 0, COTE]);
        const corps = (nom, x, b) => pile.push([nom, x, 0, 40, COTE], [nom, x, b, 0, 40]);   // (les jambes, puis le buste baissé de b)
        const recul = feu ? -Math.round(2 * Math.max(0, 1 - tir / 0.15)) : 0;
        const b = marche ? (pas % 4 === 0 ? 1 : 0) : feu ? (tir < 0.12 ? 1 : 0) : saute ? (u < 0 ? 3 : u < 0.45 ? 0 : u < 0.6 ? 2 : 0) : souffle ? 0 : 1;
        const tete = recul + (feu ? 3 : 0);
        if (feu) corps('corps-tir', recul, b);
        else if (marche) poser('pas' + (pas + 1), 0, 0);
        else corps((saute ? u >= 0 && u < 0.6 : souffle) ? 'corps-inspire' : 'corps-arret', 0, b);

        let visage = null;
        if (saute) visage = u < 0 ? 2 : u < 0.6 ? 3 : u > 1 && u < 1.6 ? 4 : null;
        else if (remis && !feu && tir > 0.45) visage = 4;
        else if (tiraille && idee >= 5.9) visage = 2;
        else if (calme && idee >= 7.6 && idee < 8.6) visage = 4;
        else if (!feu && t % 3.1 < 0.12) visage = 1;
        if (visage) poser('visage' + visage, tete, b);

        if (marche) poser('medailles-cote' + PENDULE[pas], -1, b);
        else {
            const m = saute ? (u < 0 || u > 1.3 ? 2 : Math.floor(u * 7) % 2 ? 1 : 3) : tir < 0.12 ? 1 : tir < 0.28 ? 3 : tir < 0.42 ? 1 : tir < 0.56 ? 3 : calme && t % 4 > 2.6 && t % 4 < 2.8 ? 4 : 2;
            poser('medailles' + m, recul + (feu ? 1 : 0), b + (feu ? 1 : 0));
        }

        const vole = saute && u >= 0 && u < 0.7 ? u / 0.7 : -1;
        let beret = (tir > 0.04 && tir < 0.2) || (saute && u >= 0.7 && u < 0.85) || (marche && pas % 4 === 1) ? 2 : 1;
        if (tiraille) beret = idee < 5.6 ? 1 : idee < 6.1 || (idee >= 6.4 && idee < 6.7) ? 3 : idee < 7.15 ? 4 : idee < 7.3 ? 2 : 1;
        poser('beret' + (vole >= 0 ? 1 : beret), tete, vole >= 0 ? b - 36 * vole * (1 - vole) - 1 : b);

        const x = marche ? 6 : 2 + recul + (feu ? 2 : 0), bond = saute && u >= 0 && u < 0.95 ? u / 0.95 : -1;
        let y = 1 + b, chevre;
        if (saute) {
            chevre = u < 0 ? 'ecrasee' : bond >= 0 ? (Math.floor(u * 9) % 2 ? 'vol' : 'vol2') : u < 1.15 ? 'ecrasee' : u < 1.75 ? 'bele' : 'fiere';
            if (bond >= 0) y -= 104 * bond * (1 - bond);
        } else if (remis) {
            chevre = tir < 0.4 ? 'sursaut' : tir < 0.52 ? 'ecrasee' : 'oreille';
            if (tir < 0.4) y -= 6 * Math.sin(Math.PI * tir / 0.4);
        } else if (marche) {
            const v = t % 5.76;
            chevre = v > 2.9 && v < 3.3 ? 'cligne' : v > 3.8 && v < 4.6 ? 'oreille' : pas % 4 < 2 ? 'queue-mache' : 'assise';
            y = 1 + (pas % 4 === 1 ? 1 : 0) - (pas % 4 === 2 ? 1 : 0);   // elle suit avec un temps de retard
        } else chevre = chevre_calme(idee);
        pile.push(['chevre/' + chevre, Math.round(x) - 8, Math.round(y) - 10, 0, 30]);
        return monter(pile);
    }
    function veteran(ctx, img, t, { pas, tir = 99, onde = 99, filtre = '' }) {
        if (!pieces_pretes()) return false;   // (elles se chargent la première fois : en attendant, l'image toute faite)
        if (pas === undefined) {   // une scène, un menu : on reconnaît l'image demandée
            const s = Loot.sprites_skin('brute', 'brute_veteran');
            pas = s.marche.indexOf(img);
            if (img === s.tir) tir = 0.13;
        }
        ctx.drawImage(image_filtree(image_veteran(pas, tir, onde, t), filtre), -MARGE, -HAUT);
        return true;
    }

    /* ---------- Kasane Teto ---------- */
    let teto = null;
    const images_teto = () => (teto ??= { repos: images('skins/mira/teto/repos', 4), cligne: image('skins/mira/teto/cligne'), foreuse: images('skins/mira/teto/foreuse', 4), tir: images('skins/mira/teto/foreuse-tir', 4) });
    // À l'arrêt : elle respire, ses anglaises se balancent, et elle cligne des yeux
    function teto_repos(img, t) {
        const s = images_teto(), voulue = t % 3.4 < 0.13 ? s.cligne : s.repos[Math.floor(t * 2.4) % 4];
        return image_prete(voulue) ? voulue : img;
    }
    // Pendant son pouvoir : le buste aux anglaises qui forent, sur les jambes du moment
    const FOREUSES = new Map();
    function teto_foreuse(jambes, tire, t) {
        const buste = images_teto()[tire ? 'tir' : 'foreuse'][Math.floor(t * 24) % 4];
        if (!image_prete(buste) || !image_prete(jambes)) return jambes;
        const cle = buste.src + jambes.src;
        if (!FOREUSES.has(cle)) {
            const c = toile(COTE, COTE), g = c.getContext('2d');
            g.drawImage(buste, 0, 0, 64, 40, 0, 0, 64, 40);
            g.drawImage(jambes, 0, 40, 64, 24, 0, 40, 64, 24);
            FOREUSES.set(cle, c);
        }
        return FOREUSES.get(cle);
    }
    // Des étincelles giclent des deux pointes
    function teto_etincelles(ctx, x, y, t) {
        for (let k = 0; k < 6; k++) {
            const q = (t * 5 + k / 6) % 1, sens = k % 2 ? -1 : 1, bout = sens > 0 ? 33 : 13;
            ctx.globalAlpha = 1 - q;
            ctx.fillStyle = k % 3 ? '#ffe14d' : '#ffffff';
            ctx.fillRect(x + bout + (sens * 5 + (k - 2.5) * 2) * q, y + 23 + 7 * q * q - 4 * q, 1.5, 1.5);
        }
        ctx.globalAlpha = 1;
    }

    /* ---------- La Renarde céleste ---------- */
    const PAS_QUEUE = 24, HAUT_QUEUE = 33;   // la queue commence à cette ligne
    const QUEUE = new Set([0x1A1E4A, 0x2A3272, 0x3A44A0, 0x202662, 0x6A7AD8, 0xB8C8FF, 0x7A8FE0, 0xFFFFFF, 0xFFE14D]);
    const haut_queue = p => (p.h === 80 ? HAUT_QUEUE + 8 : HAUT_QUEUE);   // (80 : la boxeuse)
    // Le premier et le dernier pixel de la queue, ligne par ligne (contour de gauche compris) ; null où il n'y en a pas
    const BORDS = new WeakMap();
    function bords(img, p) {
        if (!BORDS.has(img)) {
            const noir = (x, y) => { const c = p.couleur(x, y); return p.alpha(x, y) > 200 && (c >> 16) < 8 && (c >> 8 & 255) < 8 && (c & 255) < 8; };
            const marge = p.h === 80 ? 3 : 0;       // la toile de la boxeuse est plus grande : tout y est décalé
            BORDS.set(img, Array.from({ length: p.h }, (_, y) => {
                if (y < haut_queue(p)) return null;
                let x = 0;
                while (x < 16 + marge && p.alpha(x, y) < 200) x++;
                const debut = x;
                while (x < 20 + marge && noir(x, y)) x++;   // son contour
                const peau = x;
                while (x < 24 + marge && QUEUE.has(p.couleur(x, y)) && p.alpha(x, y) > 200) x++;
                return x - peau >= 2 && debut < 16 + marge ? [debut, x - 1] : null;
            }));
        }
        return BORDS.get(img);
    }
    // L'image avec la queue à ce moment de son balancement : chaque ligne glisse un peu, la pointe plus que la base
    function onduler(img, t) {
        const pas = modulo(Math.floor(t / 2.4 * PAS_QUEUE), PAS_QUEUE);
        return image_derivee(img, pas, (p, poser) => bords(img, p).forEach((bord, y) => {
            if (!bord) return;
            const [de, a] = bord, q = (y - haut_queue(p)) / (p.h - haut_queue(p));
            const s = Math.round(3.2 * Math.sqrt(q) * Math.sin(TAU * pas / PAS_QUEUE - q * 3.4));
            for (let x = Math.max(0, de + Math.min(0, s)); x <= a; x++) {
                const source = Math.min(a, x - s);
                if (x < de + s) poser(x, y, 0, 0); else poser(x, y, p.couleur(source, y), p.alpha(source, y));
            }
        }));
    }
    // Six étoiles à la fois scintillent dans le pelage, chacune 0,8 s à une place tirée au sort (de façon stable)
    const PELAGE = new WeakMap();
    function etoiles(ctx, img, couleurs, buste, t) {
        if (!PELAGE.has(img)) {
            const p = pixels_image(img), voulues = new Set(couleurs.map(h => parseInt(h, 16))), l = [];
            if (p) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.l; x++) if (p.alpha(x, y) > 200 && voulues.has(p.couleur(x, y))) l.push([x, y]);
            PELAGE.set(img, l);
        }
        const pelage = PELAGE.get(img);
        if (!pelage.length) return;
        for (let k = 0; k < 6; k++) {
            const cycle = t / 0.8 + k / 6, n = Math.floor(cycle), a = Math.sin((cycle - n) * Math.PI), r = 0.6 + 1.4 * a;
            const h = Math.abs(Math.sin((n * 7 + k * 13) * 12.9898) * 43758.5453) % 1;
            const [px, py] = pelage[Math.floor(h * pelage.length)], ex = px + 0.5, ey = py + 0.5 + (py < COTE * HANCHE_JOUEUR ? buste : 0);
            ctx.globalAlpha = a;
            ctx.fillStyle = k % 3 ? '#ffffff' : '#ffe14d';
            ctx.fillRect(ex - 0.5, ey - r, 1, r * 2);
            ctx.fillRect(ex - r, ey - 0.5, r * 2, 1);
        }
        ctx.globalAlpha = 1;
    }
    // De temps en temps, une petite étoile file derrière elle : un point de lumière, et sa traînée
    function etoile_filante(ctx, t) {
        const q = (t % 7.3 - 2.2) / 0.75;
        if (q < 0 || q > 1) return;
        const x = 62 - 74 * q, y = -6 + Math.floor(t / 7.3) % 3 * 5 + 26 * q, n = Math.hypot(74, 26);
        for (let k = 13; k >= 0; k--) {
            const c = k === 0 ? 2 : k < 5 ? 1.4 : 1;
            ctx.globalAlpha = Math.max(0, Math.sin(q * Math.PI) * (1 - k / 14));
            ctx.fillStyle = k === 0 ? '#ffffff' : k < 4 ? '#ffe14d' : '#8a9cff';
            ctx.fillRect(x + 74 / n * k * 1.5 - c / 2, y - 26 / n * k * 1.5 - c / 2, c, c);
        }
        ctx.globalAlpha = 1;
    }
    function celeste(ctx, skin, img, t, buste) {
        etoile_filante(ctx, t);
        const f = onduler(img, t);
        dessiner_corps(ctx, f, 0, 0, COTE, buste);
        if (image_prete(img)) etoiles(ctx, f, skin.etoiles, buste, t);
    }

    /* Son Orage : des étoiles filantes tombent avec la foudre, une sur chaque zombie visé et
       d'autres au hasard. Elles se suivent, juste après les éclairs. */
    const CHUTE = 0.7, ECLAT = 0.45, DX = 330, DY = -330;
    const DESSIN_ETOILE = ['.......#.......', '......#o#......', '......#o#......', '.....#ooo#.....', '#####owooo#####', '#ooooowwoooooo#', '.#oooowoooooo#.',
        '..##ooooooo##..', '...#ooooooo#...', '...#ooooooo#...', '..#oooo#oooo#..', '..#ooo#.#ooo#..', '.#oo##...##oo#.', '.###.......###.'];
    let pluie = [], imageEtoile = null;
    const entre = (a, b) => a + Math.random() * (b - a);
    function tomber(cibles) {
        for (const z of cibles) pluie.push({ x: z.x + z.taille / 2, y: z.y + z.taille * 0.85, retard: entre(0.05, 0.45), gros: 0.85, age: 0 });
        for (let k = 0; k < 12; k++) pluie.push({ x: MONDE.largeur * entre(0.12, 0.95), y: entre(90, 385), retard: entre(0, 1.1), gros: entre(0.6, 0.9), age: 0 });
    }
    function maj_pluie(dt) {
        if (!pluie.length) return;
        for (const e of pluie) if ((e.retard -= dt) <= 0) e.age += dt;
        pluie = pluie.filter(e => e.age <= CHUTE + ECLAT);
    }
    function branches(ctx, x, y, r) {   // une étoile à quatre branches
        const c = r * 0.3;
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.lineTo(x + c, y - c); ctx.lineTo(x + r, y); ctx.lineTo(x + c, y + c);
        ctx.lineTo(x, y + r); ctx.lineTo(x - c, y + c); ctx.lineTo(x - r, y); ctx.lineTo(x - c, y - c);
        ctx.fill();
    }
    // Une vraie étoile à cinq branches, et sa longue traînée (ux, uy : d'où elle vient)
    function filante(ctx, x, y, ux, uy, longueur, gros, t) {
        if (!imageEtoile) {
            imageEtoile = toile(15, 14);
            const g = imageEtoile.getContext('2d');
            DESSIN_ETOILE.forEach((ligne, b) => [...ligne].forEach((s, a) => { if (s !== '.') { g.fillStyle = { '#': '#2a2f8a', o: '#ffe14d', w: '#ffffff' }[s]; g.fillRect(a, b, 1, 1); } }));
        }
        [[5.5, '58, 68, 255'], [3.4, '127, 180, 255'], [1.3, '255, 255, 255']].forEach(([large, couleur], c) => {
            const l = longueur * (1 - c * 0.22), g = ctx.createLinearGradient(x, y, x + ux * l, y + uy * l);
            g.addColorStop(0, `rgba(${couleur}, 0.9)`); g.addColorStop(1, `rgba(${couleur}, 0)`);
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.moveTo(x - uy * large * gros, y + ux * large * gros); ctx.lineTo(x + uy * large * gros, y - ux * large * gros); ctx.lineTo(x + ux * l, y + uy * l); ctx.fill();
        });
        for (let k = 1; k < 5; k++) {   // de la poussière d'étoile, qui scintille dans son sillage
            const d = longueur * (0.18 * k + 0.05), cote = (k % 2 ? -1 : 1) * (3 + k) * gros;
            ctx.globalAlpha = Math.max(0, (1 - k / 6) * (0.55 + 0.45 * Math.sin(t * 26 + k * 2)));
            ctx.fillStyle = k % 2 ? '#ffe14d' : '#ffffff';
            branches(ctx, x + ux * d - uy * cote, y + uy * d + ux * cote, 3 * gros);
        }
        ctx.globalAlpha = 1;
        const lueur = ctx.createRadialGradient(x, y, 0, x, y, 19 * gros);
        lueur.addColorStop(0.25, 'rgba(255, 240, 150, 0.75)'); lueur.addColorStop(1, 'rgba(255, 240, 150, 0)');
        ctx.fillStyle = lueur;
        ctx.beginPath(); ctx.arc(x, y, 19 * gros, 0, TAU); ctx.fill();
        ctx.drawImage(imageEtoile, x - 7.5 * gros, y - 7 * gros, 15 * gros, 14 * gros);
    }
    function dessiner_pluie(ctx) {
        if (!pluie.length) return;
        const n = Math.hypot(DX, DY);
        ctx.save();
        for (const e of pluie) {
            if (e.retard > 0) continue;
            ctx.globalAlpha = 1;
            if (e.age < CHUTE) {
                const reste = 1 - e.age / CHUTE;
                filante(ctx, e.x + DX * reste, e.y + DY * reste, DX / n, DY / n, 105 * e.gros, e.gros, e.age + e.x);
                continue;
            }
            const q = Math.min(1, (e.age - CHUTE) / ECLAT);
            ctx.globalAlpha = 0.8 * (1 - q);
            ctx.strokeStyle = '#7fb4ff'; ctx.lineWidth = 2 * (1 - q) + 0.5;
            ctx.beginPath(); ctx.ellipse(e.x, e.y, (6 + 22 * q) * e.gros, (3 + 11 * q) * e.gros, 0, 0, TAU); ctx.stroke();
            ctx.fillStyle = '#ffffff';
            branches(ctx, e.x, e.y, 20 * e.gros * (1 - q));
            for (let k = 0; k < 6; k++) {
                const angle = k * Math.PI / 3 + e.x, loin = 28 * e.gros * Math.sqrt(q);
                ctx.fillStyle = k % 2 ? '#ffe14d' : '#ffffff';
                branches(ctx, e.x + Math.cos(angle) * loin, e.y + Math.sin(angle) * loin * 0.6 - 8 * e.gros * Math.sin(q * Math.PI), (5 * (1 - q) + 1) * e.gros);
            }
        }
        ctx.restore();
    }

    /* Un perso dans sa tenue unique, en (x, y), taille l × h ; buste : de combien de pixels il descend.
       etat : ce que fait le joueur (energie, force, pas, tir, onde, filtre) ; ailleurs, rien.
       false si cette tenue se dessine comme les autres. */
    function dessiner(ctx, skin, img, x, y, l, h, t, buste = 0, etat = {}) {
        if (skin.unique === 'teto' || (skin.unique !== 'veteran' && etat.filtre) || !image_prete(img)) return false;   // (touché : un clignotement rouge, sans effets)
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(l / COTE, h / COTE);
        const fait = skin.unique === 'veteran' ? veteran(ctx, img, t, etat) : skin.unique === 'prototype' ? prototype(ctx, skin, img, t, buste, etat) : celeste(ctx, skin, img, t, buste);
        ctx.restore();
        return fait !== false;
    }

    // Sur le ring (boxe_a_deux.js) : son sprite de boxe, sur sa toile de 80 sur 80, en (0, 0), taille l
    function boxeur(ctx, skin, img, l, t, debout) {
        if (!image_prete(img) || (skin.unique !== 'prototype' && skin.unique !== 'celeste')) return false;
        ctx.save();
        ctx.scale(l / 80, l / 80);
        if (skin.unique === 'prototype') {
            ctx.drawImage(charger(img, t * 0.8, 0), 0, 0);
            visiere(ctx, img, 0, t, 0);
        } else {
            ctx.save(); ctx.translate(3, 8); etoile_filante(ctx, t); ctx.restore();
            const f = debout ? onduler(img, t) : img;
            ctx.drawImage(f, 0, 0);
            etoiles(ctx, f, skin.etoiles, 0, t);
        }
        ctx.restore();
        return true;
    }

    return {
        dessiner, boxeur, aura_rafale, teto_repos, teto_foreuse, teto_etincelles, tomber, maj_pluie, dessiner_pluie, BELE,
        reset: () => { pluie = []; }
    };
})();
