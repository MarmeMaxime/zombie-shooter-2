/* =========================================================================
   AVANT UNE PARTIE À DEUX, ou de la boxe en solo : un seul écran, quatre pages
   - deux        : une carte par joueur (son perso, ses touches) ; en haut, l'équipe, le duel
                   (duo.js) ou la boxe (boxe_a_deux.js) ;
   - boxe        : la boxe contre un bot, et ce qu'elle ouvre : l'entraînement (lecon_boxe.js) et
   - championnat : les trois qui attendent (championnat.js) ;
   - bots        : l'arène, et ce qu'on y mise (pari.js).
   En solo, la difficulté est celle du menu.
   ========================================================================= */
let maj_ecrans_a_deux;   // une touche ou la manette vient de changer (options.js, manette.js)
let ouvrir_ecran_boxe;   // (page) : revenir d'un combat à « boxe » ou « bots »
(() => {
    const ecran = $('deux-overlay'), S = () => Sauvegarde.donnees.duo;
    const MODES_DEUX = [['equipe', 'EN ÉQUIPE'], ['duel', 'EN DUEL'], ['boxe', 'BOXE']];
    let page = 'deux';
    let toiles = [];       // les persos à dessiner : { id, c, skin }

    const mode_deux = () => (S().mode === 'boxe' && !BoxeADeux.possible() ? 'equipe' : S().mode);
    const boxe = () => page !== 'deux' || mode_deux() === 'boxe';
    const solo = () => page !== 'deux';

    // Un clic redessine tout : au clavier et à la manette, le focus reste sur le même bouton
    function bouton(nom, cle, texte, action) {
        const b = el('button', nom, texte);
        b.dataset.cle = cle;
        b.addEventListener('click', e => {
            Son.bouton();
            action();
            if (ecran.classList.contains('hidden')) return;
            remplir();
            if (!e.detail) ecran.querySelector(`[data-cle="${cle}"]`)?.focus();
        });
        return b;
    }
    // Un bouton du bas, qui mène ailleurs
    function sortie(texte, action, nom = '') {
        const b = el('button', nom, T(texte));
        b.addEventListener('click', action);
        return b;
    }
    const fermer = () => ecran.classList.add('hidden');
    const aller = p => () => { Son.bouton(); page = p; remplir(); };
    const jouer = genre => () => { fermer(); BoxeADeux.lancer(genre()); };

    const difficultes = () => [['normal', 'Normal'], ['hardcore', 'Hardcore']].map(([mode, nom]) => {
        const b = bouton(difficulte_choisie === mode ? 'actif' : '', mode, T(nom), () => $('btn-' + mode).click());
        if (page === 'championnat' && Championnat.ceinture(mode)) b.append(Championnat.image(mode, 40));
        return b;
    });

    /* ---------- Les cartes ---------- */
    // Ce que fait chaque touche, et laquelle c'est
    function touches(i) {
        if (boxe()) return ACTIONS_BOXE.map(([action, nom]) => [T(nom), BoxeADeux.libelle(solo(), i, action)]);
        const l = Duo.a_la_manette(i) ? [['haut', 'Bouger'], ['tir', 'Tirer'], ['pouvoir', 'Pouvoir'], ['vie', 'Vie']]
            : [['haut', 'Monter'], ['bas', 'Descendre'], ['tir', 'Tirer'], ['pouvoir', 'Pouvoir'], ['vie', 'Vie']];
        return l.filter(([action]) => action !== 'vie' || mode_deux() !== 'duel').map(([action, nom]) => [T(nom), Duo.libelle(i, action)]);   // (au duel, aucun achat)
    }
    const ouvrir_touches = () => Options.ouvrir(solo() ? 'boxe' : boxe() ? 'boxe2' : 'duo');
    // La tenue d'un boxeur, pour ce coin du ring ; rien s'il n'en a qu'une
    function rangee_tenue(ring, i, id, skin) {
        const def = LOOT.skins[skin], nom = el('b', '', def ? def.nom : T('Par défaut'));
        nom.style.color = def ? Loot.rarete(def.rarete).couleur : '#ccc';
        const fleche = (sens, signe, aide) => {
            const b = bouton('', `tenue${i}${sens}`, signe, () => Garderobe.changer(ring, i, id, sens));
            b.title = b.ariaLabel = T(aide);
            return b;
        };
        return el('span', 'deux-tenue', fleche(-1, '◀', 'Précédent'), nom, fleche(1, '▶', 'Suivant'));
    }
    // Le perso, son nom, et de quoi en changer ; choisir(sens), ou rien ; ring : où est gardée sa tenue, ou rien
    function perso(id, i, titre, choisir, ring) {
        const c = el('canvas');
        c.width = c.height = 176;
        const skin = Garderobe.tenue(ring, i, id);
        toiles.push({ id, c, skin });
        const qui = el('div', 'deux-perso', el('em', '', titre), c, el('strong', '', BoxeADeux.nom_boxeur(id).toUpperCase()));
        const fleche = (sens, signe, aide) => {
            const b = bouton('', `perso${i}${sens}`, signe, () => choisir(sens));
            b.title = b.ariaLabel = T(aide);
            return b;
        };
        if (choisir) qui.append(el('span', 'relais-fleches', fleche(-1, '◀', 'Précédent'), fleche(1, '▶', 'Suivant')));
        if (ring && Garderobe.choix(id).length > 1) qui.append(rangee_tenue(ring, i, id, skin));
        return qui;
    }
    function carte(i, classe, ...contenu) {
        const e = el('div', 'deux-carte' + classe, ...contenu);
        e.style.setProperty('--sa-couleur', COULEURS_JOUEURS[i]);
        return e;
    }
    // À deux, ou contre un bot : le perso, et ses touches à côté
    function carte_joueur(id, i) {
        const seul = solo(), choisir = boxe() ? sens => BoxeADeux.choisir(seul ? 'solo' : 'deux', i, sens) : sens => Duo.choisir(i, sens);
        const qui = perso(id, i, seul ? T(i ? 'BOT' : 'TOI') : T('JOUEUR {n}', { n: i + 1 }), (boxe() ? BoxeADeux : Duo).choix() && choisir, boxe() && (seul ? 'solo' : 'deux'));
        const cote = el('div', 'deux-touches');
        if (seul && i) cote.append(el('strong', '', T(difficulte_choisie === 'hardcore' ? 'Il réagit vite, lit tes coups, esquive et contre.' : 'Il réagit lentement et se laisse surprendre.')),
            el('strong', 'deux-style', T(PUGILISTES[id].texte)));
        else {
            for (const [nom, touche] of touches(i)) cote.append(el('span', '', el('small', '', nom), el('strong', '', touche)));
            if (seul) qui.append(el('span', 'deux-ceintures', ...['normal', 'hardcore'].filter(Championnat.ceinture).map(mode => Championnat.image(mode, 34))));
            else cote.append(manette_branchee() ? bouton('', 'manette' + i, '🎮 ' + T(Duo.a_la_manette(i) ? 'Manette : oui' : 'Manette : non'), Duo.passer_manette)
                : bouton('', 'touches' + i, T('Changer'), ouvrir_touches));
        }
        return carte(i, '', qui, cote);
    }
    function cartes_championnat() {
        const [moi] = BoxeADeux.boxeurs('solo');
        return [carte(0, ' etroite', perso(moi, 0, T('TOI'), BoxeADeux.choix() && (sens => BoxeADeux.choisir('solo', 0, sens)), 'solo')),
            ...Championnat.adversaires(moi).map((id, i) => carte(1, ' etroite en-face', perso(id, 1, T('COMBAT {n}', { n: i + 1 })), el('small', '', T(PUGILISTES[id].texte))))];
    }
    function cartes_bots() {
        const l = BoxeADeux.boxeurs('bots', Pari.arene());
        return l.map((id, i) => {
            const c = carte(i, ' etroite' + (i ? ' en-face' : ''), perso(id, i, '', sens => BoxeADeux.choisir('bots', i, sens, Pari.arene()), 'bots'), el('small', '', T(PUGILISTES[id].texte)));
            if (Pari.ouverts()) c.append(bouton(Pari.choix() === i ? 'actif' : 'dore', 'miser' + i, T('Miser {n}', { n: Pari.ecrire(Pari.taux(id, l[1 - i], difficulte_choisie)) }), () => Pari.choisir(i)));
            return c;
        });
    }
    // Combien on mise, et ce que ça rapporterait
    function mise() {
        if (!Pari.ouverts()) return [el('p', 'deux-mise', T('Pas de paris avec une triche ou le bot parfait.'))];
        const n = Pari.mise(), c = Pari.choix(), l = BoxeADeux.boxeurs('bots', Pari.arene());
        const MISES = [['Rien', 0], ['+100', n + 100], ['+1 000', n + 1000], ['+10 000', n + 10000], ['Doubler', n * 2], ['Tout', Infinity]];
        const gain = () => T('Si {p} gagne : {n} 💀', { p: BoxeADeux.nom_boxeur(l[c]), n: nombre(Pari.gain(n, Pari.taux(l[c], l[1 - c], difficulte_choisie))) });
        return [
            el('p', 'deux-mise', el('strong', '', T('Mise : {n} 💀', { n: nombre(n) })), el('span', '', T('Tu as {n} 💀', { n: nombre(Sauvegarde.donnees.loot.cranes) }))),
            el('div', 'deux-mises', ...MISES.map(([nom, m], k) => bouton('', 'mise' + k, T(nom), () => Pari.miser(m)))),
            el('p', 'deux-gain' + (n && c >= 0 ? ' or' : ''), !n ? T('Sans mise, tu regardes seulement.') : c < 0 ? T('Choisis sur qui tu mises.') : gain())
        ];
    }

    const mode_record = () => Records.mode(difficulte_choisie, Sauvegarde.donnees.sousCafe);
    // « Record à 2 : 4:12 · 830 pts », dans la difficulté choisie (aussi sous la carte du choix de mode)
    function texte_record() {
        const { temps, score } = Duo.meilleur(mode_record());
        return temps ? '🏅 ' + T('Record à {n} : {s}', { n: 2, s: minutes_secondes(temps) }) + ` · ${score} pts` : T('Pas encore de record à {n}', { n: 2 });
    }

    /* ---------- Les pages ---------- */
    const REGLES_COMBAT = () => [T('Trois manches : le premier à en gagner deux l\'emporte.'), T('Esquive au bon moment, puis contre : le coup fait le double.')];
    const FEINTE = () => T('Feinte : garde-toi au début d\'un coup lourd. Trop longue, la garde casse.');
    // Chacune : son titre, les boutons du haut, les cartes, ce qui suit (textes et boutons), le petit mot du bas
    const PAGES = {
        deux: () => ({
            titre: 'À DEUX',
            haut: MODES_DEUX.filter(([mode]) => mode !== 'boxe' || BoxeADeux.possible()).map(([mode, nom]) => bouton(mode_deux() === mode ? 'actif' : '', mode, T(nom), () => { S().mode = mode; Sauvegarde.sauver(); })),
            cartes: (boxe() ? BoxeADeux.boxeurs('deux') : Duo.equipe_choisie()).map(carte_joueur),
            textes: boxe() ? REGLES_COMBAT()
                : mode_deux() === 'duel' ? [T('Cinq minutes, chacun ses points : le plus riche gagne. Un coup reçu : -{n} points.', { n: Duel.PERTE }), T('On n\'y meurt pas. Ni crânes, ni records.')]
                : [T('{n} vies et des points pour l\'équipe, deux fois plus de zombies.', { n: Duo.VIES }), texte_record()],
            boutons: [[sortie('JOUER', jouer_a_deux, 'actif'), sortie('TOUCHES', ouvrir_touches)]],
            bas: boxe() ? FEINTE() : T('Pause : Échap')
        }),
        boxe: () => ({
            titre: 'BOXE',
            haut: difficultes(),
            cartes: BoxeADeux.boxeurs('solo').map(carte_joueur),
            textes: REGLES_COMBAT(),
            boutons: [
                [sortie('JOUER', jouer(() => genre_boxe({ coins: BoxeADeux.boxeurs('solo'), mode: difficulte_choisie })), 'actif'), sortie('CHAMPIONNAT', aller('championnat'), 'dore'), sortie('ENTRAÎNEMENT', jouer(() => LeconBoxe.combat(BoxeADeux.boxeurs('solo'))))],
                [sortie('BOT CONTRE BOT', aller('bots')), sortie('TOUCHES', ouvrir_touches)]],
            bas: FEINTE()
        }),
        championnat: () => ({
            titre: 'CHAMPIONNAT',
            haut: difficultes(),
            cartes: cartes_championnat(),
            textes: ['', T(difficulte_choisie === 'hardcore' ? 'Une défaite, et tout repart du début.' : 'Une défaite, et tu refais le même combat.')],
            boutons: [[sortie('COMMENCER', jouer(() => Championnat.combat(BoxeADeux.boxeurs('solo')[0], difficulte_choisie)), 'actif'),
                ...(CombatSergent.rencontre() ? [sortie('DÉFIER LE SERGENT', jouer(() => CombatSergent.combat(BoxeADeux.boxeurs('solo')[0], false)), 'dore')] : [])]],
            bas: ''
        }),
        bots: () => ({
            titre: 'BOT CONTRE BOT',
            haut: difficultes(),
            cartes: cartes_bots(),
            suite: mise(),
            textes: ['', ''],
            boutons: [[sortie('COMMENCER', jouer(() => { const l = BoxeADeux.boxeurs('bots', Pari.arene()); return Pari.combat(l, difficulte_choisie, Pari.prendre(l, difficulte_choisie)); }), 'actif')]],
            bas: ''
        })
    };
    function jouer_a_deux() {
        fermer();
        if (boxe()) { BoxeADeux.lancer(genre_boxe({ coins: BoxeADeux.boxeurs('deux'), solo: false })); return; }   // (la difficulté n'y change rien)
        const duel = mode_deux() === 'duel';
        if (duel) Duel.preparer(); else Duo.preparer();
        lancer_combat(duel ? 'duel' : 'duo');
    }
    function retour() {
        if (page === 'championnat' || page === 'bots') { aller('boxe')(); return; }
        fermer();
        afficher_records_variantes();   // (la difficulté a pu changer)
        $('choix-variante').classList.remove('hidden');
    }
    function remplir() {
        toiles = [];
        const p = PAGES[page]();
        ecran.dataset.page = page;
        $('deux-titre').textContent = T(p.titre);
        $('deux-choix').replaceChildren(...p.haut);
        $('deux-cartes').replaceChildren(...p.cartes);
        $('deux-regle').textContent = p.textes[0];
        $('deux-record').textContent = p.textes[1];
        $('deux-suite').replaceChildren(...(p.suite || []));
        const b = sortie('RETOUR', retour);
        b.id = 'btn-close-deux';
        p.boutons.at(-1).push(b);
        $('deux-boutons').replaceChildren(...p.boutons.map(l => el('div', 'mesure-boutons', ...l)));
        ecran.querySelector('.deux-pause').textContent = p.bas;
        Affiche.accrocher(page === 'boxe');
    }
    maj_ecrans_a_deux = () => {
        if (etat.enCours) { chacun(maj_hud_pouvoir); du_mode('touches_changees'); }
        if (!ecran.classList.contains('hidden')) remplir();
    };

    // Ils respirent (et leurs tenues s'animent) tant que l'écran est ouvert
    let animee = false;
    function animer(instant) {
        animee = !ecran.classList.contains('hidden');
        if (!animee) return;
        for (const { id, c, skin } of toiles) {
            const g = c.getContext('2d'), l = c.width;
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.clearRect(0, 0, l, l);
            g.imageSmoothingEnabled = false;
            if (boxe()) BoxeADeux.en_garde(g, id, skin, l, instant / 1000);
            else Loot.dessiner_debout(g, Loot.skin_equipe(id), Loot.sprites(id).arret, 16, 16, l - 32, 0, instant / 1000);
        }
        requestAnimationFrame(animer);
    }
    function ouvrir(p) {
        page = p;
        remplir();
        $('choix-variante').classList.add('hidden');
        ecran.classList.remove('hidden');
        Affiche.accrocher(page === 'boxe');   // (à sa place, maintenant que l'écran se mesure)
        if (!animee) { animee = true; requestAnimationFrame(animer); }
    }
    ouvrir_ecran_boxe = p => {
        ui.gameOver.classList.add('hidden');
        if (!$('game-view').classList.contains('hidden')) retour_menu_principal();
        ouvrir(p);
    };
    // La ligne du record, sous la carte du choix de mode (menu.js l'appelle en ouvrant l'écran)
    window.afficher_carte_deux = () => { $('record-deux').textContent = texte_record(); };
    $('btn-deux').addEventListener('click', () => ouvrir('deux'));
    $('btn-boxe').addEventListener('click', () => ouvrir('boxe'));
})();
