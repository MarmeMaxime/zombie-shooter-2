/* =========================================================================
   LE RING DE GÉGÉ : les cordes, le public, et ce qui vole au-dessus des boxeurs
   (textes, éclats, étoiles). Partagé par le combat contre Gégé (boxe.js) et la
   boxe à deux (boxe_a_deux.js) ; la salle elle-même : arene_decor.js.
   creer_ring() en prépare un neuf pour chaque combat.
   ========================================================================= */
const RING_SOL = 334;      // la ligne des pieds (unités du monde)
const BOXE_ECH = 2.25;     // les boxeurs, tous à la même échelle (mêmes pixels à l'écran)

function creer_ring() {
    const HAUT = 222, BAS = 350, CORDES = ['#c83030', '#ece6da', '#2a4e9a'];
    let t = 0, ferveur = 0.3, textes = [], eclats = [];

    // Trois rangées de spectateurs derrière le ring (plus grands en se rapprochant), et le premier rang devant, vu de dos
    const gens = [], L = MONDE.largeur, F = SPRITES_BOXE.foule, un = liste => liste[Math.floor(Math.random() * liste.length)];
    [[1.35, 168], [1.5, 184], [1.65, 202]].forEach(([ech, y], rang) => {
        for (let x = -10 + rang * 11; x < L + 20; x += 24 * ech * 0.62 + Math.random() * 6) {
            if (rang === 2 && Math.abs(x - L / 2) < 30) continue;
            gens.push({ x, y, ech, sprite: un(F.gens), phase: Math.random() * 6 });
        }
    });
    for (let x = 10; x < L; x += 46 + Math.random() * 16) gens.push({ x, y: 412, ech: 2.25, sprite: { bas: un(F.dos) }, phase: Math.random() * 6, dos: true });

    function foule(ctx, devant) {
        for (const p of gens) {
            if (Boolean(p.dos) !== devant) continue;
            const saut = Math.max(0, Math.sin(t * (4 + ferveur * 6) + p.phase)) * (1 + ferveur * 4), l = 24 * p.ech;
            const leve = !p.dos && ferveur > 0.45 && Math.sin(t * 3 + p.phase * 2) > 0.1;   // les bras levés quand ça chauffe
            ctx.drawImage(leve ? p.sprite.haut : p.sprite.bas, Math.round(p.x - l / 2), Math.round(p.y - l - saut), Math.round(l), Math.round(l));
        }
    }
    function cordes(ctx, devant) {
        const g = MONDE.largeur / 2 - 270, d = MONDE.largeur / 2 + 270, base = devant ? BAS : HAUT;
        for (const x of [g, d]) {
            ctx.fillStyle = '#1a1a1e'; ctx.fillRect(x - 4, base - 64, 8, 66);
            ctx.fillStyle = devant ? '#c83030' : '#2a4e9a'; ctx.fillRect(x - 5, base - 66, 10, 8);
        }
        CORDES.forEach((couleur, i) => {
            const y = base - 56 + i * 16;
            ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(g, y + 3, d - g, 3);
            ctx.fillStyle = couleur; ctx.fillRect(g, y, d - g, 3);
            if (devant) return;
            ctx.strokeStyle = couleur; ctx.lineWidth = 3;   // celles de côté, en perspective
            for (const [x0, x1] of [[g, g - 14], [d, d + 14]]) {
                ctx.beginPath(); ctx.moveTo(x0, HAUT - 56 + i * 16); ctx.lineTo(x1, BAS - 56 + i * 16); ctx.stroke();
            }
        });
    }

    return {
        texte(s, x, y, couleur = '#ffffff', taille = 14, duree = 0.9) { textes.push({ s, x, y, couleur, taille, age: 0, duree }); },
        eclat(x, y, gros) { eclats.push({ x, y, age: 0, gros }); },
        chauffer(n) { ferveur = Math.min(1, ferveur + n); },   // (1 : le public est debout)
        maj(dt) {
            t += dt;
            ferveur = Math.max(0.25, ferveur - dt * 0.12);
            for (const x of [...textes, ...eclats]) x.age += dt;
            textes = textes.filter(x => x.age < x.duree);
            eclats = eclats.filter(x => x.age < 0.3);
        },
        derriere(ctx) { foule(ctx, false); cordes(ctx, false); },
        devant(ctx) { cordes(ctx, true); foule(ctx, true); },
        dessiner_eclats(ctx) {
            ctx.fillStyle = '#fff6c0';
            for (const e of eclats) {
                const r = (e.gros ? 18 : 11) * (0.5 + e.age / 0.3);
                ctx.globalAlpha = 1 - e.age / 0.3;
                for (let k = 0; k < 8; k++) ctx.fillRect(Math.round(e.x + Math.cos(k * Math.PI / 4) * r) - 2, Math.round(e.y + Math.sin(k * Math.PI / 4) * r) - 2, 4, 4);
            }
            ctx.globalAlpha = 1;
        },
        // Il voit des étoiles
        etoiles(ctx, cx, cy) {
            for (let k = 0; k < 4; k++) {
                const a = t * 5 + k * Math.PI / 2, x = Math.round(cx + Math.cos(a) * 22), y = Math.round(cy + Math.sin(a) * 6);
                ctx.fillStyle = k % 2 ? '#ffd060' : '#ffffff';
                ctx.fillRect(x - 1, y - 3, 2, 6); ctx.fillRect(x - 3, y - 1, 6, 2);
            }
        },
        // Les textes, qui montent
        dessiner_textes(ctx) {
            for (const x of textes) {
                ctx.globalAlpha = Math.min(1, (x.duree - x.age) / 0.25);
                texte_cerne(ctx, x.s, x.x, x.y - x.age * 30, x.taille, 4, x.couleur);
            }
            ctx.globalAlpha = 1;
        }
    };
}

function texte_cerne(ctx, s, x, y, taille, trait, couleur, cote = 'center') {
    ctx.font = `bold ${taille}px monospace`; ctx.textAlign = cote;
    ctx.lineWidth = trait; ctx.strokeStyle = '#000'; ctx.strokeText(s, x, y);
    ctx.fillStyle = couleur; ctx.fillText(s, x, y);
}
// La vie d'un boxeur, en haut : à droite, elle se vide vers le bord
function jauge_boxeur(ctx, x, l, part, couleur, nom, droite) {
    const y = 124, x0 = droite ? x + l * (1 - part) : x;   // (sous la banderole, loin de la barre du haut)
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - 2, y - 2, l + 4, 14);
    ctx.fillStyle = '#3a1010'; ctx.fillRect(x, y, l, 10);
    ctx.fillStyle = couleur; ctx.fillRect(x0, y, l * part, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x0, y, l * part, 2);
    texte_cerne(ctx, nom, droite ? x + l : x, y - 6, 12, 3, '#ffffff', droite ? 'right' : 'left');
}
