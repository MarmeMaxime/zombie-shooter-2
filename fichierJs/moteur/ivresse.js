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
        // angle (degrés), vague (hauteur des ondulations, en unités du monde),
        // reflexe (plus petit : plus lent à réagir, donc plus de glissade)
        { angle: 3, vague: 8, reflexe: 9 },
        { angle: 6, vague: 18, reflexe: 5 },
        { angle: 6, vague: 25, reflexe: 3.8 }
    ];
    const BANDES = 64;     // l'image ondule par bandes verticales
    const max = NIVEAUX.length - 1;
    let niveau = 0, elan = 0;   // niveau : celui de la console ; sous café, c'est toujours le plus fort
    let copie = null, ondulee = null;   // l'image de la partie, puis la même qui ondule

    function regler(n) { niveau = n; elan = 0; }

    const force = () => (etat.sousCafe ? max : niveau);

    // Deux balancements mélangés, entre -1 et 1 : on ne prévoit pas le prochain
    const balancer = (t, a, b) => (Math.sin(t * a) + Math.sin(t * b + 2)) / 2;

    // Où va vraiment le perso (de -1, en haut, à 1, en bas) quand on lui demande d'aller vers « voulue »
    function direction(voulue, dt) {
        const n = NIVEAUX[force()];
        if (!n) return voulue;
        elan += (voulue - elan) * Math.min(1, dt * n.reflexe);
        if (!voulue && Math.abs(elan) < 0.02) elan = 0;   // arrêté pour de bon
        return elan;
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
        g.drawImage(copie, 0, 0);   // (ce que les ondulations découvrent en haut et en bas)
        for (let k = 0; k < BANDES; k++) {
            const x = Math.floor(k * L / BANDES), l = Math.floor((k + 1) * L / BANDES) - x;
            const dy = n.vague * MONDE.echelle * balancer(k / BANDES * 7 - t * 0.8, 1, 0.55);
            g.drawImage(copie, x, 0, l, H, x, dy, l, H);
        }

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.imageSmoothingEnabled = true;
        // L'image droite reste dessous (dans les coins), et on tourne autour d'un point proche du perso : il ne sort pas de l'écran
        ctx.translate(L * 0.3, H / 2);
        ctx.rotate(n.angle * Math.PI / 180 * balancer(t, 0.7, 1.13));
        ctx.drawImage(ondulee, -L * 0.3, -H / 2);
        ctx.restore();
    }

    return { regler, direction, dessiner, niveau: () => niveau, max };
})();
