/* =========================================================================
   « MÈCHE COURTE » (chapitre 3, mission 1) : les charges sur le pont.
   Le spécial de Mira ne lance pas le Tapis de bombes : sa jauge (plus courte,
   m.charges.kills) envoie une charge qui vole jusqu'au tablier et s'y colle.
   À la dernière, le compte à rebours ; puis le pont saute, avec la horde, et
   Mira commente (m.charges.boum) avant le débriefing.
   Réglages de la mission (m.charges) : nombre, places ([fraction du pont,
   'haut' ou 'bas']), kills { normal, hardcore }, compte (secondes avant
   l'explosion), repliques (une par charge posée), boum.
   Dessine aussi le pont (la rivière qui coule, la jeep en panne).
   Une règle de mission : le moteur (campagne.js) l'appelle quand la mission
   a un champ « charges » (REGLES_MISSION, histoire.js).
   ========================================================================= */
REGLES_MISSION.charges = (() => {
    let M = null, m = null, charges = null;   // charges posées, en vol, compte à rebours, effondrement du pont

    function demarrer(contexte) {
        M = contexte;
        m = M.m;
        charges = { posees: 0, vols: [], compte: null, effondre: 0, dit: false, eclats: [] };
    }

    function place_charge(i) {
        const [f, cote] = m.charges.places[i];
        const xG = PONT.riveG, xD = MONDE.largeur - PONT.riveD;
        // Sur la chaussée, au-dessus d'une pile (pas contre les parapets : la barre du haut et les sous-titres les cacheraient)
        return { x: xG + (xD - xG) * f, y: cote === 'haut' ? 112 : 292 };
    }
    // Pour pouvoirs.js : la jauge et l'effet du spécial pendant cette mission
    function pouvoir_mission() {
        return {
            kills: m.charges.kills[etat.mode],
            peut: () => Boolean(charges && !M.fini() && charges.compte === null && charges.posees + charges.vols.length < m.charges.nombre),
            activer: () => {
                const i = charges.posees + charges.vols.length, cible = place_charge(i);
                charges.vols.push({ i, x0: joueur.x + CONFIG.canon.x, y0: joueur.y + CONFIG.canon.y, ...cible, t: 0, duree: 0.7 });
                joueur.animTir = CONFIG.joueur.dureeAnimTir;
                Son.effet('grenade');
            }
        };
    }
    // Renvoie true quand plus personne ne doit apparaître (compte à rebours, explosion)
    function maj_charges(dt) {
        for (const v of charges.vols) v.t += dt;
        for (const v of charges.vols.filter(v => v.t >= v.duree)) {
            charges.posees++;
            Son.effet('coupBloque');   // elle se colle au béton
            M.dire('mira', m.charges.repliques[v.i]);
            if (charges.posees >= m.charges.nombre) charges.compte = 0;   // la dernière : le compte à rebours
            M.hud();
        }
        charges.vols = charges.vols.filter(v => v.t < v.duree);
        if (charges.compte === null) return false;
        // Le compte à rebours : les voyants clignotent, et ça bipe de plus en plus vite
        const avant = charges.compte;
        charges.compte += dt;
        const bip = c => Math.floor(c * (2 + c * 3));
        if (!charges.effondre && bip(charges.compte) !== bip(avant) && !Son.fichier('bipCharge')) Son.ton(1400, 0, 0.05, { type: 'square', vol: 0.05 });
        if (!charges.effondre && charges.compte >= m.charges.compte) faire_sauter();
        if (charges.effondre) {
            charges.effondre += dt;
            for (const e of charges.eclats) { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 300 * dt; e.age += dt; }
            charges.eclats = charges.eclats.filter(e => e.age < e.duree);
            // Le pont est tombé, la poussière retombe : Mira commente, puis le débriefing
            if (charges.effondre > 2 && !charges.dit) {
                charges.dit = true;
                M.taire();
                M.raconter(m.charges.boum, () => M.terminer(true));
            }
        }
        return true;
    }
    function faire_sauter() {
        charges.effondre = 0.001;
        Son.effet('explosion');
        Son.effet('eclatement');
        secouer_ecran(6);
        Son.vibrer(1, 400);
        // Des éclats de béton et des gerbes d'eau partout sur le pont ; la horde tombe à l'eau
        for (let i = 0; i < m.charges.nombre; i++) {
            const p = place_charge(i);
            for (let k = 0; k < 18; k++) charges.eclats.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 200, age: 0, duree: 0.8 + Math.random() * 0.6, eau: k % 3 === 0 });
        }
        for (const z of zombies) for (let k = 0; k < 4; k++) charges.eclats.push({ x: z.x + z.taille / 2, y: z.y + z.taille * 0.7, vx: (Math.random() - 0.5) * 80, vy: -80 - Math.random() * 120, age: 0, duree: 0.7, eau: true });
        zombies.length = 0;
        if (boss) fin_boss();
        M.taire();
    }

    function hud() {
        return T('💣 Charges : {n} / {total}', { n: charges.posees, total: m.charges.nombre }) + (charges.compte !== null ? ' · ' + T('ÇA VA SAUTER !') : '');
    }

    /* Le pont de « Mèche courte » : la jeep en panne qui fume, les charges collées aux
       parapets (leur voyant clignote, de plus en plus vite pendant le compte à rebours),
       puis l'effondrement du tablier dans la rivière. */
    function dessiner_pont(ctx) {
        const t = etat.temps, rect = (x, y, l, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), l, h); };
        dessiner_eau(ctx, t);
        ctx.drawImage(OBJETS_CAMP.jeep, -8, 300);
        for (let k = 0; k < 4; k++) { const a = (t * 0.7 + k / 4) % 1; ctx.globalAlpha = 0.5 * (1 - a); rect(62 + Math.sin(t * 2 + k) * 3 + a * 6, 330 - a * 34, 3 + a * 4, 3 + a * 4, '#9a9a9a'); }
        ctx.globalAlpha = 1;
        if (!charges) return;
        const xG = PONT.riveG, xD = MONDE.largeur - PONT.riveD;
        const e = charges.effondre;
        if (e > 0) {
            // Le tablier s'effondre par blocs, qui s'enfoncent et s'assombrissent ; l'eau reprend sa place
            const p = Math.min(1, e / 1.3);
            const blocs = 8, l = (xD - xG + 40) / blocs;
            ctx.save();
            ctx.globalAlpha = Math.min(1, e * 3);
            rect(xG - 20, PONT.haut - 2, xD - xG + 40, PONT.bas - PONT.haut + 4, '#2c5e6e');
            // Le courant qui file vers la droite, là où était le pont
            for (let k = 0; k < 60; k++) {
                const y = PONT.haut + 4 + ((k * 53) % (PONT.bas - PONT.haut - 8)), lx = 10 + (k * 7) % 22;
                rect(xG - 20 + ((k * 131 + t * (30 + (k % 5) * 8)) % (xD - xG + 40 - lx)), y, lx, 1, k % 3 ? '#3a7484' : '#cfe6ea');
            }
            ctx.restore();
            // Les bouts du tablier restés accrochés aux culées, cassés en dents de scie
            const fond = decor_pont(), h = 6;
            for (let y = PONT.haut - 2; y < PONT.bas + 2; y += h) {
                const lG = 14 + Math.round(8 + Math.sin(y * 0.37) * 6 + Math.sin(y * 1.3) * 3), lD = 14 + Math.round(8 + Math.sin(y * 0.29 + 2) * 6 + Math.sin(y * 1.7) * 3);
                ctx.drawImage(fond, xG - 20, y, lG, h, xG - 20, y, lG, h);
                ctx.drawImage(fond, xD + 20 - lD, y, lD, h, xD + 20 - lD, y, lD, h);
                rect(xG - 20 + lG, y, 1, h, '#3a3a3e'); rect(xD + 19 - lD, y, 1, h, '#3a3a3e');   // la cassure, plus sombre
            }
            // Des débris qui dérivent : morceaux d'asphalte et un plot orange
            if (e > 0.8) for (let k = 0; k < 7; k++) {
                const dx = (e - 0.8) * (8 + k * 3), x = xG + 40 + k * (xD - xG - 80) / 7 + dx, y = PONT.haut + 40 + ((k * 89) % (PONT.bas - PONT.haut - 80)) + Math.sin(t * 2 + k) * 1.5;
                if (k === 3) { rect(x, y, 6, 6, '#e86a1a'); rect(x + 2, y + 2, 2, 2, '#f0f0e8'); continue; }
                rect(x, y, 10 + (k % 3) * 4, 5 + (k % 2) * 3, k % 2 ? '#4a4c52' : '#8e8a82');
                rect(x - 2, y + 6 + (k % 2) * 3, 14 + (k % 3) * 4, 1, '#cfe6ea');   // l'écume autour
            }
            for (let b = 0; b < blocs; b++) {
                const pb = Math.min(1, Math.max(0, p * 1.4 - (b % 3) * 0.15));
                if (pb >= 1) continue;
                const x = xG - 20 + b * l, ech = 1 - pb * 0.5;
                ctx.save();
                ctx.translate(x + l / 2, (PONT.haut + PONT.bas) / 2 + pb * 20);
                ctx.rotate((b % 2 ? 1 : -1) * pb * 0.25);
                ctx.scale(ech, ech);
                ctx.globalAlpha = 1 - pb;
                rect(-l / 2 + 2, -(PONT.bas - PONT.haut) / 2, l - 4, PONT.bas - PONT.haut, pb > 0.4 ? '#5e5a54' : '#8e8a82');
                ctx.restore();
            }
            // Le souffle des quatre charges
            if (e < 0.6) for (let i = 0; i < m.charges.nombre; i++) {
                const c = place_charge(i), r = 20 + e * 160;
                ctx.globalAlpha = 1 - e / 0.6;
                ctx.fillStyle = '#ffd060'; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.arc(c.x, c.y, r * 0.6, 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
            for (const c of charges.eclats) { ctx.globalAlpha = 1 - c.age / c.duree; rect(c.x, c.y, 3, 3, c.eau ? '#d8eef0' : '#8e8a82'); }
            ctx.globalAlpha = Math.min(1, Math.max(0, (e - 1) * 2));
            // Ce qui reste : le haut des piles qui dépasse de l'eau, avec un peu d'écume autour
            for (let i = 0; i < m.charges.nombre; i++) {
                const c = place_charge(i), x = Math.round(c.x) - 9, y = Math.round(c.y) - 6;
                rect(x - 3, y + 12, 24, 2, '#d8eef0');
                rect(x, y, 18, 12, '#6e6a62'); rect(x, y, 18, 2, '#9e9a90'); rect(x + 4, y - 3, 4, 3, '#6e6a62'); rect(x + 12, y - 2, 3, 2, '#6e6a62');
            }
            ctx.globalAlpha = 1;
            return;
        }
        // Les charges posées : une bombe ronde (comme Ginette), voyant rouge qui clignote
        const vitesse = charges.compte === null ? 2 : 4 + charges.compte * 8;
        for (let i = 0; i < charges.posees; i++) dessiner_charge(ctx, place_charge(i), Math.floor(t * vitesse + i) % 2 === 0);
    }
    /* La rivière qui coule, de part et d'autre du tablier : des filets de courant qui
       filent vers la droite (chacun à sa vitesse), des reflets qui scintillent, et
       l'écume qui ondule contre les piles. Dessinée par-dessus l'eau du décor. */
    function dessiner_eau(ctx, t) {
        const xG = PONT.riveG, xD = MONDE.largeur - PONT.riveD, l = xD - xG;
        ctx.save();
        for (const [y0, y1] of [[0, PONT.haut - 1], [PONT.bas + 1, MONDE.hauteur]]) {
            ctx.beginPath(); ctx.rect(xG, y0, l, y1 - y0); ctx.clip();
            for (let k = 0; k < Math.round(l / 9); k++) {
                const lg = 6 + (k * 7) % 18, v = 14 + (k % 5) * 6;
                const x = xG - lg + ((k * 131 + t * v) % (l + lg)), y = y0 + (k * 11) % Math.max(1, y1 - y0);
                ctx.globalAlpha = 0.55;
                ctx.fillStyle = k % 4 === 0 ? '#cfe6ea' : k % 2 ? '#4a8494' : '#1e4652';
                ctx.fillRect(Math.round(x), y, lg, 1);
            }
            // Des reflets qui s'allument et s'éteignent
            for (let k = 0; k < Math.round(l / 40); k++) {
                const a = Math.sin(t * 3 + k * 1.7);
                if (a < 0.6) continue;
                ctx.globalAlpha = (a - 0.6) * 2.5;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(xG + ((k * 173 + t * 10) % l)), y0 + (k * 13) % Math.max(1, y1 - y0), 2, 1);
            }
            ctx.restore(); ctx.save();
        }
        // L'écume qui ondule contre les piles (une pile tous les 150, sous le tablier)
        ctx.fillStyle = '#e8f4f4';
        for (let x = xG + 70; x < xD - 30; x += 150) for (const y of [PONT.haut - 9, PONT.bas + 8]) {
            for (let k = 0; k < 5; k++) {
                ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4 + k + x);
                ctx.fillRect(Math.round(x - 6 + k * 4 + Math.sin(t * 2.5 + k) * 2), y + Math.round(Math.sin(t * 3 + k * 2)), 3, 1);
            }
        }
        ctx.restore();
    }

    function dessiner_charge(ctx, p, allume) {
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y));
        // Un halo rouge quand le voyant s'allume : on les repère de loin, même au milieu de la horde
        if (allume) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.scale(1.2, 1.2);
        dessiner_bombe(ctx, 0, 0, etat.temps, false);
        ctx.fillStyle = allume ? '#ff3a2a' : '#5a1a14';
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
    }

    // Les charges en vol, par-dessus tout le reste
    function dessiner_dessus(ctx) {
        if (charges) for (const v of charges.vols) {
            const k = Math.min(1, v.t / v.duree);
            const x = v.x0 + (v.x - v.x0) * k, y = v.y0 + (v.y - v.y0) * k - Math.sin(k * Math.PI) * 60;   // en cloche
            dessiner_charge(ctx, { x, y }, true);
        }
    }

    return {
        demarrer, hud, dessiner_dessus,
        arreter: () => { charges = null; },
        maj: maj_charges,          // true : compte à rebours ou explosion, plus personne n'apparaît
        tue: () => true,           // l'objectif, ce sont les charges : les zombies abattus ne comptent pas
        pouvoir: pouvoir_mission,
        dessiner_sol: dessiner_pont,
        resume: mi => T('Poser {n} charges sur le pont, puis le faire sauter', { n: mi.charges.nombre })
    };
})();
