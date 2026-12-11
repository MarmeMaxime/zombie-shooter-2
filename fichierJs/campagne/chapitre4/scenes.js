/* =========================================================================
   LES SCÈNES DU CHAPITRE 4 (Lassie) :
   - « centrale » : devant le portail de la centrale (la sortie de « Le Courant »).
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
        const xG = Math.round(L * 0.62);   // le grillage de la centrale
        c.drawImage(decor_ligne(L, 400), 0, 0);
        c.drawImage(decor_centrale(400), xG - CENTRALE.grillage, 0);
        animer_centrale(c, xG - CENTRALE.grillage, t);
        const ombre = (x, y) => { c.fillStyle = 'rgba(26, 24, 20, 0.3)'; c.fillRect(x + 18, y + 60, 30, 4); };
        const perso_ = (perso, img, x, y, versGauche) => {
            ombre(x, y);
            c.save();
            const filtre = Loot.filtre(perso, t);
            if (filtre) c.filter = filtre;
            c.translate(versGauche ? x + 64 : x, y);
            if (versGauche) c.scale(-1, 1);
            c.drawImage(img, 0, 0, 64, 64);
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
            perso_('lassie', a < 1 ? sp.marche[Math.floor(t * 8) % sp.marche.length] : sp.arret, x, 200 - saute('lassie'), true);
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
})();
