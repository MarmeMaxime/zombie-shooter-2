/* =========================================================================
   L'ENTRAÎNEMENT DE BOXE (le ring : boxe_a_deux.js)
   Huit leçons, une notion à la fois, puis un mannequin libre qui fait ce qu'on lui demande.
   Personne n'y tombe, et rien n'y est compté, sauf d'en être venu à bout (succès).
   Les deux panneaux autour du ring sont dans la page (#lecon-boxe) : la souris reste libre.
   ========================================================================= */
const LeconBoxe = (() => {
    // Ce que fait celui d'en face
    const EXERCICES = [['rien', 'Rien'], ['garde', 'Se garder'], ['rapide', 'Coup rapide'], ['lourd', 'Coup lourd'], ['uppercut', 'Uppercut'], ['hasard', 'Au hasard']];
    const LECONS = [
        { nom: 'Coup rapide', sergent: 'Frappe vite. Le mannequin ne t\'en voudra pas.', consigne: 'Touche-le trois fois.', gestes: ['rapide'], exercice: 'rien', fois: 3 },
        { nom: 'La garde', sergent: 'Lève les poings. Ton visage n\'est pas une garde.', consigne: 'Elle arrête les coups rapides. Tiens-la, et bloque deux coups.', gestes: ['garde'], exercice: 'rapide', fois: 2 },
        { nom: 'Casser une garde', sergent: 'Personne ne se cache éternellement. Insiste.', consigne: 'Une garde s\'use à chaque coup. Enchaîne les coups rapides jusqu\'à ce que la sienne casse.', gestes: ['rapide'], exercice: 'garde', fois: 1 },
        { nom: 'L\'esquive', sergent: 'Le meilleur coup, c\'est celui que tu ne prends pas.', consigne: 'Un « ! » annonce un coup lourd. Dès que tu le vois, esquive. Deux fois.', gestes: ['esquive'], exercice: 'lourd', fois: 2 },
        { nom: 'Punir', sergent: 'Il a raté ? Fais-lui regretter.', consigne: 'Un coup esquivé le laisse ouvert. Esquive, puis frappe tout de suite : le coup fait le double.', gestes: ['esquive', 'rapide'], exercice: 'lourd', fois: 1 },
        { nom: 'Coup lourd', sergent: 'Il se cache derrière ses gants ? Passe à travers.', consigne: 'La garde ne l\'arrête pas. Passe la sienne.', gestes: ['lourd'], exercice: 'garde', fois: 1 },
        { nom: 'La feinte', sergent: 'Mens-lui. C\'est le seul endroit où je l\'autorise.', consigne: 'Lance un coup lourd, puis garde-toi aussitôt : il s\'annule.', gestes: ['lourd', 'garde'], exercice: 'rien', fois: 1 },
        { nom: 'L\'uppercut', sergent: 'Garde celui-là pour le bon moment. Le bon moment, c\'est maintenant.', consigne: 'Il lui faut une jauge pleine : la tienne l\'est. Place-le.', gestes: ['uppercut'], exercice: 'rien', fois: 1 }
    ];
    const VITESSES = [1, 0.5, 0.25];
    const parler = texte => BoxeADeux.dire('sergent', texte);

    // Il ne choisit rien : il répète
    function creer_mannequin() {
        const REPOS = 1.1;
        let exercice = 'rien', attente = 0, couvert = 0, calme = 0, souffle = 1;
        const oublier = () => { attente = 0.8; couvert = calme = 0; };
        return {
            oublier,
            exercice: () => exercice,
            passer(e) { exercice = e; oublier(); },
            jouer(combat, i, dt) {
                const q = combat.b[i];
                calme = souffle - q.souffle > 0.1 ? 0 : calme + dt;
                if (calme > 0.9) q.souffle = 1;   // sa garde ne casse que sous les coups
                souffle = q.souffle;
                couvert -= dt;
                q.garde = exercice === 'garde' || couvert > 0;
                if (q.etat !== 'repos' || exercice === 'rien' || exercice === 'garde' || (attente -= dt) > 0) return;
                attente = REPOS;
                const e = exercice === 'hasard' ? EXERCICES[1 + Math.floor(Math.random() * 4)][0] : exercice;
                if (e === 'garde') { couvert = 1.2; return; }
                if (e === 'uppercut') q.jauge = REGLES_BOXE.jauge;
                combat.ordonner(i, e);
            }
        };
    }

    function combat(coins) {
        const mannequin = creer_mannequin(), panneaux = $('lecon-boxe');
        let numero = 0, reussis = 0, vitesse = 0, apprises = 0;   // apprises : les leçons réussies, pas passées
        let pleine = false, gardait = false, accueil = false, bravo = 0;
        const libre = () => numero >= LECONS.length;

        function commencer(n) {
            if (n < LECONS.length) parler(LECONS[n].sergent); else BoxeADeux.taire();
            numero = n;
            reussis = bravo = 0;
            mannequin.passer(libre() ? 'rien' : LECONS[n].exercice);
            remplir();
        }
        const suivante = () => { if (!libre()) commencer(numero + 1); };
        // Le mannequin libre : ce qu'il fait, la jauge, la vitesse
        const demander = e => { mannequin.passer(e); remplir(); };
        const remplir_jauge = () => { pleine = !pleine; remplir(); };
        const ralentir = () => { vitesse = (vitesse + 1) % VITESSES.length; remplir(); };
        function decaler(pas) {
            const l = EXERCICES.map(([e]) => e);
            demander(l[(l.indexOf(mannequin.exercice()) + pas + l.length) % l.length]);
        }
        // Les flèches, si elles ne servent pas à boxer ; à la manette, la croix pour les côtés, LB et RB pour le haut et le bas
        const FLECHES = {
            gauche: () => { if (libre()) decaler(-1); },
            droite: () => { if (libre()) decaler(1); else suivante(); },
            haut: () => { if (libre()) remplir_jauge(); },
            bas: () => { if (libre()) ralentir(); }
        };
        const CODES = { ArrowLeft: 'gauche', ArrowRight: 'droite', ArrowUp: 'haut', ArrowDown: 'bas' };
        const BOUTONS = { gauche: 'gauche', droite: 'droite', lb: 'haut', rb: 'bas' };

        function reussir(lecon) {
            if (numero !== lecon || bravo > 0) return;
            reussis++;
            remplir();
            if (reussis < LECONS[numero].fois) return;
            bravo = 1.1;
            if (++apprises === LECONS.length && BoxeADeux.sans_triche()) {
                Sauvegarde.donnees.stats.boxeDiplome = 1;
                Succes.verifier();
                Sauvegarde.sauver();
            }
            Son.effet('succes');
            BoxeADeux.annoncer(T('RÉUSSI !'), 215, '#7aff9a', 24, 1);
        }

        /* ---------- Les panneaux ---------- */
        function bouton(texte, action, choisi = false) {
            const b = el('button', choisi ? 'actif' : '', texte);
            b.addEventListener('click', () => { Son.bouton(); action(); });
            return b;
        }
        const touche = action => el('p', 'lecon-touche', el('span', '', T(ACTIONS_BOXE.find(([a]) => a === action)[1])), el('strong', '', BoxeADeux.libelle(true, 0, action)));
        const quitter = () => { quitter_partie(); retour_menu_principal(); ouvrir_ecran_boxe('boxe'); };
        function remplir() {
            const manette = manette_branchee(), l = LECONS[numero];
            const [un, deux] = libre() ? [
                [el('h3', '', T('MANNEQUIN LIBRE')), ...ACTIONS_BOXE.map(([action]) => touche(action))],
                [el('h3', '', T('Ce qu\'il fait ◀ ▶')), el('div', 'lecon-exercices', ...EXERCICES.map(([e, nom]) => bouton(T(nom), () => demander(e), e === mannequin.exercice()))),
                    bouton(T(pleine ? 'Jauge toujours pleine' : 'Jauge normale') + (manette ? ' LB' : ' ▲'), remplir_jauge, pleine),
                    bouton(T('Vitesse : {n} %', { n: VITESSES[vitesse] * 100 }) + (manette ? ' RB' : ' ▼'), ralentir, vitesse > 0)]
            ] : [
                [el('p', 'lecon-rang', el('span', '', T('Leçon {n} / {m}', { n: numero + 1, m: LECONS.length })), el('strong', '', l.fois > 1 ? `${Math.min(reussis, l.fois)} / ${l.fois}` : '')),
                    el('h3', '', T(l.nom)), el('p', '', T(l.consigne)), ...l.gestes.map(touche)],
                [bouton(T('Leçon suivante') + ' ▶', suivante), bouton(T('Mannequin libre'), () => commencer(LECONS.length))]
            ];
            panneaux.replaceChildren(el('div', 'lecon-panneau', ...un), el('div', 'lecon-panneau', ...deux, bouton(T('Quitter'), quitter)));
        }

        return genre_boxe({
            coins, match: false,
            adversaire: () => mannequin,
            musique: () => 'entrainement',
            nom: i => T(i ? 'MANNEQUIN' : 'TOI'),
            nouveau: () => combat(coins),
            demarre() {
                commencer(0);
                parler('Recrue ! Ici, pas de fusil. Tes poings, tes pieds, et moi qui crie.');
                accueil = true;   // il souhaite la bienvenue, puis passe à la première leçon
                panneaux.classList.remove('hidden');
            },
            arrete() { panneaux.classList.add('hidden'); },
            touches_changees: () => remplir(),
            avant_image(dt) {
                const { b } = BoxeADeux.etat().combat;
                for (const q of b) if (q.pv <= COUPS_BOXE.uppercut.puni) q.pv = REGLES_BOXE.pv;   // personne ne tombe
                if (pleine || numero === LECONS.length - 1) b[0].jauge = REGLES_BOXE.jauge;
                gardait = b[1].etat === 'garde';
                return dt * VITESSES[vitesse];
            },
            apres_image(dt) {
                if (accueil && !BoxeADeux.parle()) { accueil = false; if (numero === 0) parler(LECONS[0].sergent); }
                if (bravo <= 0 || (bravo -= dt) > 0) return;
                suivante();
                if (libre()) parler('C\'est moins pire que prévu. Ne le répète à personne.');
            },
            touche(qui, coup, contre) {
                if (qui === 0) return;
                if (coup === 'rapide') reussir(0);
                if (contre) reussir(4);
                if (coup === 'lourd' && gardait) reussir(5);
                if (coup === 'uppercut') reussir(7);
            },
            bloque(qui) { if (qui === 0) reussir(1); },
            casse(qui) { if (qui === 1) reussir(2); },
            esquive(qui) { if (qui === 0) reussir(3); },
            feinte(qui) { if (qui === 0) reussir(6); },
            autre_touche: code => FLECHES[CODES[code]]?.(),
            manette(appui) {
                const nom = Object.keys(BOUTONS).find(b => appui(b));
                if (nom) FLECHES[BOUTONS[nom]]();
                return Boolean(nom);
            }
        });
    }
    return { combat };
})();
