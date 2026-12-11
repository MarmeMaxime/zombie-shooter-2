/* =========================================================================
   VOITURES (chapitre 3, mission 4 : « Bouchon ») : les voitures abandonnées sur
   la nationale, à moitié démontées (portières, roues, pare-chocs en moins :
   quelqu'un se sert, on le rencontre en mission 5).
   - Une grenade qui arrive sur une voiture explose contre elle ; une explosion
     proche déclenche son alarme (une seule fois par voiture). Ensuite, la voiture
     n'arrête plus rien : les grenades passent par-dessus.
   - Tant que l'alarme hurle, les monstres qui ne l'ont pas encore dépassée
     dérivent vers sa ligne et traînent autour d'elle : ils se regroupent, et
     une seule grenade les emporte tous.
   - La Diva qui chante couvre les alarmes : pendant son chant, plus personne
     ne les entend (le hardcore).
   La campagne (campagne.js) le démarre avec les réglages de la mission (m.voitures).
   Comme les murets, les voitures sont en coordonnées de « ligne » (la hauteur où
   vole une grenade, environ z.y + 30 pour un monstre de cette ligne).
   ========================================================================= */
const Voitures = (() => {
    let liste = null, cfg = null, quandSonne = null, son = null;
    const LONG = 70, DEMI = 15;                         // longueur d'une voiture, demi-largeur (en ligne)
    const LIGNE = 30;

    // Les couleurs de carrosserie (et leur teinte sombre), et ce qui manque à chacune
    const COULEURS = [['#c8402e', '#8e2a1e'], ['#3a6aa8', '#264a78'], ['#d8c8a0', '#a8987a'], ['#4a8a4e', '#2e6232'], ['#9a9aa2', '#6a6a72'], ['#e0b030', '#a07a18']];

    function demarrer(reglages, sonne) {
        cfg = reglages;
        quandSonne = sonne;
        liste = reglages.liste.map(([fx, ligne], k) => ({ fx, ligne, k, alarme: 0, utilisee: false }));
    }
    function arreter() {
        if (son) { son.arreter(); son = null; }
        liste = null; cfg = null;
    }
    const actif = () => Boolean(liste);
    // Fin de la mission : les alarmes se taisent (la sirène ne tourne pas sous le débriefing)
    function silence() {
        if (son) { son.arreter(); son = null; }
        if (liste) for (const v of liste) v.alarme = 0;
    }
    const x_de = (v, largeur = MONDE.largeur) => Math.round(v.fx * largeur);
    const restantes = () => (liste ? liste.filter(v => !v.utilisee).length : 0);
    const diva = () => zombies.some(z => z.type === 'chanteuse' && z.chant && z.chant.actif);

    // Une grenade (son trajet de l'image) arrive sur une voiture : laquelle (la plus à gauche).
    // Une voiture qui a déjà sonné ne l'arrête plus : la grenade passe par-dessus, sur ceux qui s'y sont massés.
    function touche(r) {
        if (!liste) return null;
        let cible = null;
        for (const v of liste) {
            if (v.utilisee) continue;
            const x = x_de(v);
            if (r.x < x + LONG && r.x + r.largeur > x && r.y + r.hauteur > v.ligne - DEMI && r.y < v.ligne + DEMI && (!cible || x < x_de(cible))) cible = v;
        }
        return cible;
    }

    // Une explosion proche déclenche l'alarme des voitures qui n'ont pas encore sonné
    function souffle(cx, cy, rayon) {
        if (!liste) return;
        for (const v of liste) {
            if (v.utilisee) continue;
            const x = x_de(v);
            const dx = Math.max(x - cx, 0, cx - (x + LONG)), dy = Math.max(v.ligne - DEMI - cy, 0, cy - (v.ligne + DEMI));
            if (dx * dx + dy * dy > (rayon * 0.5) ** 2) continue;
            v.utilisee = true;
            v.alarme = cfg.duree;
            if (quandSonne) quandSonne(v);
        }
    }

    /* Après le déplacement des monstres (EXTENSIONS) : l'alarme les attire.
       Chacun va vers la voiture qui sonne la plus proche devant lui, glisse vers sa
       ligne, et traîne autour d'elle au lieu de passer. */
    function maj(dt) {
        if (!liste) return;
        for (const v of liste) v.alarme = Math.max(0, v.alarme - dt);
        const sonnent = liste.filter(v => v.alarme > 0);
        // Le son de l'alarme : il tourne tant qu'une voiture sonne
        if (sonnent.length && !son) son = Son.alarme();
        if (!sonnent.length && son) { son.arreter(); son = null; }
        if (!sonnent.length || diva()) return;
        for (const z of zombies) {
            if (est_boss(z.type) || z.type === 'chanteuse' || z.etourdi > 0) continue;   // (étourdi : il ne bouge plus)
            const cx = z.x + z.taille / 2;
            let voiture = null;
            for (const v of sonnent) {
                const vx = x_de(v) + LONG / 2;
                if (cx < vx - LONG) continue;                               // il l'a déjà dépassée
                if (!voiture || Math.abs(cx - vx) < Math.abs(cx - x_de(voiture) - LONG / 2)) voiture = v;
            }
            if (!voiture) continue;
            // Il glisse vers la ligne de la voiture (chacun à sa place, pour qu'ils se serrent sans s'empiler)
            z.placeAlarme ??= (Math.random() - 0.5) * 40;
            const cible = voiture.ligne - LIGNE + z.placeAlarme;
            const dy = cible - z.y, pas = cfg.glisse * dt;
            z.y += Math.abs(dy) < pas ? dy : Math.sign(dy) * pas;
            z.y = Math.max(CONFIG.margeHaut, Math.min(MONDE.hauteur - CONFIG.margeBas, z.y));
            // Arrivé près d'elle, il traîne autour au lieu de passer (il ne garde qu'une part de son pas)
            const vx = x_de(voiture) + LONG / 2;
            if (Math.abs(cx - vx) < LONG) z.x += (z.vitesseActuelle ?? z.vitesse) * MONDE.echelleX * dt * cfg.traine;
        }
    }

    /* Le dessin (sous les monstres), vu de dessus : la carrosserie, le toit, le pare-brise,
       et ce qui manque (portières, roues, pare-chocs). Quand l'alarme sonne, les clignotants
       et les phares s'allument en rythme ; une voiture qui a déjà sonné reste éteinte. */
    function dessiner(ctx, voitures = liste, largeur = MONDE.largeur, t = etat.temps) {
        if (!voitures) return;
        const rect = (x, y, l, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), l, h); };
        for (const v of voitures) {
            const x = x_de(v, largeur), y = v.ligne + 34 - 2 * DEMI, H = 2 * DEMI;       // posée là où sont les pieds
            const [c, f] = COULEURS[v.k % COULEURS.length];
            const manque = { portiere: v.k % 3 === 0, roue: v.k % 2 === 1, parechoc: v.k % 4 === 2 };
            ctx.globalAlpha = 0.3; rect(x + 4, y + 4, LONG, H, '#1a1612'); ctx.globalAlpha = 1;   // l'ombre
            // Les roues (une manque parfois : la voiture penche sur son essieu)
            for (const [rx, ry, k] of [[8, -2, 0], [LONG - 20, -2, 1], [8, H - 3, 2], [LONG - 20, H - 3, 3]]) {
                if (manque.roue && k === 3) { rect(x + rx + 3, y + ry + 1, 6, 3, '#4a4a4a'); continue; }   // le moyeu nu
                rect(x + rx, y + ry, 12, 5, '#1a1a1c');
            }
            rect(x, y, LONG, H, c);                                                  // la carrosserie
            ctx.globalAlpha = 0.35; rect(x, y, LONG, 2, '#ffffff'); ctx.globalAlpha = 1;   // l'arête éclairée
            rect(x, y + H - 2, LONG, 2, f);
            rect(x + 18, y + 4, 32, H - 8, f);                                       // le toit
            rect(x + 14, y + 5, 5, H - 10, '#9ac0d0');                               // pare-brise (vers l'avant, à gauche)
            rect(x + 50, y + 5, 4, H - 10, '#7a9aa8');                               // lunette arrière
            if (manque.portiere) { rect(x + 22, y + H - 4, 22, 4, '#2a2420'); rect(x + 24, y + H - 6, 8, 2, '#6a4a3a'); }   // portière arrachée : on voit le siège
            if (manque.parechoc) rect(x - 2, y + 4, 2, H - 8, '#5a5a5e'); else rect(x - 3, y + 3, 3, H - 6, '#b8b8c0');
            rect(x + LONG, y + 3, 2, H - 6, manque.parechoc ? '#5a5a5e' : '#b8b8c0');
            // Phares et clignotants : ils clignotent pendant l'alarme
            const allume = v.alarme > 0 && Math.floor(t * 6) % 2 === 0;
            rect(x - 1, y + 3, 2, 4, allume ? '#fff6c0' : '#d8d8c8'); rect(x - 1, y + H - 7, 2, 4, allume ? '#fff6c0' : '#d8d8c8');
            rect(x + LONG - 1, y + 3, 2, 3, allume ? '#ffa020' : '#a04020'); rect(x + LONG - 1, y + H - 6, 2, 3, allume ? '#ffa020' : '#a04020');
            if (allume) {
                ctx.globalAlpha = 0.25;
                ctx.beginPath(); ctx.ellipse(x + LONG / 2, y + H / 2, LONG * 0.75, H * 1.1, 0, 0, Math.PI * 2); ctx.fillStyle = '#ffb030'; ctx.fill();
                ctx.globalAlpha = 1;
            }
        }
    }

    // Après le déplacement des monstres, à chaque image (zombie.js)
    EXTENSIONS.push({ reset() {}, maj, dessiner() {} });

    return { demarrer, arreter, actif, silence, touche, souffle, dessiner, restantes, diva, LONG };
})();

/* La règle de la mission (campagne.js, REGLES_MISSION : une mission avec un champ « voitures ») :
   quand une alarme se déclenche, Mira le commente ; l'objectif affiché compte les voitures. */
REGLES_MISSION.voitures = (() => {
    let M = null, alarmes = 0;   // alarmes déjà déclenchées (pour varier ce que dit Mira)
    return {
        demarrer(contexte) {
            M = contexte;
            alarmes = 0;
            const m = M.m;
            Voitures.demarrer({ ...m.voitures[etat.mode], liste: m.voitures.liste }, () => {
                const r = m.voitures.repliques;
                M.dire('mira', r[alarmes % r.length]);
                alarmes++;
                M.hud();
            });
        },
        arreter: () => Voitures.arreter(),
        terminer: () => Voitures.silence(),   // les alarmes se taisent avec la fin de la mission
        suffixe: () => ' · 🚨 ' + Voitures.restantes(),
        dessiner_sol: ctx => Voitures.dessiner(ctx)
    };
})();
