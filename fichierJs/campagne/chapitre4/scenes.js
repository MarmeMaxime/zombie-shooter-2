/* =========================================================================
   LES SCÈNES DU CHAPITRE 4 (Lassie) :
   - « centrale » : devant le portail de la centrale (la sortie de « Le Courant »).
   - « eboulement » : la route de la ligne, coupée par un éboulement (l'intro
     de « Au fond du trou ») : la charge de Mira, et le sol qui cède sous Lassie.
   - « prefecture » : la place de la préfecture (l'intro et la sortie de
     « Dispersez-vous »), la nuit, puis toutes lumières allumées.
   - « entrepot » : l'entrepôt, devant le bureau ouvert (la sortie de « Retour à
     l'envoyeur ») : Brutus entre par le mur, Lassie lit le registre,
     puis la position de l'envoyeur, sous une caisse.
   - « gala » : la salle des fêtes (l'intro et la sortie de « Second tour »).
   Le moteur (campagne.js) dessine une scène dont le lieu (cfg.lieu, ou
   decorOutro.lieu) est dans LIEUX_SCENE (histoire.js) avec sa fonction :
   (c, L, t, instant, scene), dans le repère du monde (400 de haut).
   ========================================================================= */
(() => {
    /* Devant la centrale (sortie de « Le Courant ») : le perso qui est venu à pied, la
       contremaîtresse devant son portail, puis Lassie qui sort de la centrale (action « lassie »)
       et fait une étincelle entre ses doigts (action « etincelle »). */
    function dessiner_centrale_scene(c, L, t, instant, scene) {
        const cfg = scene.cfg, parle = scene.parle;
        const saute = qui => (parle(qui) ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0);
        const xG = Math.round(L * 0.5) + 6;   // le grillage de la centrale (Odette tient à gauche de la bulle)
        c.drawImage(decor_ligne(L, 400), 0, 0);
        c.drawImage(decor_centrale(400), xG - CENTRALE.grillage, 0);
        animer_centrale(c, xG - CENTRALE.grillage, t);
        const ombre = (x, y) => { c.fillStyle = 'rgba(26, 24, 20, 0.3)'; c.fillRect(x + 18, y + 60, 30, 4); };
        const perso_ = (perso, img, x, y, versGauche) => {
            ombre(x, y);
            c.save();
            c.translate(versGauche ? x + 64 : x, y);
            if (versGauche) c.scale(-1, 1);
            Loot.dessiner(c, perso, img, 0, 0, 64, 64, t);
            c.restore();
        };
        // Le perso venu à pied, tourné vers la centrale
        const perso = cfg.perso || etat.perso, orateur = { soldat: 'soldat', brute: 'brutus', grenadier: 'mira' }[perso];
        perso_(perso, Loot.sprites(perso).arret, xG - 196, 186 - saute(orateur), false);
        // La contremaîtresse, devant son portail ouvert
        const parleO = parle('odette') && Math.floor(instant / 130) % 2;
        ombre(xG - 70, 182);
        c.save();
        c.translate(xG - 70 + 64, 182 + Math.round((Math.sin(t * 1.4) + 1) / 2));
        c.scale(-1, 1);
        c.drawImage(SPRITES_ODETTE[parleO ? 1 : 0], 0, 0);
        c.restore();
        // Lassie sort de la centrale par l'allée, puis s'arrête entre les deux
        if (scene.lassie) {
            const a = Math.min(1, (instant - scene.lassie) / 2200), sp = Loot.sprites('lassie');
            const x = Math.round(xG + 150 - 282 * a);   // (de l'allée, derrière le grillage, à xG - 132)
            perso_('lassie', a < 1 ? sp.marche[Math.floor(t * 16) % sp.marche.length] : sp.arret, x, 200 - saute('lassie'), true);
            // L'étincelle entre ses doigts
            if (scene.etincelle && instant - scene.etincelle < 900) {
                const e = (instant - scene.etincelle) / 900;
                c.strokeStyle = '#bfe8ff'; c.lineWidth = 1.5; c.globalAlpha = 1 - e;
                c.beginPath();
                let px = x + 8, py = 228;
                c.moveTo(px, py);
                for (let k = 0; k < 5; k++) { px -= 4; py += (k % 2 ? 4 : -4) * Math.random(); c.lineTo(px, py); }
                c.stroke();
                c.globalAlpha = 1;
            }
        }
    }

    LIEUX_SCENE.centrale = dessiner_centrale_scene;

    /* L'éboulement qui coupe la ligne du camp (intro de « Au fond du trou ») : un tas de roches
       en travers de la route, les câbles arrachés qui pendent dessus, la charge de Mira (ses
       bâtons, leur voyant qui clignote). Mira à l'écart, Lassie plus près, prête à raccorder.
       « boum » : l'éclair, la fumée, les roches pulvérisées ; « fissure » : le sol se fend
       jusque sous Lassie, tout tremble ; « chute » : le trou s'ouvre et elle tombe dedans. */
    const roches = (() => {
        const r = hasard(4242), liste = [];
        for (let i = 0; i < 46; i++) {
            const a = r() * Math.PI, d = Math.sqrt(r());
            liste.push({ dx: Math.cos(a) * d * 70 - 10, dy: (r() - 0.5) * 250, rx: 10 + r() * 16, ry: 8 + r() * 11, teinte: Math.floor(r() * 4), reste: r() < 0.3, vole: [(r() - 0.3) * 260, -80 - r() * 200] });
        }
        return liste.sort((a, b) => a.dy - b.dy);
    })();
    const TEINTES = [['#7a6a5a', '#9a8a76', '#5a4c40'], ['#8a7660', '#a8927a', '#64543e'], ['#6a6058', '#8a8078', '#4a4440'], ['#947c62', '#b09878', '#6a5844']];
    function dessiner_eboulement(c, L, t, instant, scene) {
        const parle = scene.parle, depuis = a => (scene[a] ? (instant - scene[a]) / 1000 : -1);
        const boum = depuis('boum'), fissure = depuis('fissure'), chute = depuis('chute');
        const saute = qui => (parle(qui) ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0);
        const XR = Math.round(L * 0.72), YR = 215;                   // le tas de roches, au milieu de la route
        const XL = Math.round(L * 0.5), YL = 196;                    // Lassie
        const XM = Math.round(L * 0.26), YM = 184;                   // Mira
        // Tout tremble : l'explosion, puis le sol qui se fend
        c.save();
        const tremble = doux((boum >= 0 && boum < 0.6 ? 5 * (1 - boum / 0.6) : 0) + (fissure >= 0 && chute < 0 ? 1.5 : 0) + (chute >= 0 && chute < 0.8 ? 4 : 0));
        if (tremble) c.translate((Math.random() - 0.5) * tremble, (Math.random() - 0.5) * tremble);
        c.drawImage(decor_ligne(L, 400), 0, 0);
        const ombre = (x, y, l) => { c.fillStyle = 'rgba(26, 24, 20, 0.3)'; c.fillRect(x, y, l, 4); };
        const roche = (x, y, rx, ry, k) => {
            const [base, clair, fonce] = TEINTES[k];
            c.fillStyle = 'rgba(20, 16, 12, 0.35)'; c.beginPath(); c.ellipse(x + 4, y + 4, rx, ry, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = fonce; c.beginPath(); c.ellipse(x, y + 1, rx, ry, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = base; c.beginPath(); c.ellipse(x - 1, y - 1, rx * 0.9, ry * 0.85, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = clair; c.beginPath(); c.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.4, ry * 0.3, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = fonce; c.fillRect(Math.round(x + rx * 0.1), Math.round(y - ry * 0.2), Math.max(1, Math.round(rx * 0.4)), 1);   // une fêlure
        };
        // Les câbles de la ligne, arrachés par l'éboulement : ils descendent du haut et traînent sur la route
        c.strokeStyle = '#1a1816'; c.lineWidth = 2;
        for (const [x0, y0, x1, y1] of [[XR - 40, 34, XR - 20, 150], [XR - 30, 40, XR + 6, 170], [XR + 30, 36, XR + 50, 140]]) {
            c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 - 20, (y0 + y1) / 2 + 30, x1, y1); c.stroke();
            c.fillStyle = '#c08040'; c.fillRect(x1 - 1, y1 - 1, 3, 3);   // le cuivre à nu
        }
        // Le tas : entier avant l'explosion ; après, quelques roches restent, les autres ont volé
        for (const p of roches) {
            if (boum < 0 || p.reste) { roche(XR + p.dx * (boum < 0 ? 1 : 1.3), YR + p.dy, p.rx * (boum < 0 ? 1 : 0.6), p.ry * (boum < 0 ? 1 : 0.6), p.teinte); continue; }
            if (boum > 1.2) continue;
            const x = XR + p.dx + p.vole[0] * boum, y = YR + p.dy + p.vole[1] * boum + 260 * boum * boum;
            roche(x, y, p.rx * 0.4, p.ry * 0.4, p.teinte);
        }
        // La charge de Mira : des bâtons rouges ficelés, une mèche, un voyant qui clignote
        if (boum < 0) {
            for (let k = 0; k < 4; k++) { c.fillStyle = '#c03028'; c.fillRect(XR - 54 + k * 4, YR - 6, 3, 14); c.fillStyle = '#e06050'; c.fillRect(XR - 54 + k * 4, YR - 6, 1, 14); }
            c.fillStyle = '#2a2a2e'; c.fillRect(XR - 56, YR, 18, 2);
            c.fillStyle = Math.floor(t * 3) % 2 ? '#ff4030' : '#601810'; c.fillRect(XR - 48, YR - 9, 3, 3);
            c.strokeStyle = '#3a3a3e'; c.lineWidth = 1; c.beginPath(); c.moveTo(XR - 46, YR + 8); c.quadraticCurveTo(XR - 80, YR + 30, XM + 60, YM + 54); c.stroke();   // le fil, jusqu'au détonateur de Mira
        }
        // Les fissures, du cratère vers Lassie (elles s'allongent)
        if (fissure >= 0) {
            const long = Math.min(1, fissure / 1.2);
            // Trois fentes qui partent du cratère et filent, en zigzag, jusque sous les pieds de Lassie
            const bruit = i => { const v = Math.sin(i * 91.7 + 13.3) * 43758.5; return v - Math.floor(v) - 0.5; };
            for (const [k, dy, cible] of [[0, -6, -8], [1, 10, 6], [2, 26, 20]]) {
                const x0 = XR - 46, y0 = YR + dy, x1 = XL + 32 + cible, y1 = YL + 58 + cible * 0.3;
                const n = 16, fin = Math.ceil(n * long);
                for (const [couleur, largeur, decale] of [['rgba(255, 230, 200, 0.25)', 1, 1], ['#140e0a', 2, 0]]) {
                    c.strokeStyle = couleur; c.lineWidth = largeur;
                    c.beginPath(); c.moveTo(x0, y0 + decale);
                    for (let i = 1; i <= fin; i++) {
                        const f = i / n, ecart = i === n ? 0 : bruit(i + k * 20) * 10;
                        c.lineTo(x0 + (x1 - x0) * f + bruit(i * 3 + k) * 3, y0 + (y1 - y0) * f + ecart + decale);
                    }
                    c.stroke();
                }
                // Une petite branche, à mi-chemin
                if (long > 0.6) { const xb = x0 + (x1 - x0) * 0.5, yb = y0 + (y1 - y0) * 0.5; c.strokeStyle = '#140e0a'; c.lineWidth = 1; c.beginPath(); c.moveTo(xb, yb); c.lineTo(xb - 8, yb + 9 * (k - 1 || 1)); c.lineTo(xb - 14, yb + 11 * (k - 1 || 1)); c.stroke(); }
            }
        }
        // Le trou qui s'ouvre sous Lassie
        const trou = chute < 0 ? 0 : Math.min(1, chute / 0.35);
        if (trou) {
            c.fillStyle = '#5a4630'; c.beginPath(); c.ellipse(XL + 32, YL + 60, 46 * trou + 3, 16 * trou + 2, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#0c0806'; c.beginPath(); c.ellipse(XL + 32, YL + 61, 42 * trou, 13 * trou, 0, 0, Math.PI * 2); c.fill();
        }
        // Mira, à l'écart, le détonateur à la main (tournée vers le tas)
        const spM = Loot.sprites('grenadier');
        ombre(XM + 18, YM + 60, 30);
        c.drawImage(spM.arret, XM, YM - saute('mira') - (chute >= 0 && chute < 0.4 ? 4 : 0), 64, 64);
        // Lassie : debout, puis elle tombe dans le trou (seul ce qui dépasse du bord se voit)
        const spL = Loot.sprites('lassie');
        const descend = chute < 0 ? 0 : Math.max(0, chute - 0.15) * Math.max(0, chute - 0.15) * 900;
        if (descend < 80) {
            if (!trou) ombre(XL + 18, YL + 60, 30);
            c.save();
            if (trou) { c.beginPath(); c.rect(0, 0, L, YL + 60); c.clip(); }
            Loot.dessiner(c, 'lassie', spL.arret, XL, YL - saute('lassie') + descend, 64, 64, t);
            c.restore();
        }
        // L'explosion : l'éclair blanc, la boule de feu, puis la fumée qui monte et s'étale
        if (boum >= 0) {
            if (boum < 0.15) { c.fillStyle = 'rgba(255, 250, 230, ' + doux((1 - boum / 0.15) * 0.8) + ')'; c.fillRect(0, 0, L, 400); }
            if (boum < 0.5) {
                const f = boum / 0.5;
                c.fillStyle = 'rgba(255, 200, 80, ' + (1 - f) + ')'; c.beginPath(); c.arc(XR - 30, YR, 20 + 70 * f, 0, Math.PI * 2); c.fill();
                c.fillStyle = 'rgba(255, 120, 40, ' + (1 - f) * 0.8 + ')'; c.beginPath(); c.arc(XR - 30, YR, 10 + 40 * f, 0, Math.PI * 2); c.fill();
            }
            for (let k = 0; k < 14; k++) {
                const age = boum - k * 0.04;
                if (age < 0 || age > 5) continue;
                const a = k * 2.4, d = 20 + age * 30;
                const alpha = Math.max(0, 0.55 - age * 0.11);
                c.fillStyle = 'rgba(120, 110, 100, ' + alpha + ')';
                c.beginPath(); c.arc(XR - 30 + Math.cos(a) * d, YR + Math.sin(a) * d * 0.6 - age * 14, 14 + age * 9, 0, Math.PI * 2); c.fill();
            }
        }
        // La poussière qui jaillit du trou quand Lassie tombe
        if (chute >= 0 && chute < 2.5) {
            for (let k = 0; k < 10; k++) {
                const a = -Math.PI * (k + 0.5) / 10, d = 14 + chute * 40;
                c.fillStyle = 'rgba(150, 120, 90, ' + Math.max(0, 0.5 - chute * 0.2) + ')';
                c.beginPath(); c.arc(XL + 32 + Math.cos(a) * d * 1.6, YL + 58 + Math.sin(a) * d * 0.6, 6 + chute * 6, 0, Math.PI * 2); c.fill();
            }
        }
        c.restore();
    }
    LIEUX_SCENE.eboulement = dessiner_eboulement;

    /* La place de la préfecture. L'intro : Lassie, sa lampe, devant les armoires du poste ; la vue
       glisse vers la foule et la ligne de police, figées face à face (« regard ») ; leurs yeux
       s'allument (« reveil »). La sortie (cfg.allume) : les derniers réverbères se rallument
       (« lumieres »), Lassie ramasse une cartouche (« ramasse »), le mégaphone insiste (« ondes »). */
    // Les figés : espèce, part de la largeur, hauteur, image
    const FIGES = [
        ['emeutier', 0.43, 100, 0], ['emeutier', 0.5, 126, 3], ['emeutier', 0.44, 164, 2], ['emeutier', 0.53, 196, 5], ['emeutier', 0.46, 226, 1], ['emeutier', 0.54, 256, 4], ['emeutier', 0.42, 270, 2],
        ['emeute', 0.72, 92, 0], ['emeute', 0.74, 126, 4], ['emeute', 0.72, 162, 8], ['emeute', 0.74, 198, 2], ['emeute', 0.72, 234, 6], ['emeute', 0.75, 268, 10]
    ].sort((a, b) => a[2] - b[2]);
    function dessiner_prefecture(c, L, t, instant, scene) {
        const cfg = scene.cfg, parle = scene.parle, depuis = a => (scene[a] ? (instant - scene[a]) / 1000 : -1);
        const regard = depuis('regard'), reveil = depuis('reveil'), lumieres = depuis('lumieres'), ramasse = depuis('ramasse'), ondes = depuis('ondes');
        const W = Math.max(Math.round(L), 800);   // la place entière ; l'écran n'en montre qu'une partie
        const XL = cfg.allume ? Math.round(W * 0.53) : 150, YL = 190;
        // La vue glisse vers la foule
        const f = Math.max(0, Math.min(1, regard / 2.4)), doux = f * f * (3 - 2 * f);
        const vue = Math.max(0, Math.min(W - L, cfg.allume ? XL + 90 - L / 2 : (W - L) * doux));
        c.save();
        c.translate(-Math.round(vue), 0);
        c.drawImage(decor_prefecture(W, 400), 0, 0);
        const ombre = (x, y) => { c.fillStyle = 'rgba(10, 8, 8, 0.4)'; c.fillRect(x + 18, y + 60, 30, 4); };
        const allumes = PREFECTURE.reverberes.map((_, i) => i).filter(i => cfg.allume && (i < 6 || lumieres > (i - 5) * 0.4));
        for (const i of allumes) allumer_reverbere(c, W, i);
        // Les figés, tournés vers le camp d'en face ; à leur réveil, tous se tournent vers Lassie
        const regards = [];
        if (!cfg.allume) FIGES.forEach(([type, part, y, image], k) => {
            const reveille = reveil > 0.15 + k * 0.37 % 0.9, x = Math.round(W * part), versDroite = type === 'emeutier' && !reveille;
            ombre(x, y);
            c.save();
            c.translate(versDroite ? x + 64 : x, y + (reveille ? Math.round(Math.sin(t * 5 + k)) : 0));
            if (versDroite) c.scale(-1, 1);
            c.drawImage((type === 'emeutier' ? SPRITES_EMEUTIER.marche : SPRITES_EMEUTE.garde)[image], 0, 0, 64, 64);
            c.restore();
            if (reveille) regards.push(type === 'emeutier' ? [x + 28, y + 8] : [x + 25, y + 14]);
        });
        // Lassie : tournée vers les armoires, puis vers la foule ; elle se baisse pour ramasser la cartouche
        const versGauche = !cfg.allume && regard < 0, baisse = ramasse >= 0 && ramasse < 0.7 ? Math.round(Math.sin(ramasse / 0.7 * Math.PI) * 9) : 0;
        ombre(XL, YL);
        c.save();
        c.translate(versGauche ? XL + 64 : XL, YL + baisse - (parle('lassie') ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0));
        if (versGauche) c.scale(-1, 1);
        Loot.dessiner(c, 'lassie', Loot.sprites('lassie').arret, 0, 0, 64, 64, t);
        c.restore();
        // La cartouche : par terre, puis dans sa main, qu'elle tourne vers la lumière
        if (cfg.allume) {
            const enMain = ramasse > 0.35;
            c.save();
            c.translate(XL + (enMain ? 54 : 66), enMain ? YL + 32 + baisse : YL + 60);
            c.rotate(enMain ? Math.sin(t * 1.5) * 0.4 - 0.5 : 0.3);
            for (const [x, y, l, h, couleur] of [[-7, -4, 14, 8, '#2a2e2a'], [-6, -3, 12, 6, '#8a9488'], [-6, -3, 12, 1, '#b0b8ac'], [-3, -3, 3, 6, Math.floor(t * 2) % 2 ? '#c8ff90' : '#6fa040'], [2, -2, 1, 1, '#e8ece0'], [3, -1, 1, 1, '#e8ece0'], [2, 0, 1, 1, '#e8ece0'], [4, 1, 1, 1, '#e8ece0']]) { c.fillStyle = couleur; c.fillRect(x, y, l, h); }
            c.restore();
        }
        // La nuit : sa lampe, les réverbères ; ses yeux s'habituent au noir quand elle regarde la foule
        const lumi = [{ x: XL + 32, y: YL + 34, r: 110, force: 0.95 }, ...allumes.map(i => ({ x: W * PREFECTURE.reverberes[i][0], y: PREFECTURE.reverberes[i][1] + 8, r: 170, force: 0.9 }))];
        if (f > 0) lumi.push({ x: W * 0.6, y: 200, r: 320, force: 0.75 * doux });
        nuit(c, W, 400, lumi, cfg.allume ? 0.6 : 0.86);
        c.fillStyle = '#ffe070';
        for (const [x, y] of regards) c.fillRect(x, y, 2, 2);
        if (ondes >= 0 && ondes < 3) ondes_megaphone(c, W, ondes);
        c.restore();
    }
    LIEUX_SCENE.prefecture = dessiner_prefecture;

    /* L'entrepôt, une fois la porte du bureau ouverte. Brutus entre par le mur, juste à côté du quai
       de chargement (action « mur »), et rejoint Lassie ; elle lui montre le registre (« registre »),
       il retourne une caisse : la position de l'envoyeur (« etiquette »), et elle appelle le camp (« appel »). */
    function dessiner_entrepot(c, L, t, instant, scene) {
        const parle = scene.parle, depuis = a => (scene[a] ? (instant - scene[a]) / 1000 : -1);
        const mur = depuis('mur'), registre = depuis('registre'), etiquette = depuis('etiquette'), appel = depuis('appel');
        const W = Math.max(Math.round(L), 800), XL = 44, YL = 128, XB = 106;   // (à gauche de la bulle de dialogue)
        const saute = qui => (parle(qui) ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0);
        const ombre = (x, y) => { c.fillStyle = 'rgba(10, 12, 14, 0.35)'; c.fillRect(x + 18, y + 60, 30, 4); };
        c.save();
        if (mur >= 0 && mur < 0.5) c.translate(Math.round(Math.sin(mur * 60) * 3 * (1 - mur * 2)), 0);
        c.drawImage(decor_entrepot(W, 400), 0, 0);
        for (let k = 0; k < 3; k++) dessiner_tapis(c, W, k, t * 50, '#60e070');
        dessiner_pile(c, 6);
        // La porte du bureau, ouverte, et la lampe allumée derrière
        c.fillStyle = '#16181b'; c.fillRect(4, 153, 31, 80);
        c.fillStyle = '#e8c878'; c.fillRect(6, 155, 24, 76); c.fillStyle = '#8a6a42'; c.fillRect(6, 200, 24, 12); c.fillStyle = '#b08a58'; c.fillRect(6, 200, 24, 2);
        c.fillStyle = '#f4f0e4'; c.fillRect(10, 196, 9, 5); c.fillStyle = '#2c7a4a'; c.fillRect(22, 190, 6, 4); c.fillStyle = '#fff8d0'; c.fillRect(23, 194, 4, 3);
        c.globalAlpha = 0.16; c.fillStyle = '#ffe090'; c.beginPath(); c.moveTo(34, 160); c.lineTo(150, 150); c.lineTo(150, 246); c.lineTo(34, 232); c.fill(); c.globalAlpha = 1;
        // Le mur : fissuré, puis Brutus passe au travers
        dessiner_mur_brutus(c, mur < 0 ? 0.28 : Math.min(1, 0.4 + mur * 4), mur < 0 ? 0 : Math.max(0, 0.5 - mur));
        if (mur >= 0.1) {
            const f = Math.min(1, (mur - 0.1) / 1.5), doux = f * f * (3 - 2 * f), marche = f < 1;
            const x = Math.round(ENTREPOT.mur - 32 - (ENTREPOT.mur - 32 - XB) * doux), y = Math.round(10 + (YL - 2 - 10) * doux);
            const sp = Loot.sprites('brute');
            ombre(x, y);
            c.save();
            c.translate(x + 64, y - saute('brutus')); c.scale(-1, 1);   // (tourné vers Lassie)
            Loot.dessiner(c, 'brute', marche && sp.marche ? sp.marche[Math.floor(t * 16) % sp.marche.length] : sp.arret, 0, 0, 64, 64, t);
            c.restore();
            // Le plâtre qu'il a sur les épaules
            c.fillStyle = '#ece4dc'; for (let k = 0; k < 7; k++) c.fillRect(x + 22 + (k * 11) % 22, y + 16 + (k * 5) % 9 - saute('brutus'), 2, 1);
        }
        // Les briques qui volent, et le nuage de plâtre
        if (mur >= 0 && mur < 2.6) {
            for (let k = 0; k < 16; k++) {
                const a = 0.2 + k * 0.18, v = 60 + (k * 31) % 70, bx = ENTREPOT.mur + Math.cos(a) * v * mur, by = 38 + Math.sin(a) * v * 0.5 * mur + 130 * mur * mur;
                if (mur < 0.7) { c.fillStyle = k % 2 ? '#95594d' : '#b87a68'; c.fillRect(Math.round(bx), Math.round(by), 9, 5); }
                c.fillStyle = 'rgba(224, 212, 202, ' + Math.max(0, 0.5 - mur * 0.2) + ')';
                c.beginPath(); c.arc(ENTREPOT.mur + Math.cos(k * 2.1) * (14 + mur * 30), 44 + Math.sin(k * 1.4) * (12 + mur * 14), 9 + mur * 8, 0, Math.PI * 2); c.fill();
            }
        }
        // Lassie, tournée vers Brutus ; le registre ouvert dans les mains, puis la radio
        ombre(XL, YL);
        Loot.dessiner(c, 'lassie', Loot.sprites('lassie').arret, XL, YL - saute('lassie'), 64, 64, t);
        if (registre >= 0 && etiquette < 0) {
            const x = XL + 44, y = YL + 29 - saute('lassie'), leve = Math.round(Math.max(0, 1 - registre * 3) * 10);
            for (const [dx, dy, l, h, couleur] of [[-1, -1, 24, 16, '#3a2416'], [0, 0, 11, 13, '#f4ecd8'], [11, 0, 11, 13, '#e8dec6'], [11, 0, 1, 13, '#a89878'], [2, 2, 7, 1, '#6a6456'], [2, 4, 6, 1, '#6a6456'], [2, 6, 7, 1, '#6a6456'], [2, 8, 5, 1, '#6a6456'], [13, 2, 7, 1, '#6a6456'], [13, 4, 6, 1, '#6a6456']]) { c.fillStyle = couleur; c.fillRect(x + dx, y + dy + leve, l, h); }
            c.fillStyle = '#2a50c8'; c.fillRect(x + 13, y + 8 + leve, 5, 1); c.fillRect(x + 19, y + 7 + leve, 2, 2);   // la signature de Brutus, et son petit camion
        }
        // La caisse que Brutus a retournée, et l'étiquette collée dessous : l'envoyeur, et sa position
        if (etiquette >= 0) {
            const f = Math.min(1, etiquette * 3), x = 90, y = 190 - Math.round(Math.sin(f * Math.PI) * 14);
            c.fillStyle = 'rgba(10, 12, 14, 0.4)'; c.fillRect(x + 2, 226, 42, 5);
            c.save(); c.translate(x + 20, y + 20); c.rotate((1 - f) * 1.5);
            for (const [dx, dy, l, h, couleur] of [
                [-20, -20, 40, 40, '#4e3418'], [-19, -19, 38, 38, '#a87a44'], [-19, -10, 38, 1, '#7a5528'], [-19, 0, 38, 1, '#7a5528'], [-19, 10, 38, 1, '#7a5528'], [-19, -19, 38, 1, '#dcb47a'],
                [-20, -20, 6, 6, '#5c646c'], [14, -20, 6, 6, '#5c646c'], [-20, 14, 6, 6, '#5c646c'], [14, 14, 6, 6, '#5c646c'],
                [-15, -12, 30, 24, '#8a6234'], [-14, -13, 28, 24, '#f4eedc'], [-14, -13, 28, 5, '#c8382c'],                                // l'étiquette et son bandeau
                [-12, -11, 3, 1, '#f8f0e4'], [-8, -11, 6, 1, '#f8f0e4'], [-1, -11, 9, 1, '#f8f0e4'],
                [-12, -5, 7, 1, '#4a463e'], [-4, -5, 5, 1, '#4a463e'], [-12, -2, 6, 1, '#4a463e'], [-5, -2, 7, 1, '#4a463e'],                 // les deux lignes de coordonnées
                [5, -5, 6, 5, '#d83a2c'], [6, -6, 4, 7, '#d83a2c'], [7, 1, 2, 3, '#d83a2c'], [7, -4, 2, 2, '#f4eedc']                          // l'épingle
            ]) { c.fillStyle = couleur; c.fillRect(dx, dy, l, h); }
            c.fillStyle = '#2e1a0c'; for (const dx of [-12, -7]) for (let k = 0; k < 3; k++) { c.fillRect(dx + k, 3 + k, 1, 1); c.fillRect(dx + k, 7 - k, 1, 1); } c.fillRect(-2, 4, 2, 2);   // le signe
            c.restore();
        }
        if (appel >= 0) {
            const x = XL + 46, y = YL + 16;
            c.fillStyle = '#1c2024'; c.fillRect(x, y, 8, 13); c.fillRect(x + 6, y - 8, 1, 8); c.fillStyle = '#6a7278'; c.fillRect(x + 1, y + 1, 6, 4);
            c.fillStyle = Math.floor(t * 6) % 2 ? '#ff5040' : '#601810'; c.fillRect(x + 1, y + 7, 2, 2);
            c.fillStyle = '#c8d4dc'; for (let k = 0; k < 7; k++) { const h = 2 + Math.abs(Math.sin(t * 17 + k * 2.4)) * 9; c.fillRect(x + 13 + k * 3, Math.round(y + 5 - h / 2), 2, Math.round(h)); }   // la voix du Sergent
        }
        c.restore();
    }
    LIEUX_SCENE.entrepot = dessiner_entrepot;

    /* La salle des fêtes. L'intro : Lassie sur le paillasson ; la vue glisse jusqu'à l'estrade
       (« regard »), où le Candidat attend, sous son projecteur ; la sono se met en marche
       (« sonnette ») ; puis toute la salle se retourne (« reveil »).
       La sortie (cfg.fin) : il est tombé au pied de l'estrade. Lassie fait taire la sono (« silence »),
       Brutus apporte les caisses (« livraison »), elle trouve le plan sous le discours (« plan »),
       remplit le bordereau (« bordereau »), et coupe la lumière (« eteint »). */
    // Le public : espèce, part de la largeur, hauteur, image
    const PUBLIC = [
        ['normal', 0.5, 70, 0], ['normal', 0.58, 88, 2], ['emeutier', 0.66, 72, 1], ['normal', 0.74, 90, 1], ['normal', 0.53, 128, 3], ['emeutier', 0.61, 142, 4], ['normal', 0.69, 130, 0],
        ['normal', 0.75, 152, 2], ['normal', 0.5, 182, 1], ['normal', 0.58, 200, 0], ['emeutier', 0.67, 190, 2], ['normal', 0.75, 212, 3]
    ].sort((a, b) => a[2] - b[2]);
    function dessiner_gala(c, L, t, instant, scene) {
        const cfg = scene.cfg, parle = scene.parle, depuis = a => (scene[a] ? (instant - scene[a]) / 1000 : -1);
        const regard = depuis('regard'), reveil = depuis('reveil'), silence = depuis('silence'), livraison = depuis('livraison'), plan = depuis('plan'), bordereau = depuis('bordereau'), eteint = depuis('eteint');
        const W = Math.max(Math.round(L), 800), XE = W - GALA.estrade;
        const XL = cfg.fin ? XE - 70 : 40, YL = cfg.fin ? 150 : 172;
        const f = Math.max(0, Math.min(1, regard / 2.6)), doux = f * f * (3 - 2 * f);
        // (la vue va plus loin que l'estrade, jusque derrière le rideau : la boîte de dialogue cache la moitié droite)
        const vue = Math.max(0, W - L / 2 - (cfg.fin ? 130 : 0)) * (cfg.fin ? 1 : doux);
        const rect = (x, y, l, h, couleur) => { c.fillStyle = couleur; c.fillRect(x, y, l, h); };
        const ombre = (x, y) => rect(x + 18, y + 60, 30, 4, 'rgba(20, 8, 6, 0.4)');
        const saute = qui => (parle(qui) ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0);
        const retourne = (x, y, l, dessin) => { c.save(); c.translate(x + l, y); c.scale(-1, 1); dessin(); c.restore(); };
        c.save();
        c.translate(-Math.round(vue), 0);
        c.drawImage(decor_gala(W, 400), 0, 0);
        for (let k = 0; k * 14 < L; k++) { rect(W + k * 14, 0, 14, 400, '#6a1420'); rect(W + k * 14, 0, 5, 400, '#8a1c2c'); rect(W + k * 14 + 12, 0, 2, 400, '#3e0a12'); }   // le rideau de scène
        rect(W, 0, 3, 400, '#d8a838');
        if (eteint < 0) dessiner_neon_gala(c, W, t);
        // La sono : des ondes devant les enceintes, tant qu'elle tourne
        if (parle('sono')) {
            c.strokeStyle = '#ffe890'; c.lineWidth = 2;
            for (const y of [111, 329]) for (let k = 0; k < 3; k++) { const r = (t * 34 + k * 15) % 45 + 8; c.globalAlpha = 0.7 * (1 - r / 54); c.beginPath(); c.arc(XE + 48, y, r, Math.PI * 0.7, Math.PI * 1.3); c.stroke(); }
            c.globalAlpha = 1;
        }
        const yeux = [];
        if (!cfg.fin) {
            // Le projecteur, et lui dessous : il sourit aux applaudissements
            c.globalAlpha = 0.1 + 0.02 * Math.sin(t * 2); c.fillStyle = '#fff0c0';
            c.beginPath(); c.moveTo(XE + 60, 0); c.lineTo(XE + 74, 0); c.lineTo(XE + 116, 236); c.lineTo(XE + 4, 236); c.fill(); c.globalAlpha = 1;
            rect(XE + 34, 232, 60, 6, 'rgba(20, 8, 6, 0.4)');
            c.drawImage(reveil >= 0 ? SPRITES_CANDIDAT.discours[Math.floor(t * 4) % 4] : SPRITES_CANDIDAT.marche[0], XE - 2, 112, 128, 128);
            // Le public, tourné vers l'estrade, jusqu'à ce qu'il se retourne
            PUBLIC.forEach(([type, part, y, image], k) => {
                const vu = reveil > 0.1 + k * 0.37 % 0.9, x = Math.round(W * part), img = (type === 'emeutier' ? SPRITES_EMEUTIER.marche : TYPES_ZOMBIE.normal.images)[image];
                ombre(x, y);
                if (vu) { c.drawImage(img, x, y + Math.round(Math.sin(t * 5 + k)), 64, 64); yeux.push([x + (type === 'emeutier' ? 28 : 24), y + (type === 'emeutier' ? 8 : 12)]); }
                else retourne(x, y, 64, () => c.drawImage(img, 0, 0, 64, 64));
            });
        } else {
            // Lui, couché au pied de l'estrade, son micro à côté
            rect(XE - 190, 248, 116, 7, 'rgba(20, 8, 6, 0.4)');
            c.save(); c.translate(XE - 190, 296); c.rotate(-Math.PI / 2); c.drawImage(SPRITES_CANDIDAT.marche[0], 0, 0, 110, 110); c.restore();
            // Les caisses : Brutus les apporte, puis les pose
            const g = Math.max(0, Math.min(1, livraison / 1.8)), pas = g * g * (3 - 2 * g), xb = Math.round(XE - 480 + 296 * pas), yb = 132;
            const caisse = (x, y) => { rect(x, y, 22, 18, '#4e3418'); rect(x + 1, y + 1, 20, 16, '#a87a44'); rect(x + 1, y + 1, 20, 1, '#dcb47a'); rect(x + 1, y + 9, 20, 1, '#7a5528'); rect(x, y, 4, 4, '#5c646c'); rect(x + 18, y, 4, 4, '#5c646c'); rect(x + 9, y + 4, 5, 5, '#2e1a0c'); rect(x + 10, y + 5, 3, 3, '#a87a44'); };
            if (livraison >= 0) {
                ombre(xb, yb);
                const sp = Loot.sprites('brute');
                Loot.dessiner(c, 'brute', g < 1 && sp.marche ? sp.marche[Math.floor(t * 16) % sp.marche.length] : sp.arret, xb, yb - saute('brutus'), 64, 64, t);
                const porte = g < 1, cx = porte ? xb + 36 : xb + 62, cy = porte ? yb + 14 + Math.round(Math.sin(t * 16)) : yb + 40;
                if (!porte) rect(cx - 2, cy + 18, 50, 4, 'rgba(20, 8, 6, 0.4)');
                for (const [dx, dy] of [[0, 0], [23, 0], [0, -19], [23, -19], [11, -38]]) caisse(cx + (porte ? dx * 0.5 : dx), cy + dy);
                // Le bordereau, collé sur la pile
                if (bordereau > 0.5) { rect(cx + 14, cy - 12, 18, 14, '#f4eedc'); rect(cx + 14, cy - 12, 18, 4, '#c8382c'); rect(cx + 16, cy - 6, 11, 1, '#4a463e'); rect(cx + 16, cy - 3, 8, 1, '#4a463e'); rect(cx + 24, cy - 3, 6, 2, '#2a50c8'); }
            }
        }
        // Lassie : vers la salle, puis vers Brutus (la sortie)
        ombre(XL, YL);
        const lassie = () => Loot.dessiner(c, 'lassie', Loot.sprites('lassie').arret, 0, 0, 64, 64, t);
        if (cfg.fin && livraison >= 0) retourne(XL, YL - saute('lassie'), 64, lassie);
        else { c.save(); c.translate(XL, YL - saute('lassie')); lassie(); c.restore(); }
        // D'un doigt, elle fait taire la sono ; plus tard, elle éteint la salle
        if (silence >= 0 && silence < 0.5) arc_scene(c, XL + 46, YL + 30, XE + 50, 110, instant, 1 - silence * 2);
        if (eteint >= 0 && eteint < 0.5) arc_scene(c, XL + 20, YL + 30, W * GALA.boitiers[1][0] + 13, GALA.boitiers[1][1], instant, 1 - eteint * 2);
        // La feuille trouvée sous le discours
        if (plan >= 0 && bordereau < 0) {
            const x = XL - 4, y = YL + 26 - saute('lassie') + Math.round(Math.max(0, 1 - plan * 3) * 10);
            rect(x - 1, y - 1, 18, 23, '#5a4c38'); rect(x, y, 16, 21, '#f6f0dc');
            for (let k = 0; k < 4; k++) { rect(x + 2, y + 3 + k * 4, 1, 2, '#c8382c'); rect(x + 5, y + 3 + k * 4, 8 - (k % 2) * 2, 1, '#2a3c88'); rect(x + 5, y + 5 + k * 4, 5 + (k % 3), 1, '#2a3c88'); }
        }
        // Le noir : il ne reste que la lampe de Lassie
        if (eteint >= 0) nuit(c, W + L, 400, [{ x: XL + 24, y: YL + 34, r: 120, force: 0.95 }], Math.min(0.9, eteint * 4));
        c.fillStyle = '#ffe070';
        for (const [x, y] of yeux) c.fillRect(x, y, 2, 2);
        c.restore();
    }
    LIEUX_SCENE.gala = dessiner_gala;
})();
