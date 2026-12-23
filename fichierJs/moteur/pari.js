/* =========================================================================
   L'ARÈNE DES BOTS ET SES PARIS (la boxe : boxe_a_deux.js ; l'écran de choix : ecran_a_deux.js)
   Deux bots sur le ring, chacun avec sa façon de se battre : on regarde, et on mise des crânes
   si on veut. La mise part, et la sauvegarde avec, avant le premier coup : fermer le jeu ne la
   rend pas. Rien n'y compte pour les succès de la boxe.
   ========================================================================= */
const Pari = (() => {
    // Les chances du premier sur le second, en centièmes (l'ordre : celui de PUGILISTES), mesurées sur
    // 18 000 combats simulés par affiche. À refaire si un style de bot change : node outils/simulation_bots.js
    const CHANCES = {
        normal: [[50, 94.6, 75.6, 58.8, 40.7], [5.4, 50, 48.1, 17, 13.4], [24.4, 51.9, 50, 24.4, 19.6], [41.2, 83, 75.6, 50, 42.2], [59.3, 86.6, 80.4, 57.8, 50]],
        hardcore: [[50, 92.1, 71, 56.2, 45], [7.9, 50, 28.4, 15.8, 10.5], [29, 71.6, 50, 31.7, 23.8], [43.8, 84.2, 68.3, 50, 42.6], [55, 89.5, 76.2, 57.4, 50]]
    };
    const RENDU = 0.9, MOINS = 1.02;   // la maison garde un dixième ; un grand favori rapporte tout de même un peu
    const loot = () => Sauvegarde.donnees.loot;

    // Ce qu'on prépare, gardé d'un combat à l'autre
    let choix = -1, prevue = 0;        // sur qui (0, 1, ou -1), et combien

    function taux(a, b, mode) {
        const noms = Object.keys(PUGILISTES);
        return Math.max(MOINS, Math.round(RENDU * 10000 / CHANCES[mode][noms.indexOf(a)][noms.indexOf(b)]) / 100);
    }
    // Quand on saurait d'avance qui gagne, on ne parie pas
    const ouverts = () => !triches_actives() && !BotParfait.actif;
    const mise = () => Math.min(prevue, loot().cranes);
    function miser(n) { prevue = Math.max(0, Math.min(loot().cranes, Math.floor(n))); }
    const gain = (n, t) => Math.round(n * t);   // mise comprise
    const ecrire = t => '×' + t.toLocaleString(Langue.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    // Prend la mise ; null si on ne parie pas
    function prendre(coins, mode) {
        const n = mise();
        if (!ouverts() || choix < 0 || n === 0) return null;
        loot().cranes -= n;
        Sauvegarde.sauver();
        LootUI.maj_soldes();
        return { cote: choix, mise: n, taux: taux(coins[choix], coins[1 - choix], mode) };
    }

    // Ceux qu'on peut envoyer dans l'arène : ceux qu'on joue, et ceux qu'on peut affronter
    const arene = () => { const l = BoxeADeux.camp(); return CombatSergent.rencontre() && !l.includes('sergent') ? [...l, 'sergent'] : l; };

    function combat(coins, mode, pari = null, victoires = [0, 0]) {
        const nom = i => BoxeADeux.nom_boxeur(coins[i]).toUpperCase();
        const gagne = () => pari && BoxeADeux.vainqueur() === pari.cote && BoxeADeux.sans_triche();
        let paye = false;
        return genre_boxe({
            coins, mode, compte: false, victoires, nom,
            risque: Boolean(pari),
            parfait: !pari,   // il n'entre pas dans un combat où l'on a misé
            gauche: () => bot_boxe(mode, PUGILISTES[coins[0]].bot),
            nouveau: () => combat(coins, mode, null, victoires),
            titre: v => T('{p} GAGNE !', { p: nom(v) }),
            suite: () => T('NOUVEAU COMBAT'),
            quitter() { ouvrir_ecran_boxe('bots'); return true; },   // la suite se décide dans l'arène
            // Payé aussitôt : fermer le jeu juste après ne fait rien perdre
            fini() {
                if (!gagne() || paye) return;
                paye = true;
                loot().cranes += gain(pari.mise, pari.taux);
                Succes.verifier();
                Sauvegarde.sauver();
                LootUI.maj_soldes();
            },
            // Ce que le pari a donné ; perdu de peu, on le dit
            bilan(v) {
                if (!pari) return null;
                if (gagne()) return { texte: T('PARI GAGNÉ : +{n} 💀', { n: nombre(gain(pari.mise, pari.taux)) }), or: true };
                const { combat: { b }, manches } = BoxeADeux.etat(), pv = Math.ceil(b[1 - pari.cote].pv);
                const peu = v !== pari.cote && manches[pari.cote] === 1 && pv <= 30;
                return { texte: T(peu ? 'PARI PERDU : -{n} 💀 · à {p} PV près' : 'PARI PERDU : -{n} 💀', { n: nombre(pari.mise), p: pv }) };
            },
            decorer(ctx) {
                if (!pari) return;
                const texte = T('Ta mise : {n} 💀 sur {p} ×{t}', { n: nombre(pari.mise), p: nom(pari.cote), t: ecrire(pari.taux).slice(1) }), m = MONDE.largeur / 2;
                ctx.font = 'bold 12px monospace';
                ctx.textAlign = 'center';
                const l = ctx.measureText(texte).width + 24;
                ctx.fillStyle = 'rgba(0, 0, 0, 0.75)'; ctx.fillRect(m - l / 2, 366, l, 22);
                ctx.fillStyle = COULEURS_JOUEURS[pari.cote]; ctx.fillText(texte, m, 381);
            }
        });
    }
    return {
        combat, arene, taux, ouverts, mise, miser, gain, ecrire, prendre,
        choix: () => choix,
        choisir(i) { choix = choix === i ? -1 : i; }
    };
})();
