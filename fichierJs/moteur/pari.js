/* =========================================================================
   L'ARÈNE DES BOTS ET SES PARIS (la boxe : boxe_a_deux.js ; l'écran de choix : ecran_a_deux.js)
   Deux bots sur le ring, chacun avec sa façon de se battre : on regarde, et on mise des crânes
   si on veut. La mise part, et la sauvegarde avec, avant le premier coup : fermer le jeu ne la
   rend pas. Rien n'y compte pour les succès de la boxe.
   ========================================================================= */
const Pari = (() => {
    // Les chances du premier sur le second, en centièmes (l'ordre : celui de PUGILISTES), mesurées sur
    // plus de 27 000 combats simulés par affiche. À refaire si un style de bot change : node outils/simulation_bots.js
    const CHANCES = {
        normal: [[50, 94.2, 75.6, 67.2, 34.9, 59.1], [5.8, 50, 49.1, 18.1, 11.1, 88.7], [24.4, 50.9, 50, 33.9, 16.6, 34.6],
            [32.8, 81.9, 66.1, 50, 29.5, 16], [65.1, 88.9, 83.4, 70.5, 50, 78.4], [40.9, 11.3, 65.4, 84, 21.6, 50]],
        hardcore: [[50, 91.8, 71.8, 65.7, 34.8, 66], [8.2, 50, 28.5, 23.4, 6.9, 82.6], [28.2, 71.5, 50, 38.9, 16.7, 16.3],
            [34.3, 76.6, 61.1, 50, 28.2, 36], [65.2, 93.1, 83.3, 71.8, 50, 71.2], [34, 17.4, 83.7, 64, 28.8, 50]]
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

    // Ceux qu'on peut envoyer dans l'arène : ceux qu'on joue, ceux qu'on peut affronter, et Gégé (la boxe s'ouvre en le battant)
    const arene = () => { const l = BoxeADeux.camp(); return [...l, ...(CombatSergent.rencontre() && !l.includes('sergent') ? ['sergent'] : []), 'gege']; };

    function combat(coins, mode, pari = null, victoires = [0, 0]) {
        const nom = i => BoxeADeux.nom_boxeur(coins[i]).toUpperCase();
        const gagne = () => pari && BoxeADeux.vainqueur() === pari.cote && BoxeADeux.sans_triche();
        let paye = false;
        return genre_boxe({
            coins, mode, compte: false, victoires, nom,
            risque: Boolean(pari),
            garderobe: ['bots', 'bots'],
            parfait: !pari,   // il n'entre pas dans un combat où l'on a misé
            gauche: () => bot_entre_bots(mode, coins[0], coins[1]),
            adversaire: () => bot_entre_bots(mode, coins[1], coins[0]),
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
