/* =========================================================================
   LA FIN DE « LA DÉBANDADE » (chapitre 2, mission 1) : l'arrivée de Brutus.
   Quand la horde est repoussée, Brutus sort de la poussière, du côté d'où
   elle venait, et cogne les derniers zombies au passage ; arrivé près du
   Soldat, les retrouvailles (m.brutus : ce qui se dit).
   Le tir ami (m.tirAmi) : une balle du Soldat sur Brutus déclenche un
   avertissement ; cinq de plus, et c'est la fin secrète.
   Une règle de mission : le moteur (campagne.js) l'appelle quand la mission
   a un champ « brutus » (REGLES_MISSION, histoire.js).
   ========================================================================= */
REGLES_MISSION.brutus = (() => {
    let M = null, m = null, finale = null;

    /* Fin de « La Débandade » : Brutus sort de la poussière, du côté d'où venait
       la horde, et cogne les derniers zombies au passage. Quand il arrive près du
       Soldat (ou qu'il n'y a plus personne devant lui), les retrouvailles. */
    function lancer_finale() {
        finale = { x: MONDE.largeur + 30, y: Math.max(CONFIG.margeHaut, Math.min(MONDE.hauteur - CONFIG.margeBas, joueur.y)), image: 0, chrono: 0, coup: 0, parle: false,
            averti: false, touches: 0, cri: '', criT: 0, secoue: 0, mort: false };   // tir ami (fin secrète)
        pouvoir.rafale = 0;        // la Rafale tirait toute seule sur sa ligne… celle où Brutus arrive
        for (const p of projectiles) p.retire = true;   // (et ses balles encore en vol)
        document.getElementById('hud-mission').classList.add('hidden');
        M.bandeau(T('QUELQUE CHOSE ARRIVE…'));
        Son.effet('grognementTank');
    }
    function maj_finale(dt) {
        const f = finale;
        if (typeof Instructeur !== 'undefined' && Instructeur.ouvert()) return;
        f.criT = Math.max(0, f.criT - dt);
        f.secoue = Math.max(0, f.secoue - dt);
        if (f.parle) return;
        f.x -= (f.averti ? 35 : 70) * MONDE.echelleX * dt;   // touché une fois, il avance prudemment
        f.chrono += dt;
        if (f.chrono > 0.16) { f.chrono = 0; f.image = (f.image + 1) % 4; }
        f.coup = Math.max(0, f.coup - dt);
        // Il cogne ceux qu'il rattrape
        for (const z of zombies.slice()) if (z.x > f.x - 40 && z.x < f.x + 40 && !est_boss(z.type)) {
            toucher_zombie(z, 99);
            f.coup = 0.2;
            Son.effet('impactTerre');
            secouer_ecran(1);
        }
        // Il marche toujours jusqu'au milieu : ça laisse quelques secondes pour le voir arriver… et pour le tir ami
        const arrive = f.x < MONDE.largeur * 0.5;
        if (!arrive) return;
        f.parle = true;
        zombies.length = 0;
        // S'il a pris des balles (après l'avertissement), il le fait remarquer
        let lignes = m.brutus;
        if (f.averti && m.tirAmi) {
            const n = f.touches + 1;
            const touche = m.tirAmi.touche.map(l => ({ ...l, vars: { n } }));
            lignes = [...lignes.slice(0, 5), ...touche, ...lignes.slice(5)];   // après « Ne m'appelle pas comme ça. »
        }
        M.raconter(lignes, () => M.terminer(true));
    }

    /* Tir ami : une balle du Soldat touche Brutus pendant qu'il arrive. La
       première déclenche l'avertissement (le jeu se fige, on lâche forcément la
       détente) ; ensuite, 5 balles de plus et c'est la fin secrète. */
    function balle_sur_brutus(r) {
        const f = finale;
        if (!f || f.parle || f.mort || !m || !m.tirAmi) return false;
        const touche = r.x < f.x + 48 && r.x + r.largeur > f.x + 16 && r.y < f.y + 60 && r.y + r.hauteur > f.y + 8;
        if (!touche) return false;
        f.secoue = 0.15;
        Son.effet('degat');
        if (!f.averti) {
            f.averti = true;
            pouvoir.rafale = 0;
            for (const p of projectiles) p.retire = true;   // les balles déjà en vol : seul un nouveau tir, après l'avertissement, compte
            M.raconter(m.tirAmi.avertissement, () => {});
            return true;
        }
        f.touches++;
        f.cri = m.tirAmi.cris[Math.min(f.touches, m.tirAmi.cris.length) - 1];
        f.criT = 1.4;
        if (f.touches >= 5) fin_secrete();
        return true;
    }
    function fin_secrete() {
        const f = finale;
        f.mort = true;
        f.parle = true;
        f.cri = '';
        zombies.length = 0;
        Son.effet('mort');
        secouer_ecran(3);
        const conclure = () => {
            M.clore();
            etat.victoire = false;
            etat.finSecrete = true;
            const S = Sauvegarde.donnees.campagne;
            S.secrets = { ...(S.secrets || {}), tirAmi: true };
            Sauvegarde.sauver();
            if (typeof Succes !== 'undefined') Succes.verifier();   // succès secret
            game_over();
        };
        const mi = m;
        M.plus_tard(() => M.raconter(mi.tirAmi.fin, conclure), 900);   // (rien si on a quitté la mission pendant la courte attente)
    }
    // Brutus, tourné vers le Soldat (le dessin est retourné), qui marche ou qui cogne
    function dessiner_brutus(ctx) {
        if (!finale) return;
        const sprites = Loot.sprites('brute');
        const img = finale.coup > 0 ? sprites.tir : finale.parle ? sprites.arret : sprites.marche[finale.image];
        const sx = finale.secoue > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
        ctx.save();
        ctx.translate(Math.round(finale.x) + 64 + sx, Math.round(finale.y));
        ctx.scale(-1, 1);
        if (finale.mort) { ctx.translate(32, 64); ctx.rotate(-Math.PI / 2); ctx.translate(-32, -64); }   // il tombe en arrière
        const filtreB = Loot.filtre('brute', etat.temps);
        if (filtreB) ctx.filter = filtreB;
        ctx.drawImage(img, 0, 0, 64, 64);
        ctx.restore();
        if (finale.criT > 0 && finale.cri) {
            // Le cri au-dessus de sa tête, écrit à l'endroit même quand l'écran est en miroir
            const e = MONDE.echelle, cx = (finale.x + 32) * e;
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.font = 'bold ' + Math.round(11 * e) + 'px monospace';
            ctx.textAlign = 'center';
            ctx.lineWidth = Math.max(2, 3 * e);
            ctx.strokeStyle = '#000';
            ctx.fillStyle = '#fff';
            const demi = ctx.measureText(T(finale.cri)).width / 2 + 4;   // le cri reste dans l'écran
            const x = Math.max(demi, Math.min(ctx.canvas.width - demi, m && m.miroir ? ctx.canvas.width - cx : cx)), y = MONDE.decalageY + (finale.y - 6) * e;
            ctx.strokeText(T(finale.cri), x, y);
            ctx.fillText(T(finale.cri), x, y);
            ctx.restore();
        }
    }

    return {
        demarrer: contexte => { M = contexte; m = M.m; finale = null; },
        arreter: () => { finale = null; },
        // La vague est finie : Brutus arrive, plus personne n'apparaît
        maj: dt => { if (!finale) return false; maj_finale(dt); return true; },
        tue: () => Boolean(finale),
        objectif_atteint: () => { lancer_finale(); return true; },
        finale: () => Boolean(finale),
        balle: balle_sur_brutus,
        dessiner_sol: dessiner_brutus
    };
})();
