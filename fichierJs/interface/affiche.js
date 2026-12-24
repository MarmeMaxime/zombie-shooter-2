/* =========================================================================
   LA VIEILLE AFFICHE, au mur de l'écran de boxe (ecran_a_deux.js) : pour qui a tout gagné sur
   le ring, et pour personne d'autre. Rien dans le jeu ne l'annonce : que ça reste ainsi.
   ========================================================================= */
const Affiche = (() => {
    const L = 300, H = 400, TOUS = ['diplome_ring', 'du_vent', 'bluffeur', 'service_apres_vente', 'ceinture', 'insubordination'];
    const permise = () => BoxeADeux.possible() && TOUS.every(id => Sauvegarde.donnees.succes.includes(id));
    // Des rectangles : x, y, largeur, hauteur, couleur
    const GANT = '3,0,10,1,2a0c0c 2,1,12,10,2a0c0c 0,5,3,6,2a0c0c 4,11,8,7,2a0c0c 3,1,10,9,a8281f 1,6,3,4,a8281f 4,2,4,2,d8584a 3,9,10,1,7a1a16 5,12,6,5,efe3c6 5,14,6,1,a8281f'
        .split(' ').map(r => r.split(','));
    const SENS = [0, 0, 2, 2, 3, 1, 3, 1];   // où frappe chaque gant, en quarts de tour

    // Les bords déchirés, et un coin parti
    function papier() {
        const p = new Path2D();
        p.moveTo(4, 3);
        for (let k = 1; k < 20; k++) p.lineTo(k * L / 20, 2 + 5 * brin(k * 3.3));
        p.lineTo(L - 4, 4);
        for (let k = 1; k < 24; k++) p.lineTo(L - 2 - 6 * brin(k * 4.7), k * 344 / 24);
        for (const [x, y] of [[8, 346], [24, 352], [30, 368], [46, 374], [52, 392]]) p.lineTo(L - x, y);
        for (let k = 16; k > 0; k--) p.lineTo(k * L / 20, H - 3 - 8 * brin(k * 2.9));
        p.lineTo(4, H - 5);
        for (let k = 23; k > 0; k--) p.lineTo(2 + 6 * brin(k * 6.1), k * H / 24);
        p.closePath();
        return p;
    }
    // Un gant qui frappe par là, avec le vent du coup derrière lui
    function gant(g, x, y, quart) {
        g.save();
        g.translate(x, y); g.rotate(quart * Math.PI / 2); g.scale(2, 2);
        for (const [a, b, l, h, c] of GANT) { g.fillStyle = '#' + c; g.fillRect(a - 8, b - 13, +l, +h); }
        g.fillStyle = '#6a4420';
        g.fillRect(-4.5, 6.5, 1.4, 3); g.fillRect(-0.7, 6.5, 1.4, 5); g.fillRect(3.1, 6.5, 1.4, 3);
        g.restore();
    }
    // Un texte centré, coupé en lignes s'il dépasse cette largeur
    function ecrire(g, texte, y, taille, couleur, large = L, interligne = 0) {
        g.font = `bold ${taille}px monospace`; g.textAlign = 'center'; g.fillStyle = couleur;
        let ligne = '';
        for (const mot of T(texte).split(' ')) {
            const suite = ligne ? ligne + ' ' + mot : mot;
            if (ligne && g.measureText(suite).width > large) { g.fillText(ligne, L / 2, y); y += interligne; ligne = mot; } else ligne = suite;
        }
        g.fillText(ligne, L / 2, y, L - 30);
    }
    function dessiner(c, l) {
        const g = c.getContext('2d'), p = papier(), ech = l / L;
        c.width = l + 8 * ech; c.height = (H + 8) * ech;
        g.scale(ech, ech);
        g.translate(5, 6); g.fillStyle = 'rgba(0, 0, 0, 0.45)'; g.fill(p); g.translate(-5, -6);
        g.fillStyle = '#d6c08e'; g.fill(p);
        g.save();
        g.clip(p);
        for (let k = 0; k < 90; k++) {
            const t = 3 + 9 * brin(k * 1.7);
            g.fillStyle = k % 3 === 0 ? 'rgba(106, 74, 32, 0.1)' : 'rgba(244, 230, 188, 0.1)';
            g.fillRect(Math.round(brin(k) * L), Math.round(brin(k + 0.4) * H), t, t * 0.6);
        }
        g.fillStyle = 'rgba(90, 58, 20, 0.16)'; ovale(g, 246, 330, 46, 38); ovale(g, 30, 60, 40, 30);
        g.fillStyle = 'rgba(74, 48, 16, 0.3)'; g.fillRect(0, 199, L, 1.5); g.fillRect(149, 0, 1.5, H);   // les plis
        g.fillStyle = 'rgba(255, 244, 208, 0.35)'; g.fillRect(0, 201, L, 1.5); g.fillRect(151, 0, 1.5, H);
        g.restore();
        for (const [x, y] of [[22, 16], [L - 24, 14]]) { g.fillStyle = '#3a3a40'; ovale(g, x, y, 4.5, 4.5); g.fillStyle = '#a8a8b0'; ovale(g, x - 1, y - 1, 2, 2); }

        ecrire(g, 'LA MÉTHODE DU CHAMPION', 52, 27, '#8a1c16', 236, 30);
        g.fillStyle = '#4a2c14'; g.fillRect(36, 96, L - 72, 3); g.fillRect(36, 101, L - 72, 1);
        SENS.forEach((s, i) => gant(g, 54 + i % 4 * 64, i < 4 ? 142 : 210, s));
        ecrire(g, 'B. A.', 300, 50, '#2a1a10');
        g.globalAlpha = 0.6; ecrire(g, 'Entrée des artistes', 336, 17, '#4a2c14'); g.globalAlpha = 1;
        for (let k = 0; k < 34; k++) {   // à moitié effacé
            g.fillStyle = k % 2 ? '#cdb684' : '#d6c08e';
            g.fillRect(34 + brin(k * 2.3) * 226, 323 + brin(k * 5.1) * 14, 3 + 13 * brin(k * 0.9), 1.6);
        }
        g.translate(L, 0); g.scale(-1, 1);   // écrit à l'envers, comme dans un miroir
        ecrire(g, 'Marche aussi pour les morts.', 367, 10.5, '#5a3a1c');
    }

    /* ---------- Petite, de travers sur le mur ; un clic la rapproche ---------- */
    const petite = el('button', 'hidden', el('canvas')), grande = el('div', 'ecran hidden', el('canvas'));
    petite.id = 'affiche-ring';
    grande.id = 'affiche-overlay';
    const fermer = el('button', '', T('RETOUR'));
    fermer.id = 'btn-close-affiche';
    fermer.addEventListener('click', () => { Son.bouton(); grande.classList.add('hidden'); });
    grande.append(fermer);
    petite.addEventListener('click', () => {
        Son.bouton();
        dessiner(grande.querySelector('canvas'), 900);
        grande.classList.remove('hidden');
        fermer.focus();
    });
    $('deux-overlay').append(petite);
    $('deux-overlay').after(grande);

    // À côté de la carte s'il y a la place, sinon dans son coin. visible : l'écran de boxe est ouvert
    function accrocher(visible) {
        petite.classList.toggle('hidden', !visible || !permise());
        if (petite.classList.contains('hidden')) return;
        dessiner(petite.querySelector('canvas'), 240);
        const mur = $('deux-overlay').getBoundingClientRect(), carte = $('deux-overlay').querySelector('.mission-card').getBoundingClientRect();
        const ui = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1, marge = carte.left - mur.left, large = Math.min(78 * ui, marge - 16);
        const dedans = large < 44, l = dedans ? 32 * ui : large;
        Object.assign(petite.style, { width: l + 'px', left: (dedans ? marge + carte.width - l - 14 * ui : (marge - l) / 2) + 'px', top: (dedans ? carte.top - mur.top + 8 * ui : 70 * ui) + 'px' });
    }
    window.addEventListener('resize', () => { if (!petite.classList.contains('hidden')) accrocher(true); });
    return { permise, accrocher };
})();
