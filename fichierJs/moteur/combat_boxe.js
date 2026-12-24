/* =========================================================================
   LES RÈGLES DE LA BOXE (à deux, ou seul contre un bot), sans rien d'affiché
   Une seule machine pour les deux côtés : personne n'y a d'avantage, pas même le premier.
   Le coup rapide interrompt le lourd, le lourd passe la garde, la garde arrête le rapide,
   et une esquive au bon moment évite tout et ouvre l'adversaire (un coup y fait bien plus mal).
   La garde s'use : vide, elle casse et on reste ouvert. Et un coup lourd s'annule à son
   début, en se gardant : c'est la feinte.
   Le bot : bot_boxe.js. Le ring, les manches et les effets : boxe_a_deux.js. Le combat contre Gégé, dans la
   campagne, a ses propres règles : boxe.js.
   ========================================================================= */
const COUPS_BOXE = {
    // impact : du début visible du coup au contact. Tout le reste s'y accorde : c'est le temps qu'on a pour répondre.
    // puni : ses dégâts sur un adversaire ouvert
    rapide: { impact: 0.30, duree: 0.48, degats: 7, puni: 14, gain: 12, sonne: 0.28 },
    lourd: { impact: 0.55, duree: 0.85, degats: 15, puni: 30, gain: 20, sonne: 0.45 },
    uppercut: { impact: 0.50, duree: 0.90, degats: 30, puni: 45, gain: 0, sonne: 0.70 }
};
const REGLES_BOXE = {
    pv: 100, jauge: 100,
    esquive: 0.34,       // évité pendant ce temps ; ratée, on reste découvert ; réussie, l'autre reste ouvert
    decouvert: 0.35, ouvert: 0.75,
    casse: 0.95,         // une garde cassée laisse ouvert un peu plus longtemps : juste de quoi placer l'uppercut
    parEsquive: 18, encaisse: 6,   // ce que gagne la jauge de l'uppercut
    frein: 0.12,         // un coup arrêté par la garde se reprend plus lentement
    memoire: 0.18,       // un ordre donné un peu trop tôt n'est pas perdu
    // La garde, de 1 à 0 : ce qu'elle perd par seconde et par coup bloqué, ce qu'elle regagne poings baissés (par seconde) et en touchant
    tenir: 0.22, bloquer: 0.2, souffler: 0.3, toucher: 0.1,
    reprise: 0.4,        // ce qu'il en reste quand elle vient de casser : de quoi se couvrir un peu en se reprenant
    feinte: 0.3          // jusqu'à quand un coup lourd s'annule
};

/* suites : ce qui se voit et s'entend, { touche(qui, coup, degats, contre), bloque(qui), esquive(qui, coup), lance(qui, ordre), casse(qui), feinte(qui) }.
   États : repos, garde, frappe, esquive, decouvert, ouvert, sonne, ko, victoire.
   Pour un combat à part, jamais dans les autres : d'autres points de vie et des coups plus ou moins forts (les mêmes des deux
   côtés), et dans suites, intouchable(qui, coup, degats) : ce coup allait le toucher, il le bloque ou l'esquive quand même ;
   sauve(qui) : ce coup devait le mettre K.-O. (ou ne lui laisser que « marge »), il s'accroche à son dernier point de vie. */
function combat_boxe(suites, jauges = [0, 0], { pv = REGLES_BOXE.pv, force = 1 } = {}) {
    const R = REGLES_BOXE, marge = suites.marge || 0;
    const degats_de = (coup, contre) => Math.round((contre ? COUPS_BOXE[coup].puni : COUPS_BOXE[coup].degats) * force);
    const b = jauges.map(jauge => ({
        pv, jauge, souffle: 1,   // (souffle : ce qu'il reste de sa garde)
        age: 0, duree: 0, etat: 'repos', coup: null,
        garde: false, gardeAvant: false,   // la touche est tenue
        solide: false,      // sa garde ne s'use pas, et arrête tout
        droite: false,      // un poing, puis l'autre
        reussie: false,     // son esquive a servi
        porte: false,       // son coup est déjà arrivé
        attente: null, depuis: 0
    }));
    const changer = (q, etat, duree) => Object.assign(q, { etat, age: 0, duree, reussie: false, porte: false });
    const libre = q => q.etat === 'repos' || q.etat === 'garde' || (q.etat === 'esquive' && q.reussie);

    function resoudre(i, coup, issue, contre) {
        const q = b[i], autre = b[1 - i], c = COUPS_BOXE[coup];
        if (issue === 'esquive') {
            autre.reussie = true;
            autre.jauge = Math.min(R.jauge, autre.jauge + R.parEsquive);
            if (coup === 'uppercut') q.jauge = R.jauge / 2;   // dans le vide, il n'en perd que la moitié
            if (q.etat === 'frappe') changer(q, 'ouvert', R.ouvert);
            suites.esquive(1 - i, coup);
        } else if (issue === 'bloque') {
            if (!autre.solide) autre.souffle -= R.bloquer;
            q.duree += R.frein;
            suites.bloque(1 - i);
        } else {
            const degats = degats_de(coup, contre), sauve = autre.pv <= degats + marge && suites.sauve?.(1 - i);
            autre.pv = sauve ? 1 : Math.max(0, autre.pv - degats);
            if (sauve) autre.attente = null;   // il ne pense plus qu'à se défendre
            autre.jauge = Math.min(R.jauge, autre.jauge + R.encaisse);
            q.jauge = Math.min(R.jauge, q.jauge + c.gain);
            q.souffle = Math.min(1, q.souffle + R.toucher);
            const tient = coup === 'rapide' && autre.etat === 'frappe' && autre.coup === 'uppercut';   // un uppercut lancé ne s'arrête pas pour si peu
            if (!tient) changer(autre, 'sonne', c.sonne);
            suites.touche(1 - i, coup, degats, contre);
        }
    }
    function user(i, dt) {
        const q = b[i];
        q.souffle = Math.min(1, q.souffle + (q.etat === 'garde' && !q.solide ? -R.tenir : R.souffler) * dt);
        if (q.souffle > 0 || q.etat !== 'garde') return;
        changer(q, 'ouvert', R.casse);
        q.souffle = R.reprise;
        q.attente = null;
        suites.casse(i);
    }
    function finir(q) {
        if (['repos', 'garde', 'ko', 'victoire'].includes(q.etat) || q.age < q.duree) return;
        if (combat.fini) changer(q, 'victoire', 0);
        else if (q.etat === 'esquive' && !q.reussie) changer(q, 'decouvert', R.decouvert);
        else changer(q, 'repos', 0);
    }
    function obeir(i) {
        const q = b[i], leve = q.garde && !q.gardeAvant;
        q.gardeAvant = q.garde;
        if (leve && q.etat === 'frappe' && q.coup === 'lourd' && q.age <= R.feinte) {
            changer(q, 'repos', 0);
            q.attente = null;
            suites.feinte(i);
            return;
        }
        if (q.attente && q.depuis > R.memoire) q.attente = null;
        if (q.attente && libre(q)) {
            const ordre = q.attente;
            q.attente = null;
            if (ordre === 'uppercut' && q.jauge < R.jauge && !TRICHES.pouvoir) return;
            if (ordre === 'esquive') changer(q, 'esquive', R.esquive);
            else {
                changer(q, 'frappe', COUPS_BOXE[ordre].duree);
                q.coup = ordre;
                q.droite = !q.droite;
                if (ordre === 'uppercut') q.jauge = 0;
            }
            suites.lance(i, ordre);
        } else if (q.etat === 'repos' && q.garde) changer(q, 'garde', 0);
        else if (q.etat === 'garde' && !q.garde) changer(q, 'repos', 0);
    }

    const combat = {
        b, libre,
        fini: false,        // au moins un K.-O.
        vie: i => b[i].pv / pv,   // ce qu'il lui reste, de 0 à 1
        // ordre : 'rapide', 'lourd', 'uppercut' ou 'esquive' (la garde, elle, se tient : b[i].garde)
        ordonner(i, ordre) { b[i].attente = ordre; b[i].depuis = 0; },
        // 0 ou 1, ou -1 : le combat continue, ou les deux sont tombés
        vainqueur: () => (!combat.fini || (b[0].pv <= 0 && b[1].pv <= 0) ? -1 : b[0].pv > 0 ? 0 : 1),
        maj(dt) {
            for (const q of b) { q.age += dt; q.depuis += dt; }
            // Les deux coups se jugent sur la même image : ils peuvent se toucher en même temps
            const portes = [];
            b.forEach((q, i) => {
                const autre = b[1 - i];
                if (combat.fini || q.etat !== 'frappe' || q.porte || q.age < COUPS_BOXE[q.coup].impact) return;
                const contre = autre.etat === 'ouvert';
                let issue = autre.etat === 'esquive' && autre.age <= R.esquive + 1e-9 ? 'esquive' : autre.etat === 'garde' && (q.coup === 'rapide' || autre.solide) ? 'bloque' : 'touche';
                if (issue === 'touche' && suites.intouchable?.(1 - i, q.coup, degats_de(q.coup, contre))) {
                    issue = q.coup === 'rapide' ? 'bloque' : 'esquive';
                    changer(autre, issue === 'bloque' ? 'garde' : 'esquive', issue === 'bloque' ? 0 : R.esquive);
                }
                portes.push([i, q.coup, issue, contre]);
            });
            for (const [i] of portes) b[i].porte = true;
            for (const p of portes) resoudre(...p);
            if (!combat.fini && b.some(q => q.pv <= 0)) {
                combat.fini = true;
                for (const q of b) if (q.pv <= 0) changer(q, 'ko', 0);
            }
            b.forEach(finir);
            if (!combat.fini) for (const i of [0, 1]) { obeir(i); user(i, dt); }
        }
    };
    return combat;
}
