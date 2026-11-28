/* =========================================================================
   LE POURRI ET SON RAMPANT
   Si décomposé que ses jambes tiennent à peine : il tombe au premier tir. Mais
   seules ses jambes lâchent : le buste continue, au ras du sol, en Rampant.
   Lent, mais tout petit à viser. Les deux ne comptent que pour une victime,
   à la mort du Rampant (config.devient, voir toucher_zombie).
   Réglages : CONFIG.pourri, CONFIG.rampant ; sprites : assets/monstres/pourri/ et rampant/.
   ========================================================================= */
let jambesPourries = [];   // les jambes qui restent debout un instant, puis s'effondrent

TYPES_ZOMBIE.pourri = {
    config: CONFIG.pourri,
    images: SPRITES_POURRI.marche,
    comportement: {
        pasDeCadavre: true,   // il ne meurt pas : seules ses jambes tombent (dessinées ici)
        mort(z) {
            // Le buste continue en Rampant, posé là où étaient ses hanches
            const r = creer_zombie('rampant', MONDE.largeur, MONDE.hauteur);
            r.x = z.x + (z.taille - r.taille) / 2;
            r.y = Math.min(z.y + z.taille - r.taille, y_max_rampant(r));
            // (le lotissement : il reprend le muret là où le Pourri en était)
            if (z.mur) r.mur = { ...z.mur, xMax: r.x };
            if (z.mursPasses) r.mursPasses = new Set(z.mursPasses);
            r.vu = true;   // pas de nouvelle fiche ni de conseil : c'est le même monstre
            jambesPourries.push({ x: z.x, y: z.y, taille: z.taille, image: SPRITES_POURRI.marche[z.etape % SPRITES_POURRI.marche.length], age: 0 });
            for (let k = 0; k < 8; k++) {
                eclats.push({ type: 'etincelle', x: z.x + z.taille / 2, y: z.y + z.taille * 0.6, vx: (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 120, age: 0, duree: 0.35, couleur: k % 2 ? '#e8e0c8' : '#6a1a1a' });
            }
        }
    }
};

// Le Rampant est plus bas que les autres : tout en bas de l'écran, il passerait sous la ligne
// de tir la plus basse et plus personne ne pourrait le toucher. On le remonte juste assez pour
// que sa hitbox croise encore les tirs du joueur quand celui-ci est tout en bas.
function y_max_rampant(r) {
    const tirLePlusBas = MONDE.hauteur - CONFIG.margeBas + CONFIG.canon.y + 10;   // bas de la balle (10 px de haut)
    const hautHitbox = TYPES_ZOMBIE.rampant.comportement.hitbox(r).y - r.y;
    return tirLePlusBas - 6 - hautHitbox;                                         // 6 px de recouvrement
}

TYPES_ZOMBIE.rampant = {
    config: CONFIG.rampant,
    images: SPRITES_POURRI.rampant,
    mort: { style: 'face', couleurs: ['#7a8a5a', '#6a1a1a', '#e8e0c8'], particules: 8 },
    comportement: {
        // Au ras du sol : une hitbox basse et plate, sous la ligne d'un zombie debout
        hitbox: z => ({ x: z.x + z.taille * 0.12, y: z.y + z.taille * 0.58, largeur: z.taille * 0.76, hauteur: z.taille * 0.34 })
    }
};

EXTENSIONS.push({
    reset() { jambesPourries = []; },
    maj(dt) {
        for (const j of jambesPourries) j.age += dt;
        jambesPourries = jambesPourries.filter(j => j.age < 1.2);
    },
    // Le bas du sprite (hanches et jambes) tient une fraction de seconde, bascule en arrière et s'efface
    dessiner(ctx) {
        for (const j of jambesPourries) {
            const coupe = 0.6, h = j.taille * (1 - coupe);
            const bascule = Math.min(1, Math.max(0, (j.age - 0.15) / 0.35));
            ctx.save();
            ctx.globalAlpha = j.age < 0.8 ? 1 : 1 - (j.age - 0.8) / 0.4;
            ctx.translate(j.x + j.taille / 2, j.y + j.taille);
            ctx.rotate(bascule * 1.35);
            const src = j.image.naturalHeight || j.image.height || j.taille;
            ctx.drawImage(j.image, 0, src * coupe, src, src * (1 - coupe), -j.taille / 2, -h, j.taille, h);
            ctx.restore();
        }
    }
});
