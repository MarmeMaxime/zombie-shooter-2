/* =========================================================================
   L'ÉCRAN DU RELAIS (la partie : relais.js)
   Une carte par perso débloqué, dans l'ordre où ils joueront : les flèches les
   changent de place. En dessous, le meilleur temps d'une équipe de cette taille.
   ========================================================================= */
(() => {
    const TAILLE = 72;
    let toiles = [];   // les persos à dessiner : { id, c }

    function carte(id, i, n) {
        const c = el('canvas');
        c.width = c.height = 2 * TAILLE;
        toiles.push({ id, c });
        const fleche = (sens, signe, aide) => {
            const b = el('button', '', signe);
            b.title = b.ariaLabel = T(aide);
            b.disabled = i + sens < 0 || i + sens >= n;
            b.addEventListener('click', e => {
                Son.bouton();
                Relais.deplacer(id, sens);
                remplir();
                // Au clavier et à la manette, le focus suit le perso (son autre flèche s'il est arrivé au bout)
                if (!e.detail) (document.querySelector(`[data-relais="${id}"] button[data-sens="${sens}"]:not(:disabled)`) || document.querySelector(`[data-relais="${id}"] button:not(:disabled)`)).focus();
            });
            b.dataset.sens = sens;
            return b;
        };
        const e = el('div', 'relais-carte' + (i ? '' : ' premier'), el('em', '', i ? T('Relais {n}', { n: i }) : T('Commence')), c,
            el('strong', '', CONFIG.personnages[id].nom.toUpperCase()), el('span', 'relais-fleches', fleche(-1, '◀', 'Avant'), fleche(1, '▶', 'Après')));
        e.dataset.relais = id;
        return e;
    }
    function remplir() {
        const equipe = Relais.equipe_choisie(), n = equipe.length;
        toiles = [];
        $('relais-equipe').replaceChildren(...equipe.map((id, i) => carte(id, i, n)));
        $('relais-record').textContent = texte_record(n);
    }
    // « Record à 3 : 4:12 », dans la difficulté choisie (aussi sous la carte du choix de mode)
    function texte_record(n) {
        const s = Relais.meilleur(n, Records.mode(difficulte_choisie, Sauvegarde.donnees.sousCafe));
        return s ? '🏅 ' + T('Record à {n} : {s}', { n, s: minutes_secondes(s) }) : T('Pas encore de record à {n}', { n });
    }
    // Ils respirent (et leurs tenues s'animent) tant que l'écran est ouvert
    function animer(instant) {
        if ($('relais-overlay').classList.contains('hidden')) return;
        for (const { id, c } of toiles) {
            const g = c.getContext('2d');
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.clearRect(0, 0, c.width, c.height);
            g.imageSmoothingEnabled = false;
            Loot.dessiner_debout(g, Loot.skin_equipe(id), Loot.sprites(id).arret, 8, 8, c.width - 16, 0, instant / 1000);
        }
        requestAnimationFrame(animer);
    }

    // La carte du choix de mode : fermée tant qu'on n'est pas deux (menu.js l'appelle en ouvrant l'écran)
    window.afficher_carte_relais = () => {
        const n = Relais.equipe_choisie().length, ouvert = n > 1, bouton = $('btn-relais');
        bouton.disabled = !ouvert;
        bouton.querySelector('strong').textContent = (ouvert ? '' : '🔒 ') + T('🏁 RELAIS');
        bouton.querySelector('small').textContent = ouvert ? T('Toute l\'équipe à la suite, une seule vie chacun.') : T('Il faut être au moins deux : débloque un autre personnage dans la campagne.');
        $('record-relais').textContent = ouvert ? texte_record(n) : '';
    };
    $('btn-relais').addEventListener('click', () => {
        remplir();
        $('choix-variante').classList.add('hidden');
        $('relais-overlay').classList.remove('hidden');
        requestAnimationFrame(animer);
    });
    $('btn-relais-jouer').addEventListener('click', () => {
        $('relais-overlay').classList.add('hidden');
        lancer_combat('relais');
    });
    $('btn-close-relais').addEventListener('click', () => {
        $('relais-overlay').classList.add('hidden');
        $('choix-variante').classList.remove('hidden');
    });
})();
