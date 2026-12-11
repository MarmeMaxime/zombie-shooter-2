/* =========================================================================
   MURETS (chapitre 3, mission 3 : le lotissement) : les murets de pierre des
   jardins, en travers des lignes.
   - Une grenade qui arrive sur un muret explose contre lui, et le souffle ne
     passe pas de l'autre côté : ceux qui sont derrière sont à l'abri.
   - Chaque explosion proche abîme le muret d'un cran ; au 3e, il s'écroule
     (il n'en reste que des gravats, qui n'arrêtent plus rien).
   - Les monstres qui l'atteignent restent un moment collés derrière, puis
     l'enjambent lentement : pendant qu'ils passent dessus, ils sont à découvert.
     Les chiens sautent par-dessus sans s'arrêter.
   - Le Tapis de bombes tombe du ciel : il passe par-dessus (exploser, p.duCiel).
   La campagne (campagne.js) le démarre avec les réglages de la mission (m.murets).
   Les murets sont en coordonnées de « ligne » : la hauteur où vole une grenade
   (joueur.y + canon.y), soit environ z.y + 30 pour un monstre de la même ligne.
   ========================================================================= */
const Murets = (() => {
    let liste = null, cfg = null, quandTombe = null, eclats = [];
    const EPAIS = 12;                                  // épaisseur d'un muret
    const LIGNE = 30;                                  // de z.y à la hauteur de sa ligne (pour un monstre de 64)
    const ligne_de = z => z.y + z.taille - 34;          // sa ligne, lue à ses pieds (les petits monstres aussi)
    const SAUTEURS = ['chien'];                        // ils passent sans s'arrêter

    function demarrer(reglages, tombe) {
        cfg = reglages;
        quandTombe = tombe;
        eclats = [];
        liste = reglages.liste.map(([fx, a, b]) => ({ fx, a, b, pv: reglages.pv, secousse: 0 }));
    }
    function arreter() { liste = null; cfg = null; eclats = []; }
    const actif = () => Boolean(liste);
    const debout = () => (liste ? liste.filter(m => m.pv > 0) : []);
    const x_de = m => Math.round(m.fx * MONDE.largeur);

    // Une grenade (son trajet de l'image) arrive sur un muret debout : lequel (le plus à gauche)
    function touche(r) {
        if (!liste) return null;
        let mur = null;
        for (const m of debout()) {
            const x = x_de(m);
            if (r.x < x + EPAIS && r.x + r.largeur > x && r.y + r.hauteur > m.a && r.y < m.b && (!mur || x < x_de(mur))) mur = m;
        }
        return mur;
    }

    // Le souffle d'une explosion en (cx, cy) atteint-il ce monstre, ou un muret est-il entre eux ?
    function protege(cx, cy, z) {
        if (!liste || (z.mur && z.mur.phase === 'enjambe')) return false;   // sur le muret : à découvert
        const h = hitbox_zombie(z), zx = h.x + h.largeur / 2, zy = ligne_de(z);
        for (const m of debout()) {
            const mx = x_de(m) + EPAIS / 2;
            if ((mx - cx) * (mx - zx) >= 0) continue;                       // pas entre les deux
            const y = cy + (zy - cy) * (mx - cx) / (zx - cx);               // où la ligne coupe le muret
            if (y >= m.a - 6 && y <= m.b + 6) return true;
        }
        return false;
    }

    // Une explosion (pas du ciel) abîme les murets proches d'un cran chacun
    function souffle(cx, cy, rayon) {
        if (!liste) return;
        for (const m of debout()) {
            const x = x_de(m);
            const dx = Math.max(x - cx, 0, cx - (x + EPAIS)), dy = Math.max(m.a - cy, 0, cy - m.b);
            if (dx * dx + dy * dy > (rayon * 0.6) ** 2) continue;
            m.pv--;
            m.secousse = 0.2;
            for (let k = 0; k < (m.pv > 0 ? 5 : 16); k++) eclats.push({
                x: x + EPAIS / 2, y: m.a + Math.random() * (m.b - m.a) + LIGNE,
                vx: (Math.random() - 0.5) * 140, vy: -40 - Math.random() * 120, age: 0, duree: 0.5 + Math.random() * 0.4,
                couleur: Math.random() < 0.5 ? '#9a948a' : '#6e6a62'
            });
            Son.effet(m.pv > 0 ? 'pierre' : 'eboulement');
            if (m.pv <= 0) {
                for (const z of zombies) if (z.mur && z.mur.m === m) z.mur = null;   // plus rien à enjamber
                if (quandTombe) quandTombe(m);
            }
        }
    }

    /* Après le déplacement des monstres (EXTENSIONS) : ceux qui arrivent sur un muret
       s'arrêtent derrière, puis l'enjambent lentement */
    function maj(dt) {
        if (!liste) return;
        for (const e of eclats) { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 320 * dt; e.age += dt; }
        eclats = eclats.filter(e => e.age < e.duree);
        for (const m of liste) m.secousse = Math.max(0, m.secousse - dt);
        for (const z of zombies) {
            if (SAUTEURS.includes(z.type) || est_boss(z.type)) continue;
            const devant = z.x + z.taille * 0.32;                          // l'avant du corps
            const avant = z.devantAvant;                                   // où il était à l'image d'avant
            z.devantAvant = devant;
            if (z.mur) {
                const m = z.mur.m, x = x_de(m);
                if (z.mur.phase === 'attente') {
                    z.x = Math.max(z.x, x + EPAIS - z.taille * 0.32);      // collé derrière le muret
                    if ((z.mur.t -= dt) <= 0) { z.mur.phase = 'enjambe'; z.mur.xMax = z.x; }
                } else {
                    // Il passe par-dessus : bien plus lentement qu'il ne marche
                    z.mur.xMax -= (z.vitesseActuelle ?? z.vitesse) * cfg.lenteur * MONDE.echelleX * dt;
                    z.x = Math.max(z.x, z.mur.xMax);
                    if (z.x + z.taille * 0.75 < x) { (z.mursPasses ??= new Set()).add(m); z.mur = null; }
                }
                continue;
            }
            const ligne = ligne_de(z);
            for (const m of debout()) {
                const x = x_de(m);
                if (z.mursPasses && z.mursPasses.has(m)) continue;
                if (ligne < m.a || ligne > m.b) continue;
                // Il vient d'arriver contre le muret, par la droite (pas un monstre né dessus ou déjà passé)
                if (avant !== undefined && avant > x + EPAIS - 0.5 && devant <= x + EPAIS) {
                    const [a, b] = cfg.attente;
                    z.mur = { m, phase: 'attente', t: a + Math.random() * (b - a) };
                    z.x = x + EPAIS - z.taille * 0.32;
                    break;
                }
            }
        }
    }

    /* Le dessin (sous les monstres) : le muret de pierres sèches, vu de dessus, avec son
       ombre vers l'est (le soleil se couche à l'ouest) ; fissuré, puis ébréché, puis en gravats */
    function dessiner(ctx, murs = liste, largeur = MONDE.largeur) {
        if (!murs) return;
        const rect = (x, y, l, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), l, h); };
        for (const m of murs) {
            const x = Math.round(m.fx * largeur) + (m.secousse > 0 ? Math.round((Math.random() - 0.5) * 3) : 0);
            const y0 = m.a + 26, y1 = m.b + 40, haut = y1 - y0;        // des pieds du plus haut à ceux du plus bas
            const graine = k => { const s = Math.sin((m.fx * 97 + k) * 12.9898) * 43758.5453; return s - Math.floor(s); };
            if (m.pv <= 0) {
                // Les gravats, éparpillés au pied
                for (let k = 0; k < haut / 4; k++) rect(x - 8 + graine(k) * 28, y0 + graine(k + 50) * haut, 3 + Math.round(graine(k + 9) * 4), 3, graine(k + 3) < 0.5 ? '#8a847a' : '#6e6a62');
                continue;
            }
            ctx.globalAlpha = 0.3;
            rect(x + EPAIS, y0 + 3, 7, haut, '#1e1a14');                 // l'ombre, vers l'est
            ctx.globalAlpha = 1;
            rect(x - 1, y0 - 1, EPAIS + 2, haut + 2, '#3e3a34');           // le contour
            // Les pierres : des blocs de tailles variées, joints sombres
            for (let y = y0, k = 0; y < y1; k++) {
                const h = 6 + Math.round(graine(k) * 5), l = graine(k + 20) < 0.5 ? EPAIS : Math.round(EPAIS / 2);
                const teinte = ['#a8a296', '#9a948a', '#b4aea2', '#8e887e'][Math.floor(graine(k + 40) * 4)];
                rect(x, y, l, Math.min(h, y1 - y) - 1, teinte);
                if (l < EPAIS) rect(x + l, y, EPAIS - l, Math.min(h, y1 - y) - 1, '#9e988c');
                rect(x + 1, y, l - 2, 1, '#c4beb2');                       // l'arête éclairée
                y += h;
            }
            if (graine(77) < 0.6) rect(x + 2, y0 + Math.round(graine(78) * haut * 0.7), 3, 4, '#5c7a3a');   // un peu de mousse
            // Les dégâts : fissures (2), puis des pierres arrachées en haut et des gravats au pied (1)
            if (m.pv <= 2) for (let k = 0; k < 3; k++) {
                const fy = y0 + graine(k + 60) * (haut - 12);
                rect(x + 3, fy, 1, 5, '#2e2a24'); rect(x + 4, fy + 4, 1, 4, '#2e2a24'); rect(x + 5, fy + 7, 1, 3, '#2e2a24');
            }
            if (m.pv <= 1) {
                for (let k = 0; k < 3; k++) rect(x + Math.round(graine(k + 70) * 6), y0 + graine(k + 80) * haut, 6, 6, '#4e4a42');
                for (let k = 0; k < 6; k++) rect(x - 6 + graine(k + 90) * 22, y1 - 6 + graine(k + 95) * 8, 3, 3, '#8a847a');
            }
        }
    }

    // Par-dessus : les éclats de pierre
    function dessiner_eclats(ctx) {
        for (const e of eclats) { ctx.globalAlpha = 1 - e.age / e.duree; ctx.fillStyle = e.couleur; ctx.fillRect(Math.round(e.x), Math.round(e.y), 3, 3); }
        ctx.globalAlpha = 1;
    }

    // Après le déplacement des monstres, à chaque image (zombie.js)
    EXTENSIONS.push({ reset() {}, maj, dessiner() {} });

    return { demarrer, arreter, actif, touche, protege, souffle, dessiner, dessiner_eclats, debout };
})();

/* La règle de la mission (campagne.js, REGLES_MISSION : une mission avec un champ « murets ») :
   quand un muret tombe, Mira le commente ; l'objectif affiché compte ceux qui tiennent. */
REGLES_MISSION.murets = (() => {
    let M = null, murs = 0;   // murets déjà tombés (pour varier ce que dit Mira)
    return {
        demarrer(contexte) {
            M = contexte;
            murs = 0;
            const m = M.m;
            Murets.demarrer({ ...m.murets[etat.mode], liste: m.murets.liste }, () => {
                const r = m.murets.repliques;
                M.dire('mira', r[murs % r.length]);
                murs++;
                M.hud();
            });
        },
        arreter: () => Murets.arreter(),
        suffixe: () => ' · 🧱 ' + Murets.debout().length,
        dessiner_sol: ctx => Murets.dessiner(ctx),
        dessiner_dessus: ctx => Murets.dessiner_eclats(ctx)
    };
})();
