/* =========================================================================
   LES SCÈNES DU CHAPITRE 3 (Mira) : loin du camp.
   - « caserne » : la caserne du génie (l'intro de « Mèche courte »).
   - « route », « lotissement », « bouchon », « casse » : la route de Mira vers
     le camp, dans le décor de la mission (l'orage d'« Averse »).
   Le moteur (campagne.js) dessine une scène dont le lieu (cfg.lieu, ou
   decorOutro.lieu) est dans LIEUX_SCENE (histoire.js) avec sa fonction :
   (c, L, t, instant, scene), dans le repère du monde (400 de haut).
   scene.parle(qui) : cet orateur est en train de parler ; scene[action] : quand
   l'action d'une réplique (l.action : tonnerre, pluie…) a eu lieu.
   ========================================================================= */
(() => {
    const mission = id => MISSIONS_CAMPAGNE.find(m => m.id === id);

    /* La route de « Averse », dans le désert. L'intro : Mira arrive à pied et appelle le camp
       à la radio pendant que les nuages arrivent (leur ombre glisse sur le sable, le ciel
       s'assombrit), puis l'éclair et la pluie. La sortie (outro) : le sol trempé, les flaques,
       et l'arc-en-ciel pendant que l'orage s'éloigne. */
    function dessiner_route(c, L, t, instant, scene) {
        const cfg = scene.cfg, parle = scene.parle;
        const hasard = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
        const lotissement = cfg.lieu === 'lotissement', bouchon = cfg.lieu === 'bouchon', casse = cfg.lieu === 'casse';
        c.drawImage(lotissement ? decor_lotissement(L, 400) : bouchon ? decor_bouchon(L, 400) : casse ? decor_casse(L, 400) : decor_combat(L, 400), 0, 0);
        // Les voitures de la nationale (sans alarme : elles se taisent dans les scènes)
        // (sauf celles qui seraient sous les pieds de Mira, là où elle s'arrête : vers x = L / 2, pieds vers y = 232)
        if (bouchon) Voitures.dessiner(c, mission(scene.id).voitures.liste.map(([fx, ligne], k) => ({ fx, ligne, k, alarme: 0 }))
            .filter(v => !(Math.abs(v.fx * L + Voitures.LONG / 2 - (L * 0.5 + 32)) < Voitures.LONG && Math.abs(v.ligne + 4 - 232) < 50)), L, t);
        // Les murets de la mission : debout à l'arrivée, et à la sortie, ce qu'il en reste
        if (lotissement) {
            const mi = mission(scene.id);
            Murets.dessiner(c, mi.murets.liste.map(([fx, a, b], k) => ({ fx, a, b, pv: cfg.outro ? [0, 2, 0, 1, 0, 3, 0][k % 7] : 3, secousse: 0 })), L);
        }
        // Mira va vers l'ouest (la gauche), vers le camp : elle arrive par la droite (intro), puis
        // s'arrête et parle à sa radio. Sur sa dernière réplique, elle se retourne vers ceux qui la suivent.
        const sp = Loot.sprites('grenadier'), xFin = Math.round(L * 0.5), y = 168;
        const arrivee = cfg.outro ? 1 : Math.min(1, t / 2.6);
        const mx = Math.round(L + 10 + (xFin - L - 10) * arrivee);
        const versOuest = cfg.outro || cfg.seRetourne === false || scene.ligne < cfg.lignes.length - 1;
        const parleM = parle('mira');
        const img = arrivee < 1 ? sp.marche[Math.floor(t * 7) % sp.marche.length] : sp.arret;
        if (cfg.outro && !cfg.sec && cfg.lieu === 'route') {   // les flaques : seulement après l'orage d'« Averse »
            // Le sol trempé et les flaques, où se reflète le ciel qui se dégage
            c.fillStyle = 'rgba(40, 30, 22, 0.16)';
            c.fillRect(0, 0, L, 400);
            c.globalAlpha = 0.6;
            for (let k = 0; k < 7; k++) {
                const fx = hasard(k) * L, fy = 70 + hasard(k + 20) * 280, l = 18 + hasard(k + 40) * 24;
                c.fillStyle = '#5a4c3a'; c.beginPath(); c.ellipse(fx, fy, l * 0.5 + 2, l * 0.17 + 1, 0, 0, Math.PI * 2); c.fill();
                c.fillStyle = '#8a9ca4'; c.beginPath(); c.ellipse(fx, fy, l * 0.5, l * 0.17, 0, 0, Math.PI * 2); c.fill();
            }
            c.globalAlpha = 1;
        }
        c.fillStyle = 'rgba(26, 24, 20, 0.3)';
        c.fillRect(mx + 18, y + 60, 30, 4);
        c.save();
        const filtre = Loot.filtre('grenadier', t);
        if (filtre) c.filter = filtre;
        c.translate(versOuest ? mx + 64 : mx, 0);
        if (versOuest) c.scale(-1, 1);
        c.drawImage(img, 0, y - (parleM ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0), 64, 64);
        c.restore();
        // La radio à la main : son voyant clignote quand le Sergent parle
        if (arrivee >= 1) {
            const rx = versOuest ? mx + 38 : mx + 20;   // la main, du bon côté
            c.fillStyle = '#3a3e2c'; c.fillRect(rx, y + 30, 6, 9);
            c.fillStyle = '#22251a'; c.fillRect(rx + 2, y + 24, 1, 6);
            c.fillStyle = parle('sergentRadio') && Math.floor(instant / 120) % 2 ? '#7cff5a' : '#2c4a22'; c.fillRect(rx + 1, y + 32, 2, 2);
        }
        if (lotissement || bouchon || casse) return;   // ni orage ni arc-en-ciel : seulement sur la route d'« Averse »
        if (cfg.outro) {
            if (cfg.sec) return;   // « Mèche courte » : la route avant l'orage, sous le soleil
            // L'arc-en-ciel, au loin, du côté où l'orage s'en va
            c.save();
            c.lineWidth = 4;
            ['#e8463a', '#f0a03a', '#f0e04a', '#5ac85a', '#4a8ae8', '#8a5ae0'].forEach((couleur, k) => {
                c.globalAlpha = 0.32;
                c.strokeStyle = couleur;
                c.beginPath(); c.arc(L * 0.78, 150, 120 - k * 4, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
            });
            c.restore();
            return;
        }
        // Les nuages arrivent au fil de la conversation : leurs ombres glissent sur le sable
        const avance = Math.max(0, scene.ligne + 1) / cfg.lignes.length, pluie = scene.pluie ? Math.min(1, (instant - scene.pluie) / 1500) : 0;
        const sombre = Math.min(1, 0.15 + avance * 0.85);
        for (let k = 0; k < 6; k++) {
            const x = ((hasard(k) * (L + 400) - t * (14 + k * 3)) % (L + 400) + L + 400) % (L + 400) - 200;
            c.fillStyle = 'rgba(20, 22, 34, ' + (0.22 * sombre) + ')';
            c.beginPath(); c.ellipse(x, 60 + k * 52, 110 + hasard(k + 9) * 60, 34 + hasard(k + 5) * 14, 0, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = 'rgba(18, 24, 40, ' + (0.12 + 0.3 * sombre + 0.08 * pluie) + ')';
        c.fillRect(0, 0, L, 400);
        // La pluie
        if (pluie > 0) {
            c.strokeStyle = '#b8c8d8';
            c.lineWidth = 1;
            c.globalAlpha = 0.55;
            c.beginPath();
            for (let k = 0, n = Math.round(200 * pluie); k < n; k++) {
                const v = 480 + hasard(k + 0.5) * 240;
                const yy = (hasard(k) * 440 + t * v) % 440 - 20;
                const xx = ((hasard(k * 3.1) * (L + 60) - t * v * 0.18) % (L + 60) + L + 60) % (L + 60) - 30;
                c.moveTo(xx, yy); c.lineTo(xx - 3, yy + 12);
            }
            c.stroke();
            c.globalAlpha = 1;
        }
        // L'éclair : tout blanchit un instant
        if (scene.tonnerre && instant - scene.tonnerre < 450) {
            const e = 1 - (instant - scene.tonnerre) / 450;
            c.fillStyle = 'rgba(238, 244, 255, ' + (0.55 * e) + ')';
            c.fillRect(0, 0, L, 400);
        }
    }

    /* La caserne du génie (intro du chapitre 3) : le Commandant derrière son bureau,
       la radio qui grésille quand le Sergent parle, et Mira au fond, assise sur une
       caisse, qui astique Ginette (caserne_decor.js). */
    function dessiner_caserne(c, L, t, instant, scene) {
        const ligne = scene.cfg.lignes[scene.ligne], parle = scene.parle;
        c.drawImage(decor_caserne(L, 400), 0, 0);
        const C = CASERNE.commandant;
        c.drawImage(SPRITES_COMMANDANT[parle('commandant') && Math.floor(instant / 140) % 2 ? 1 : 0], C.x, C.y + Math.round((Math.sin(t * 1.2) + 1) / 2));
        dessiner_bureau(c, parle('sergentRadio') && Math.floor(instant / 120) % 2);
        // Mira, assise sur une caisse de TNT, Ginette sur les genoux : elle l'astique au chiffon,
        // et s'arrête pour parler (elle sautille un peu quand elle parle)
        const mx = L - CASERNE.mira.droite, my = CASERNE.mira.y - 10;
        const rect = (x, y, l, h, couleur) => { c.fillStyle = couleur; c.fillRect(x, y, l, h); };
        rect(mx + 4, my + 62, 40, 4, 'rgba(26, 24, 20, 0.3)');
        rect(mx + 6, my + 43, 30, 21, '#9a7646'); rect(mx + 6, my + 43, 30, 1, '#b89262'); rect(mx + 35, my + 43, 1, 21, '#6e5230');
        for (let k = 47; k < 63; k += 5) rect(mx + 7, my + k, 28, 1, '#866438');
        rect(mx + 7, my + 50, 28, 5, '#b8342a');
        const parleM = parle('mira');
        const saut = parleM ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0;
        const assise = sprites_mira_assise();
        c.save();
        const filtre = Loot.filtre('grenadier', t);
        if (filtre) c.filter = filtre;
        c.drawImage(assise.corps, mx, my - saut);
        c.restore();
        c.save();
        c.translate(mx + MIRA_BOMBE.x, my + MIRA_BOMBE.y - saut);
        c.scale(MIRA_BOMBE.echelle, MIRA_BOMBE.echelle);
        dessiner_bombe(c, 0, 0, t, false);
        c.restore();
        c.save();
        if (filtre) c.filter = filtre;
        c.drawImage(assise.bras[!parleM && Math.floor(t * 6) % 2 ? 1 : 0], mx, my - saut);   // le chiffon tourne
        c.restore();
        // Un petit cœur qui s'envole de Ginette quand Mira lui parle
        if (ligne && ligne.qui === 'mira' && scene.ligne === 2) {
            const x = mx + MIRA_BOMBE.x + 4, y = my + 18 - ((t * 16) % 16);
            rect(x, y, 2, 2, '#f07ab0'); rect(x + 4, y, 2, 2, '#f07ab0'); rect(x, y + 2, 6, 2, '#f07ab0'); rect(x + 2, y + 4, 2, 2, '#f07ab0');
        }
    }

    for (const lieu of ['route', 'lotissement', 'bouchon', 'casse']) LIEUX_SCENE[lieu] = dessiner_route;
    LIEUX_SCENE.caserne = dessiner_caserne;
})();
