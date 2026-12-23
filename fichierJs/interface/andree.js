/* =========================================================================
   MONSIEUR ANDRÉE, DESSINÉ (la boutique, lootbox.js)
   - scene_andree : ce que ses deux comptoirs ont en commun (comptoir.js et
     cafe.js) : les petits pixels, les poussières, ce qu'on peut toucher à la
     souris, et lui. Tout est dessiné par le code, sans aucune image.
   - Andree : son portrait animé, à côté de ses phrases. Il parle, il cligne des
     yeux, il retient son souffle, et il réagit à ce qui sort de la caisse.
   ========================================================================= */
function scene_andree() {
    const L = 456, CX = L / 2;            // la largeur d'une scène, et son milieu
    // g : où l'on dessine ; t : les secondes écoulées ; poussieres : { x, y, vx, vy, age, vie, couleur, taille, poids, voile, note, coeur }
    const sc = { g: null, t: 0, poussieres: [] };
    const hasard = (a, b) => a + Math.random() * (b - a);
    const entre = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));

    /* ---------- Outils ---------- */
    const r = (x, y, l, h, c) => { sc.g.fillStyle = c; sc.g.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(h)); };
    // Une couleur #rrggbb, plus ou moins transparente
    const clair = (c, a) => `rgba(${[1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16)).join(', ')}, ${Math.max(0, Math.min(1, a))})`;
    // Une lueur ronde ; c : rgba(…)
    function halo(x, y, rayon, c) {
        const d = sc.g.createRadialGradient(x, y, 0, x, y, rayon);
        d.addColorStop(0, c); d.addColorStop(1, c.replace(/[\d.e-]+\)$/, '0)'));
        sc.g.fillStyle = d;
        sc.g.fillRect(Math.trunc(x - rayon), Math.trunc(y - rayon), 2 * rayon, 2 * rayon);
    }
    // Un dessin qui ne change pas : fait une seule fois, puis recopié en (x, y) (des centaines de petits carrés en moins par image)
    const figes = {};
    function figer(cle, x, y, l, h, dessin) {
        if (!figes[cle]) {
            const g = sc.g, c = figes[cle] = document.createElement('canvas');
            c.width = l; c.height = h;
            sc.g = c.getContext('2d');
            dessin();
            sc.g = g;
        }
        sc.g.drawImage(figes[cle], x, y);
    }
    function jeter(x, y, couleur, o = {}) {
        if (sc.poussieres.length < 260) sc.poussieres.push({ x, y, vx: 0, vy: 0, age: 0, vie: 1, taille: 2, poids: 0, voile: 1, couleur, ...o });
    }
    function eclats(x, y, n, ...couleurs) {
        for (let k = 0; k < n; k++) jeter(x + hasard(-4, 4), y, couleurs[k % couleurs.length], { vx: hasard(-28, 28), vy: hasard(-55, -20), vie: hasard(0.4, 0.8), poids: 150, taille: 1 + k % 2 });
    }
    function vieillir(dt) {
        for (const p of sc.poussieres) { p.age += dt; p.vy += p.poids * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
        sc.poussieres = sc.poussieres.filter(p => p.age < p.vie);
    }

    /* ---------- Ce qu'on peut toucher ---------- */
    const touches = {};
    // Depuis combien de secondes on y a touché
    const depuis = nom => sc.t - (touches[nom] ?? -999);
    const bruit = (nom, ton, force) => (nom === 'bouton' ? Son.bouton(force) : Son.effet(nom, ton, force));
    // L'objet le plus en avant sous la souris (x, y de 0 à 1 dans la scène de hauteur h) ; choses : du fond vers l'avant.
    // Un objet : [nom, x, y, l, h, action], l'action reçoit l'endroit du clic, de 0 (à gauche) à 1 ; sans action, c'est Monsieur Andrée
    const viser = (choses, x, y, h) => choses.findLast(([, cx, cy, l, ch]) => x * L >= cx && x * L < cx + l && y * h >= cy && y * h < cy + ch);
    function toucher([nom, cx, , l, , action], x) { touches[nom] = sc.t; action((x * L - cx) / l); }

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
    function andree(x, y, hauteur, { cligne = false, parle = false, regard = 0, surpris = false, coudeG = 99, coudeD = 99 } = {}) {
        figer([hauteur, coudeG, coudeD].join(), x - 20, y, 40, TETE.length - 1 + hauteur, () => buste(20, 0, hauteur, coudeG, coudeD));
        // Les yeux : ils suivent le moulin, et clignent
        r(x - 6, y + 10, 3, 2, cligne ? PEAU.l : PEAU.e); r(x - 1, y + 10, 5, 2, cligne ? PEAU.s : PEAU.v);
        if (cligne) { r(x - 6, y + 11, 3, 1, PEAU.S); r(x, y + 11, 3, 1, PEAU.S); }
        else { r(x - 5 + regard, y + 10, 2, 2, PEAU.k); r(x + 1 + regard, y + 10, 2, 2, PEAU.k); r(x + 3, y + 10, 1, 1, PEAU.e); }
        if (surpris) { r(x - 5, y + 8, 3, 1, PEAU.l); r(x, y + 8, 4, 1, PEAU.l); r(x - 5, y + 7, 3, 1, PEAU.w); r(x, y + 7, 4, 1, PEAU.w); }
        if (parle) { r(x - 3, y + 17, 3, 1, '#5a1c1c'); r(x - 4, y + 16, 5, 1, PEAU.k); }
    }
    function buste(x, y, hauteur, coudeG, coudeD) {
        const b = y + TETE.length - 1;
        for (let j = 0; j < hauteur; j++) {
            const l0 = EPAULES[Math.min(j, EPAULES.length - 1)], l = j > coudeG ? 11 : l0, d = j > coudeD ? 11 : l0;
            r(x - l - 1, b + j, l + d + 2, 1, '#1c1210');
            // La chemise, plus sombre à droite, et ses plis
            r(x - l, b + j, l + d, 1, '#ece6da'); r(x + d - 5, b + j, 5, 1, '#c0b8ac');
            if (j > 5) { if (l > 11) r(x - 12, b + j, 1, 1, '#8c857c'); if (d > 11) r(x + 11, b + j, 1, 1, '#8c857c'); }
            // Le gilet rayé, ouvert en V sur la chemise
            const v = Math.max(0, 7 - (j >> 1)), large = Math.min(l0 - 1, 10);
            if (j > 0) for (let i = -large; i < large; i++) if (Math.abs(i + 0.5) > v) r(x + i, b + j, 1, 1, (i + 20) % 4 === 0 ? '#54506a' : i > 5 ? '#23212e' : '#332f42');
            if (j > 0 && v) { r(x - v - 1, b + j, 1, 1, '#6c6888'); r(x + v, b + j, 1, 1, '#6c6888'); }
        }
        if (hauteur > 16) {
            for (const j of [16, 20, 24, 28]) if (j < hauteur) r(x, b + j, 1, 1, '#f0cc78');
            for (let i = 0; i < 8; i++) r(x + 1 + i, b + 20 + Math.round(Math.sin(i / 7 * Math.PI) * 2), 1, 1, '#e8bc58');   // la chaîne de montre
            for (const s of coudeD < 15 ? [-17] : [-17, 12]) { r(x + s, b + 13, 5, 2, '#8a2434'); r(x + s, b + 13, 5, 1, '#b84050'); }              // les élastiques de manches
        }
        // Le nœud papillon
        r(x - 6, b + 1, 12, 5, '#1c1210'); r(x - 5, b + 2, 4, 3, '#a82c40'); r(x + 1, b + 2, 4, 3, '#8a2434'); r(x - 1, b + 2, 2, 3, '#d8586a'); r(x - 5, b + 2, 4, 1, '#d04c5e');
        TETE.forEach((ligne, j) => [...ligne].forEach((p, i) => {
            if (PEAU[p]) r(x - 10 + i, y + j, 1, 1, PEAU[p]);
        }));
    }
    // Une main, et la tasse en porcelaine qu'il ne quitte jamais
    const main = (x, y) => { r(x - 1, y - 1, 7, 6, '#1c1210'); r(x, y, 5, 4, PEAU.l); r(x, y + 3, 5, 1, PEAU.s); };
    // Un avant-bras, du coude au poignet, avec sa manchette
    function avant_bras(x0, y0, x1, y1) {
        const n = 16, trait = (dx, dy, l, h, c, fin = n) => { for (let k = 0; k <= fin; k++) r(x0 + (x1 - x0) * k / n + dx, y0 + (y1 - y0) * k / n + dy, l, h, c); };
        trait(-1, -1, 6, 8, '#1c1210');
        trait(0, 0, 4, 6, '#b4aca0');
        trait(0, 0, 4, 4, '#ece6da');
        r(x1, y1, 4, 6, '#faf7f0'); r(x1 + 1, y1 + 2, 1, 1, '#e8bc58');   // la manchette et son bouton doré
    }
    return { sc, L, CX, r, clair, halo, figer, jeter, eclats, vieillir, hasard, entre, depuis, bruit, viser, toucher, TETE, andree, main, avant_bras };
}

// Redessine une toile tant qu'on la voit : dessiner(secondes écoulées)
function animer_toile(toile, dessiner) {
    if (toile.animee) return;
    toile.animee = true;
    let dernier = performance.now();
    requestAnimationFrame(function image(instant) {
        if (!toile.offsetParent) { toile.animee = false; return; }   // l'écran est fermé : on s'arrête
        const dt = Math.max(0, Math.min(0.1, (instant - dernier) / 1000));
        dernier = instant;
        dessiner(dt);
        requestAnimationFrame(image);
    });
}

const Andree = (() => {
    const COTE = 32, X = 16;
    const { sc, r, clair, entre, TETE, andree, main } = scene_andree();
    let humeur = 'calme', age = 0, debut = 0, tension = 0, parole = 0;
    const maintenant = () => performance.now() / 1000;
    const parle = () => maintenant() < parole;

    function dessiner(toile) {
        sc.g = toile.getContext('2d');
        const t = sc.t = maintenant();
        age = t - debut;
        for (let x = 0; x < COTE; x += 8) { r(x, 0, 8, COTE, x / 8 % 2 ? '#432615' : '#4a2a18'); r(x, 0, 1, COTE, '#2c180d'); }
        const y = 3 + (humeur === 'presque' && age < 1.2 ? 1 : 0);
        const dx = humeur === 'attente' && tension > 0.5 ? Math.round(doux(Math.sin(t * 40) * 0.7)) : 0;
        const ebahi = humeur === 'monocle' && age > 0.15;
        const REGARDS = {
            attente: () => Math.floor(t * (9 - 6 * tension)) % 3 - 1,           // il suit la roulette des yeux
            doublon: () => (age % 2.6 < 1.3 ? -1 : 1),                          // personne ne regarde ?
            calme: () => (t % 9 > 8.3 ? 1 : t % 9 > 7.6 ? -1 : 0)
        };
        andree(X + dx, y, COTE - y - TETE.length + 1, {
            cligne: humeur === 'presque' || (humeur === 'calme' && t % 3.7 < 0.13) || (humeur === 'doublon' && age % 2.6 > 2.45),
            parle: ebahi || (parle() && t % 0.15 < 0.075),
            regard: REGARDS[humeur]?.() ?? 0,
            surpris: ebahi || (humeur === 'attente' && tension > 0.3)
        });
        GRIMACES[humeur]?.(X + dx, y);
    }
    const GRIMACES = { attente: souffle, presque: grimace, sourcil, monocle, doublon: ranger };
    // Un sourcil se lève : c'est un objet inutile
    function sourcil(x, y) {
        const haut = Math.round(entre(age, 0.1, 0.35) * 2);
        r(x, y + 8, 4, 1, '#f0c8a4'); r(x, y + 8 - haut, 4, 1, '#faf7f0'); r(x - 5, y + 9, 3, 1, '#faf7f0'); r(x - 5, y + 8, 3, 1, '#f0c8a4');
    }
    // Il gonfle les joues, il rougit, il transpire.
    function souffle(x, y) {
        r(x - 7, y + 5, 14, 11, clair('#e63c28', 0.27 * tension));
        if (tension > 0.25) for (const s of [x - 9, x + 6]) { r(s, y + 12, 3, 4, '#1c1210'); r(s + (s < x ? 1 : 0), y + 12, 2, 4, '#f0a890'); }
        if (tension > 0.4) { const k = sc.t * 1.3 % 1; r(x - 8, y + 5 + k * 9, 1, 2, '#a8e0ff'); r(x + 7, y + 4 + (k + 0.5) % 1 * 9, 1, 2, '#a8e0ff'); }
    }
    // À une case près : les yeux fermés, les dents serrées.
    function grimace(x, y) {
        r(x - 6, y + 8, 5, 1, '#f0c8a4'); r(x - 1, y + 8, 6, 1, '#f0c8a4'); r(x - 6, y + 8, 2, 1, '#faf7f0'); r(x - 4, y + 9, 2, 1, '#faf7f0'); r(x, y + 8, 2, 1, '#faf7f0'); r(x + 2, y + 7, 2, 1, '#faf7f0');
        r(x - 5, y + 16, 8, 3, '#1c1210'); r(x - 4, y + 17, 6, 1, '#f4f0e6'); for (let k = 0; k < 3; k++) r(x - 3 + k * 2, y + 17, 1, 1, '#a8a29c');
    }
    // Le monocle saute, et se balance au bout de sa chaîne.
    function monocle(x, y) {
        if (age < 0.15) return;
        r(x - 1, y + 9, 5, 1, '#f0c8a4'); r(x - 2, y + 10, 7, 2, '#f0c8a4'); r(x - 1, y + 12, 5, 1, '#dca47e'); r(x + 4, y + 12, 1, 4, '#dca47e');
        r(x, y + 9, 4, 3, '#fdfdfd'); r(x + 1, y + 10, 2, 2, '#1c1210');                      // l'œil, tout rond
        r(x - 6, y + 9, 3, 3, '#fdfdfd'); r(x - 5, y + 10, 2, 2, '#1c1210');
        const k = entre(age, 0.15, 0.55), chute = k * k * 13, rebond = age > 0.55 ? Math.abs(Math.sin((age - 0.55) * 9)) * 4 * Math.exp(-(age - 0.55) * 2.5) : 0, bal = age > 0.55 ? Math.sin((age - 0.55) * 5) * 3 * Math.exp(-(age - 0.55) * 0.7) : 0;
        const mx = x + 6 + bal, my = y + 9 + chute - rebond;
        for (let q = 0; q <= 8; q++) r(x + 7 + (mx - x - 5) * q / 8, y + 13 + (my - y - 13) * q / 8, 1, 1, '#c8963c');
        r(mx, my, 5, 5, '#e8bc58'); r(mx + 1, my + 1, 3, 3, '#d4ecf0'); r(mx + 1, my + 1, 1, 1, '#ffffff');
    }
    // Le doublon disparaît dans le gilet.
    function ranger(x, y) {
        const k = entre(age, 0.3, 1.5), mx = x + 14 - k * 13, my = y + 20 + k * 3;
        if (k >= 1) { if (age < 2.4) { r(x + 2, y + 24, 6, 5, '#1c1210'); r(x + 3, y + 25, 4, 4, '#c8a26c'); } return; }
        r(mx + 1, my - 5, 7, 7, '#1c1210'); r(mx + 2, my - 4, 5, 5, '#c8a26c'); r(mx + 3, my - 6, 3, 2, '#8c683c'); r(mx + 4, my - 2, 1, 2, '#5a3418');
        main(mx, my);
    }

    return {
        // Une toile où il vit, prête à poser dans la page
        portrait() {
            const c = document.createElement('canvas');
            c.width = c.height = COTE;
            c.className = 'portrait';
            dessiner(c);
            animer_toile(c, () => dessiner(c));
            return c;
        },
        // calme, attente (la roulette tourne), presque (à une case près), sourcil, monocle ou doublon
        humeur(h) { if (h !== humeur) debut = maintenant(); humeur = h; },
        tendre(v) { tension = v; },                          // de 0 à 1 : la roulette ralentit
        parler(secondes) { parole = maintenant() + secondes; },
        taire() { parole = 0; },
        parle
    };
})();
