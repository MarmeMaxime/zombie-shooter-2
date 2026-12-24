/* =========================================================================
   DEUX SUR LE MÊME ÉCRAN : ce qu'ont en commun le mode à deux (duo.js) et la boxe
   (boxe_a_deux.js) : leurs touches (TOUCHES, options.js), la souris, qui y sert de
   deuxième clavier, et l'écran de fin des face-à-face.
   Un mode s'en sert en répondant à du_mode('touches') : son jeu de touches ; à
   du_mode('geste', joueur, action, appui) : ce que fait une touche ; et à
   du_mode('deux') : la souris est à quelqu'un, elle ne doit plus sortir de l'écran.
   ========================================================================= */
const COULEURS_JOUEURS = ['#ffd23c', '#5ac8ff'];
const ORATEURS_PERSOS = { soldat: 'soldat', brute: 'brutus', grenadier: 'mira', lassie: 'lassie', gege: 'gorille' };   // (tutoriel.js : sa tête, son nom)
// Son numéro, sur un carré à sa couleur
function numero_joueur(ctx, i, x, y, taille) {
    ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, taille + 2, taille + 2);
    ctx.fillStyle = COULEURS_JOUEURS[i]; ctx.fillRect(x, y, taille, taille);
    ctx.font = `bold ${taille - 2}px monospace`; ctx.textAlign = 'center';
    ctx.fillStyle = '#1a1208'; ctx.fillText(String(i + 1), x + taille / 2, y + taille * 0.82);
}
const manette_branchee = () => [...(navigator.getGamepads?.() || [])].some(g => g && g.connected);

const ADeux = (() => {
    const TENUES = ['haut', 'bas', 'garde'];   // celles qu'on garde enfoncées
    const tenues = new Set();                  // les touches enfoncées, même pendant la pause : à deux, le clavier n'en répète qu'une
    const boite = $('game-container');

    /* ---------- Les touches et la souris ---------- */
    // 'tir2' : [1, 'tir']
    const lire = action => [Number(action.slice(-1)) - 1, action.slice(0, -1)];
    // Passe avant tous les autres raccourcis : en pleine partie, seule la pause leur reste
    function recevoir(e, code, appui) {
        const touches = etat.enCours && du_mode('touches');
        if (!touches) return;
        const action = touches.action(code), souris = code.startsWith('Souris');
        if (souris && e.target.closest?.('#lecon-boxe button')) return;   // (l'entraînement de boxe a des boutons autour du ring)
        // Cmd (Mac) : un raccourci du navigateur, et on ne saura pas quand les touches tenues se relèvent
        if (e.metaKey && !souris) { if (appui) lacher(touches); return; }
        if (action) { if (appui) tenues.add(code); else tenues.delete(code); }
        if (!partie_en_cours()) return;
        if (action || (souris && du_mode('deux'))) e.preventDefault();
        else if (souris || Touches.action(code) === 'pause' || code === 'KeyP') return;   // (P : toujours la pause, main.js)
        e.stopImmediatePropagation();
        if (souris && appui) prendre_souris();   // (le navigateur l'avait refusée, ou reprise)
        if (e.repeat) return;
        if (action) du_mode('geste', ...lire(action), appui);
        else if (appui) du_mode('autre_touche', code);
    }
    function lacher(touches) {
        for (const code of tenues) {
            if (code.startsWith('Souris')) continue;
            tenues.delete(code);
            if (touches.action(code)) du_mode('geste', ...lire(touches.action(code)), false);
        }
    }
    // La partie repart : celui qui tenait une flèche continue de bouger
    function reprendre() {
        const touches = du_mode('touches');
        if (!touches) return;
        prendre_souris();
        for (const code of tenues) {
            const action = touches.action(code), [joueur, nom] = action ? lire(action) : [];
            if (TENUES.includes(nom)) du_mode('geste', joueur, nom, true);
        }
    }
    window.addEventListener('keydown', e => recevoir(e, e.code || '', true), true);
    window.addEventListener('keyup', e => recevoir(e, e.code || '', false), true);
    window.addEventListener('mousedown', e => recevoir(e, code_souris(e), true), true);
    window.addEventListener('mouseup', e => recevoir(e, code_souris(e), false), true);
    window.addEventListener('blur', () => tenues.clear());
    // Ni menu du clic droit, ni bouton pressé par un tir
    for (const quoi of ['contextmenu', 'click', 'auxclick']) window.addEventListener(quoi, e => {
        if (etat.enCours && du_mode('touches') && (quoi === 'contextmenu' || (partie_en_cours() && du_mode('deux')))) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);

    /* ---------- La souris reste dans le jeu ----------
       Le navigateur peut refuser : elle est alors seulement cachée (styles.css). Échap la libère
       sans prévenir le jeu : on s'en aperçoit, et la pause s'ouvre. */
    let pauseSouris = 0;
    function prendre_souris() {
        if (!du_mode('deux') || document.pointerLockElement === canvas || !canvas.requestPointerLock) return;
        try { canvas.requestPointerLock()?.catch?.(() => {}); } catch { /* tant pis */ }
    }
    function rendre_souris() { if (document.pointerLockElement) document.exitPointerLock(); }
    document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement || !partie_en_cours() || !du_mode('deux')) return;   // (déjà figée : c'est le jeu qui l'a rendue)
        pauseSouris = performance.now();
        ouvrir_pause();
    });
    // Certains navigateurs envoient aussi la touche Échap : elle refermerait la pause aussitôt
    const vient_de_sortir = () => performance.now() - pauseSouris < 300;

    // Un écran s'ouvre pendant qu'on clique encore pour tirer : ses boutons attendent un peu
    const attentes = new Map();
    function attendre(ecran, ms) {
        ecran.inert = true;
        clearTimeout(attentes.get(ecran));
        attentes.set(ecran, setTimeout(() => { ecran.inert = false; }, ms));
    }

    // Au début et à la fin d'une partie (main.js)
    function installer() {
        tenues.clear();
        boite.dataset.mode = etat.variante;       // (la barre du haut : styles.css)
        $('temps').classList.remove('presse');    // (les dix dernières secondes d'un duel)
        boite.classList.toggle('a-deux', Boolean(du_mode('deux')));
        prendre_souris();
    }
    function ranger() { boite.classList.remove('a-deux'); rendre_souris(); }

    /* ---------- L'écran de fin d'un face-à-face ----------
       { titre, vainqueur (0, 1, ou -1), sous, cotes : [un élément par joueur], manches : [texte, a, b] },
       et si on veut { bilan : { texte, or, ceinture }, à la place des manches, suite : le bouton pour continuer } */
    const compte = (texte, a, b) => el('p', 'fin-manches', texte + ' ', ...[a, ' - ', b].map((n, k) => {
        const s = el('strong', '', String(n));
        if (k !== 1) s.style.color = COULEURS_JOUEURS[k / 2];
        return s;
    }));
    function fin({ titre, vainqueur, sous, cotes, manches, bilan, suite }) {
        const carte = document.querySelector('#game-over-overlay .mission-card');
        carte.classList.add('fin-deux');
        carte.style.setProperty('--gagnant', COULEURS_JOUEURS[vainqueur] || '#888');
        carte.querySelector('h2').textContent = titre;
        cotes.forEach((c, i) => {
            c.classList.add('fin-cote');
            c.style.setProperty('--sa-couleur', COULEURS_JOUEURS[i]);
            c.classList.toggle('gagne', i === vainqueur);
        });
        $('fin-deux').replaceChildren(sous, el('div', 'fin-cotes', ...cotes), bilan ? el('p', 'fin-manches' + (bilan.or ? ' or' : ''), bilan.texte) : compte(...manches));
        if (bilan?.ceinture) $('fin-deux').append(Championnat.image(bilan.ceinture, 110));
        $('btn-retry').firstChild.textContent = (suite || T('REVANCHE')) + ' ';
    }
    // La tête d'un perso ; skin : la tenue qu'il porte ici, si ce n'est pas celle du vestiaire
    function tete(id, taille, skin) {
        const c = el('canvas', 'tete-joueur');
        c.width = c.height = 22;
        c.style.width = c.style.height = taille + 'px';
        c.title = BoxeADeux.nom_boxeur(id);
        const image = CONFIG.personnages[id] && skin !== undefined ? Loot.sprites_skin(id, skin).arret : undefined;
        const dessiner = () => Instructeur.visage(c, false, ORATEURS_PERSOS[id] || id, image);
        dessiner();
        if (image && !image.complete) image.addEventListener('load', dessiner, { once: true });   // (une tenue qu'on n'avait pas encore vue)
        return c;
    }

    return { installer, ranger, reprendre, rendre_souris, vient_de_sortir, attendre, fin, tete };
})();
