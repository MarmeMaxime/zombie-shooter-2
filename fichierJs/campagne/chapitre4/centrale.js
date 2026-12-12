/* =========================================================================
   LA ROUTE DE LA CENTRALE (chapitre 4, mission 1) : on avance.
   - La touche Avancer (→ ou D, le stick ou la croix vers la droite, le
     joystick tactile poussé à droite), en même temps que monter et descendre :
     elle ne sert que quand la mission le permet (joueur.peutAvancer).
   - Quand on avance, le décor défile (decor_ligne, centrale_decor.js) et les
     zombies arrivent plus vite : on leur fonce dessus (ils glissent vers la
     gauche avec la route).
   - La jauge du courant du camp (les batteries de secours du labo) se vide
     sans arrêt, plus vite en hardcore : vide avant la centrale, la mission est
     perdue. Arrivé au portail de la centrale, elle est gagnée.
   Réglages de la mission (chapitre4/c4m1.js, m.centrale) : distance (à
   parcourir, en pixels du monde de référence), vitesse (de l'avance, px/s),
   jauge { normal, hardcore } (secondes de courant au départ), repliques
   (par perso : ce qui se dit à une part de la route, ou sous un seuil de la jauge).
   ========================================================================= */
const Centrale = (() => {
    let c = null;   // { distance, vitesse, parcouru, jauge, jaugeMax }

    function demarrer(cfg, mode) {
        c = { distance: cfg.distance, vitesse: cfg.vitesse, parcouru: 0, jauge: cfg.jauge[mode], jaugeMax: cfg.jauge[mode] };
        joueur.peutAvancer = true;
        joueur.avance = false;
    }
    function arreter() {
        c = null;
        joueur.peutAvancer = joueur.avance = false;
    }
    const actif = () => Boolean(c);

    // Une image : renvoie 'arrivee' (au portail), 'panne' (la jauge est vide) ou null
    function maj(dt) {
        if (!c) return null;
        joueur.avance = Boolean(commandes.avancer || commandes.avancerAxe) && c.parcouru < c.distance;
        if (joueur.avance) {
            const pas = Math.min(c.vitesse * dt, c.distance - c.parcouru);
            c.parcouru += pas;
            // La route recule sous nos pieds, et tout ce qui est dessus avec elle (les corps tombés aussi : zombie.js)
            decaler_monde(pas * MONDE.echelleX);
        }
        c.jauge = Math.max(0, c.jauge - dt);
        if (c.parcouru >= c.distance) return 'arrivee';
        if (c.jauge <= 0) return 'panne';
        return null;
    }

    const part_jauge = () => (c ? c.jauge / c.jaugeMax : 1);
    const part_route = () => (c ? c.parcouru / c.distance : 0);
    // Le grillage de la centrale, à l'écran : il arrive par la droite et s'arrête devant le joueur
    // (ce qu'il reste à parcourir, en pixels du monde de référence, le sépare du joueur)
    const x_centrale = () => joueur.x + joueur.taille + 30 * MONDE.echelleX + (c ? c.distance - c.parcouru : 0) * MONDE.echelleX - CENTRALE.grillage;

    // Le fond : la route, décalée de ce qu'on a parcouru (elle se répète sans raccord).
    // Recomposé seulement quand le décalage change (à l'arrêt, rien à refaire).
    let toile = null, g = null, dernier = null, derniere = null;
    function fond() {
        const route = decor_ligne();
        const W = route.width, H = route.height;
        if (!toile) { toile = document.createElement('canvas'); g = toile.getContext('2d'); }
        if (toile.width !== W || toile.height !== H) { toile.width = W; toile.height = H; dernier = null; }
        const decalage = Math.round(((c ? c.parcouru : 0) * MONDE.echelleX) % W);
        if (decalage === dernier && route === derniere) return toile;
        dernier = decalage;
        derniere = route;
        g.drawImage(route, -decalage, 0);
        g.drawImage(route, W - decalage, 0);
        return toile;
    }

    // L'entrée de la centrale, quand elle arrive à l'écran (sous les zombies)
    function dessiner_sol(ctx) {
        if (!c) return;
        const x = Math.round(x_centrale());
        if (x > MONDE.largeur + 20) return;
        ctx.drawImage(decor_centrale(), x, 0);
        animer_centrale(ctx, x, etat.temps);
    }

    return { demarrer, arreter, actif, maj, part_jauge, part_route, x_centrale, fond, dessiner_sol };
})();

/* La règle de la mission (campagne.js, REGLES_MISSION : une mission avec un champ « centrale ») :
   la jauge et la route dans l'objectif affiché, ce que dit le perso en route (par perso),
   la fin à l'arrivée ou à la panne. */
REGLES_MISSION.centrale = (() => {
    let M = null, lignes = [], dits = null, affiche = -1;   // affiche : la jauge et la route montrées dans la barre

    /* Ce que dit le perso (ou le Sergent à la radio) sans arrêter le jeu,
       à une part de la route (route) ou quand la jauge descend sous un seuil (jauge). */
    function dire_route() {
        if (dits.size === lignes.length) return;
        for (let i = 0; i < lignes.length; i++) {
            const l = lignes[i];
            if (dits.has(i)) continue;
            if (l.route !== undefined ? Centrale.part_route() < l.route : Centrale.part_jauge() > l.jauge) continue;
            const st = M.sous_titre();
            if (st && st.t < 2.5 && l.jauge === undefined) continue;   // (un avertissement du courant passe avant)
            dits.add(i);
            M.dire(l.qui, l.texte);
        }
    }

    const jauge = () => Math.ceil(100 * Centrale.part_jauge()), route = () => Math.floor(100 * Centrale.part_route());

    return {
        demarrer(contexte) {
            M = contexte;
            lignes = M.par_perso(M.m.centrale.repliques) || [];
            dits = new Set();
            affiche = -1;
            Centrale.demarrer(M.m.centrale, etat.mode);
        },
        arreter() { Centrale.arreter(); dits = null; },
        // Après les premières répliques : la touche pour avancer (et le joystick, poussé vers la droite)
        go: () => M.bandeau(T('AVANCER : {t}', { t: Touches.libelle('avancer', true) }) + '\n' + T('(joystick : vers la droite)')),
        maj(dt) {
            const r = Centrale.maj(dt);
            // (la barre ne change qu'à chaque % : pas à chaque image)
            const e = jauge() * 1000 + route();
            if (e !== affiche) { affiche = e; M.hud(); }
            if (r === 'arrivee') { M.terminer(true); return true; }
            if (r === 'panne') { if (!Son.fichier('panneCourant')) Son.ton(240, 0, 1.2, { type: 'sawtooth', vol: 0.06, f2: 40 }); M.terminer(false, 'panne'); return true; }   // (le courant qui tombe)
            dire_route();
            // La centrale est en vue : plus personne n'arrive de derrière elle
            return Centrale.x_centrale() < MONDE.largeur + 40;
        },
        tue: () => true,   // l'objectif, c'est la centrale : les zombies abattus ne comptent pas
        hud() {
            const j = jauge(), d = route();
            document.getElementById('hud-mission').classList.toggle('alerte', j <= 25);   // la jauge clignote en rouge
            return T('⚡ Courant : {j} % · ➜ {d} %', { j, d });
        },
        fond: () => Centrale.fond(),
        dessiner_sol: ctx => Centrale.dessiner_sol(ctx),
        resume: () => T('Rejoindre la centrale avant que le courant ne lâche')
    };
})();
