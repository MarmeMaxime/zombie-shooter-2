/* =========================================================================
   L'ESCORTE (chapitre 1, « Convoi ») : un camion à escorter jusqu'au camp.
   Il roule vers la gauche ; les zombies qui l'attrapent s'agrippent à
   l'arrière et l'abîment tant qu'on ne les abat pas. Arrivé au camp, la
   mission est gagnée ; détruit, elle est perdue.
   Réglages de la mission (m.camion) : y (sa voie), pv et duree { normal,
   hardcore }, depart (quand il démarre, en secondes), degats et degatsTank
   (par seconde, par zombie agrippé). Dans m.apparition, versCamion : la part
   des zombies qui le visent.
   Une règle de mission : le moteur (campagne.js) l'appelle quand la mission
   a un champ « camion » (REGLES_MISSION, histoire.js).
   ========================================================================= */
REGLES_MISSION.camion = (() => {
    let M = null, m = null, camion = null, moteurCamion = null, affiche = '';   // affiche : l'état montré dans la barre
    // Camion : sa caisse dans le sprite 128×128 (x 6..122, y 54..120), et l'arrière où les zombies s'agrippent
    const CAISSE = { x: 6, y: 54, l: 116, h: 66 }, ARRIERE = 96;

    function demarrer(contexte) {
        M = contexte;
        m = M.m;
        affiche = '';
        const c = m.camion;
        camion = { x: MONDE.largeur + 30, y: c.y, pv: c.pv[etat.mode], pvMax: c.pv[etat.mode], vitesse: (MONDE.largeur + 170) / c.duree[etat.mode], depart: c.depart, detruit: false };
        moteurCamion = Son.moteur();   // on l'entend arriver avant de le voir
    }

    function couper_moteur(fondu) {
        if (moteurCamion) { moteurCamion.arreter(fondu); moteurCamion = null; }
    }

    function arreter() {
        camion = null;
        couper_moteur();
    }

    // Son état et le chemin parcouru jusqu'au camp, en %
    const etat_camion = () => [Math.max(0, Math.ceil(100 * camion.pv / camion.pvMax)), Math.round(100 * Math.min(1, Math.max(0, (MONDE.largeur + 30 - camion.x) / (MONDE.largeur + 170))))];

    /* Le camion roule vers le camp. Les zombies qui l'attrapent s'agrippent à
       l'arrière et l'abîment tant qu'on ne les abat pas ; ceux qui le visent
       glissent vers sa voie. */
    function maj_camion(dt) {
        if (etat.temps >= camion.depart) camion.x -= camion.vitesse * dt;
        const bx = camion.x + CAISSE.x, by = camion.y + CAISSE.y;
        const voie = camion.y + CAISSE.y + CAISSE.h / 2 - 40;   // y d'un zombie qui marche contre le camion
        for (const z of zombies) {
            if (z.versCamion && !z.surCamion && z.x > camion.x + ARRIERE) z.y += Math.sign(voie - z.y) * Math.min(Math.abs(voie - z.y), 45 * dt);
            const touche = z.x + 16 < bx + CAISSE.l && z.x + 48 > bx && z.y + 20 < by + CAISSE.h && z.y + 60 > by;
            if (touche) z.surCamion = true;
            if (z.surCamion) {
                z.x = camion.x + ARRIERE;                  // agrippé à l'arrière, il suit le camion (sans trembler)
                camion.pv -= (z.type === 'tank' ? m.camion.degatsTank : m.camion.degats) * dt;
            }
        }
        const e = etat_camion().join();
        if (e !== affiche) { affiche = e; M.hud(); }   // (la barre ne change qu'à chaque % : pas à chaque image)
        if (camion.pv <= 0) {
            camion.detruit = true;
            couper_moteur(0.1);
            Son.effet('explosion');
            secouer_ecran(4);
            return M.terminer(false);
        }
        if (camion.x + CAISSE.x + CAISSE.l < 0) {   // arrivé au camp : le moteur se tait
            couper_moteur();
            return M.terminer(true);
        }
    }

    // Un zombie qui apparaît : jamais directement sur le camion ; certains le visent
    function apparu(z, a) {
        // (quand il entre par la droite : on le fait apparaître au-dessus)
        const by = camion.y + CAISSE.y;
        if (z.x < camion.x + CAISSE.x + CAISSE.l + 40 && z.y + 60 > by && z.y + 20 < by + CAISSE.h) z.y = Math.max(CONFIG.margeHaut, by - 70);
        if (z.type === 'tank' || Math.random() < (a.versCamion || 0)) z.versCamion = true;
    }

    function hud() {
        const [pv, n] = etat_camion();
        return T('🚚 {pv} % · ➜ {n} %', { pv, n });
    }

    // Le camion et sa barre de vie (dessinés sous les zombies)
    function dessiner_sol(ctx) {
        if (!camion || camion.detruit) return;
        const x = Math.round(camion.x), y = Math.round(camion.y);
        ctx.drawImage(OBJETS_CAMP.camion, x, y + (Math.floor(etat.temps * 8) % 2));   // le moteur fait vibrer la caisse
        const part = Math.max(0, camion.pv / camion.pvMax);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(x + 30, y + 44, 70, 6);
        ctx.fillStyle = part > 0.5 ? '#4ad060' : part > 0.25 ? '#e8c24a' : '#e83a3a';
        ctx.fillRect(x + 31, y + 45, Math.round(68 * part), 4);
    }

    return {
        demarrer, arreter, apparu, hud, dessiner_sol,
        maj: maj_camion,
        tue: () => true,   // l'objectif, c'est le camion : les zombies abattus ne comptent pas
        resume: () => T('Escorter le camion jusqu\'au camp'),
        texte_echec: () => (etat.vies > 0 ? T('Le camion n\'est jamais arrivé. Le labo attendra ses échantillons. Le Sergent, son café.') : null)
    };
})();
