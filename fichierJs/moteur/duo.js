/* =========================================================================
   À DEUX, sur le même écran (les touches et la souris : a_deux.js)
   - Duo : le Classique en équipe. Les vies et les points sont à tous les deux, les
     zombies deux fois plus nombreux ; chacun a son arme, son pouvoir et sa jauge.
     Le record est celui de l'équipe, par difficulté (sauvegarde : duo.records).
   - Duel : cinq minutes, chacun ses points, le plus riche gagne. On n'y meurt pas :
     un coup reçu coûte des points, même quand on n'en a plus. Ni crânes, ni records.
   Le deuxième joueur s'ajoute à « joueurs » (deplacement_joueur.js) ; les monstres, les
   boss et la nuit sont ceux du Classique. L'écran de choix : ecran_a_deux.js.
   ========================================================================= */
const Duo = (() => {
    const VIES = 5, RENFORT = 2, PLACES = { normal: 5, hardcore: 6 };   // (PLACES : les monstres spéciaux à l'écran en même temps)
    const DEPART = [130, 250];                                          // la hauteur de chacun
    const S = () => Sauvegarde.donnees.duo;

    let equipe = null;       // celle de la partie (null : celle qu'on a choisie)
    let battus = [];         // les records battus : 'temps', 'score'

    /* ---------- Les réglages, gardés d'une fois sur l'autre ---------- */
    const camp = () => Object.keys(CONFIG.personnages).filter(Deblocage.est_debloque);
    function equipe_choisie() {
        const l = S().persos.filter(id => camp().includes(id)).slice(0, 2);
        while (l.length < 2) l.push('soldat');
        return l;
    }
    // Le perso suivant (1) ou précédent (-1), parmi ceux du camp ; les deux peuvent prendre le même
    function choisir(i, sens) {
        const la = camp(), l = equipe_choisie();
        l[i] = la[(la.indexOf(l[i]) + sens + la.length) % la.length];
        S().persos = l;
        Sauvegarde.sauver();
    }
    // Qui tient la manette : 0 ou 1, ou -1 si personne
    const manette_a = () => S().manette - 1;
    function passer_manette() { S().manette = { 2: 1, 1: 0, 0: 2 }[S().manette]; Sauvegarde.sauver(); }
    const a_la_manette = i => manette_branchee() && manette_a() === i;
    // Sa touche, ou son bouton de manette
    const libelle = (i, action) => (a_la_manette(i) ? { tir: 'A', pouvoir: 'X', vie: 'Y' }[action] || 'Stick' : TOUCHES.duo.libelle(action + (i + 1)));
    const record = mode => S().records[mode] || { temps: 0, score: 0 };

    /* ---------- La partie ---------- */
    // (init_game a déjà mis en place le premier)
    function installer(annonce) {
        const j = nouveau_joueur();
        j.pouvoir = nouveau_pouvoir();
        joueurs.push(j);
        Surprises.guetter();
        avec_joueur(j, () => { reset_joueur(etat.mode, partants()[1]); reset_pouvoir(j.perso); });
        joueurs.forEach((q, i) => { q.y = DEPART[i]; });
        battus = [];
        // Les deux jauges côte à côte ; au duel, chacune du côté de son joueur
        if (etat.variante === 'duel') $('hud-points-2').before($('hud-pouvoir-2')); else $('hud-pouvoir').after($('hud-pouvoir-2'));
        chacun(maj_hud_pouvoir);
        maj_hud();
        afficher_bandeau(T(annonce));
    }
    const partants = () => equipe || equipe_choisie();
    function demarrer() {
        etat.vies = VIES;
        installer('À DEUX');
    }

    function geste(i, action, appui) {
        const j = joueurs[i];
        if (action === 'pouvoir') { if (appui) avec_joueur(j, activer_pouvoir); }
        else if (action === 'vie') { if (appui) acheter_vie(); }
        // Un clic trop bref pour qu'une image le voie tire quand même : on relâche un peu après
        else if (action === 'tir' && !appui && performance.now() - j.gachette < 40) setTimeout(() => { j.commandes.tir = false; }, 40);
        else {
            if (action === 'tir' && appui) j.gachette = performance.now();
            j.commandes[action] = appui;
        }
    }
    function manette(b, appui, commander) {
        const j = joueurs[manette_a()];
        if (j) avec_joueur(j, () => commander(b, appui));
        return true;
    }

    // Un 1 et un 2 au-dessus des têtes, même la nuit : ils peuvent jouer le même perso.
    // Chacun de son côté, pour rester lisibles quand ils se croisent
    function dessiner_devant(ctx) {
        ctx.save();
        joueurs.forEach((j, i) => numero_joueur(ctx, i, j.x + (i ? 38 : 14), Math.max(1, j.y - 13), 12));
        ctx.restore();
    }

    /* ---------- La fin ---------- */
    // En quittant la partie, même abandonnée (main.js)
    function garder() {
        if (etat.triche) return;
        const mode = Records.mode(), avant = record(mode), apres = { temps: Math.floor(etat.temps), score: etat.gagnes };
        for (const quoi of ['temps', 'score']) if (apres[quoi] > avant[quoi] && avant[quoi] > 0 && !battus.includes(quoi)) battus.push(quoi);
        S().records[mode] = { temps: Math.max(avant.temps, apres.temps), score: Math.max(avant.score, apres.score) };
    }
    function fin() {
        const carte = document.querySelector('#game-over-overlay .mission-card');
        carte.querySelector('h2').textContent = T('L\'ÉQUIPE EST TOMBÉE');
        carte.querySelector('.game-over-text').replaceChildren(T('Zombies abattus par chacun :'), el('span', 'relais-tenus', ...joueurs.map((j, i) => {
            const numero = el('strong', '', String(i + 1));
            numero.style.color = COULEURS_JOUEURS[i];
            return el('span', '', numero, ADeux.tete(j.perso, 26), el('strong', '', '×' + j.victimes));
        })));
        ui.tempsFinal.textContent = minutes_secondes(etat.temps);
        $('final-secondes').classList.add('hidden');
    }

    // Ce que le duel fait de la même façon
    const commun = {
        geste, manette, dessiner_devant, ...TRAIN_PARFOIS,
        renfort: () => RENFORT,
        places: () => PLACES[etat.mode],
        deux: () => true,
        touches: () => TOUCHES.duo,
        touche_pouvoir: i => libelle(i, 'pouvoir'),
        ont_joue: () => joueurs.map(j => j.perso)
    };
    return {
        ...commun, commun, installer, demarrer, garder, fin,
        record: () => (battus.length ? '🏅 ' + T('Nouveau record à deux : {liste} !', { liste: battus.map(q => T(q)).join(T(' et ')) }) : ''),
        // Pour l'écran de choix, le menu et les statistiques
        VIES, equipe_choisie, choisir, libelle, a_la_manette, passer_manette, meilleur: record,
        choix: () => camp().length > 1,
        equipe: partants,
        preparer(persos = null) { equipe = persos; }
    };
})();

const Duel = (() => {
    const DUREE = 300, REPIT = 1.5, PERTE = 50;   // le répit après un coup : on ne perd pas tout d'un seul élan
    let manches = [0, 0];     // gagnées par chacun, tant qu'on enchaîne les revanches
    let pertes = [];          // les « -50 » qui montent : { j, quand }
    let fini = false, marque = false;   // marque : au moins un point a été gagné

    // Depuis l'écran de choix (une revanche, elle, garde les manches)
    function preparer() { Duo.preparer(); manches = [0, 0]; }
    function demarrer() {
        pertes = [];
        fini = marque = false;
        Duo.installer('EN DUEL');
    }
    const reste = () => Math.max(0, Math.ceil(DUREE - etat.temps));
    // 0 ou 1, ou -1 à égalité
    const vainqueur = () => { const [a, b] = joueurs.map(j => j.points); return a === b ? -1 : a > b ? 0 : 1; };
    function maj(dt) {
        Surprises.passer(dt);
        for (const j of joueurs) {
            const avant = j.repit;
            j.repit = Math.max(0, avant - dt);
            if (avant && !j.repit) maj_hud();
        }
        pertes = pertes.filter(q => etat.temps - q.quand <= 1);
        $('temps').classList.toggle('presse', reste() <= 10);
        if (etat.temps < DUREE || fini) return;
        fini = true;
        if (vainqueur() >= 0) manches[vainqueur()]++;
        const [a, b] = joueurs.map(j => j.points);
        if (marque && Math.abs(a - b) < 50) Succes.compter('duelsSerres');
        if (Math.min(a, b) < 0) Succes.compter('duelsSousZero');
        game_over();
    }

    /* ---------- Les points ---------- */
    // À celui qui donne le coup final ; ceux d'un boss se partagent selon les dégâts de chacun
    function marquer(z, tireur, points) {
        const [un, deux] = joueurs, total = un.surBoss + deux.surBoss;
        marque ||= points > 0;
        if (z !== boss || total <= 0) tireur.points += points;
        else {
            const part = Math.round(points * un.surBoss / total);
            un.points += part;
            deux.points += points - part;
        }
        maj_hud();
        return true;
    }
    function perdre(j, coup) {
        if (coup && j.repit > 0) return;
        if (coup) j.repit = REPIT;
        joueur_touche(j);
        Son.effet('degat');
        Son.vibrer(1, 200);
        if (!TRICHES.invincible) {
            j.points -= PERTE;
            pertes.push({ j, quand: etat.temps });
        }
        maj_hud();
    }
    function perd(touches) { for (const j of touches) perdre(j, true); return true; }
    // S'il n'a touché personne, il a échappé au plus proche
    function arrive(z, touches) {
        if (touches.length) perd(touches); else perdre(viser(z.y + z.taille / 2), false);
        return true;
    }
    function maj_hud_duel() {
        joueurs.forEach((j, i) => {
            const plaque = $('hud-points-' + (i + 1)), points = plaque.querySelector('.points');
            points.textContent = j.points;
            points.classList.toggle('dette', j.points < 0);
            plaque.classList.toggle('repit', j.repit > 0);
        });
    }

    function dessiner_devant(ctx) {
        Duo.dessiner_devant(ctx);
        ctx.save();
        for (const { j, quand } of pertes) {
            const age = etat.temps - quand;
            ctx.globalAlpha = Math.max(0, Math.min(1, 2 - 2 * age));
            texte_cerne(ctx, '-' + PERTE, j.x + 78, j.y + 24 - age * 26, 16, 3, '#ff4a3a');
        }
        ctx.restore();
    }

    /* ---------- La fin ---------- */
    function cote(j, i) {
        const especes = Object.entries(j.tues).sort(([, a], [, b]) => b - a).map(([type, n]) => {
            const c = el('canvas'), g = c.getContext('2d');
            c.width = c.height = 32;
            g.imageSmoothingEnabled = false;
            g.drawImage(TYPES_ZOMBIE[type].images[0], 0, 0, 32, 32);
            return el('span', 'bilan-espece' + (est_boss(type) ? ' boss' : ''), c, el('span', '', '×' + n));
        });
        const points = el('b', 'cote-points' + (j.points < 0 ? ' dette' : ''), j.points + ' pts');
        return el('div', '', ADeux.tete(j.perso, 40), el('div', '', el('strong', '', T('JOUEUR {n}', { n: i + 1 })),
            el('span', '', T(j.victimes < 2 ? '{n} zombie abattu' : '{n} zombies abattus', { n: j.victimes }))), points, el('div', 'cote-especes', ...especes));
    }
    function fin() {
        const v = vainqueur(), ecart = Math.abs(joueurs[0].points - joueurs[1].points);
        ADeux.fin({
            titre: v < 0 ? T('ÉGALITÉ !') : T('JOUEUR {n} GAGNE !', { n: v + 1 }), vainqueur: v,
            sous: el('p', 'fin-ecart', v < 0 ? T('Autant de points l\'un que l\'autre.') : T(ecart === 1 ? '{n} point d\'écart' : '{n} points d\'écart', { n: ecart })),
            cotes: joueurs.map(cote),
            manches: [T('MANCHES GAGNÉES :'), ...manches]
        });
        $('btn-echanger').classList.toggle('hidden', joueurs[0].perso === joueurs[1].perso);
    }
    // La revanche avec les persos échangés ; les manches restent à celui qui les a gagnées
    $('btn-echanger').addEventListener('click', () => { Duo.preparer([...Duo.equipe()].reverse()); rejouer(); });

    return {
        ...Duo.commun, PERTE, preparer, demarrer, maj, marquer, perd, arrive, dessiner_devant, fin,
        maj_hud: maj_hud_duel, chrono: reste,
        dessiner_bulle: ctx => { for (const j of joueurs) if (j.repit > 0) dessiner_bulle_joueur(ctx, j); },
        record: () => ''
    };
})();
