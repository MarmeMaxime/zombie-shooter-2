/* =========================================================================
   LE CHAMPIONNAT DE BOXE (le ring : boxe_a_deux.js ; l'écran de choix : ecran_a_deux.js)
   Trois autres à la suite, chacun avec sa façon de se battre. Au bout, une ceinture par
   difficulté (sauvegarde : boxe.ceintures). Une défaite : le même combat en normal, tout
   depuis le début en hardcore.
   ========================================================================= */
const Championnat = (() => {
    const COMBATS = 3;
    // Même ceux qui ne sont pas encore au camp. Quand on ne le joue pas, le Soldat attend au bout
    const ADVERSAIRES = {
        soldat: ['brute', 'grenadier', 'lassie'],
        brute: ['grenadier', 'lassie', 'soldat'],
        grenadier: ['brute', 'lassie', 'soldat'],
        lassie: ['brute', 'grenadier', 'soldat'],
        sergent: ['brute', 'grenadier', 'soldat']
    };
    // Ce qu'il dit en montant sur le ring. Le Soldat ne parle pas : il fait un geste
    const REPLIQUES_RING = {
        soldat: '… (remonte ses gants, et attend)',
        brute: 'Je vais y aller doucement. Non, je plaisante.',
        grenadier: 'Sans explosifs ? Bon. Je vais improviser.',
        lassie: 'Essaie de me toucher, pour voir.'
    };
    const ceintures = () => Sauvegarde.donnees.boxe.ceintures;
    const ceinture = mode => Boolean(ceintures()[mode]);

    // rang : 0, 1 ou 2 ; propre : aucune triche depuis le premier combat
    function combat(moi, mode, rang = 0, propre = true) {
        const lui = ADVERSAIRES[moi][rang], hardcore = mode === 'hardcore';
        const gagne = () => BoxeADeux.vainqueur() === 0, champion = () => gagne() && rang === COMBATS - 1;
        const { sans_triche } = BoxeADeux;
        // Le hardcore gagné, il reste quelqu'un
        const defi = () => champion() && hardcore && sans_triche() && !CombatSergent.battu();
        let neuve = false;   // la ceinture vient d'être gagnée
        return genre_boxe({
            coins: [moi, lui], mode, propre, risque: true,
            garderobe: ['solo', null],   // (eux viennent dans leur tenue de tous les jours)
            nom: i => (i ? BoxeADeux.nom_boxeur(lui).toUpperCase() : T('TOI')),
            nouveau() {
                const debut = champion() || (!gagne() && hardcore);
                return combat(moi, mode, debut ? 0 : gagne() ? rang + 1 : rang, debut || sans_triche());
            },
            demarre() {
                BoxeADeux.dire(lui, REPLIQUES_RING[lui]);
                BoxeADeux.annoncer(T('Combat {n} / {m}', { n: rang + 1, m: COMBATS }) + ' · ' + BoxeADeux.nom_boxeur(lui), 209);
            },
            // Gardée aussitôt : fermer le jeu juste après ne la fait pas perdre
            fini() {
                if (!champion() || !sans_triche()) return;
                neuve = !ceinture(mode);
                ceintures()[mode] = true;
                if (defi()) CombatSergent.rencontrer();
                Succes.verifier();
                Sauvegarde.sauver();
            },
            enchainer: () => (defi() ? CombatSergent.combat(moi, true) : null),
            titre: () => (champion() ? T('CHAMPION !') : gagne() ? T('TU GAGNES !') : T('{p} GAGNE !', { p: BoxeADeux.nom_boxeur(lui).toUpperCase() })),
            suite: () => T(champion() ? 'RECOMMENCER' : gagne() ? 'ADVERSAIRE SUIVANT' : hardcore ? 'REPARTIR DU DÉBUT' : 'REFAIRE CE COMBAT'),
            bilan: () => (!champion() ? { texte: T('Combat {n} / {m}', { n: rang + 1, m: COMBATS }) }
                : { texte: T(!sans_triche() ? 'Pas de ceinture : une triche était active.' : neuve ? 'La ceinture est à toi.' : 'Ta ceinture reste à toi.'), or: true, ceinture: sans_triche() ? mode : null })
        });
    }

    /* ---------- La ceinture ---------- */
    const FORME = [   // # contour, c cuir, b bord, o or, l clair, p pierre
        '        ########        ',
        '  ######ollllooo######  ',
        ' #bb#oo#olpppplo#oo#bb# ',
        '#cccollooplllppooollccc#',
        '#cccolpooppppppoolpoccc#',
        '#cccooooopppppooooooccc#',
        ' #cc#oo#ooppppoo#oo#cc# ',
        '  ######oooooooo######  ',
        '        ########        '];
    const COMMUNES = { '#': '#0c0808', o: '#e0a020', l: '#fff0a0' };
    const COULEURS = { normal: { ...COMMUNES, c: '#5a3420', b: '#8a5a34', p: '#3ab0ff' }, hardcore: { ...COMMUNES, c: '#1c1a20', b: '#4a4650', p: '#ff3333' } };
    // Cuir et or, ou noire et rouge pour le hardcore. (x, y) : son milieu ; l : sa largeur
    function dessiner(ctx, mode, x, y, l) {
        const c = l / 24;
        FORME.forEach((ligne, j) => [...ligne].forEach((k, i) => {
            if (k === ' ') return;
            ctx.fillStyle = COULEURS[mode][k];
            ctx.fillRect(x - l / 2 + i * c, y + (j - 4.5) * c, c * 1.04, c * 1.04);
        }));
    }
    // Celles qu'on a déjà, l'une à côté de l'autre à partir de x
    function dessiner_ceintures(ctx, x, y, l) {
        for (const mode of ['normal', 'hardcore']) if (ceinture(mode)) { dessiner(ctx, mode, x + l / 2, y, l); x += l + 5; }
    }
    // Dans la page
    function image(mode, largeur) {
        const c = el('canvas', 'ceinture');
        c.width = 192; c.height = 72;
        c.style.width = largeur + 'px';
        c.style.height = largeur * 9 / 24 + 'px';
        dessiner(c.getContext('2d'), mode, 96, 36, 192);
        return c;
    }
    return { combat, ceinture, dessiner, dessiner_ceintures, image, adversaires: moi => ADVERSAIRES[moi] };
})();
