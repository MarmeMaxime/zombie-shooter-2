/* =========================================================================
   CEUX QUI BOXENT TOUT SEULS (les règles : combat_boxe.js)
   Un adversaire a deux fonctions : jouer(combat, i, dt), à appeler juste avant combat.maj, et
   oublier(), à chaque nouvelle manche.
   Le bot a les règles de tout le monde : ni PV, ni dégâts, ni portée en plus. Il ne lit pas les
   touches : il voit ce que l'autre fait, avec un temps de réaction, et se trompe parfois.
   Il retient aussi ses habitudes : une suite de coups déjà vue plusieurs fois, il en devine la fin.
   Si une force ou un style change, les cotes des paris (pari.js) sont à remesurer :
   node outils/simulation_bots.js
   ========================================================================= */
const FORCES_BOT = {
    // reaction : en secondes ; lecture : ses chances de répondre au coup qu'il voit ; riposte : de profiter d'une ouverture ;
    // erreur : de combien il rate le bon moment ; entre : ce qu'il attend entre deux initiatives ; feinte : ses chances d'annuler un coup lourd ;
    // couvert : de se couvrir juste après avoir été touché ; memoire : de se servir d'une habitude, vue au moins « fois » fois ;
    // punir : de placer son uppercut dans une ouverture ; fort : de préférer un gros coup quand il attaque ; abri : de se couvrir plutôt que d'attaquer
    normal: { reaction: 0.32, lecture: 0.46, riposte: 0.5, erreur: 0.12, entre: [0.6, 1.5], feinte: 0.12, couvert: 0.45, memoire: 0.65, fois: 2, punir: 0.25, fort: 0.3, abri: 0.25 },
    hardcore: { reaction: 0.25, lecture: 0.7, riposte: 0.7, erreur: 0.07, entre: [0.35, 1.1], feinte: 0.3, couvert: 0.6, memoire: 0.85, fois: 2, punir: 0.45, fort: 0.3, abri: 0.25 }
};
// La façon de se battre de chacun. Elle ne change que ses choix : les règles, le temps de réaction et la précision restent ceux de la difficulté
const style_bot = (lecture, riposte, de, a, feinte, couvert, punir, fort, abri) => ({ lecture, riposte, entre: [de, a], feinte, couvert, punir, fort, abri });
const STYLES_BOT = {
    fonceur: { normal: style_bot(0.18, 0.25, 0.3, 0.9, 0.04, 0.1, 0.1, 0.3, 0.02), hardcore: style_bot(0.5, 0.55, 0.1, 0.45, 0.08, 0.2, 0.3, 0.2, 0.02) },
    guetteur: { normal: style_bot(0.55, 0.65, 1.2, 2.2, 0.05, 0.6, 0.3, 0.35, 0.65), hardcore: style_bot(0.6, 0.66, 1.2, 2.2, 0.1, 0.6, 0.3, 0.35, 0.7) },
    feinteur: { normal: style_bot(0.62, 0.75, 0.3, 0.9, 0.4, 0.6, 0.55, 0.45, 0.12), hardcore: style_bot(0.76, 0.9, 0.2, 0.6, 0.45, 0.7, 0.75, 0.45, 0.12) },
    // Rien pour rire : il lit, il pare, il punit
    methodique: { normal: style_bot(0.75, 0.78, 0.6, 1.2, 0, 0.7, 0.65, 0.4, 0.42), hardcore: style_bot(0.8, 0.78, 0.86, 1.16, 0, 0.8, 0.85, 0.35, 0.45) },
    // Patient, menteur, et il apprend : plus il voit un coup, mieux il y répond
    renard: { normal: style_bot(0.64, 0.57, 0.35, 1.21, 0.5, 0.85, 0.61, 0.61, 0.31), hardcore: style_bot(0.64, 0.9, 0.35, 1.1, 0.5, 0.75, 0.8, 0.8, 0.25) }
};
// Brutus s'est déjà battu contre Gégé : il ne tape jamais dans sa garde. Il attend son coup, l'esquive, et le fait payer
STYLES_BOT.fonceurContreGege = { normal: style_bot(0.7, 0.7, 0.4, 1.2, 0, 0, 0.8, 1, 0), hardcore: style_bot(0.8, 0.8, 0.3, 0.9, 0, 0, 0.9, 1, 0) };
// Leur version quand personne ne joue : l'un moins sûr de lui, l'autre plus. Contre un joueur, rien ne change
const STYLES_ENTRE_BOTS = {
    feinteur: { normal: style_bot(0.54, 0.75, 0.3, 0.9, 0.4, 0.6, 0.55, 0.25, 0.12), hardcore: style_bot(0.68, 0.9, 0.2, 0.6, 0.45, 0.7, 0.62, 0.45, 0.12) },
    renard: { normal: style_bot(0.68, 0.57, 0.35, 1.21, 0.5, 0.85, 0.72, 0.61, 0.31), hardcore: style_bot(0.7, 0.75, 0.35, 1.1, 0.5, 0.75, 0.8, 0.8, 0.25) }
};
// style : une clé de STYLES_BOT, ou rien ; entreBots : l'autre est un bot aussi ;
// lucide : moins de 1, cet adversaire le déroute (il n'en retient rien, et réagit moins souvent)
function bot_boxe(mode, style, entreBots = false, lucide = 1) {
    const patient = style === 'fonceurContreGege';   // il n'attaque pas : il attend l'erreur de l'autre
    const f = { ...FORCES_BOT[mode], ...(style && ((entreBots && STYLES_ENTRE_BOTS[style]) || STYLES_BOT[style])[mode]) }, R = REGLES_BOXE, { rapide: RAPIDE } = COUPS_BOXE;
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
    let tout = '';                   // tous ses gestes, même ses réponses : un bot qui a un style remarque aussi une suite qui tourne en rond
    let esquivait = false, cassee = false;   // son esquive vient de servir ; il a déjà vu cette garde cassée
    const connus = { rapide: 0, lourd: 0, uppercut: 0 };   // (le renard) combien de fois il a vu chacun de ses coups, toutes manches confondues
    // Ce qu'il a appris de ce coup : de rien, la première fois, à 0,5 de chances en plus
    const acquis = coup => (style === 'renard' ? Math.min(0.5, 0.02 * connus[coup]++) : 0);

    // Une nouvelle manche
    function oublier() {
        vus = [];
        avant = { etat: 'repos', age: 0 };
        garde = serie = annuler = 0;
        enGarde = sonne = franc = false;
        prevu = dernier = null;
        passe = tout = '';
        prochain = t + entre(...f.entre);
    }
    const prevoir = (ordre, quand) => { prevu = { ordre, quand }; };
    // Le plus souvent, il garde son uppercut pour une ouverture
    const fort = moi => (moi.jauge >= R.jauge && chance(0.25) ? 'uppercut' : 'lourd');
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
                const habitude = serie >= 3 && lucide === 1;                       // toujours le même coup : il finit par le voir venir
                if (!chance(lucide * (f.lecture + acquis(v.coup) + (habitude ? 0.3 : 0) - (v.coup === 'lourd' ? Math.min(0.35, 0.07 * feintes) : 0)))) return;   // (pas vu : il ne le retient pas non plus)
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
            case 'ouvert': if (prevu?.ordre !== 'uppercut' && moi.etat !== 'frappe' && chance(f.riposte)) { garde = 0; prevoir('rapide', t); } break;
            case 'garde': if (!patient && chance(f.riposte)) prevoir(contre_garde(moi), t + entre(0, 0.3)); break;
            case 'esquive':                                        // dans le vide : il sera à découvert
                if (v.reponse) esquives++;
                if (moi.etat !== 'frappe' && chance(f.riposte)) { garde = 0; prevoir('rapide', t); }
                break;
            case 'sonne': if (chance(f.riposte * 0.5)) prevoir('rapide', t); break;   // il enchaîne
        }
        if (lucide === 1) deviner(v);
    }

    /* ---------- Les habitudes ---------- */
    // Il note ce geste, puis se prépare à celui qui suit d'habitude
    function deviner(v) {
        const geste = v.etat === 'frappe' ? (v.coup === 'rapide' ? 'r' : 'l') : { esquive: 'e', garde: 'g', sonne: 's' }[v.etat];
        if (style && geste && geste !== 's') {
            tout = (tout + geste).slice(-12);
            const apres = boucle();
            if (apres && chance(0.92)) { attendu = apres; preparer(v, geste); return; }
        }
        if (!geste || (geste === 'e' && v.reponse)) return;
        attendu = '';
        if (geste !== 's') for (let n = 1; n <= passe.length; n++) {
            const apres = suites[passe.slice(-n)] ??= {};
            apres[geste] = (apres[geste] || 0) + 1;
        }
        passe = (passe + geste).slice(-3);
        if ((prevu && (prevu.ordre === 'esquive' || geste === 'e')) || !chance(f.memoire)) return;   // (déjà en train de répondre à un gros coup)
        attendu = suite();
        preparer(v, geste);
    }
    // Une suite de un à quatre gestes répétée sans rien changer : celui qui vient après ; '' sinon
    function boucle() {
        for (let p = 1; p <= 4; p++) {
            const l = tout.slice(-Math.max(4, 2 * p));
            if (l.length >= Math.max(4, 2 * p) && l.slice(p) === l.slice(0, -p)) return tout.at(-p);
        }
        return '';
    }
    // Il se prépare au geste attendu, qui viendra quand celui-ci sera fini
    function preparer(v, geste) {
        const fin = Math.max(t, v.quand + (v.etat === 'frappe' ? COUPS_BOXE[v.coup].duree : geste === 's' ? RAPIDE.sonne : R.esquive + R.decouvert));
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
        if (patient) return;
        if (enGarde) prevoir(contre_garde(moi), t);
        else if (chance(f.abri)) garde = t + entre(0.3, 0.8);
        else prevoir(chance(moi.jauge >= R.jauge ? 2 * f.fort : f.fort) ? fort(moi) : 'rapide', t);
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
        // Il sent son esquive passer, et la garde céder sous son poing : s'il a sa jauge, il n'attend pas de le voir
        const servi = moi.etat === 'esquive' && moi.reussie, cede = lui.etat === 'ouvert' && moi.etat === 'frappe';
        if (((servi && !esquivait) || (cede && !cassee)) && moi.jauge >= R.jauge && chance(f.punir)) { garde = 0; prevoir('uppercut', cede ? t + Math.max(0, moi.duree - moi.age) : t + entre(0.04, 0.16)); }
        else if (servi && !esquivait && patient) prevoir('lourd', t + entre(0.02, 0.1));
        esquivait = servi;
        cassee = cede;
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

/* ---------- Gégé ----------
   Toujours en garde, et un seul coup, le lourd. Il ne feinte pas, n'esquive pas, et ne retient rien. */
function bot_colosse(mode) {
    // entre : ce qu'il attend entre deux coups ; riposte : ses chances de répondre à ce qui vient de taper dans sa garde, ou dans le vide
    const { entre: [de, a], riposte } = { normal: { entre: [0.7, 1.7], riposte: 0.4 }, hardcore: { entre: [0.5, 1.3], riposte: 0.5 } }[mode];
    let attente, vu;                 // vu : l'occasion du moment, il y a déjà réfléchi
    const attendre = () => { attente = de + (a - de) * Math.random(); };
    function oublier() { vu = false; attendre(); }
    function jouer(combat, i, dt) {
        const moi = combat.b[i], lui = combat.b[1 - i];
        const occasion = lui.etat === 'decouvert' || (lui.etat === 'frappe' && lui.age >= COUPS_BOXE[lui.coup].impact && moi.etat === 'garde');
        if (occasion && !vu && Math.random() < riposte) attente = 0;
        vu = occasion;
        moi.garde = moi.etat !== 'frappe';   // (la lever trop tôt annulerait son coup)
        if (!combat.libre(moi) || (attente -= dt) > 0) return;
        combat.ordonner(i, 'lourd');
        moi.garde = false;
        attendre();
    }
    oublier();
    return { jouer, oublier };
}

/* ---------- Qui peut monter sur le ring ----------
   Les persos du camp, et ceux qui n'existent que pour la boxe. */
const PUGILISTES = {
    soldat: { bot: 'methodique', texte: 'Ne feinte jamais. Ne pardonne rien.' },
    brute: { bot: 'fonceur', texte: 'Attaque sans arrêt.' },
    grenadier: { bot: 'guetteur', texte: 'Attend ta faute, bien à l\'abri.' },
    lassie: { bot: 'feinteur', texte: 'Feinte, et punit ceux qui y croient.' },
    sergent: { bot: 'renard', texte: 'Prend son temps, et s\'habitue à toi.', nom: 'Sergent' },
    gege: { texte: 'Que des coups forts. Garde incassable.', nom: 'Gégé', solide: true }   // dans l'arène des bots seulement (pari.js)
};
// Celui-ci, face à un autre bot
function bot_entre_bots(mode, id, autre) {
    if (id === 'gege') return bot_colosse(mode);
    const sait = id === 'brute' && autre === 'gege';
    const lucide = autre !== 'gege' ? 1 : (sait ? { normal: 0.7, hardcore: 0.5 } : { normal: 0.88, hardcore: 0.35 })[mode];
    return bot_boxe(mode, sait ? 'fonceurContreGege' : PUGILISTES[id].bot, true, lucide);
}
