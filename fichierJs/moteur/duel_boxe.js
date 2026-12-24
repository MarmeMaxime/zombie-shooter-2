/* =========================================================================
   UN DUEL DE BOXE À PART (boxe_a_deux.js) : le même talent des deux côtés, et tout pour le spectacle
   Ils attaquent sans arrêt, feintent, bloquent, esquivent et répliquent avec les règles de
   combat_boxe.js. S'y ajoutent : plus de points de vie, de grands échanges réglés d'avance (le combat
   attend), un sursis de quelques secondes à 1 PV pour celui qu'un gros coup allait finir, et une mise
   en scène (salle, feu, ralentis, dernier échange). Ce qu'ils se disent : paroles_duel.js.
   Côté 0 : le zombie. Côté 1 : le Sergent. Rien dans le jeu ne l'annonce : que ça reste ainsi.
   ========================================================================= */
const DUEL = {
    pv: 160, force: 0.8,               // plus long que les autres combats : les mêmes des deux côtés
    entree: 3.4,                       // ils tombent du plafond, l'un après l'autre
    reste: 6,                          // les coups des grands échanges ne finissent personne ; et tant qu'il peut encore être sauvé, il lui en reste assez pour qu'on voie le suivant
    // Les deux grands départs du morceau, en secondes : quand l'un se relève, et sur le coup final
    musique: 'sergentVSzombie', explosion: 270.18, apogee: 292.73
};
const DOS_AU_MUR = DUEL.pv * 0.35;
const borner = (v, a, b) => Math.max(a, Math.min(b, v));
const au_sort = (a, b) => a + Math.random() * (b - a);
// De 0 à 1, toujours le même pour le même nombre : une forme qui tient d'une image à l'autre
const brin = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/* Il voit tout sur l'instant, mais choisit d'encaisser parfois : un combat où personne ne touche ne se regarde pas.
   Le duel règle : forme (de quoi dominer un moment, ou être dominé), tient (il survit à 1 PV : il ne fait plus que
   se défendre), presse (l'autre survit : il ne le lâche pas) et fige (il laisse venir la riposte). */
function bot_virtuose() {
    const R = REGLES_BOXE, C = COUPS_BOXE, chance = p => Math.random() < p;
    let vu, suite, avant, reponse = '';   // il a déjà choisi quoi faire de ce coup ; il vient de réagir à l'état de l'autre
    let pause = 0, attente = 0, quand = 0, annule = 0;
    const moi_meme = { forme: 0, tient: false, presse: false, fige: false, oublier, jouer };

    function reposer() { attente = 0; pause = au_sort(0.12, 0.6) * (1 - moi_meme.forme); }
    function oublier() { vu = suite = false; avant = 'repos'; annule = 0; reposer(); }
    function frapper(c, i, ordre) { annule = 0; reposer(); c.ordonner(i, ordre); }

    function choisir(moi, lui) {
        const p = Math.random() - (moi.pv < DOS_AU_MUR ? 0.2 : 0) - moi_meme.forme;   // dos au mur, il se défend mieux
        if (lui.coup === 'rapide') reponse = p < 0.3 ? 'esquive' : p < 0.62 ? 'garde' : p < 0.75 ? 'echange' : '';
        else if (lui.coup === 'lourd') reponse = p < 0.58 ? 'esquive' : p < 0.74 ? 'arret' : p < 0.86 ? 'echange' : '';
        else reponse = moi.jauge >= R.jauge && chance(0.45) ? 'echange' : p < 0.62 ? 'esquive' : '';
        if (moi.souffle < 0.4 && reponse === 'garde') reponse = 'esquive';
        quand = lui.coup === 'rapide' ? C.rapide.impact - R.esquive / 2 : C[lui.coup].impact - au_sort(0.12, 0.31);   // plus il part tôt, plus une feinte le trompe
    }
    function repondre(c, i, moi, lui) {
        if (reponse === 'esquive') { if (lui.age >= quand) { c.ordonner(i, 'esquive'); reposer(); } }
        else if (reponse === 'garde') { moi.garde = true; attente = 0; pause = au_sort(0.02, 0.2); }
        else if (reponse === 'arret') frapper(c, i, 'rapide');
        else if (reponse === 'echange') frapper(c, i, lui.coup);
    }
    function punir(c, i, reste) {
        if (c.b[i].jauge >= R.jauge && reste > C.uppercut.impact && chance(0.7)) frapper(c, i, 'uppercut');
        else frapper(c, i, reste > C.lourd.impact && chance(0.3) ? 'lourd' : 'rapide');
    }
    function attaquer(c, i, moi) {
        if (moi.jauge >= R.jauge && chance(0.3)) { frapper(c, i, 'uppercut'); return; }
        const lourd = chance(0.45);
        frapper(c, i, lourd ? 'lourd' : 'rapide');
        if (lourd && chance(0.4)) annule = au_sort(0.2, R.feinte - 0.03);
    }
    function jouer(c, i, dt) {
        const moi = c.b[i], lui = c.b[1 - i], arrive = lui.etat === 'frappe' && lui.age < C[lui.coup].impact;
        const { tient } = moi_meme;
        if (!arrive) vu = false;
        if (lui.etat !== avant) { suite = false; avant = lui.etat; }
        moi.garde = false;
        if (moi.etat === 'frappe') {                                   // une feinte : il lève sa garde avant la fin
            if (annule > 0 && moi.coup === 'lourd' && moi.age >= annule) { moi.garde = moi.age < R.feinte; annule = attente = 0; pause = 0.12; }
            return;
        }
        if (tient) moi.souffle = 1;                                    // sa garde ne cède pas
        if (!c.libre(moi) || moi_meme.fige) return;
        if (arrive) {
            if (!vu) {
                vu = true;
                if (tient) { reponse = lui.coup === 'rapide' && chance(0.7) ? 'garde' : 'esquive'; quand = C[lui.coup].impact - R.esquive / 2; } else choisir(moi, lui);
            }
            repondre(c, i, moi, lui);
            return;
        }
        if (tient) return;
        attente += dt;
        if (lui.etat === 'repos' || lui.etat === 'garde') { if (attente >= (moi_meme.presse ? Math.min(pause, 0.05) : pause)) attaquer(c, i, moi); return; }
        if (suite || !['ouvert', 'decouvert', 'sonne'].includes(lui.etat)) return;
        suite = true;
        if (lui.etat === 'ouvert') punir(c, i, lui.duree - lui.age);
        else if (lui.etat === 'decouvert') frapper(c, i, chance(0.4) ? 'lourd' : 'rapide');
        else if (chance(0.7)) frapper(c, i, chance(0.35) ? 'lourd' : 'rapide');   // il enchaîne
    }
    return moi_meme;
}

/* Les grands échanges, plusieurs fois par manche. Dans chacun, un coup qui touche fait baisser la vie ; les autres
   sont bloqués ou esquivés, et cela se voit et s'entend.
   cout : ce qu'il enlève en tout à celui qui le prend ; deux : aux deux (sinon, il a un auteur) ; place : il décide lui-même où ils se tiennent */
const ECHANGES_DUEL = {
    lutte: { duree: 2, cout: 5, deux: true },               // poing contre poing
    rafale: { duree: 1.7, cout: 11, deux: true },                   // les deux frappent plus vite que l'œil
    escalade: { duree: 1.95, cout: 5, deux: true },                 // coup, esquive, coup, esquive, de plus en plus vite
    aerien: { duree: 2.6, cout: 24 },                               // l'un envoie l'autre en l'air et le rabat au sol
    croisement: { duree: 1.05, cout: 0, deux: true, place: true },  // l'un saute par-dessus l'autre : ils changent de côté
    tacle: { duree: 1.6, cout: 6, place: true },                    // il glisse au ras du sol et lui fauche les jambes : ils changent aussi de côté
    rebond: { duree: 2.2, cout: 16, place: true },                  // jeté dans les cordes, il en revient sur un poing
    mitraille: { duree: 2.3, cout: 24, place: true },               // onze coups, puis un uppercut
    air: { duree: 2.1, cout: 13, deux: true, place: true },         // ils sautent ensemble et se battent là-haut
    riposte: { duree: 2.5, cout: 36, deux: true, place: true }      // celui qui a tenu à 1 PV rend tout
};

function duel_boxe(paroles) {
    const SOL = RING_SOL, LUEURS = ['#7aff5a', '#ff8a2a'];           // le zombie, le Sergent
    const MOITIE = 115;                                              // jusqu'où ils se repoussent
    const CHUTES = [0.9, 1.7];                                       // quand chacun touche le sol
    const DECOLLE = 0.58, RABAT = 1.76, DEPART = 0.16, ARRIVEE = 0.72, BATTEMENT = 0.085, IMPACT = 0.1;
    const GLISSE = 0.22, FAUCHE = 0.4, PASSE = 0.88;
    const GENOU = 1.3, DEBOUT = 2.5, SOUFFLE = DUEL.pv / 2;          // il tombe, met un genou à terre, puis repart avec ce qu'il lui reste
    // Le scénario d'une manche : l'un domine, l'autre remonte, puis plus rien n'est écrit. Celui qui a perdu la première manche est porté dans la deuxième : on veut une belle
    const DOMINE = 0.2, PORTE = 0.42, RETARD = 56, AVANCE = 22;
    // Le dernier coup du match : ils reculent jusqu'aux cordes, se chargent, sautent, arment le poing en l'air, et leurs deux poings s'entrechoquent ; tout devient blanc, et on découvre qui l'a eu
    const RECUL = 0.9, CHARGE = 1.7, ARME = 2.15, FRAPPE = 2.66, CROISE = 2.84, ECLAIR = 3.24, VERDICT = 3.75, SAUT = 84, CORDES = -168, CONTACT = -35;
    const SECOND_SOUFFLE = 24;                                       // ce que sa riposte lui rend
    const STUPEUR = 0.9, SURSIS = 5;                                 // le ralenti du coup qui aurait dû le tuer ne lui prend rien ; combien de temps il tient, à son dernier point de vie
    const CLES = [0, 1], milieu = () => MONDE.largeur / 2;

    const bots = CLES.map(bot_virtuose);
    let ondes = [], fissures = [];                                   // fissures : où, et sa graine ; le ring garde les traces de tout le match
    const pas = [0, 0], vol = [-1, -1], tombe = [0, 0], haut = [0, 0];   // vol : depuis combien de temps il décolle, ou -1 ; tombe : la hauteur d'où il arrive ; haut : celle où un échange le porte
    let t = 0, ralenti = 0, nuit = 0, zoom = 0, but = 0, touchee = -1, toucheA = -1;
    let rafale = 0, impact = 0, feux = 0, flashs = 0, chaleur = 0, attise = 0;   // chaleur : le feu de la manche, de 0 à 1 ; attise : le coup de chaud d'un grand moment
    let coupRafale = -1, echange = 'lutte', ordre = [], pioche = [], repos = 0;   // ordre : les échanges de la manche ; la pioche ne se remplit qu'une fois vide
    let croises = false;                                             // le zombie est à droite, le Sergent à gauche
    let auteur = Math.random() < 0.5 ? 0 : 1, sauteur = 0;           // qui a eu le dernier échange à lui
    // secousse : à 1 ou moins, seulement la manette (on doit toujours voir ce qui se passe) ; coup : l'image qui sursaute ; emballe : après un ralenti, le temps rattrape son retard
    let secousse = 0, coup = 0, emballe = 0, force = 0, tremble = 0, dureeTremble = 1;
    let acte = 0, meneur = 0, porte = -1, seuils = [], grands = 0, depart = 0, ausol = 0;   // seuils : à quels points de vie viennent leurs grands échanges
    let tombeur = -1, ambiance = 1;                                  // tombeur : celui qui est à terre et va se relever, ou -1
    const releve = [false, false], sursis = [0, 0], vies = [1, 1];   // une fois chacun par match ; ce qu'il en reste ; combien de fois il peut encore tenir (deux pour celui qu'on porte)
    let stupeur = 0, riposte = -1, blanc = 0, fin = -1, acheve = -1;   // riposte : il a tenu, à lui de frapper ; acheve : celui qui a porté le dernier coup
    let centre = 0;                                                  // de combien ils ont glissé sur le ring

    const cote = i => ((i === 0) !== croises ? -1 : 1);              // -1 : à gauche ; 1 : à droite
    const infos = () => ECHANGES_DUEL[echange];
    const passe = () => infos().duree - rafale;                      // depuis combien de temps dure ce moment
    const franchit = (avant, u, quand) => avant < quand && u >= quand;
    const aller = (u, de, jusque, a, b) => a + (b - a) * borner((u - de) / (jusque - de), 0, 1);   // de a à b, pendant que u va de « de » à « jusque »
    const bond = (u, de, jusque, h) => (u < de || u > jusque ? 0 : h * Math.sin(Math.PI * (u - de) / (jusque - de)));   // le petit bond d'un corps projeté
    const cordes = i => Math.min(-40, -165 + cote(i) * centre);      // le pas qui le met dos aux cordes, où que soit le combat sur le ring
    const onde = (x, y, grosse) => ondes.push({ x, y, ne: t, grosse });
    const pousser = x => { but = borner(x, -MOITIE, MOITIE); };

    // Il donne le début de chaque manche. perdant : celui qui est mené, ou -1
    function oublier(numero, perdant) {
        sursis.fill(0); vies.fill(1); haut.fill(0); vol.fill(-1); tombe.fill(0);
        riposte = tombeur = -1;
        repos = stupeur = grands = but = ralenti = rafale = acte = 0;
        porte = perdant;
        meneur = perdant < 0 ? (Math.random() < 0.5 ? 0 : 1) : 1 - perdant;
        if (perdant >= 0) vies[perdant] = 2;
        ambiance = 2 * numero - 1;
        croises = false;
        melanger();
        seuils = Array.from({ length: 7 }, (_, k) => DUEL.pv * (0.92 - 0.12 * k + au_sort(-0.04, 0.04)));
        for (const v of bots) v.oublier();
    }

    /* ---------- Avant la première manche ---------- */
    function frapper_sol(x) {
        fissures.push([x, fissures.length + 1]);
        if (fissures.length > 9) fissures.shift();
        onde(x, SOL - 20, true);
    }
    // Rend true quand quelqu'un vient de toucher le sol
    function entrer(avant, age) {
        if (age < 2.3) nuit = 1;
        let pose = false;
        for (const i of CLES) {
            const u = (CHUTES[i] - age) / 0.35;
            tombe[i] = u > 0 ? 420 * Math.min(1, u) : 0;
            if (franchit(avant, age, CHUTES[i])) { pose = true; frapper_sol(milieu() + cote(i) * 50); }
        }
        if (franchit(avant, age, 2.3)) feux = flashs = 1;
        return pose;
    }

    /* ---------- Les grands échanges ---------- */
    // Cinq grands moments, un saut et un tacle qui les font changer de côté
    function melanger() {
        ordre = [];
        for (let k = 0; k < 5; k++) {
            if (!pioche.length) {
                pioche = ['lutte', 'rafale', 'escalade', 'aerien', 'rebond', 'mitraille', 'air'];
                for (let n = pioche.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [pioche[n], pioche[m]] = [pioche[m], pioche[n]]; }
            }
            ordre.push(pioche.shift());
        }
        const dabord = Math.random() < 0.5;
        ordre.splice(Math.random() < 0.5 ? 3 : 4, 0, dabord ? 'croisement' : 'tacle');
        ordre.splice(1, 0, dabord ? 'tacle' : 'croisement');
    }
    // Lui restera-t-il de la vie après ce moment ? Un coup sans effet ne se montre pas
    function tiendra(nom, c, qui) {
        const { cout, deux } = ECHANGES_DUEL[nom], pv = deux ? Math.min(c.b[0].pv, c.b[1].pv) : c.b[1 - qui].pv;
        return cout === 0 || pv >= cout + DUEL.reste;
    }
    function blesser(c, v, n) { const { pv } = c.b[v]; c.b[v].pv = Math.max(Math.min(pv, vies[v] > 0 && echange !== 'riposte' ? DUEL.reste + 1 : 1), pv - n); }
    // Un gros, avec son chiffre
    function blesser_fort(c, ring, v, n, x) {
        const avant = c.b[v].pv;
        blesser(c, v, n);
        const degats = avant - c.b[v].pv;
        if (degats > 0) ring.texte('-' + Math.ceil(degats), x + cote(v) * 26, SOL - 60, '#ffd060', 17, 1);
    }
    function gros_coup(ring, x, y) {
        Son.effet('coupFort');
        onde(x, y, true);
        impact = IMPACT; ralenti = 0.35; flashs = 1; feux = 0.6; secousse = 3; coup = 0.1;
        ring.chauffer(0.4);
    }
    // Il commence le prochain s'il est temps ; rend false sinon
    function commencer(c, dt) {
        const b = c.b;
        repos += dt;
        if (b.some(q => q.etat !== 'repos') || sursis[0] > 0 || sursis[1] > 0) return false;
        if (riposte >= 0 && b[1 - riposte].pv < 4) { b[riposte].pv = Math.max(b[riposte].pv, SECOND_SOUFFLE); riposte = -1; }   // l'autre ne tient plus debout : rien à lui rendre
        const suivant = acte < 2 ? meneur : 1 - auteur;              // celui qui domine a l'initiative ; ensuite, chacun son tour
        if (riposte >= 0) echange = 'riposte';
        else {
            if (repos < 2.5 || grands >= seuils.length || Math.min(b[0].pv, b[1].pv) > seuils[grands]) return false;
            const k = ordre.findIndex((nom, n) => n >= grands && tiendra(nom, c, suivant));
            if (k < 0) return false;                                 // plus assez de vie pour en montrer un : la suite se joue aux poings
            [ordre[grands], ordre[k]] = [ordre[k], ordre[grands]];
            echange = ordre[grands++];
        }
        auteur = echange === 'riposte' ? riposte : suivant;
        repos = 0;
        if (grands === 3 && ambiance % 2 === 1) ambiance++;          // à la moitié de la manche, la salle s'abîme
        rafale = infos().duree;
        coupRafale = -1;
        depart = but;
        if (echange === 'croisement') sauteur = Math.random() < 0.5 ? 0 : 1;
        if (echange === 'lutte' || echange === 'rafale') paroles.au_hasard(echange);
        return true;
    }
    // Rend true tant que l'un d'eux dure : le combat attend
    function jouer_rafale(c, ring, dt) {
        if (rafale <= 0 && !commencer(c, dt)) return false;
        const avant = passe(), x = milieu() + centre, regle = REGLES[echange];
        rafale -= dt;
        if (regle) {
            regle(c, ring, avant, passe(), x, 1 - auteur);
            if (rafale > 0) return true;
            if (echange !== 'croisement') haut.fill(0);
            if (echange === 'aerien') pas.fill(-40);
            if (echange !== 'aerien' && echange !== 'croisement') riposte = -1;
            return false;
        }
        battre(c, ring, x);
        if (rafale > 0) return true;
        onde(x, SOL - 110, true);                                    // le dernier coup les sépare
        for (const i of CLES) blesser_fort(c, ring, i, 5, x + cote(i) * 60);
        impact = IMPACT; ralenti = 0.45; flashs = 1; feux = 0.6; secousse = 3;
        pas.fill(-78);
        Son.effet('coupFort');
        return false;
    }
    // L'escalade : combien d'attaques ont déjà eu lieu ; chacune vient plus vite que la précédente
    function attaques(u) { let k = 0; for (let d = 0.36; u > d && k < 40; k++) { u -= d; d = Math.max(0.065, d * 0.8); } return k; }
    const poussee = () => (echange === 'lutte' && rafale > 0 ? 1 - rafale / infos().duree : 0);   // de 0 à 1 : ce que leur bras de fer a accumulé
    // Le bras de fer, la rafale et l'escalade : un battement après l'autre
    function battre(c, ring, x) {
        const k = echange === 'escalade' ? attaques(passe()) : Math.floor(passe() / BATTEMENT);
        if (k === coupRafale) return;
        coupRafale = k;
        if (echange === 'lutte') {                                   // l'un pousse, puis l'autre
            if (k % 3 === 0) Son.effet('coupBloque');
            ring.eclat(x + au_sort(-8, 8), SOL - 108 + au_sort(-10, 10), k % 4 === 0);
            ring.chauffer(0.05);
            secousse = 0.4 + 0.6 * poussee();
            pousser(depart + 34 * Math.sin(k * 0.55) * poussee());
        } else if (echange === 'rafale') {
            const porteCoup = k % 5 === 4, esquive = k % 5 === 3;    // un sur cinq passe, chacun son tour ; les autres finissent sur les gants
            Son.effet(porteCoup ? 'coupFort' : esquive ? 'esquive' : 'coupBloque');
            if (porteCoup) blesser(c, k % 2 ? 0 : 1, 3);
            if (!esquive) ring.eclat(x + au_sort(-16, 16), SOL - au_sort(75, 140), porteCoup);
            ring.chauffer(0.06);
            secousse = porteCoup ? 1 : 0.5;
            pousser(but + (k % 8 < 4 ? 9 : -9));
        } else {
            Son.effet('esquive');
            ring.chauffer(0.05);
            secousse = Math.min(1, 0.3 + k * 0.07);
            pousser(but + (k % 2 ? -14 : 14));
        }
    }
    /* Ceux qui sont réglés d'avance : u, depuis combien de temps ; avant, à l'image d'avant ; x, le milieu du combat ;
       v, celui qui les subit */
    const REGLES = {
        // Trois coups, un uppercut, il le suit en l'air, trois autres, et il le rabat des deux poings
        aerien(c, ring, avant, u, x, v) {
            const sens = cote(v), xv = x + sens * 38;
            for (const q of [0.12, 0.27, 0.42, 0.95, 1.12, 1.29]) if (franchit(avant, u, q)) {
                Son.effet('coupPoing');
                ring.eclat(xv + au_sort(-10, 10), SOL - 115 - haut[v], false);
                secousse = 1;
                ring.chauffer(0.08);
                blesser(c, v, 2.5);
            }
            if (franchit(avant, u, DECOLLE)) {
                blesser(c, v, 3);
                Son.effet('coupFort');
                onde(xv, SOL - 110, true);
                impact = IMPACT; ralenti = 0.3; flashs = 1; secousse = 3; coup = 0.1;
            }
            if (franchit(avant, u, 1.42)) ralenti = 0.55;            // les deux poings en l'air : on a le temps de comprendre
            if (franchit(avant, u, RABAT)) {
                blesser_fort(c, ring, v, 6, xv);
                frapper_sol(xv);
                Son.effet('explosion'); Son.effet('coupFort');
                impact = IMPACT; flashs = 1.2; feux = 0.8; secousse = 5; coup = 0.12;
                ring.chauffer(0.6);
                pousser(but + sens * 40);
            }
            const monte = (de, s) => 80 * Math.sin(Math.PI / 2 * Math.min(1, (u - de) / s));
            haut[v] = u < DECOLLE ? 0 : u < 1.42 ? monte(DECOLLE, 0.35) : u < RABAT ? 80 * (1 - ((u - 1.42) / (RABAT - 1.42)) ** 6) : 0;
            haut[auteur] = u < 0.72 ? 0 : u < 1.42 ? monte(0.72, 0.22) : Math.max(0, 80 + 14 * Math.min(1, (u - 1.42) / 0.2) - (u > 1.66 ? 94 * ((u - 1.66) / 0.24) ** 2 : 0));
        },
        // Ils se quittent accroupis, l'un saute, l'autre se baisse et file dessous. Quand chacun est arrivé, il se retourne
        croisement(c, ring, avant, u, x) {
            const e = borner((u - DEPART) / (ARRIVEE - DEPART), 0, 1);
            if (franchit(avant, u, DEPART)) { Son.effet('esquive'); onde(x + cote(sauteur) * 50, SOL - 10, false); secousse = 1; ring.chauffer(0.15); }
            if (franchit(avant, u, 0.42)) ralenti = 0.3;             // l'un au-dessus de l'autre
            if (franchit(avant, u, ARRIVEE)) { croises = !croises; frapper_sol(x + cote(sauteur) * 50); Son.effet('coupBloque'); secousse = 2; }
            haut[sauteur] = u < ARRIVEE ? 104 * Math.sin(Math.PI * e) : 0;
            pas.fill(u < ARRIVEE ? 100 * e : 0);
        },
        tacle(c, ring, avant, u, m, v) {
            if (franchit(avant, u, GLISSE)) Son.effet('esquive');
            for (let k = 0; k < 6; k++) if (franchit(avant, u, GLISSE + 0.05 + k * 0.08)) onde(m + cote(auteur) * (50 - pas[auteur]), SOL - 6, false);   // la poussière derrière lui
            if (franchit(avant, u, FAUCHE)) { gros_coup(ring, m + cote(v) * 40, SOL - 22); blesser_fort(c, ring, v, 6, m + cote(v) * 60); }
            if (franchit(avant, u, PASSE)) { croises = !croises; frapper_sol(m + cote(v) * 50); Son.effet('coupBloque'); secousse = 2; }
            pas[auteur] = u < PASSE ? aller(u, GLISSE, PASSE, 0, 100) : 0;
            pas[v] = u < PASSE ? aller(u, FAUCHE, PASSE, 0, 100) : 0;
            haut[v] = bond(u, FAUCHE, PASSE, 62);
        },
        rebond(c, ring, avant, u, x, v) {
            const corde = cordes(v);
            if (franchit(avant, u, 0.18)) { Son.effet('coupFort'); ring.eclat(x + cote(v) * 30, SOL - 115, true); secousse = 1; ring.chauffer(0.15); blesser(c, v, 4); }
            if (franchit(avant, u, 0.55)) { Son.effet('coupBloque'); secousse = 1; }   // les cordes le renvoient
            if (franchit(avant, u, 1.1)) { gros_coup(ring, x + cote(v) * 30, SOL - 110); blesser_fort(c, ring, v, 12, x + cote(v) * 38); }
            if (franchit(avant, u, 1.6)) { frapper_sol(x + cote(v) * 130); Son.effet('coupBloque'); secousse = 2; }
            pas[v] = u < 0.55 ? aller(u, 0.18, 0.55, 0, corde) : u < 1.1 ? aller(u, 0.68, 1.1, corde, 14) : aller(u, 1.1, 1.6, 14, Math.max(corde, -80));
            pas[auteur] = u < 0.18 ? 12 : u < 0.9 ? 0 : aller(u, 0.95, 1.1, 0, 14);
            haut[v] = bond(u, 1.1, 1.6, 46);
        },
        mitraille(c, ring, avant, u, x, v) {
            for (let k = 0; k < 11; k++) if (franchit(avant, u, 0.15 + k * 0.11)) {
                const bloque = k % 3 === 0;
                Son.effet(bloque ? 'coupBloque' : 'coupPoing');
                if (!bloque) blesser(c, v, 2.5);
                ring.eclat(x + cote(v) * 34 + au_sort(-8, 8), SOL - au_sort(80, 130), !bloque);
                secousse = 0.5;
                ring.chauffer(0.05);
                pousser(but + cote(v) * 8);
            }
            if (franchit(avant, u, 1.6)) { gros_coup(ring, x + cote(v) * 32, SOL - 110); blesser_fort(c, ring, v, 6.5, x + cote(v) * 38); }
            if (franchit(avant, u, 2.1)) { frapper_sol(x + cote(v) * 80); Son.effet('coupBloque'); secousse = 2; }
            pas[auteur] = 12;
            pas[v] = u < 1.6 ? 6 * Math.sin(t * 60) : aller(u, 1.6, 2.1, 0, -40);
            haut[v] = bond(u, 1.6, 2.1, 74);
        },
        air(c, ring, avant, u, x) {
            const h = u < 1.5 ? 88 * Math.sin(Math.PI / 2 * borner((u - 0.16) / 0.32, 0, 1)) : 88 * (1 - Math.min(1, (u - 1.5) / 0.25) ** 2);
            if (franchit(avant, u, 0.16)) { Son.effet('esquive'); for (const i of CLES) onde(x + cote(i) * 50, SOL - 10, false); }
            for (let k = 0; k < 6; k++) if (franchit(avant, u, 0.5 + k * 0.14)) {
                Son.effet('coupPoing');
                blesser(c, 1 - k % 2, 2.5);
                ring.eclat(x + au_sort(-12, 12), SOL - 110 - h, k % 3 === 2);
                secousse = 0.8;
                ring.chauffer(0.07);
            }
            if (franchit(avant, u, 1.38)) { gros_coup(ring, x, SOL - 110 - h); for (const i of CLES) blesser_fort(c, ring, i, 5, x + cote(i) * 40); }
            if (franchit(avant, u, 1.75)) { for (const i of CLES) frapper_sol(x + cote(i) * 120); Son.effet('coupBloque'); secousse = 2; }
            haut.fill(h);
            pas.fill(u < 0.5 ? aller(u, 0.16, 0.5, 0, 10) : u < 1.38 ? 10 : aller(u, 1.38, 1.75, 10, -72));
        },
        // Il arrête le dernier poing, puis il rend tout, jusqu'aux cordes
        riposte(c, ring, avant, u, x, v) {
            if (franchit(avant, u, 0.12)) {
                Son.effet('coupBloque'); Son.effet('pouvoirPret');
                ring.eclat(x + cote(auteur) * 20, SOL - 112, true);
                ralenti = 0.5; secousse = 2; feux = 1; flashs = 0.8;
                c.b[auteur].pv = Math.max(c.b[auteur].pv, SECOND_SOUFFLE);
            }
            if (franchit(avant, u, 0.45) && c.b[v].pv < ECHANGES_DUEL.riposte.cout + DUEL.reste) { rafale = infos().duree - 1.3; return; }   // l'autre est trop bas pour tout prendre : un seul coup, le gros
            for (let k = 0; k < 7; k++) if (franchit(avant, u, 0.5 + k * 0.12)) {
                blesser(c, v, 3.5);
                Son.effet(k % 3 === 2 ? 'coupFort' : 'coupPoing');
                ring.eclat(x + cote(v) * 34 + au_sort(-8, 8), SOL - au_sort(80, 130), k % 3 === 2);
                secousse = 0.8;
                ring.chauffer(0.08);
                pousser(but + cote(v) * 6);
            }
            if (franchit(avant, u, 1.6)) {
                gros_coup(ring, x + cote(v) * 32, SOL - 112);
                Son.effet('explosion');
                ralenti = 0.5;
                blesser_fort(c, ring, v, Math.min(11.5, Math.max(3, c.b[v].pv / 2)), x + cote(v) * 38);
            }
            if (franchit(avant, u, 1.95)) { Son.effet('coupBloque'); secousse = 2; }
            const corde = cordes(v);
            pas[auteur] = u < 0.5 ? 0 : 13;
            pas[v] = u < 0.45 ? 13 : u < 1.6 ? 5 * Math.sin(t * 60) : u < 1.95 ? aller(u, 1.6, 1.95, 0, corde) : aller(u, 2.1, 2.5, corde, Math.max(corde, -60));
            haut[v] = bond(u, 1.6, 1.95, 26);
            if (rafale > 0) return;
            for (const b of bots) b.oublier();
            acte = Math.max(acte, 1);
            if (acte === 1) meneur = auteur;
        }
    };
    /* Leurs gestes : lui, celui qui mène l'échange */
    const numero = (u, de, pasDe) => Math.floor((u - de + 1e-9) / pasDe);
    const POSES = {
        aerien(u, lui) {
            if (lui) return u < DECOLLE - 0.06 ? (Math.floor(u / 0.15) % 2 ? 'direct2' : 'jab2') : u < 0.72 ? 'uppercut3' : u < 0.92 ? 'saut2' : u < 1.42 ? (Math.floor(u / 0.17) % 2 ? 'saut2' : 'saut3') : u < 1.66 ? 'marteau1' : u < 1.98 ? 'marteau2' : 'retombe';
            return u < 0.12 ? 'bloc' : u < DECOLLE ? 'touche' : u < RABAT ? 'envol' : u < 2.2 ? 'chute2' : 'accroupi';
        },
        croisement(u, lui, i) {
            if (u < DEPART) return 'accroupi';
            if (u >= ARRIVEE) return i === sauteur ? 'accroupi' : 'redresse';
            return i !== sauteur ? 'accroupi' : u < 0.35 ? 'saut1' : 'saut2';
        },
        tacle: (u, lui) => (lui ? (u < GLISSE ? 'accroupi' : u < PASSE + 0.12 ? 'glisse' : u < 1.3 ? 'accroupi' : 'redresse')
            : u < FAUCHE ? 'bloc' : u < PASSE ? 'fauche' : u < 1.35 ? 'accroupi' : 'redresse'),
        rebond: (u, lui) => (lui ? (u < 0.1 ? 'arme2' : u < 0.42 ? 'direct2' : u < 0.8 ? 'garde1' : u < 1.05 ? 'arme' : u < 1.55 ? 'direct2' : 'retour')
            : u < 0.18 ? 'bloc' : u < 0.5 ? 'touche' : u < 0.7 ? 'etourdi' : u < 1.1 ? 'touche' : u < 1.6 ? 'envol' : u < 1.95 ? 'accroupi' : 'redresse'),
        mitraille(u, lui) {
            const k = numero(u, 0.15, 0.11);
            if (lui) return u < 1.35 ? (k % 2 === 0 ? 'jab2' : 'direct2') : u < 1.55 ? 'accroupi' : u < 1.95 ? 'uppercut3' : 'retombe';
            return u < 0.15 ? 'bloc' : u < 1.35 ? (k % 3 === 0 ? 'bloc' : 'touche') : u < 1.6 ? 'etourdi' : u < 2.1 ? 'envol' : 'accroupi';
        },
        air: (u, lui, i) => (u < 0.16 ? 'accroupi' : u < 0.45 ? 'saut1' : u < 0.5 ? 'saut2' : u < 1.38 ? (numero(u, 0.5, 0.14) % 2 === i ? 'choc' : 'envol') : u < 1.75 ? 'envol' : u < 1.95 ? 'accroupi' : 'redresse'),
        riposte(u, lui) {
            const k = numero(u, 0.5, 0.12);
            if (lui) return u < 0.45 ? 'bloc' : u < 1.3 ? (k % 2 === 0 ? 'jab2' : 'direct2') : u < 1.45 ? 'arme' : u < 1.55 ? 'arme2' : u < 2.1 ? 'direct2' : 'retour';
            return u < 0.45 ? 'direct2' : u < 1.6 ? (k % 3 === 2 ? 'etourdi' : 'touche') : u < 1.95 ? 'envol' : u < 2.3 ? 'etourdi' : 'redresse';
        },
        lutte: () => 'direct2',
        escalade(u, lui, i) { const k = Math.max(0, coupRafale); return k % 2 !== i ? 'penche' : k % 4 < 2 ? 'jab2' : 'direct2'; },
        rafale(u, lui, i) { const k = Math.max(0, coupRafale); return (k + i) % 2 === 0 ? (Math.floor(k / 2) % 2 ? 'direct2' : 'jab2') : k % 5 === 3 ? 'penche' : k % 5 === 4 ? 'touche' : 'bloc'; }
    };
    // Son geste pendant un grand moment, ou null : celui du combat
    function pose(i) {
        if (tombeur === i && ausol >= GENOU) return 'accroupi';
        if (fin >= 0) return fin < 0.3 ? 'etourdi' : fin < RECUL ? 'redresse' : fin < CHARGE ? 'accroupi' : fin < ARME ? 'saut1' : fin < FRAPPE ? 'saut2' : 'choc';
        if (vol[i] >= 0) return 'envol';
        if (acheve === i && tombe[i] > 0) return 'choc';
        return rafale > 0 ? POSES[echange](passe(), i === auteur, i) : null;
    }

    /* ---------- Qui a le dessus, et jusqu'à quand ---------- */
    function scenario(c) {
        const ecart = c.b[meneur].pv - c.b[1 - meneur].pv;
        if (acte === 0 && ecart >= RETARD) { acte = 1; meneur = 1 - meneur; }
        else if (acte === 1 && ecart >= AVANCE) acte = 2;
        for (const i of CLES) bots[i].forme = acte < 2 ? (i === meneur ? DOMINE : -DOMINE) : porte < 0 ? 0 : i === porte ? PORTE : -PORTE;
    }
    const intouchable = i => sursis[i] > 0 || riposte === i;
    // Les deux bots, juste avant combat.maj
    function jouer(c, dt) {
        scenario(c);
        for (const i of CLES) Object.assign(bots[i], { tient: intouchable(i), presse: sursis[1 - i] > 0, fige: riposte >= 0 && riposte !== i });
        for (const i of CLES) { bots[i].jouer(c, i, dt); if (c.b[i].pv < DOS_AU_MUR) paroles.glisser('dosAuMur', i, 1); }
    }
    // Un gros coup ne tue pas du premier coup : il reste debout, à 1 PV, et rien ne le touche pendant quelques secondes
    function sauve(qui) {
        if (vies[qui] <= 0) return false;
        vies[qui]--;
        if (sursis[1 - qui] === SURSIS && stupeur === STUPEUR && Math.random() < 0.5) { vies[qui] = 0; return true; }   // touchés au même instant : un seul des deux tiendra
        sursis[qui] = SURSIS;
        stupeur = STUPEUR;
        if (sursis[1 - qui] > 0) sursis[1 - qui] = vies[1 - qui] = 0;   // à deux, personne n'attaquerait plus : c'est le dernier touché qui tient
        ralenti = Math.max(ralenti, 0.9);
        flashs = 1; feux = 0.8; secousse = 5; coup = 0.15;
        return true;
    }

    /* ---------- Une fois par match, celui qu'on croit K.-O. se relève ---------- */
    const poser = q => { if (q.etat !== 'repos') { q.etat = 'repos'; q.age = q.duree = 0; } };
    // Rend true tant qu'il est à terre : le combat attend
    function compte(c, ring, dt) {
        if (tombeur < 0) {
            const v = c.vainqueur();
            if (v < 0 || releve[1 - v]) return false;
            tombeur = 1 - v;
            releve[tombeur] = true;
            ausol = 0;
            ralenti = 1.1; flashs = 1.2; impact = IMPACT;
            Son.couper_effet('foule');                               // plus un bruit : la salle y croit
            paroles.relever(tombeur);
        }
        const lui = c.b[tombeur], autre = c.b[1 - tombeur], avant = ausol;
        ausol += dt; lui.age += dt; autre.age += dt;
        Son.retenir(0.25);
        if (ausol > 0.35) poser(autre);
        if (ausol >= GENOU) { poser(lui); lui.pv = SOUFFLE * Math.min(1, (ausol - GENOU) / (DEBOUT - GENOU)); }
        if (franchit(avant, ausol, GENOU)) Son.effet('pouvoirPret');
        if (ausol < DEBOUT) return true;
        lui.pv = SOUFFLE;
        lui.jauge = REGLES_BOXE.jauge;
        lui.souffle = autre.souffle = 1;
        c.fini = false;
        frapper_sol(milieu() + centre + cote(tombeur) * 50);
        impact = IMPACT; feux = 1; flashs = 1.2; ralenti = 0.5;
        pas[1 - tombeur] = -78;
        tombeur = -1;
        melanger();
        grands = Math.min(grands, 3);
        acte = 2;
        for (const v of bots) v.oublier();
        Son.reprendre_a(DUEL.musique, DUEL.explosion);
        Son.effet('explosion'); Son.effet('foule');
        ring.chauffer(1);
        return true;
    }

    /* ---------- Le vainqueur est déjà connu : ce dernier échange ne fait que le montrer ---------- */
    const etape = (de, a) => borner((fin - de) / (a - de), 0, 1);
    // Rend true tant qu'il dure ; ensuite, le perdant tombe
    function finale(c, ring, dt) {
        const v = c.vainqueur(), x = milieu() + centre;
        if (fin < 0) { fin = 0; ralenti = but = 0; paroles.taire(); Son.couper_effet('foule'); }
        const avant = fin;
        fin += dt;
        Son.retenir(0.25);
        if (fin > RECUL && fin < CROISE && Math.floor(fin * 14) !== Math.floor(avant * 14)) secousse = 0.2 + 0.8 * etape(RECUL, CROISE);
        for (const q of c.b) { poser(q); q.age += dt; }
        if (franchit(avant, fin, RECUL)) Son.effet('pouvoirPret');
        if (franchit(avant, fin, CHARGE)) { Son.effet('esquive'); for (const i of CLES) onde(x + cote(i) * 215, SOL - 10, false); }
        if (franchit(avant, fin, ARME)) ralenti = 0.7;               // suspendus, le poing armé ; puis le temps rattrape son retard
        if (franchit(avant, fin, CROISE)) { Son.effet('coupFort'); secousse = 6; }
        if (fin >= CROISE && fin < ECLAIR) {                         // poing contre poing, aucun ne cède
            const y = SOL - 99 - SAUT;
            if (avant < CROISE) { onde(x, y, true); flashs = 1; coup = 0.12; ring.eclat(x, y, true); }
            else if (Math.floor(fin * 20) !== Math.floor(avant * 20)) { ring.eclat(x + au_sort(-12, 12), y + au_sort(-12, 12), false); secousse = 1; }
        }
        if (fin >= ECLAIR) blanc = 1;                                // personne ne voit qui a touché
        if (fin < VERDICT) return true;
        fin = -1;
        const { impact: contact } = COUPS_BOXE.lourd;
        Object.assign(c.b[v], { etat: 'frappe', coup: 'lourd', age: contact, duree: contact + 0.9, porte: true });
        Object.assign(c.b[1 - v], { etat: 'ko', age: 0, duree: 0 });
        acheve = v;
        secousse = 6;
        tombe[v] = 16;
        vol[1 - v] = 0.06;                                           // il part de là où il était
        pousser(centre - cote(v) * 60);
        onde(x, SOL - 130, true);
        Son.reprendre_a(DUEL.musique, DUEL.apogee);
        Son.effet('explosion');
        return false;
    }

    /* ---------- Le temps qui passe vraiment : un grand moment se regarde au ralenti ---------- */
    function temps(c, dt) {
        const vers = (v, cible, vitesse) => v + (cible - v) * Math.min(1, vitesse);
        // L'écran tremble : à 1 ou moins, seulement la manette
        if (secousse > 0) {
            if (secousse > 1) { force = doux(secousse); tremble = dureeTremble = 0.22; }
            Son.vibrer(Math.min(1, secousse / 6), 120);
            secousse = 0;
        }
        tremble = Math.max(0, tremble - dt);
        ralenti = Math.max(0, ralenti - dt);
        for (const i of CLES) if (sursis[i] > 0 && stupeur <= 0 && (sursis[i] -= dt) <= 0) { sursis[i] = 0; riposte = i; }   // en vraies secondes, même au ralenti
        stupeur = Math.max(0, stupeur - dt);
        const charge = c.b.some(q => q.etat === 'frappe' && q.coup === 'uppercut' && q.age < COUPS_BOXE.uppercut.impact)
            || (tombeur >= 0 && ausol > 0.6) || poussee() > 0.35 || fin > RECUL;
        nuit = vers(nuit, charge ? 1 : 0, dt * 12);
        zoom = vers(zoom, ralenti > 0 || fin > ARME ? 1 : 0, dt * 9);
        coup = Math.max(0, coup - dt * 0.6);
        if (fin < 0) blanc = Math.max(0, blanc - dt / 0.7);
        emballe = ralenti > 0 ? 0.4 : Math.max(0, emballe - dt);
        const q = dt * (ralenti > 0 ? 0.35 : emballe > 0 ? 1.6 : sursis[0] > 0 || sursis[1] > 0 ? 1.4 : 1);
        t += q;
        impact = Math.max(0, impact - dt);
        feux = Math.max(0, feux - dt);
        flashs = Math.max(0, flashs - dt);
        chaleur = vers(chaleur, ambiance / 6, dt * 2);
        attise = vers(attise, Math.min(1, feux * 2.5), dt * 9);
        for (const i of CLES) if (vol[i] >= 0 && (vol[i] += q) > 0.62) { vol[i] = -1; frapper_sol(milieu() + centre + cote(i) * 60); }
        centre = vers(centre, but, q * 7);
        for (const i of CLES) placer(c, i, q);
        ondes = ondes.filter(o => t - o.ne <= 0.45);
        return q;
    }
    // Un pas en arrière entre deux échanges ; ils se rejoignent pour frapper
    function placer(c, i, q) {
        const vers = (cible, vitesse) => pas[i] + (cible - pas[i]) * Math.min(1, q * vitesse);
        if (fin < 0 && tombe[i] > 0) tombe[i] = Math.max(0, tombe[i] - 150 * q);
        if (fin >= 0) {
            pas[i] = fin < CHARGE ? vers(CORDES, 7) + (fin > RECUL ? Math.sin(t * 55 + i) : 0)
                : CORDES + (CONTACT - CORDES) * etape(CHARGE, CROISE) + (fin > CROISE ? 1.5 * Math.sin(t * 70) * cote(i) : 0);
        } else if (c.b[i].etat === 'ko') pas[i] = vers(-46, 6);      // il part dans les cordes
        else if (rafale > 0) {
            if (infos().place) return;
            const ici = { lutte: -13, rafale: 12, escalade: Math.max(0, coupRafale) % 2 === i ? 14 : -8, aerien: i === auteur ? 6 : 2 }[echange];
            pas[i] = ici + (echange === 'aerien' ? 0 : 3) * Math.sin(t * 60 + i);
        } else {
            const calme = c.b[i].etat === 'repos' && c.b[1 - i].etat !== 'frappe';
            pas[i] = vers(calme ? -16 - 9 * Math.sin(t * 5 + i * 2) : 0, calme ? 6 : 16);
        }
    }
    // À quelle hauteur il est : il arrive du plafond, ou un uppercut vient de le soulever
    const hauteur = i => (fin > CHARGE ? SAUT * Math.sin(Math.PI / 2 * etape(CHARGE, ARME + 0.15)) : tombe[i]) + haut[i] + (vol[i] >= 0 ? 74 * Math.sin(Math.PI * Math.min(1, vol[i] / 0.62)) : 0);

    /* ---------- Les coups du combat ---------- */
    // Un coup vient de porter sur ce côté ; rend true si les deux se touchent au même instant
    function touche(qui, nom, contre, x, y) {
        const ensemble = touchee === 1 - qui && toucheA === t, uppercut = nom === 'uppercut', gros = contre || nom !== 'rapide';
        touchee = qui;
        toucheA = t;
        if (!ensemble) pousser(but + cote(qui) * (uppercut ? 70 : gros ? 34 : 12));
        if (uppercut) { impact = IMPACT; vol[qui] = 0; flashs = 0.8; }
        if (gros) { coup = uppercut ? 0.08 : 0; secousse = uppercut ? 3 : 1; }
        if (contre) ralenti = Math.max(ralenti, 0.22);
        if (gros && Math.abs(but) >= MOITIE && but < 0 === cote(qui) < 0) pas[qui] = -52;   // dans les cordes, qui le renvoient
        if (gros || ensemble) onde(x, y, uppercut || ensemble);
        if (ensemble) ralenti = Math.max(ralenti, 0.35);
        if (contre || uppercut) paroles.glisser('touche', qui, 8);
        return ensemble;
    }
    function esquive(qui, nom) {
        if (nom === 'rapide') return;
        ralenti = Math.max(ralenti, (nom === 'uppercut' ? 0.6 : 0.3) * (sursis[qui] > 0 ? 0.4 : 1));   // quand il survit, tout va vite
        paroles.glisser('esquive', qui, 8);
    }
    function manche_finie() { ralenti = 1.3; coup = 0.15; feux = 1.4; flashs = 1.6; if (acheve < 0) impact = IMPACT; }

    /* ---------- Dessin ---------- */
    const tout = ctx => ctx.fillRect(-200, -200, MONDE.largeur + 400, MONDE.hauteur + 400);
    const montre_impact = () => impact > 0 && !effets_reduits();     // l'instant du choc : plus de salle, seulement leurs silhouettes
    // L'image se rapproche d'eux pendant un ralenti, et tremble ; rend false si elle n'a pas bougé
    function cadrer(ctx) {
        const z = 1 + 0.14 * zoom + coup + (rafale > 0 && echange !== 'aerien' && !infos().place ? 0.10 : 0), x = milieu() + centre, y = SOL - 40;
        const f = tremble > 0 ? force * tremble / dureeTremble : 0;
        if (z < 1.001 && !f) return false;
        ctx.translate(x + au_sort(-f, f), y + au_sort(-f, f));
        ctx.scale(z, z);
        ctx.translate(-x, -y);
        return true;
    }
    // Par-dessus tout, le temps d'un doute
    function dessiner_blanc(ctx) {
        if (blanc <= 0) return;
        ctx.globalAlpha = doux(blanc); ctx.fillStyle = '#ffffff'; tout(ctx);
        ctx.globalAlpha = 1;
    }
    // Un projecteur : sa source, puis ce qu'il éclaire au sol
    function faisceau(ctx, x, l, bas, large) {
        ctx.beginPath();
        ctx.moveTo(x - l, -20); ctx.lineTo(x + l, -20); ctx.lineTo(bas + large, SOL + 6); ctx.lineTo(bas - large, SOL + 6);
        ctx.fill();
    }
    // Peu à peu, la salle s'abîme : des projecteurs à leurs couleurs, puis des braises, le feu aux poteaux, et la lumière qui lâche
    function salle(ctx) {
        if (ambiance >= 5) { ctx.fillStyle = 'rgba(16, 4, 8, 0.34)'; tout(ctx); }
        if (ambiance >= 2) for (const i of CLES) {
            const bas = milieu() + centre + cote(i) * 70 + 60 * Math.sin(t * 1.3 + i * 2.4);
            ctx.globalAlpha = ambiance >= 5 ? 0.24 : 0.15;
            ctx.fillStyle = LUEURS[i];
            faisceau(ctx, milieu() + cote(i) * 230, 10, bas, 75);
            ovale(ctx, bas, SOL + 4, 75, 10);
        }
        ctx.globalAlpha = 1;
        if (nuit < 0.02) return;
        const x = milieu() + centre;                                 // la salle s'éteint quand un uppercut se charge : il ne reste que le projecteur
        ctx.fillStyle = `rgba(0, 0, 0, ${0.6 * nuit})`; tout(ctx);
        ctx.fillStyle = `rgba(255, 244, 200, ${0.13 * nuit})`; faisceau(ctx, x, 30, x, 165);
        ctx.fillStyle = `rgba(255, 244, 200, ${0.24 * nuit})`; ovale(ctx, x, SOL + 4, 165, 18);
    }
    // La lumière qui gonfle entre leurs deux poings, moitié l'un, moitié l'autre
    function boule_de_force(ctx) {
        const f = poussee(), x = milieu() + centre, y = SOL - 108, r = 8 + 34 * f + 3 * Math.sin(t * 50);
        if (f <= 0) return;
        ctx.globalAlpha = doux(0.85);
        for (let k = 0; k < 18; k++) {
            const a = k * Math.PI / 9 + 0.17, d = r * (1.1 + 1.3 * brin(Math.floor(t * 22) * 1.7 + k * 5.3)), dx = Math.cos(a), dy = Math.sin(a);
            ctx.strokeStyle = k % 3 === 0 ? '#fff6c0' : LUEURS[dx < 0 === cote(0) < 0 ? 0 : 1];
            ligne(ctx, [[x + dx * r * 0.8, y + dy * r * 0.8], [x + dx * d, y + dy * d]], 2 + 3 * f);
        }
        ctx.globalAlpha = doux(0.45);
        for (const i of CLES) {
            ctx.fillStyle = LUEURS[i];
            ctx.beginPath();
            ctx.arc(x, y, r * 1.3, Math.PI / 2, Math.PI * 1.5, cote(i) > 0);
            ctx.fill();
        }
        ctx.globalAlpha = doux(0.95); ctx.fillStyle = '#fffbe6'; ovale(ctx, x, y, r * 0.62, r * 0.62);
        ctx.globalAlpha = 1;
    }
    // Le noir, et des traits qui partent du choc
    function choc(ctx) {
        const x = milieu() + centre, y = SOL - 100;
        ctx.fillStyle = '#0c0a10'; tout(ctx);
        for (let k = 0; k < 44; k++) {
            const a = k * Math.PI / 22 + brin(k) * 0.12, d = 95 + 70 * brin(k * 2.7), dx = Math.cos(a), dy = Math.sin(a);
            ctx.strokeStyle = k % 4 === 0 ? LUEURS[0] : k % 4 === 2 ? LUEURS[1] : '#fff6c0';
            ligne(ctx, [[x + dx * d, y + dy * d * 0.8], [x + dx * 900, y + dy * 720]], 1.5 + 5 * brin(k * 1.3));
        }
    }
    // La même silhouette, d'une seule couleur (2 : blanche)
    const ombres = [new Map(), new Map(), new Map()];
    function ombre(img, i) {
        if (!image_prete(img)) return img;
        if (!ombres[i].has(img)) {
            const o = document.createElement('canvas'), g = o.getContext('2d');
            o.width = img.width; o.height = img.height;
            g.drawImage(img, 0, 0);
            g.globalCompositeOperation = 'source-in';
            g.fillStyle = LUEURS[i] || '#fffaf0';
            g.fillRect(0, 0, o.width, o.height);
            ombres[i].set(img, o);
        }
        return ombres[i].get(img);
    }
    /* Le feu : quelques flammes dès le début, le ring encerclé à la fin ; chaque grand moment l'attise. */
    FLAMMES_DUEL ??= images('effets/flammes/flamme', 12);
    function flamme(ctx, x, base, h, large, n, a) {
        const l = large * 1.47, img = FLAMMES_DUEL[Math.floor((t * 1.5 + brin(n)) * 12) % 12];
        if (!image_prete(img)) return;
        ctx.globalAlpha = a;
        ctx.drawImage(img, x - l / 2, base - h, l, h);
    }
    // Le rideau derrière le ring, puis la rampe devant : elle reste sous leurs pieds et au-dessus des répliques
    function dessiner_feux(ctx, devant) {
        if (montre_impact()) return;
        const m = milieu(), vif = Math.min(1, chaleur + 0.5 * attise), n = effets_reduits() ? 12 : devant ? 26 : 22;
        for (let k = 0; k <= n; k++) {
            const x = m + (k * 2 / n - 1) * (devant ? 270 : 232) + 8 * brin(k * 1.9), danse = 0.65 + 0.35 * Math.sin(t * 2.3 + k * 1.7) * Math.sin(t * 1.3 + k * 0.6);
            if (devant) flamme(ctx, x, 366, 9 + 19 * vif * danse, 15, k, 0.95);
            else flamme(ctx, x, 226, 12 + 62 * vif * danse, 21, k + 50, 0.5 + 0.25 * vif);
        }
        for (const c of [-1, 1]) for (let k = 0; k < 3; k++)         // les quatre poteaux
            flamme(ctx, m + c * (devant ? 281 : 238) + (k === 2 ? 0 : k * 16 - 8), devant ? 290 : 186, (28 + 60 * vif + 45 * attise) * (k === 2 ? 1 : 0.6), k === 2 ? 24 : 15, k + c * 9 + 120, 0.95);
        ctx.globalAlpha = 1;
    }
    // Au sol et dans le public, avant les boxeurs
    function sol(ctx) {
        ctx.strokeStyle = 'rgba(10, 20, 32, 0.75)';
        for (const [x, g] of fissures) for (let b = 0; b < 9; b++) {
            const a = b * 2 * Math.PI / 9 + brin(g * 7 + b), points = [];
            for (let k = 0; k < 4; k++) {
                const d = k * (9 + 7 * brin(g + b * 3.1));
                points.push([x + Math.cos(a + (k ? 0.7 * (brin(g * 3 + b * 5 + k) - 0.5) : 0)) * d, SOL + 2 + Math.sin(a) * d * 0.26]);
            }
            ligne(ctx, points, 2);
        }
        if (chaleur > 0.3) for (const [x, g] of fissures) for (let k = 0; k < 3; k++) flamme(ctx, x + (k - 1) * 17, SOL + 4 + k % 2 * 4, 8 + 17 * chaleur, 10, g * 5 + k, 0.85);   // le feu sort des fissures
        ctx.fillStyle = '#ffffff';
        if (flashs > 0) for (let k = 0; k < (effets_reduits() ? 2 : 9); k++) {   // les photos du public
            const n = Math.floor(t * 14) * 3.7 + k * 11.3, x = brin(n) * MONDE.largeur, y = 150 + 55 * brin(n + 0.6), c = 3 + 5 * brin(n + 0.2);
            ctx.globalAlpha = doux(0.9); ctx.fillRect(x - c, y - 1, 2 * c, 2); ctx.fillRect(x - 1, y - c, 2, 2 * c);
            ctx.globalAlpha = doux(0.25); ovale(ctx, x, y, c * 1.8, c * 1.8);
        }
        ctx.globalAlpha = 1;
    }
    // Derrière le boxeur, dans son sens : les traînées de ses gestes, et sa jauge pleine qui déborde. elan : de combien il s'avance
    function derriere(ctx, i, q, img, x, y, l, h, elan) {
        const debout = q.etat !== 'ko';
        if ((q.jauge >= REGLES_BOXE.jauge || fin > RECUL) && debout) for (let k = 0; k < 14; k++) {
            const m = (t * 70 + k * 37) % 120, c = 7 * (1 - m / 120) + 2;
            ctx.globalAlpha = 0.75 * (1 - m / 120);
            ctx.fillStyle = k % 3 === 0 ? '#fff6c0' : LUEURS[i];
            ctx.fillRect(Math.round(x + l * 0.36 - 44 + k * 23 % 88 + 5 * Math.sin(m / 12 + k)), Math.round(SOL - m), c, c);
        }
        if ((q.pv < DOS_AU_MUR || tombeur === i || fin >= 0) && debout) {   // dos au mur : tout son corps rayonne
            const e = 5 + 3 * Math.sin(t * 13);
            ctx.globalAlpha = 0.34 + 0.12 * Math.sin(t * 13);
            for (const [dx, dy] of [[e, 0], [-e, 0], [0, e], [0, -e]]) ctx.drawImage(ombre(img, i), x + dx, y + dy, l, h);
        }
        const penche = q.etat === 'esquive', contact = q.etat === 'frappe' ? COUPS_BOXE[q.coup].impact : 0;
        if (penche || rafale > 0 || fin > CHARGE || (contact && q.age > contact - 0.08 && q.age < contact + 0.16)) for (let k = 3; k > 0; k--) {
            ctx.globalAlpha = (penche ? 1 - Math.min(1, q.age / q.duree) * 0.7 : 1) * 0.16 * (4 - k);
            ctx.drawImage(ombre(img, i), penche ? x - elan * k / 3.2 : x - 11 * k, y, l, h);
        }
        ctx.globalAlpha = 1;
    }
    // Les gros coups soufflent autour d'eux et soulèvent la poussière
    function devant(ctx) {
        boule_de_force(ctx);
        if (ambiance >= 3) for (let k = 0; k < 26; k++) {            // le plafond brûle
            const h = (t * (38 + k % 5 * 9) + k * 47) % 340, c = 2 + k % 3;
            ctx.globalAlpha = 0.8 * (1 - h / 340);
            ctx.fillStyle = k % 3 === 0 ? '#ffd060' : '#ff7a1a';
            ctx.fillRect(Math.round(MONDE.largeur * brin(k * 3.3) + 14 * Math.sin(h / 25 + k)), Math.round(h - 20), c, c);
        }
        for (const o of ondes) {
            const q = Math.min(1, (t - o.ne) / 0.45), r = (o.grosse ? 130 : 62) * (1 - (1 - q) ** 2), n = o.grosse ? 16 : 8, e = (o.grosse ? 7 : 4) * (1 - q) + 1;
            ctx.globalAlpha = doux(0.8 * (1 - q));
            ctx.strokeStyle = '#fff6c0';
            ctx.lineWidth = e;
            ctx.beginPath(); ctx.arc(o.x, o.y, r + 6, 0, Math.PI * 2); ctx.stroke();
            for (let k = 0; k < n; k++) {
                const a = k * 2 * Math.PI / n + 0.2, d = 18 + r, d2 = d + 26 * (1 - q);
                ligne(ctx, [[o.x + Math.cos(a) * d, o.y + Math.sin(a) * d], [o.x + Math.cos(a) * d2, o.y + Math.sin(a) * d2]], e);
            }
            ctx.globalAlpha = 0.4 * (1 - q);
            ctx.fillStyle = '#d8ccb4';
            for (let k = 0; k < 10; k++) ovale(ctx, o.x + (k % 2 ? -1 : 1) * (12 + k * 5 + 60 * q), SOL + 3 - k % 4 * 6 * q, 4 + 7 * q, 3 + 4 * q);
        }
        ctx.globalAlpha = 1;
    }

    return {
        oublier, entrer, jouer, temps, cote, pose, hauteur, sauve, intouchable, touche, esquive, manche_finie,
        rafale: jouer_rafale, compte, finale,
        a_terre: () => tombeur >= 0,
        en_finale: () => fin >= 0,
        centre: () => centre,
        pas: i => pas[i],
        accroupi: (i, age) => age < CHUTES[i] + 0.35,                // il vient d'atterrir : le temps de se relever
        secouer(f) { secousse = f; },
        impact: montre_impact, cadrer, salle, sol, choc, derriere, devant, feux: dessiner_feux, blanc: dessiner_blanc,
        silhouette: (ctx, img, x, y, l, h) => ctx.drawImage(ombre(img, 2), x, y, l, h),
        // Pour les vérifications
        etat: () => ({ rafale, echange, sursis, vies, riposte, acte, meneur, grands, fin, tombeur, ambiance }),
        essayer(nom, c, i = 0) { echange = nom; auteur = i; rafale = ECHANGES_DUEL[nom].duree; coupRafale = -1; depart = but; sauteur = i; }
    };
}
let FLAMMES_DUEL = null;   // chargées au premier duel
