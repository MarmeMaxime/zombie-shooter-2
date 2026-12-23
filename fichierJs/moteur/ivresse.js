/* =========================================================================
   L'IVRESSE (la commande « ivre » de la console, et le café bizarre), à trois niveaux :
   - l'image penche, et le terrain ondule : un monstre au loin n'est plus en face
     de là où on le voit, il faut deviner sa ligne ;
   - le perso glisse : il met du temps à partir comme à s'arrêter (mais il ne bouge jamais tout seul).
   Rien ne clignote, les mouvements restent lents, et pas de vue double : elle donnait la nausée. Les monstres et leurs
   contacts, eux, ne changent pas : seule l'image ment.
   Réglages, un par niveau : NIVEAUX.
   ========================================================================= */
const Ivresse = (() => {
    const NIVEAUX = [
        null,
        // angle (degrés), vague (hauteur des ondulations, en unités du monde), cote (la même chose, de gauche à droite), serre (plus grand : plus d'ondulations),
        // reflexe (plus petit : plus lent à réagir, donc plus de glissade)
        { angle: 3, vague: 8, cote: 5, serre: 7, reflexe: 9 },
        { angle: 6, vague: 18, cote: 11, serre: 7, reflexe: 5 },
        { angle: 6, vague: 37, cote: 24, serre: 11, reflexe: 7 }
    ];
    const BANDES = 256;    // l'image ondule par bandes, verticales puis horizontales
    const max = NIVEAUX.length - 1;
    let niveau = 0;   // celui de la console ; sous café, c'est toujours le plus fort
    let copie = null, ondulee = null;   // l'image de la partie, et celle qui ondule (on passe de l'une à l'autre)

    function regler(n) { niveau = n; for (const j of joueurs) j.elan = 0; }

    const force = () => (etat.sousCafe ? max : niveau);

    // Deux balancements mélangés, entre -1 et 1 : on ne prévoit pas le prochain
    const balancer = (t, a, b) => (Math.sin(t * a) + Math.sin(t * b + 2)) / 2;

    // Le décalage du terrain en x (de haut en bas), ou en y (de gauche à droite) : trois vagues qui avancent chacune à sa vitesse, dont une en sens inverse.
    // Elles se gonflent ou s'annulent selon l'endroit et le moment : la forme ne se répète pas
    const onde = (x, t) => (Math.sin(x - t * 0.8) + Math.sin(x * 0.55 + t * 0.47 + 2) + 0.6 * Math.sin(x * 1.63 - t * 1.23 + 4))
        * (0.75 + 0.25 * Math.sin(x * 0.31 - t * 0.29)) / 1.7;

    // Où va vraiment le perso (de -1, en haut, à 1, en bas) quand on lui demande d'aller vers « voulue »
    function direction(voulue, dt) {
        const n = NIVEAUX[force()];
        if (!n) return voulue;
        joueur.elan += (voulue - joueur.elan) * Math.min(1, dt * n.reflexe);
        if (!voulue && Math.abs(joueur.elan) < 0.02) joueur.elan = 0;   // arrêté pour de bon
        return joueur.elan;
    }

    function toile(ancienne, l, h) {
        if (ancienne && ancienne.width === l && ancienne.height === h) return ancienne;
        const c = document.createElement('canvas');
        c.width = l;
        c.height = h;
        return c;
    }

    // Refait l'image de la partie, une fois tout dessiné (main.js)
    function dessiner(ctx) {
        const n = NIVEAUX[force()];
        if (!n) return;
        const L = canvas.width, H = canvas.height, t = performance.now() / 1000;
        copie = toile(copie, L, H);
        ondulee = toile(ondulee, L, H);
        copie.getContext('2d').drawImage(canvas, 0, 0);

        const g = ondulee.getContext('2d');
        for (let k = 0; k < BANDES; k++) {
            const x = Math.floor(k * L / BANDES), l = Math.floor((k + 1) * L / BANDES) - x;
            const dy = n.vague * MONDE.echelle * onde(k / BANDES * n.serre, t);
            // Ce que l'ondulation découvre, en haut ou en bas : le bord de l'image, étiré
            g.drawImage(copie, x, dy > 0 ? 0 : H - 1, l, 1, x, dy > 0 ? 0 : H + dy - 1, l, Math.abs(dy) + 2);
            g.drawImage(copie, x, 0, l, H, x, dy, l, H);
        }
        // Puis de gauche à droite, de la même façon (le temps décalé : les deux ne bougent pas ensemble)
        const c = copie.getContext('2d');
        for (let k = 0; k < BANDES; k++) {
            const y = Math.floor(k * H / BANDES), h = Math.floor((k + 1) * H / BANDES) - y;
            const dx = n.cote * MONDE.echelle * onde(k / BANDES * n.serre * 0.7, t * 0.9 + 50);
            c.drawImage(ondulee, dx > 0 ? 0 : L - 1, y, 1, h, dx > 0 ? 0 : L + dx - 1, y, Math.abs(dx) + 2, h);
            c.drawImage(ondulee, 0, y, L, h, dx, y, L, h);
        }

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.imageSmoothingEnabled = true;
        // L'image droite reste dessous (dans les coins), et on tourne autour d'un point proche du perso : il ne sort pas de l'écran
        ctx.translate(L * 0.3, H / 2);
        ctx.rotate(n.angle * Math.PI / 180 * balancer(t, 0.7, 1.13));
        ctx.drawImage(copie, -L * 0.3, -H / 2);
        ctx.restore();
    }

    return { regler, direction, dessiner, niveau: () => niveau, max };
})();
