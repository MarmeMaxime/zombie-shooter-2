/* =========================================================================
   LES RÈGLES DE LA BOXE (à deux, ou seul contre un bot), sans rien d'affiché
   Une seule machine pour les deux côtés : personne n'y a d'avantage, pas même le premier.
   Le coup rapide interrompt le lourd, le lourd passe la garde, la garde arrête le rapide,
   et une esquive au bon moment évite tout et ouvre l'adversaire (un coup y fait le double).
   La garde s'use : vide, elle casse et on reste ouvert. Et un coup lourd s'annule à son
   début, en se gardant : c'est la feinte.
   Le ring, les manches et les effets : boxe_a_deux.js. Le combat contre Gégé, dans la
   campagne, a ses propres règles : boxe.js.
   ========================================================================= */
const COUPS_BOXE = {
    // impact : du début visible du coup au contact. Tout le reste s'y accorde : c'est le temps qu'on a pour répondre.
    rapide: { impact: 0.30, duree: 0.48, degats: 7, gain: 12, sonne: 0.28 },
    lourd: { impact: 0.55, duree: 0.85, degats: 15, gain: 20, sonne: 0.45 },
    uppercut: { impact: 0.70, duree: 1.10, degats: 30, gain: 0, sonne: 0.70 }
};
const REGLES_BOXE = {
    pv: 100, jauge: 100,
    esquive: 0.34,       // évité pendant ce temps ; ratée, on reste découvert ; réussie, l'autre reste ouvert
    decouvert: 0.35, ouvert: 0.75,
    parEsquive: 18, encaisse: 6,   // ce que gagne la jauge de l'uppercut
    frein: 0.12,         // un coup arrêté par la garde se reprend plus lentement
    memoire: 0.18,       // un ordre donné un peu trop tôt n'est pas perdu
    // La garde, de 1 à 0 : ce qu'elle perd par seconde et par coup bloqué, ce qu'elle regagne poings baissés (par seconde) et en touchant
    tenir: 0.22, bloquer: 0.2, souffler: 0.3, toucher: 0.1,
    reprise: 0.4,        // ce qu'il en reste quand elle vient de casser : de quoi se couvrir un peu en se reprenant
    feinte: 0.3          // jusqu'à quand un coup lourd s'annule
};

/* suites : ce qui se voit et s'entend, { touche(qui, coup, degats, contre), bloque(qui), esquive(qui, coup), lance(qui, ordre), casse(qui), feinte(qui) }.
   États : repos, garde, frappe, esquive, decouvert, ouvert, sonne, ko, victoire. */
function combat_boxe(suites, jauges = [0, 0]) {
    const R = REGLES_BOXE;
    const b = jauges.map(jauge => ({
        pv: R.pv, jauge, souffle: 1,   // (souffle : ce qu'il reste de sa garde)
        age: 0, duree: 0, etat: 'repos', coup: null,
        garde: false, gardeAvant: false,   // la touche est tenue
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
            if (q.etat === 'frappe') changer(q, 'ouvert', R.ouvert);
            suites.esquive(1 - i, coup);
        } else if (issue === 'bloque') {
            autre.souffle -= R.bloquer;
            q.duree += R.frein;
            suites.bloque(1 - i);
        } else {
            const degats = c.degats * (contre ? 2 : 1);
            autre.pv = Math.max(0, autre.pv - degats);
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
        q.souffle = Math.min(1, q.souffle + (q.etat === 'garde' ? -R.tenir : R.souffler) * dt);
        if (q.souffle > 0 || q.etat !== 'garde') return;
        changer(q, 'ouvert', R.ouvert);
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
                const issue = autre.etat === 'esquive' && autre.age <= R.esquive + 1e-9 ? 'esquive' : autre.etat === 'garde' && q.coup === 'rapide' ? 'bloque' : 'touche';
                portes.push([i, q.coup, issue, autre.etat === 'ouvert']);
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

/* ---------- Le bot ----------
   Il a les règles de tout le monde : ni PV, ni dégâts, ni portée en plus. Il ne lit pas les
   touches : il voit ce que l'autre fait, avec un temps de réaction, et se trompe parfois.
   Il retient aussi ses habitudes : une suite de coups déjà vue plusieurs fois, il en devine la fin. */
const FORCES_BOT = {
    // reaction : en secondes ; lecture : ses chances de répondre au coup qu'il voit ; riposte : de profiter d'une ouverture ;
    // erreur : de combien il rate le bon moment ; entre : ce qu'il attend entre deux initiatives ; feinte : ses chances d'annuler un coup lourd ;
    // couvert : de se couvrir juste après avoir été touché ; memoire : de se servir d'une habitude, vue au moins « fois » fois
    normal: { reaction: 0.32, lecture: 0.48, riposte: 0.5, erreur: 0.12, entre: [0.6, 1.5], feinte: 0.12, couvert: 0.45, memoire: 0.65, fois: 2 },
    hardcore: { reaction: 0.25, lecture: 0.72, riposte: 0.7, erreur: 0.07, entre: [0.35, 1.1], feinte: 0.3, couvert: 0.6, memoire: 0.85, fois: 2 }
};
function bot_boxe(mode) {
    const f = FORCES_BOT[mode], R = REGLES_BOXE, { rapide: RAPIDE } = COUPS_BOXE;
    const chance = p => Math.random() < p;
    const entre = (a, b) => a + (b - a) * Math.random();
    const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    let vus, avant, garde, prochain, prevu, dernier, serie, vuA = 0, t = 0;   // dernier : son dernier coup vu ; serie : combien de fois de suite ; vuA : quand
    let enGarde = false;             // l'autre, la dernière fois qu'il l'a vu
    let annuler = 0;                 // quand il lèvera sa garde pour feinter, ou 0
    let sonne, ouvert = false;       // lui-même, à l'image d'avant
    let franc = false;               // son prochain lourd ne sera pas une feinte
    // Ce qu'il a retenu de l'autre pendant tout le combat
    let esquives = 0, feintes = 0;
    let ratees = 0;                  // ses coups esquivés, moins ceux qui ont touché
    const suites = {};               // après telle suite de gestes, combien de fois chacun : { rl: { r: 1, e: 3 } }
    let passe = '';                  // les trois derniers gestes de l'autre : r (rapide), l (lourd ou uppercut), e (esquive), g (garde) ; s : il vient d'être touché
    let attendu = '';                // le geste qu'il devine

    // Une nouvelle manche
    function oublier() {
        vus = [];
        avant = { etat: 'repos', age: 0 };
        garde = serie = annuler = 0;
        enGarde = sonne = franc = false;
        prevu = dernier = null;
        passe = '';
        prochain = t + entre(...f.entre);
    }
    const prevoir = (ordre, quand) => { prevu = { ordre, quand }; };
    const fort = moi => (moi.jauge >= R.jauge ? 'uppercut' : 'lourd');
    // Une garde s'use à coups rapides ; de temps en temps, un coup qui la passe
    const contre_garde = moi => (chance(0.3) ? fort(moi) : 'rapide');

    function reagir(v, moi) {
        enGarde = v.etat === 'garde';
        if (dernier === 'lourd' && v.etat !== 'frappe' && v.quand - vuA <= R.feinte + 0.02 && (enGarde || v.etat === 'repos')) feintes++;   // il s'est fait avoir : il se méfiera
        switch (v.etat) {
            case 'frappe': {
                serie = v.coup === dernier && v.quand - vuA < 1.6 ? serie + 1 : 1;
                dernier = v.coup;
                vuA = v.quand;
                const habitude = serie >= 3;                       // toujours le même coup : il finit par le voir venir
                if (!chance(f.lecture + (habitude ? 0.3 : 0) - (v.coup === 'lourd' ? Math.min(0.35, 0.07 * feintes) : 0))) return;   // (pas vu : il ne le retient pas non plus)
                const contact = v.quand + COUPS_BOXE[v.coup].impact;
                prochain = Math.max(prochain, contact + (habitude ? 0.8 : 0.25));
                if (v.coup === 'rapide') {
                    garde = contact + (habitude ? 0.8 : 0.12);     // (et il reste couvert pour le suivant)
                    if (t < contact) prevu = null;                 // (déjà arrivé : sa riposte est en route)
                } else {                                           // un lourd s'arrête d'un rapide, si on a encore le temps
                    garde = 0;
                    const arreter = v.coup === 'lourd' && t + RAPIDE.impact + 0.02 < contact && chance(0.4);
                    if (arreter) prevoir('rapide', t);
                    else prevoir('esquive', contact - R.esquive / 2 + gauss() * f.erreur);
                }
                break;
            }
            case 'ouvert': if (chance(f.riposte)) { garde = 0; prevoir('rapide', t); } break;
            case 'garde': if (chance(f.riposte)) prevoir(contre_garde(moi), t + entre(0, 0.3)); break;
            case 'esquive':                                        // dans le vide : il sera à découvert
                if (v.reponse) esquives++;
                if (moi.etat !== 'frappe' && chance(f.riposte)) { garde = 0; prevoir('rapide', t); }
                break;
            case 'sonne': if (chance(f.riposte * 0.5)) prevoir('rapide', t); break;   // il enchaîne
        }
        deviner(v);
    }

    /* ---------- Les habitudes ---------- */
    // Il note ce geste, puis se prépare à celui qui suit d'habitude
    function deviner(v) {
        const geste = v.etat === 'frappe' ? (v.coup === 'rapide' ? 'r' : 'l') : { esquive: 'e', garde: 'g', sonne: 's' }[v.etat];
        if (!geste || (geste === 'e' && v.reponse)) return;
        attendu = '';
        if (geste !== 's') for (let n = 1; n <= passe.length; n++) {
            const apres = suites[passe.slice(-n)] ??= {};
            apres[geste] = (apres[geste] || 0) + 1;
        }
        passe = (passe + geste).slice(-3);
        if ((prevu && (prevu.ordre === 'esquive' || geste === 'e')) || !chance(f.memoire)) return;   // (déjà en train de répondre à un gros coup)
        const fin = Math.max(t, v.quand + (v.etat === 'frappe' ? COUPS_BOXE[v.coup].duree : geste === 's' ? RAPIDE.sonne : R.esquive + R.decouvert));
        attendu = suite();
        if (attendu === 'r') { garde = fin + RAPIDE.impact + 0.15; prochain = Math.max(prochain, garde); }
        else if (attendu === 'l') { garde = 0; prevoir('rapide', fin + 0.04); }   // avant que le lourd arrive
        else if (attendu === 'e') {                                // il le laisse esquiver dans le vide
            garde = fin;
            prochain = Math.max(prochain, fin + R.esquive + R.decouvert);
            prevu = null;
            if (chance(0.6)) { franc = true; prevoir('lourd', fin + 0.03); }      // un lourd arrive juste quand il est à découvert
        }
    }
    // Le geste attendu, d'après la plus longue suite qu'il connaît assez ; '' s'il n'en sait rien
    function suite() {
        for (let n = passe.length; n > 0; n--) {
            const apres = Object.entries(suites[passe.slice(-n)] || {}), total = apres.reduce((s, [, fois]) => s + fois, 0);
            const mieux = apres.find(([, fois]) => fois >= 0.6 * total);
            if (total >= f.fois && mieux) return mieux[0];
        }
        return '';
    }

    // Rien ne se passe : il attaque, ou il se couvre
    function initiative(moi) {
        prochain = t + entre(...f.entre);
        if (enGarde) prevoir(contre_garde(moi), t);
        else if (chance(0.25)) garde = t + entre(0.3, 0.8);
        else prevoir(chance(moi.jauge >= R.jauge ? 0.6 : 0.3) ? fort(moi) : 'rapide', t);
    }
    // Il joue le côté i ; à appeler juste avant combat.maj
    function jouer(combat, i, dt) {
        const moi = combat.b[i], lui = combat.b[1 - i], { impact } = RAPIDE;
        t += dt;
        const surSesGants = moi.etat === 'garde' && lui.etat === 'frappe' && lui.coup === 'rapide' && avant.etat === 'frappe' && avant.age < impact && lui.age >= impact;
        if (surSesGants && (attendu === 'e' || chance(f.memoire * Math.min(1, 0.4 * ratees)))) {   // riposter maintenant, ce serait taper dans son esquive : il attend qu'elle passe
            if (prevu?.ordre === 'rapide') prevu = null; else if (prevu) prevu.quand += R.frein;
            garde = t + 0.35;
            prochain = Math.max(prochain, t + 0.95);
        } else if (surSesGants && chance(f.riposte + (serie >= 3 ? 0.4 : 0))) prevoir('rapide', t + entre(0.04, 0.12));   // il l'a senti : c'est à lui
        // reponse : c'était pour répondre à un gros coup du bot déjà bien parti, pas une habitude (un rapide ne laisse pas le temps de réagir)
        if (lui.etat !== avant.etat || lui.age < avant.age) vus.push({ quand: t - lui.age, etat: lui.etat, coup: lui.coup, reponse: moi.etat === 'frappe' && moi.coup !== 'rapide' && moi.age > 0.18 });
        avant = { etat: lui.etat, age: lui.age };

        if (moi.etat === 'ouvert' && !ouvert) ratees = Math.min(4, ratees + 1);   // esquivé !
        if (moi.etat === 'frappe' && lui.etat === 'sonne' && moi.age >= COUPS_BOXE[moi.coup].impact && moi.age - dt < COUPS_BOXE[moi.coup].impact) ratees = Math.max(0, ratees - 1);
        ouvert = moi.etat === 'ouvert';
        if (sonne && moi.etat !== 'sonne') {                       // il reprend ses esprits : jamais deux fois pareil
            prochain = Math.max(prochain, t + entre(0, 0.6));
            if (chance(f.couvert)) garde = Math.max(garde, t + entre(0.2, 0.55));
        }
        sonne = moi.etat === 'sonne';

        while (vus.length && vus[0].quand + f.reaction <= t) reagir(vus.shift(), moi);
        if (!prevu && t >= prochain && combat.libre(moi)) initiative(moi);
        if (prevu && t >= prevu.quand) {
            combat.ordonner(i, prevu.ordre);
            if (prevu.ordre === 'lourd' && !franc && chance(Math.min(0.75, f.feinte * (1 + 0.5 * esquives)))) { annuler = t + entre(0.2, R.feinte - 0.03); garde = 0; }   // plus l'autre esquive, plus il feinte
            prevu = null;
            franc = false;
        }
        const feinte = annuler > 0 && t >= annuler;
        if (feinte) annuler = 0;
        const lourd = moi.etat === 'frappe' && moi.coup === 'lourd';   // (lever la garde l'annulerait)
        moi.garde = feinte || (annuler === 0 && !lourd && t < garde && moi.souffle > 0.25);   // il baisse les poings avant que sa garde casse
    }
    oublier();
    return { jouer, oublier };
}
