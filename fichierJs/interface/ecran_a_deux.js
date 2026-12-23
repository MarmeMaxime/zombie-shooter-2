/* =========================================================================
   AVANT UNE PARTIE À DEUX, ou un combat de boxe en solo : un seul écran
   Une carte par joueur : son perso, et ses touches. À deux, on choisit en haut
   entre l'équipe, le duel (duo.js) et la boxe (boxe_a_deux.js) ; en solo, la
   difficulté, celle du menu, et le bot a la carte de droite.
   ========================================================================= */
let maj_ecrans_a_deux;   // une touche ou la manette vient de changer (options.js, manette.js)
(() => {
    const ecran = $('deux-overlay'), S = () => Sauvegarde.donnees.duo;
    const MODES_DEUX = [['equipe', 'EN ÉQUIPE'], ['duel', 'EN DUEL'], ['boxe', 'BOXE']];
    let solo = false;      // la boxe contre le bot
    let toiles = [];       // les persos à dessiner : { id, c }

    const boxe = () => solo || S().mode === 'boxe';
    const persos = () => (boxe() ? BoxeADeux.boxeurs(solo) : Duo.equipe_choisie());

    // Un clic redessine tout : au clavier et à la manette, le focus reste sur le même bouton
    function bouton(nom, cle, texte, action) {
        const b = el('button', nom, texte);
        b.dataset.cle = cle;
        b.addEventListener('click', e => {
            Son.bouton();
            action();
            remplir();
            if (!e.detail) ecran.querySelector(`[data-cle="${cle}"]`)?.focus();
        });
        return b;
    }
    function choix() {
        if (solo) return [['normal', 'Normal'], ['hardcore', 'Hardcore']].map(([mode, nom]) =>
            bouton(difficulte_choisie === mode ? 'actif' : '', mode, T(nom), () => $('btn-' + mode).click()));
        return MODES_DEUX.map(([mode, nom]) => bouton(S().mode === mode ? 'actif' : '', mode, T(nom), () => { S().mode = mode; Sauvegarde.sauver(); }));
    }
    // Ce que fait chaque touche, et laquelle c'est
    function touches(i) {
        if (boxe()) return ACTIONS_BOXE.map(([action, nom]) => [T(nom), BoxeADeux.libelle(solo, i, action)]);
        const l = Duo.a_la_manette(i) ? [['haut', 'Bouger'], ['tir', 'Tirer'], ['pouvoir', 'Pouvoir'], ['vie', 'Vie']]
            : [['haut', 'Monter'], ['bas', 'Descendre'], ['tir', 'Tirer'], ['pouvoir', 'Pouvoir'], ['vie', 'Vie']];
        return l.filter(([action]) => action !== 'vie' || S().mode !== 'duel').map(([action, nom]) => [T(nom), Duo.libelle(i, action)]);   // (au duel, aucun achat)
    }
    const ouvrir_touches = () => Options.ouvrir(solo ? 'boxe' : boxe() ? 'boxe2' : 'duo');
    function carte(id, i) {
        const c = el('canvas');
        c.width = c.height = 176;
        toiles.push({ id, c });
        const fleche = (sens, signe, aide) => {
            const b = bouton('', `perso${i}${sens}`, signe, () => (boxe() ? BoxeADeux.choisir(solo, i, sens) : Duo.choisir(i, sens)));
            b.title = b.ariaLabel = T(aide);
            return b;
        };
        const qui = el('div', 'deux-perso', el('em', '', solo ? T(i ? 'BOT' : 'TOI') : T('JOUEUR {n}', { n: i + 1 })), c, el('strong', '', CONFIG.personnages[id].nom.toUpperCase()));
        if ((boxe() ? BoxeADeux : Duo).choix()) qui.append(el('span', 'relais-fleches', fleche(-1, '◀', 'Précédent'), fleche(1, '▶', 'Suivant')));
        const cote = el('div', 'deux-touches');
        if (solo && i) cote.append(el('strong', '', T(difficulte_choisie === 'hardcore' ? 'Il réagit vite, lit tes coups, esquive et contre.' : 'Il réagit lentement et se laisse surprendre.')),
            el('small', '', T('Il a les mêmes PV, les mêmes dégâts et la même portée que toi.')));
        else {
            for (const [nom, touche] of touches(i)) cote.append(el('span', '', el('small', '', nom), el('strong', '', touche)));
            if (!solo) cote.append(manette_branchee() ? bouton('', 'manette' + i, '🎮 ' + T(Duo.a_la_manette(i) ? 'Manette : oui' : 'Manette : non'), Duo.passer_manette)
                : bouton('', 'touches' + i, T('Changer'), ouvrir_touches));
        }
        const e = el('div', 'deux-carte', qui, cote);
        e.style.setProperty('--sa-couleur', COULEURS_JOUEURS[i]);
        return e;
    }
    const mode_record = () => Records.mode(difficulte_choisie, Sauvegarde.donnees.sousCafe);
    // « Record à 2 : 4:12 · 830 pts », dans la difficulté choisie (aussi sous la carte du choix de mode)
    function texte_record() {
        const { temps, score } = Duo.meilleur(mode_record());
        return temps ? '🏅 ' + T('Record à {n} : {s}', { n: 2, s: minutes_secondes(temps) }) + ` · ${score} pts` : T('Pas encore de record à {n}', { n: 2 });
    }
    function remplir() {
        toiles = [];
        $('deux-titre').textContent = T(solo ? 'BOXE' : 'À DEUX');
        $('deux-choix').replaceChildren(...choix());
        $('deux-cartes').replaceChildren(...persos().map(carte));
        const [regle, dessous, bas] = boxe() ? [T('Trois manches : le premier à en gagner deux l\'emporte.'), T('Esquive au bon moment, puis contre : le coup fait le double.'), T('Feinte : garde-toi au début d\'un coup lourd. Trop longue, la garde casse.')]
            : S().mode === 'duel' ? [T('Cinq minutes, chacun ses points : le plus riche gagne. Un coup reçu : -{n} points.', { n: Duel.PERTE }), T('On n\'y meurt pas. Ni crânes, ni records.'), T('Pause : Échap')]
            : [T('{n} vies et des points pour l\'équipe, deux fois plus de zombies.', { n: Duo.VIES }), texte_record(), T('Pause : Échap')];
        $('deux-regle').textContent = regle;
        $('deux-record').textContent = dessous;
        ecran.querySelector('.deux-pause').textContent = bas;
    }
    maj_ecrans_a_deux = () => {
        if (etat.enCours) chacun(maj_hud_pouvoir);
        if (!ecran.classList.contains('hidden')) remplir();
    };

    // Ils respirent (et leurs tenues s'animent) tant que l'écran est ouvert
    function animer(instant) {
        if (ecran.classList.contains('hidden')) return;
        for (const { id, c } of toiles) {
            const g = c.getContext('2d'), skin = Loot.skin_equipe(id), l = c.width;
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.clearRect(0, 0, l, l);
            g.imageSmoothingEnabled = false;
            if (boxe()) BoxeADeux.habiller(g, skin, SPRITES_BOXE.boxeur(id).garde[0], true, 0, 0, l, l, instant / 1000);
            else Loot.dessiner_debout(g, skin, Loot.sprites(id).arret, 16, 16, l - 32, 0, instant / 1000);
        }
        requestAnimationFrame(animer);
    }
    function ouvrir(enSolo) {
        solo = enSolo;
        remplir();
        $('choix-variante').classList.add('hidden');
        ecran.classList.remove('hidden');
        requestAnimationFrame(animer);
    }
    // La ligne du record, sous la carte du choix de mode (menu.js l'appelle en ouvrant l'écran)
    window.afficher_carte_deux = () => { $('record-deux').textContent = texte_record(); };
    $('btn-deux').addEventListener('click', () => ouvrir(false));
    $('btn-boxe').addEventListener('click', () => ouvrir(true));
    $('btn-deux-touches').addEventListener('click', ouvrir_touches);
    $('btn-close-deux').addEventListener('click', () => {
        ecran.classList.add('hidden');
        afficher_records_variantes();   // (la difficulté a pu changer)
        $('choix-variante').classList.remove('hidden');
    });
    $('btn-deux-jouer').addEventListener('click', () => {
        ecran.classList.add('hidden');
        if (boxe()) { BoxeADeux.preparer(solo); lancer_combat('boxe', solo ? undefined : 'normal'); return; }   // (à deux, la difficulté n'y change rien)
        const duel = S().mode === 'duel';
        if (duel) Duel.preparer(); else Duo.preparer();
        lancer_combat(duel ? 'duel' : 'duo');
    });
})();
