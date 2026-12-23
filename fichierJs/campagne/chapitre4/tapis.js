/* =========================================================================
   LES TAPIS ROULANTS (chapitre 4, mission 4 : « Retour à l'envoyeur ») :
   Lassie remet le courant dans l'entrepôt, et trois tapis repartent.
   - Un tapis avance vers la gauche : il ajoute sa vitesse à ceux qui marchent
     dessus. De temps en temps, un tapis s'emballe, ou repart en arrière et
     remporte tout le monde ; son voyant prévient juste avant (orange ou bleu).
     L'Orage de Lassie les fait tous repartir en arrière un instant.
   - Les caisses marquées arrivent par les tapis. Au bout, Lassie les attrape si
     elle est en face ; sinon elles tombent dans la trappe (une autre viendra).
     Un tir qui touche une caisse la fait éclater : ses cartouches fument.
   - Les caisses récupérées, il reste à tenir pendant que la serrure du bureau se
     réveille (« finale »).
   Pendant ce temps, Brutus, coincé dehors, cherche comment entrer : on le voit
   dans la porte du personnel, puis on l'entend cogner dans le mur.
   Les mesures des tapis : ENTREPOT (entrepot_decor.js) ; « ligne » : la hauteur
   (y) du perso, ou d'un zombie, quand il est au milieu d'un tapis.
   ========================================================================= */
REGLES_MISSION.tapis = (() => {
    let M = null, d = null;
    /* d : { temps, marche, tapis: [{ v, etat, reste, alerte, defile }], caisses: [{ k, x, prise, tombe }], eclats, prises, finale,
             prochaineCaisse, prochainEvenement, dernier, dits, file, parle, foudre, coups, secousse, raymond, affiche } */
    const COTE = 34;                                   // une caisse (px)
    const VOYANTS = { arret: '#5a1c18', normal: '#60e070', emballe: '#ff9020', arriere: '#50b0ff' };
    const cfg = () => M.m.tapis;
    const ligne = k => ENTREPOT.lignes[k];
    const en_face = k => Math.abs(joueur.y - ligne(k)) <= cfg().zone;
    const part = () => (d.finale === null ? 0 : Math.min(1, d.finale / cfg().finale[etat.mode]));
    const entre_deux = ([a, b]) => a + Math.random() * (b - a);
    const la = c => !c.prise && !c.tombe;              // elle est encore sur son tapis

    // Des répliques, l'une après l'autre (sans arrêter le jeu), seulement la première fois
    function une_fois(cle) {
        if (d.dits.has(cle) || !cfg().repliques[cle]) return;
        d.dits.add(cle);
        d.file.push(...cfg().repliques[cle]);
    }

    const regler = (t, nom, duree = 0) => Object.assign(t, { etat: nom, reste: duree, alerte: null });
    // Un tapis va changer d'allure : son voyant prévient d'abord
    function evenement() {
        const libres = d.tapis.filter(t => t.etat === 'normal' && !t.alerte);
        if (!libres.length) return;
        libres[Math.floor(Math.random() * libres.length)].alerte = { vers: Math.random() < cfg().partArriere ? 'arriere' : 'emballe', reste: cfg().prevenir };
        Son.effet('clang');
    }

    // Une caisse, jamais deux fois de suite par le même tapis : il faut bouger
    function nouvelle_caisse() {
        const choix = ENTREPOT.lignes.map((_, k) => k).filter(k => k !== d.dernier);
        d.dernier = choix[Math.floor(Math.random() * choix.length)];
        d.caisses.push({ k: d.dernier, x: MONDE.largeur + 4, prise: false, tombe: 0 });
    }

    // Brutus cogne dans le mur : chaque coup l'ouvre un peu plus
    function cogner() { d.coups++; d.secousse = 0.5; Son.effet('impactTerre'); secouer_ecran(2); }

    function attraper(c) {
        c.prise = true;
        d.prises++;
        Son.effet('pouvoirPret');
        une_fois('prise' + d.prises);
        if (d.prises === cfg().raymond) d.raymond = 'attendu';
        if (cfg().coups.includes(d.prises)) cogner();
        if (d.prises < cfg().caisses) return;
        d.finale = 0;
        d.caisses = [c];
        M.bandeau(T(cfg().bandeauFinale));
        une_fois('finale');
    }

    function eclater(c) {
        d.casse = true;
        d.caisses.splice(d.caisses.indexOf(c), 1);
        d.eclats.push({ x: c.x + COTE / 2, y: ligne(c.k) + 42, age: 0 });
        Son.effet('eboulement');
        lacher_fumigenes(c.x + COTE / 2, ligne(c.k) + 36, ligne(c.k) + 56, cfg().cartouches[etat.mode]);
        une_fois('cassee');
        d.prochaineCaisse = Math.min(d.prochaineCaisse, 2.5);
    }

    function maj_tapis(dt) {
        for (const t of d.tapis) {
            if (t.alerte && (t.alerte.reste -= dt) <= 0) { const vers = t.alerte.vers; regler(t, vers, cfg().duree[vers]); une_fois(vers); }
            if (t.reste > 0 && (t.reste -= dt) <= 0) t.etat = 'normal';
            // (il prend son élan : il ne change pas d'allure d'un coup)
            const but = cfg().vitesse * { arret: 0, normal: 1, emballe: cfg().emballe, arriere: -cfg().arriere }[t.etat];
            t.v += Math.max(-420 * dt, Math.min(420 * dt, but - t.v));
            t.defile += t.v * MONDE.echelleX * dt;
        }
        if (d.marche && (d.prochainEvenement -= dt) <= 0) {
            evenement();
            d.prochainEvenement = entre_deux(cfg().evenements[etat.mode]) * (d.finale === null ? 1 : 0.6);
        }
        // L'Orage : les trois tapis repartent en arrière
        const foudre = pouvoir.eclair > 0;
        if (foudre && !d.foudre && d.marche) { for (const t of d.tapis) regler(t, 'arriere', cfg().duree.foudre); une_fois('foudre'); }
        d.foudre = foudre;
        // Ce qui est posé sur un tapis part avec lui : les zombies, les corps, les cartouches
        const porter = (x, y) => {
            const k = x < ENTREPOT.fin ? -1 : ENTREPOT.lignes.findIndex(l => Math.abs(y - l) <= ENTREPOT.demi);
            return k < 0 ? 0 : -d.tapis[k].v * MONDE.echelleX * dt;
        };
        for (const z of zombies) if (!est_boss(z.type) && !sous_terre(z)) z.x = Math.min(Math.max(z.x, MONDE.largeur), z.x + porter(z.x + z.taille / 2, z.y));
        for (const c of cadavres) c.x += porter(c.x + c.taille / 2, c.y);
        for (const f of fumigenes) if (f.y >= f.sol - 2) f.x += porter(f.x, f.y - 58);
    }

    function maj_caisses(dt) {
        if (d.marche && d.finale === null && (d.prochaineCaisse -= dt) <= 0 && d.caisses.filter(la).length < cfg().ensemble) {
            nouvelle_caisse();
            d.prochaineCaisse = entre_deux(cfg().cadence[etat.mode]);
        }
        for (const c of d.caisses.slice()) {
            if (!la(c)) { c.tombe += dt; continue; }
            c.x = Math.min(MONDE.largeur + 4, c.x - d.tapis[c.k].v * MONDE.echelleX * dt);
            if (c.x > ENTREPOT.fin) continue;
            if (en_face(c.k)) { attraper(c); continue; }
            c.tombe = dt;
            Son.effet('clang');
            une_fois('ratee');
            d.prochaineCaisse = Math.min(d.prochaineCaisse, 2.5);
        }
        d.caisses = d.caisses.filter(c => c.tombe <= 0.4);
    }

    return {
        demarrer(contexte) {
            M = contexte;
            d = {
                temps: 0, marche: false, tapis: ENTREPOT.lignes.map(() => ({ v: 0, etat: 'arret', reste: 0, alerte: null, defile: 0 })),
                caisses: [], eclats: [], prises: 0, finale: null, prochaineCaisse: 2, prochainEvenement: 9, dernier: -1,
                dits: new Set(), file: [], parle: 0, foudre: false, coups: 0, secousse: 0, raymond: null, affiche: null
            };
        },
        arreter() { d = null; },
        terminer(victoire) { if (victoire && d && !d.casse) M.exploit('caissesIntactes'); },   // (le succès « Fragile »)
        // (pour le simulateur : le tapis où une caisse arrive, si elle gêne un tir, et où en est la mission, de 0 à 1)
        cible() {
            if (!d) return null;
            const proche = d.caisses.filter(la).sort((a, b) => a.x - b.x)[0];
            return proche && proche.x < MONDE.largeur * 0.6 ? ligne(proche.k) : null;
        },
        gene: (y, x) => Boolean(d && d.caisses.some(c => la(c) && c.x < x && y + CONFIG.canon.y + 10 > ligne(c.k) + 18 && y + CONFIG.canon.y < ligne(c.k) + 52)),
        avance: () => (d ? (d.finale === null ? d.prises / cfg().caisses * 0.7 : 0.7 + part() * 0.3) : 0),

        apparition: () => (d && d.finale !== null ? { ...M.m.apparition[etat.mode], ...cfg().partsFinale } : null),
        // Raymond : le premier zombie ordinaire qui se présente, son chapeau de fête sur la tête
        apparu(z) {
            if (!d || d.raymond !== 'attendu' || z.type !== 'normal') return;
            d.raymond = z;
            une_fois('raymond');
        },
        maj(dt) {
            if (!d) return false;
            d.temps += dt;
            d.secousse = Math.max(0, d.secousse - dt);
            for (const e of d.eclats) e.age += dt;
            d.eclats = d.eclats.filter(e => e.age < 0.6);
            // Le courant revient : les tapis se remettent en route
            if (!d.marche && d.temps > cfg().demarrage) {
                d.marche = true;
                for (const t of d.tapis) regler(t, 'normal');
                Son.effet('foudre');
                M.bandeau(T(cfg().bandeau));
                une_fois('debut');
            }
            maj_tapis(dt);
            maj_caisses(dt);
            // La serrure du bureau ; Brutus cogne de plus en plus
            if (d.finale !== null) {
                d.finale += dt;
                if (part() >= 0.5) une_fois('brutusArrive');
                if (d.coups < cfg().coups.length + Math.floor(part() * 4)) cogner();
            }
            d.parle -= dt;
            if (d.parle <= 0 && d.file.length) { const l = d.file.shift(); M.dire(l.qui, l.texte); d.parle = 3.8; }
            // La barre ne change que quand ce qu'elle montre change
            const affiche = d.prises * 1000 + Math.floor(100 * part());
            if (affiche !== d.affiche) { d.affiche = affiche; M.hud(); }
            if (part() >= 1) M.terminer(true);
            return false;
        },
        // Un tir qui touche une caisse : elle éclate (tir_joueur.js)
        balle(r) {
            const c = d && d.caisses.find(x => la(x) && x.x < MONDE.largeur - 8 && collision(r, { x: x.x + 2, y: ligne(x.k) + 18, largeur: COTE - 4, hauteur: 34 }));
            if (c) eclater(c);
            return Boolean(c);
        },
        tue(z) {
            if (d && z && z === d.raymond) une_fois('adieuRaymond');
            return true;   // l'objectif, ce sont les caisses
        },
        hud() {
            if (!d) return null;
            return d.finale === null ? '📦 ' + d.prises + ' / ' + cfg().caisses : T('🔓 Bureau : {p} %', { p: Math.floor(100 * part()) });
        },
        dessiner_sol(ctx) {
            if (!d) return;
            // Brutus : dans la porte du personnel, jusqu'à ce qu'il se décoince ; puis le mur, qu'il ouvre coup après coup
            if (d.prises < 2) dessiner_brutus_coince(ctx, d.temps);
            dessiner_mur_brutus(ctx, d.coups / (cfg().coups.length + 4), d.secousse);
            d.tapis.forEach((t, k) => {
                const eteint = t.alerte && Math.floor(t.alerte.reste * 8) % 2;
                dessiner_tapis(ctx, MONDE.largeur, k, t.defile, VOYANTS[eteint ? 'arret' : t.alerte ? t.alerte.vers : t.etat]);
            });
            for (const c of d.caisses) {
                const x = Math.round(c.x), y = ligne(c.k) + 22, f = Math.min(1, c.tombe / 0.4);
                if (c.prise) {                                        // dans les bras de Lassie
                    ctx.globalAlpha = 1 - f;
                    ctx.drawImage(SPRITE_CAISSE, Math.round(x - f * 60), Math.round(y - Math.sin(f * Math.PI) * 14));
                    ctx.globalAlpha = 1;
                } else if (c.tombe) {                                 // dans la trappe
                    const l = COTE * (1 - f);
                    ctx.drawImage(SPRITE_CAISSE, Math.round(x - 20 * f + (COTE - l) / 2), Math.round(y + 4 + (COTE - l) / 2), l, l);
                } else {
                    ctx.fillStyle = 'rgba(8, 8, 10, 0.4)'; ctx.fillRect(x + 3, y + 8, COTE, COTE - 6);
                    ctx.drawImage(SPRITE_CAISSE, x, y);
                }
            }
            dessiner_pile(ctx, d.prises);
            dessiner_serrure(ctx, d.finale === null ? -1 : part(), d.temps);
        },
        dessiner_dessus(ctx) {
            if (!d) return;
            // Les planches d'une caisse qui éclate
            for (const e of d.eclats) {
                ctx.globalAlpha = 1 - e.age / 0.6;
                for (let k = 0; k < 12; k++) {
                    const a = k * 0.55, v = 40 + (k * 37) % 60;
                    ctx.fillStyle = k % 2 ? '#b08850' : '#8a6434';
                    ctx.fillRect(Math.round(e.x + Math.cos(a) * v * e.age * 2), Math.round(e.y + Math.sin(a) * v * e.age * 1.6 + 120 * e.age * e.age), 9 - (k % 3) * 2, 3);
                }
                ctx.globalAlpha = 1;
            }
            // Raymond et son chapeau de fête
            const r = d.raymond;
            if (r && zombies.includes(r)) {
                const x = Math.round(r.x + r.taille * 0.46), y = Math.round(r.y + (r.etape % 2));
                for (const [dx, dy, l, couleur] of [[0, -11, 2, '#ffe060'], [-1, -9, 4, '#e84a7a'], [-2, -7, 6, '#f4f0e0'], [-3, -5, 8, '#e84a7a'], [-4, -3, 10, '#f4f0e0'], [-5, -1, 12, '#e84a7a']]) { ctx.fillStyle = couleur; ctx.fillRect(x + dx, y + dy, l, 2); }
            }
            // Un tube au néon qui fatigue : toute la lumière baisse, un instant
            if (Math.sin(d.temps * 2.1) + Math.sin(d.temps * 13.7) > 1.75) { ctx.fillStyle = `rgba(6, 10, 18, ${doux(0.16)})`; ctx.fillRect(0, 0, MONDE.largeur, MONDE.hauteur); }
        },
        resume: mi => T('Récupérer {n} caisses marquées, puis ouvrir le bureau', { n: mi.tapis.caisses })
    };
})();
