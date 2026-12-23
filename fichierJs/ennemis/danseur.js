/* =========================================================================
   LE DANSEUR (seulement quand le disco tourne : le café bizarre, ou la console)
   Il traverse le terrain en moonwalk : il regarde derrière lui et glisse vers le
   camp. De temps en temps, il tourne sur lui-même et prend la pose, la main au
   chapeau ; les zombies autour de lui dansent alors sur place au lieu d'avancer.
   Quand il tombe, son chapeau reste par terre.
   Réglages : CONFIG.danseur ; sprites : assets/monstres/danseur/ (tirés du Zombie,
   outils/sprites/zombies_derives.js).
   ========================================================================= */
let chapeaux = [];   // { x, y, sol, vy, age } : les chapeaux tombés

TYPES_ZOMBIE.danseur = {
    config: CONFIG.danseur,
    images: SPRITES_DANSEUR.marche,
    mort: { style: 'dos', images: SPRITES_DANSEUR.chute },
    comportement: {
        creer(z) {
            z.danseur = { etat: 'glisse', t: CONFIG.danseur.glisse * 0.6 };   // etat : glisse, tour, pose ; t : ce qu'il en reste
            Son.effet('danseur');
        },
        maj(z, dt) {
            const d = z.danseur, cfg = CONFIG.danseur;
            d.t -= dt;
            // Pour son numéro, il attend d'être à portée de tous les fusils (celui de Brutus tire court)
            if (d.t <= 0 && (d.etat !== 'glisse' || z.x < MONDE.largeur * 0.55)) {
                d.etat = { glisse: 'tour', tour: 'pose', pose: 'glisse' }[d.etat];
                d.t = cfg[d.etat];
                if (d.etat === 'pose') Son.effet('pose');
            }
            if (d.etat !== 'pose') return;
            for (const x of zombies) {
                if (x === z || est_boss(x.type) || x.surCamion || sous_terre(x)) continue;
                if (Math.hypot(x.x - z.x, x.y - z.y) > cfg.rayon) continue;
                x.danse = 0.1;
                x.x += (x.vitesseActuelle || 0) * MONDE.echelleX * dt;   // il danse sur place
            }
        },
        vitesse: z => (z.danseur.etat === 'glisse' ? z.vitesse : 0),
        images: z => (z.danseur.etat === 'pose' ? SPRITES_DANSEUR.pose : SPRITES_DANSEUR.marche),
        mort(z) { chapeaux.push({ x: z.x + z.taille * 0.35, y: z.y, sol: z.y + z.taille - 10, vy: -170, age: 0 }); },
        dessiner(ctx, z) {
            const imgs = images_zombie(z), { etat: e, t } = z.danseur;
            const tour = e === 'tour' ? Math.cos((1 - t / CONFIG.danseur.tour) * Math.PI * 4) : 1;   // deux tours
            ctx.save();
            ctx.translate(z.x + z.taille / 2, z.y);
            ctx.scale(tour, 1);
            ctx.drawImage(imgs[z.etape % imgs.length], -z.taille / 2, 0, z.taille, z.taille);
            ctx.restore();
        }
    }
};

EXTENSIONS.push((() => {
    let attente = 0;   // secondes avant le prochain
    return {
        reset() { chapeaux = []; attente = CONFIG.danseur.premier; },
        maj(dt) {
            for (const z of zombies) if (z.danse > 0) z.danse -= dt;
            for (const c of chapeaux) {
                c.age += dt;
                if (c.y >= c.sol) continue;
                c.vy += 420 * dt;
                c.y = Math.min(c.sol, c.y + c.vy * dt);
            }
            chapeaux = chapeaux.filter(c => c.age < CONFIG.danseur.chapeau);
            // Il ne vient que si ça danse (pas pour la règle bizarre, rien que des lumières), et jamais pendant un boss
            if (!(etat.sousCafe || Disco.niveau()) || etat.tuto || boss || du_mode('finale') || (attente -= dt) > 0) return;
            attente = CONFIG.danseur.attente * (0.8 + Math.random() * 0.4);
            if (!zombies.some(z => z.type === 'danseur')) creer_zombie('danseur', MONDE.largeur, MONDE.hauteur);
        },
        dessiner(ctx) {
            ctx.save();
            for (const c of chapeaux) {
                ctx.globalAlpha = Math.min(1, CONFIG.danseur.chapeau - c.age);
                ctx.drawImage(SPRITES_DANSEUR.chapeau[0], c.x, c.y, 24, 12);
            }
            // Des notes au-dessus de ceux qui dansent
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffe14d';
            for (const z of zombies) if (z.danse > 0) {
                const p = (etat.temps * 1.4 + z.x * 0.01) % 1;
                ctx.globalAlpha = 1 - p;
                ctx.fillText('♪', z.x + z.taille / 2 + Math.sin(p * 6) * 6, z.y - p * 18);
            }
            ctx.restore();
        }
    };
})());
