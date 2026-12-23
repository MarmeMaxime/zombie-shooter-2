/* =========================================================================
   LA BOXE, sur le ring de Gégé : à deux sur le même écran, ou seul contre un bot
   Les règles des coups sont dans combat_boxe.js, le ring dans ring_boxe.js ; ici, les
   manches (deux gagnées pour l'emporter), ce qu'on voit et ce qu'on entend.
   Rien que pour s'amuser : ni crânes, ni succès, ni records.
   Les boxeurs se choisissent dans ecran_a_deux.js (gardés : sauvegarde, boxe).
   ========================================================================= */
const BoxeADeux = (() => {
    const POUR_GAGNER = 2, ECART = 50, ANNONCE = 1.5, APRES = 2.8;   // (secondes : l'annonce d'une manche, et ce qui suit un K.-O.)
    const SOL = RING_SOL, ECH = BOXE_ECH;
    const S = () => Sauvegarde.donnees.boxe;

    let solo = false, equipe = ['soldat', 'soldat'];
    let victoires = [0, 0];                 // les combats gagnés, tant qu'on enchaîne les revanches
    let bot = null, ring = null, combat = null;
    let manches, coups, esquives, contres;  // de chacun
    let garde, axeAvant;                    // la touche de garde tenue ; où était le stick
    let phase = '', numero = 1, t = 0, age = 0, arret = 0;
    let choc = 0, cogneur = 0;              // un uppercut vient de porter : son effet, et celui qui l'a placé

    /* ---------- Les boxeurs, gardés d'une fois sur l'autre ---------- */
    const camp = () => Object.keys(CONFIG.personnages).filter(Deblocage.est_debloque);
    const cle = enSolo => (enSolo ? 'solo' : 'deux');
    function boxeurs(enSolo) {
        const la = camp(), l = S()[cle(enSolo)].filter(id => la.includes(id)).slice(0, 2);
        while (l.length < 2) l.push(la[0]);
        return l;
    }
    function choisir(enSolo, joueur, sens) {
        const la = camp(), l = boxeurs(enSolo);
        l[joueur] = la[(la.indexOf(l[joueur]) + sens + la.length) % la.length];
        S()[cle(enSolo)] = l;
        Sauvegarde.sauver();
    }

    /* ---------- Une partie ---------- */
    // Depuis l'écran de choix (une revanche, elle, garde les combats gagnés)
    function preparer(enSolo) { solo = enSolo; victoires = [0, 0]; }
    function demarrer() {
        equipe = boxeurs(solo);
        bot = solo ? bot_boxe(etat.mode) : null;
        manches = [0, 0]; coups = [0, 0]; esquives = [0, 0]; contres = [0, 0];
        garde = [false, false]; axeAvant = [0, 0];
        numero = 1;
        t = choc = arret = 0;
        ring = creer_ring();
        $('game-container').classList.add('en-boxe');
        manche([0, 0]);
    }
    function arreter() {
        if (!combat) return;
        combat = null;
        $('game-container').classList.remove('en-boxe');
    }
    const passer = p => { phase = p; age = 0; };
    // Chacun garde sa jauge d'une manche à l'autre
    function manche(jauges) {
        combat = combat_boxe({ lance, touche, bloque, esquive, casse, feinte }, jauges);
        if (bot) bot.oublier();
        passer('annonce');
        ring.texte(T('MANCHE {n}', { n: numero }), MONDE.largeur / 2, 190, '#ffd060', 26, ANNONCE - 0.1);
    }
    const nom = i => (solo ? T(i ? 'BOT' : 'TOI') : T('JOUEUR {n}', { n: i + 1 }));
    const vainqueur = () => manches.findIndex(n => n >= POUR_GAGNER);

    // Un appui est un ordre ; la garde, elle, se tient
    function geste(i, action, appui) {
        if (action === 'garde') garde[i] = appui;
        else if (appui && phase === 'combat') combat.ordonner(i, action);
    }
    // À la manette (manette.js) ; en solo, elle est toujours à toi
    const a_la_manette = () => (solo ? 0 : Sauvegarde.donnees.duo.manette - 1);
    function manette(b, appui) {
        const i = a_la_manette();
        if (i < 0) return true;
        if (b.axe < -0.5 && axeAvant[i] >= -0.5) geste(i, 'esquive', true);
        if (b.axe > 0.5 !== axeAvant[i] > 0.5) garde[i] = b.axe > 0.5;
        axeAvant[i] = b.axe;
        if (appui('a') || appui('rt')) geste(i, 'rapide', true);
        if (appui('y')) geste(i, 'lourd', true);
        if (appui('x') || appui('lb') || appui('rb')) geste(i, 'uppercut', true);
        return true;
    }

    function maj(dt) {
        t += dt;
        age += dt;
        choc = Math.max(0, choc - dt);
        for (let i = 0; i < (solo ? 1 : 2); i++) combat.b[i].garde = garde[i];
        ring.maj(dt);
        if (phase === 'annonce') {
            if (age < ANNONCE) return;
            passer('combat');
            Son.effet('cloche');
            ring.texte(T('COMBAT !'), MONDE.largeur / 2, 190, '#ffd060', 26, 0.9);
        } else if (phase === 'combat') {
            if ((arret -= dt) > 0) return;   // un gros coup fige tout un instant
            if (bot) bot.jouer(combat, 1, dt);
            combat.maj(dt);
            if (combat.fini) fin_manche();
        } else if (phase === 'apres') {
            combat.maj(dt);
            if (age < APRES) return;
            if (vainqueur() < 0) { numero++; manche(combat.b.map(q => q.jauge)); return; }
            victoires[vainqueur()]++;
            passer('fini');
            game_over();
        }
    }
    function fin_manche() {
        const v = combat.vainqueur();
        if (v >= 0) manches[v]++;
        passer('apres');
        Son.effet('cloche');
        Son.effet('foule');
        ring.chauffer(1);
        ring.texte(v < 0 ? T('DOUBLE K.-O. !') : T('K.-O. !'), MONDE.largeur / 2, 245, COULEURS_JOUEURS[v] || '#ffffff', 30, APRES - 0.3);
        if (v < 0) ring.texte(T('La manche est à refaire'), MONDE.largeur / 2, 271, '#ffffff', 13, APRES - 0.3);
    }

    /* ---------- Ce que donne un coup ---------- */
    const cote = i => (i ? 1 : -1);
    const visage = i => MONDE.largeur / 2 + cote(i) * (ECART - 6);   // où est sa tête
    function lance(qui, ordre) {
        if (ordre === 'esquive') Son.effet('esquive');
        if (ordre === 'uppercut') Son.effet('pouvoirPret');
    }
    function touche(qui, coup, degats, contre) {
        const gros = contre || coup !== 'rapide', uppercut = coup === 'uppercut', x = visage(qui), y = SOL - 122;
        coups[1 - qui]++;
        arret = Math.max(arret, uppercut ? 0.12 : gros ? 0.07 : 0);
        Son.effet(gros ? 'coupFort' : 'coupPoing');
        Son.vibrer(gros ? 1 : 0.5, 120);
        ring.eclat(x, y, gros);
        ring.texte('-' + degats, x + cote(qui) * 26, y - 6, contre ? '#ffd060' : '#ffffff', gros ? 17 : 13);
        if (contre) { contres[1 - qui]++; ring.texte(T('CONTRE !'), x, y - 40, '#ffd060', 16, 1); }
        ring.chauffer(gros ? 0.25 : 0.08);
        if (gros) secouer_ecran(uppercut ? 4 : 2);
        if (!uppercut) return;
        choc = 0.5;
        cogneur = 1 - qui;
        if (equipe[cogneur] === 'grenadier') Son.effet(tenue(cogneur)?.unique === 'teto' ? 'artifice' : 'explosion');
        if (equipe[cogneur] === 'lassie') Son.effet('foudreImpact');
        if (!contre) ring.texte(T('UPPERCUT !'), x, y - 40, '#ffb040', 16, 1);
    }
    function bloque(qui) {
        Son.effet('coupBloque');
        ring.texte(T('BLOQUÉ'), visage(qui) + cote(qui) * 10, SOL - 140, '#b8b8c0', 11, 0.6);
    }
    function casse(qui) {
        Son.effet('coupFort');
        ring.texte(T('GARDE CASSÉE !'), visage(qui) + cote(qui) * 20, SOL - 162, '#ff6a5a', 15, 1);
        ring.chauffer(0.2);
    }
    function feinte(qui) {
        Son.effet('esquive');
        ring.texte(T('FEINTE'), visage(qui) + cote(qui) * 10, SOL - 150, '#b8b8c0', 11, 0.6);
    }
    function esquive(qui) {
        esquives[qui]++;
        ring.texte(T('ESQUIVÉ !'), visage(qui) + cote(qui) * 40, SOL - 140, '#7aff9a', 14, 0.8);
        ring.chauffer(0.12);
    }

    /* ---------- Les boxeurs ---------- */
    const tenue = i => Loot.skin_equipe(equipe[i]);
    function image(q, s) {
        if (q.etat === 'frappe') {
            const { impact } = COUPS_BOXE[q.coup], avant = q.age < impact, prepare = q.age < impact - 0.08;
            if (q.coup === 'rapide') return (q.droite ? s.jab : s.direct)[!avant && q.age < impact + 0.1 ? 1 : 0];
            if (q.coup === 'lourd') return avant ? (prepare ? s.uppercut[0] : s.direct[0]) : s.direct[q.age < impact + 0.16 ? 1 : 0];
            return s.uppercut[avant ? (prepare ? 0 : 1) : 2];
        }
        switch (q.etat) {
            case 'garde': return s.esquive[1];
            case 'esquive': return s.esquive[q.age < 0.05 ? 0 : 1];
            case 'ko': return s.ko;
            case 'victoire': return s.victoire;
            case 'repos': return s.garde[Math.floor(t * 6) % 4];
            default: return s.touche;   // découvert, ouvert, sonné
        }
    }
    // Un boxeur dans la tenue qu'il porte, sur sa toile de 80 sur 80 : filtre et armure qui brille compris
    function habiller(ctx, skin, img, debout, x, y, l, h, temps) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, h / l);   // (quand il se baisse, ses lumières se tassent avec lui)
        if (!skin?.unique || !TenuesUniques.boxeur(ctx, skin, img, l, temps, debout)) ctx.drawImage(image_filtree(img, Loot.filtre_skin(skin, temps)), 0, 0, l, l);
        ctx.restore();
    }
    // De combien il s'avance (ou recule, en négatif) vers l'autre
    const avance = q => (q.duree ? Math.min(1, q.age / q.duree) : 1);
    function elan(q) {
        switch (q.etat) {
            case 'frappe': {
                const { impact } = COUPS_BOXE[q.coup], recul = { rapide: -5, lourd: -20, uppercut: -12 }[q.coup], prepare = impact - 0.08;
                if (q.age < prepare) return recul * Math.sin(Math.PI / 2 * q.age / prepare);
                if (q.age < impact) return recul + (16 - recul) * (q.age - prepare) / 0.08;
                return 16 * Math.max(0, 1 - (q.age - impact) / 0.25);
            }
            case 'esquive': return -46 * Math.sin(Math.PI / 2 * Math.min(1, q.age / 0.09));
            case 'decouvert': return -46 * (1 - avance(q));
            case 'sonne': return -20 * (1 - avance(q));
            case 'ouvert': return 14;
            case 'ko': return -22;
            default: return 0;
        }
    }
    // Il plonge sous le coup
    const baisse = q => (q.etat === 'esquive' ? 14 * Math.sin(Math.PI / 2 * Math.min(1, q.age / 0.09)) : q.etat === 'decouvert' ? 14 * (1 - avance(q)) : 0);

    function ovale(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2); ctx.fill(); }
    function ligne(ctx, points, epaisseur) {
        ctx.lineWidth = epaisseur;
        ctx.beginPath();
        for (const [x, y] of points) ctx.lineTo(x, y);
        ctx.stroke();
    }
    function miroir(ctx) { ctx.translate(MONDE.largeur, 0); ctx.scale(-1, 1); }

    // Le second est le premier dans un miroir : ses effets aussi
    function boxeur(ctx, i) {
        const q = combat.b[i], cx = MONDE.largeur / 2, x = cx - ECART + elan(q), bas = baisse(q);
        const enFrappe = q.etat === 'frappe' && q.age < COUPS_BOXE[q.coup].impact;
        ctx.save();
        if (i) miroir(ctx);
        ctx.globalAlpha = 0.6; ctx.fillStyle = COULEURS_JOUEURS[i]; ovale(ctx, x - 4, SOL, 44, 9);
        ctx.globalAlpha = 0.45; ctx.fillStyle = '#000'; ovale(ctx, x - 4, SOL, 38, 6.5);
        if (enFrappe && q.coup === 'uppercut') for (let k = 0; k < 7; k++) {   // il se charge : on doit le voir venir
            const h = (t * 90 + k * 23) % 90;
            ctx.globalAlpha = 0.8 * (1 - h / 90);
            ctx.fillStyle = k % 2 ? '#ff8a2a' : '#ffd060';
            ctx.fillRect(x - 44 + k * 13, SOL - h - 6, 4, 12);
        }
        ctx.globalAlpha = 1;
        habiller(ctx, tenue(i), image(q, SPRITES_BOXE.boxeur(equipe[i])), q.etat !== 'ko', Math.round(x - 29 * ECH), Math.round(SOL - 71 * ECH + bas), 80 * ECH, 80 * ECH - bas, t);
        if (q.etat === 'garde') {   // la garde se voit de loin ; elle rougit en s'usant
            const use = 1 - Math.max(0, q.souffle);
            ctx.strokeStyle = `rgba(${150 + 105 * use}, ${215 - 135 * use}, ${255 - 185 * use}, 0.67)`;
            ligne(ctx, [[x + 42, SOL - 132], [x + 49, SOL - 112], [x + 49, SOL - 84], [x + 42, SOL - 64]], 3);
        }
        ctx.restore();

        const vrai = i ? 2 * cx - x : x;
        if (q.etat === 'ouvert') ring.etoiles(ctx, vrai, SOL - 152);
        else if (q.etat === 'ko') ring.etoiles(ctx, vrai + cote(i) * 45, SOL - 44);
        if (enFrappe && q.coup !== 'rapide') texte_cerne(ctx, q.coup === 'lourd' ? '!' : '!!', vrai, SOL - 176, 26, 5, q.coup === 'lourd' ? '#ffd060' : '#ff4a3a');
        else if (q.etat !== 'ko' && !solo) numero_joueur(ctx, i, vrai - 7, SOL - 179, 14);
    }

    /* ---------- Les uppercuts ---------- */
    // Un hasard qui redonne les mêmes tirages pour la même graine (une forme qui tient plusieurs images)
    function hasard(graine) {
        return () => {
            graine = graine + 0x6D2B79F5 | 0;
            let a = Math.imul(graine ^ graine >>> 15, 1 | graine);
            a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a;
            return ((a ^ a >>> 14) >>> 0) / 4294967296;
        };
    }
    const vacille = () => hasard(Math.floor(choc * 25) * 31 + 7);   // une nouvelle forme 25 fois par seconde
    const point = hauteur => [visage(1 - cogneur) - cote(1 - cogneur) * 10, SOL - hauteur];   // au bout du poing
    const UPPERCUTS = {
        // Brutus : le sol en tremble (dessiné sous les boxeurs)
        brute(ctx) {
            const r = (0.5 - choc) * 420;
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
            ctx.globalAlpha = doux(choc * 1.6);
            for (let k = 0; k < 2; k++) {
                ctx.beginPath();
                ctx.ellipse(MONDE.largeur / 2, SOL + 2, Math.max(4, r - k * 34), Math.max(1, (r - k * 34) * 0.16), 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        },
        // Le Soldat : un éclair de la couleur de ses yeux, sur le chemin de son poing (le halo, le trait, le cœur)
        soldat(ctx) {
            if (cogneur) miroir(ctx);
            const TEINTES = {
                soldat_neige: ['#1e8cff', '#3cf0ff', '#f0ffff'], soldat_prototype: ['#1e8cff', '#3cf0ff', '#f0ffff'],
                soldat_cyber: ['#c0106a', '#ff2e88', '#ffe0f0'], soldat_apparat: ['#e8c24a', '#fff0a0', '#ffffff']
            };
            const teintes = TEINTES[Loot.equipe('soldat')] || ['#fa6a0a', '#f9a31b', '#fff2c8'], r = vacille(), x0 = MONDE.largeur / 2 - ECART;
            for (let brin = 0; brin < 3; brin++) {
                const points = Array.from({ length: 10 }, (_, k) => {   // du bas de sa hanche jusqu'au-dessus de sa tête
                    const u = k / 9, ecart = k ? 7 + brin * 5 : 0;
                    return [x0 + 22 + 44 * Math.sin(Math.PI * Math.min(1, u * 0.85)) + (r() - 0.5) * ecart, SOL - 66 - 128 * (1 - Math.cos(Math.PI * u)) / 2 + (r() - 0.5) * ecart];
                });
                teintes.forEach((couleur, passe) => {
                    ctx.globalAlpha = doux(Math.min(1, choc * 2.6) * (brin ? 0.55 : 1)) * (passe ? 1 : 0.35);
                    ctx.strokeStyle = couleur;
                    ligne(ctx, points, [9, 4, 1.6][passe] * (brin ? 0.6 : 1));
                });
            }
        },
        // Mira : une petite explosion au bout du poing, aux couleurs de ses grenades
        grenadier(ctx) {
            const q = 1 - choc / 0.5, [x, y] = point(142), r = hasard(7);
            if (tenue(cogneur)?.unique === 'teto') {   // Kasane Teto : un bouquet de paillettes, comme ses grenades
                ctx.globalAlpha = doux(Math.max(0, 0.6 * (1 - q * 2.5))); ctx.fillStyle = '#ff9ad5'; ovale(ctx, x, y, 20 + 40 * q, 20 + 40 * q);
                ctx.globalAlpha = 1 - q * q;
                for (let k = 0; k < 26; k++) {
                    const a = r() * 2 * Math.PI, loin = (34 + 62 * r()) * (1 - (1 - q) * (1 - q)), c = 3 + 2.5 * Math.abs(Math.sin(q * 9 + k));
                    const px = x + Math.cos(a) * loin, py = y + Math.sin(a) * loin - 12 * q + 34 * q * q;
                    ctx.fillStyle = PAILLETTES[k % PAILLETTES.length];
                    ctx.fillRect(px - c, py - 1, c * 2, 2); ctx.fillRect(px - 1, py - c, 2, c * 2);
                }
                return;
            }
            ctx.globalAlpha = 0.55 * (1 - q);
            for (let k = 0; k < 7; k++) {   // la fumée monte et s'élargit
                const a = r() * 2 * Math.PI, loin = 14 + 30 * q, l = 7 + 9 * q;
                ctx.fillStyle = k % 2 ? '#6a645c' : '#4a4640';
                ovale(ctx, x + Math.cos(a) * loin, y + Math.sin(a) * loin * 0.8 - 22 * q, l, l);
            }
            const r1 = 40 * (0.45 + 0.55 * Math.min(1, q * 2.5)), feu = Math.max(0, 1 - q * 1.6);
            ctx.globalAlpha = doux(feu);
            for (const [couleur, l] of [['#ff7a1a', r1], ['#ffb040', r1 * 0.72 * feu], ['#ffe14d', r1 * 0.45 * feu]]) { ctx.fillStyle = couleur; ovale(ctx, x, y, l, l); }
            ctx.globalAlpha = 1 - q * q;
            for (let k = 0; k < 14; k++) {   // les éclats
                const a = k * Math.PI / 7 + r() * 0.4, loin = 24 + (40 + 45 * r()) * q, c = 5 * (1 - q) + 1;
                ctx.fillStyle = k % 3 ? '#ff7a1a' : '#ffe14d';
                ctx.fillRect(x + Math.cos(a) * loin - c / 2, y + Math.sin(a) * loin + 50 * q * q - c / 2, c, c);
            }
        },
        // Lassie : une gerbe d'étincelles, du même bleu que sa foudre ; dorées et en étoiles pour la Renarde céleste
        lassie(ctx) {
            const q = 1 - choc / 0.5, [x, y] = point(136), celeste = tenue(cogneur)?.unique === 'celeste', r = vacille(), s = hasard(11);
            if (q < 0.55) for (let k = 0; k < 7; k++) {
                const a = k * 2 * Math.PI / 7 + r() * 0.7, loin = 30 + 26 * r();
                const points = Array.from({ length: 5 }, (_, i) => { const d = 6 + loin * i / 4, b = a + (i ? (r() - 0.5) * 0.7 : 0); return [x + Math.cos(b) * d, y + Math.sin(b) * d]; });
                for (const [couleur, l, force] of [['#2ab8ff', 7, 0.35], ['#5ae6ff', 3, 1], ['#ffffff', 1.2, 1]]) {
                    ctx.globalAlpha = doux(1 - q / 0.55) * force;
                    ctx.strokeStyle = couleur;
                    ligne(ctx, points, l);
                }
            }
            ctx.globalAlpha = doux(Math.max(0, 1 - q * 3)); ctx.fillStyle = '#d8fbff'; ovale(ctx, x, y, 14 + 20 * q, 14 + 20 * q);
            for (let k = 0; k < 24; k++) {   // les étincelles sautent, puis retombent
                const a = s() * 2 * Math.PI, v = 50 + 85 * s(), px = x + Math.cos(a) * v * q, py = y + Math.sin(a) * v * q - 26 * q + 95 * q * q, c = 2.5 + 3 * (1 - q);
                const doree = celeste && k % 2 === 0;
                ctx.globalAlpha = (1 - q * q) * (0.6 + 0.4 * Math.sin(q * 40 + k * 2));
                ctx.fillStyle = ctx.strokeStyle = doree ? '#ffe14d' : k % 3 ? '#5ae6ff' : '#ffffff';
                if (doree) dessiner_etoile(ctx, px, py, c * 1.8);
                else ligne(ctx, [[px, py], [px - Math.cos(a) * c * 2, py - Math.sin(a) * c * 2]], 2);
            }
        }
    };

    /* ---------- Dessin ---------- */
    function dessiner(ctx) {
        const qui = choc > 0 ? equipe[cogneur] : null;
        const effet = () => { ctx.save(); UPPERCUTS[qui](ctx); ctx.restore(); };
        ring.derriere(ctx);
        if (qui === 'brute') effet();
        const devant = combat.b[1].etat === 'frappe' && combat.b[0].etat !== 'frappe' ? 1 : 0;   // celui qui frappe passe devant
        boxeur(ctx, 1 - devant);
        boxeur(ctx, devant);
        if (qui && qui !== 'brute') effet();
        ring.devant(ctx);
        ring.dessiner_eclats(ctx);
        ring.dessiner_textes(ctx);
        for (let i = 0; i < 2; i++) jauges(ctx, i);
        texte_cerne(ctx, manches.join(' - '), MONDE.largeur / 2, 134, 20, 4, '#ffffff');
        // Leurs touches, au début
        if (phase === 'annonce' || (phase === 'combat' && numero === 1 && age < 9)) for (let i = 0; i < (solo ? 1 : 2); i++) aide(ctx, i, phase === 'annonce' ? 1 : Math.min(1, (9 - age) / 1.5));
    }
    function jauges(ctx, i) {
        const q = combat.b[i], l = Math.min(260, MONDE.largeur * 0.36), y = 124, x = i ? MONDE.largeur - 16 - l : 16, l2 = l * 0.6, x2 = i ? x + l - l2 : x, part = q.jauge / REGLES_BOXE.jauge;
        const pret = part >= 1;
        jauge_boxeur(ctx, x, l, q.pv / REGLES_BOXE.pv, q.pv > 35 ? '#4ad060' : '#e83a3a', nom(i), i === 1);
        ctx.fillStyle = COULEURS_JOUEURS[i]; ctx.fillRect(i ? x + l - 40 : x, y + 13, 40, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x2 - 2, y + 18, l2 + 4, 8);
        ctx.fillStyle = pret && Math.floor(t * 6) % 2 ? '#fff0a0' : '#ff8a2a'; ctx.fillRect(i ? x2 + l2 * (1 - part) : x2, y + 20, l2 * part, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x2 - 2, y + 27, l2 + 4, 7);   // ce qu'il reste de sa garde
        ctx.fillStyle = q.souffle < 0.35 && Math.floor(t * 8) % 2 ? '#ff6a5a' : '#7ac8ff'; ctx.fillRect(i ? x2 + l2 * (1 - q.souffle) : x2, y + 29, l2 * Math.max(0, q.souffle), 3);
        if (pret) texte_cerne(ctx, '★ ' + T('UPPERCUT') + (solo && i ? '' : ` (${libelle(solo, i, 'uppercut')})`), i ? x + l : x, y + 47, 11, 3, '#ffd060', i ? 'right' : 'left');
    }
    // Ses touches, de son côté
    function aide(ctx, i, a) {
        const l = 190, x = i ? MONDE.largeur - 12 - l : 12, y = 176;
        ctx.save();
        ctx.globalAlpha = 0.78 * a; ctx.fillStyle = '#000'; ctx.fillRect(x, y, l, 88);
        ctx.globalAlpha = a; ctx.fillStyle = COULEURS_JOUEURS[i]; ctx.fillRect(i ? x + l - 3 : x, y, 3, 88);
        ACTIONS_BOXE.forEach(([action, texte], k) => {
            ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#ccc'; ctx.fillText(T(texte), x + 12, y + 17 + k * 16);
            ctx.font = 'bold 11px monospace'; ctx.textAlign = 'right'; ctx.fillStyle = COULEURS_JOUEURS[i]; ctx.fillText(libelle(solo, i, action), x + l - 12, y + 17 + k * 16);
        });
        ctx.restore();
    }
    // Sa touche, ou son bouton de manette
    function libelle(enSolo, i, action) {
        if (manette_branchee() && i === (enSolo ? 0 : Sauvegarde.donnees.duo.manette - 1)) return { esquive: 'Stick ↑', garde: 'Stick ↓', rapide: 'A', lourd: 'Y', uppercut: 'X' }[action];
        return TOUCHES[enSolo ? 'boxe' : 'boxe2'].libelle(action + (i + 1));
    }

    /* ---------- La fin (main.js : habiller_fin) ---------- */
    function fin() {
        const v = vainqueur();
        ADeux.fin({
            titre: !solo ? T('JOUEUR {n} GAGNE !', { n: v + 1 }) : v ? T('LE BOT GAGNE !') : T('TU GAGNES !'), vainqueur: v,
            sous: el('p', 'fin-score', manches.join(' - ')),
            cotes: equipe.map((id, i) => el('div', '', ADeux.tete(id, 64), el('div', '', el('strong', '', nom(i)),
                el('span', '', T('Coups portés : {n}', { n: coups[i] })), el('span', '', T('Esquives : {n}', { n: esquives[i] })), el('span', '', T('Contres : {n}', { n: contres[i] }))))),
            manches: [T('COMBATS GAGNÉS :'), ...victoires]
        });
    }

    return {
        preparer, demarrer, arreter, maj, dessiner, geste, manette, fin, boxeurs, choisir, habiller, libelle,
        choix: () => camp().length > 1,
        actif: () => Boolean(combat),
        decor: () => decor_arene(),
        deux: () => !solo,
        touches: () => TOUCHES[solo ? 'boxe' : 'boxe2'],
        ont_joue: () => equipe,
        // (la console et les vérifications s'en servent)
        etat: () => ({ combat, manches, phase, victoires })
    };
})();
