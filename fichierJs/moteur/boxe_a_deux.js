/* =========================================================================
   LA BOXE, sur le ring de Gégé : à deux sur le même écran, ou seul contre un bot
   Les règles des coups sont dans combat_boxe.js, les bots dans bot_boxe.js, le ring dans
   ring_boxe.js, les effets des uppercuts dans uppercuts_boxe.js et un duel à part dans duel_boxe.js ; ici, les manches (deux
   gagnées pour l'emporter), ce qu'on voit et ce qu'on entend.
   Ni crânes, ni records ; quelques succès, contre un bot seulement et sans triche.
   Les boxeurs se choisissent dans ecran_a_deux.js (gardés : sauvegarde, boxe).

   Un combat est décrit par son « genre » : genre_boxe({ … }). Le championnat (championnat.js),
   l'entraînement (lecon_boxe.js), les bots et les paris (pari.js) n'y mettent que ce qui change.
   ========================================================================= */
// Celui de tous les jours. Une fonction qui manque ne fait rien.
const genre_boxe = plus => ({
    coins: ['soldat', 'soldat'],   // qui boxe, de chaque côté (PUGILISTES, bot_boxe.js)
    mode: 'normal',
    solo: true,                    // contre un bot : la manette est à toi ; sinon, à deux
    match: true,                   // de vraies manches ; sinon, on apprend
    compte: true,                  // les beaux gestes comptent pour les succès
    risque: false,                 // on a quelque chose à perdre en quittant
    propre: true,                  // aucune triche dans les combats d'avant (championnat)
    parfait: true,                 // le bot parfait peut y prendre ta place
    apres: 2.8,                    // combien de temps on regarde celui qui est tombé (à la fin du combat)
    // garderobe                   : où est gardée la tenue de chacun (garderobe.js ; null : celle du vestiaire) ; sinon, 'solo' ou 'deux'
    // encore()                    : quelqu'un n'a pas fini de parler après le combat : on l'attend (un coup rapide : passer())
    victoires: [0, 0],             // les combats gagnés, tant qu'on enchaîne les revanches
    adversaire: g => (g.solo ? bot_boxe(g.mode, PUGILISTES[g.coins[1]].bot) : null),
    musique: g => g.mode,
    nouveau: g => g,               // celui d'après : une revanche
    // gauche(g)                   : celui qui tient le côté gauche quand personne ne joue
    // nom(i), titre(v), suite()   : un côté, le titre de la fin, le bouton pour continuer
    // bilan(v)                    : { texte, or, ceinture } sous les boxeurs, à la place des combats gagnés
    // demarre(), arrete(), manche(numero), fini(v)
    // enchainer()                 : le genre du combat qui suit sans passer par l'écran de fin, ou rien
    // quitter()                   : le bouton de la fin mène ailleurs qu'à une revanche ; rend true
    // autre_touche(code), manette(appui), touches_changees()
    // avant_image(dt)             : rend le temps qui passe vraiment ; apres_image(dt)
    // entre(dt)                   : avant la première manche, quand il se passe quelque chose ; rend true pour commencer
    // passer(), present(i), decalage(i), parer(ctx, i, x, y), decorer(ctx)
    // touche, bloque, esquive, casse, feinte : après ce que le ring en montre
    ...plus
});

const BoxeADeux = (() => {
    const POUR_GAGNER = 2, ANNONCE = 1.5, APRES = 2.8, CHUTE = 0.3;   // (secondes : l'annonce d'une manche, ce qui suit un K.-O., et le temps de tomber)
    const SOL = RING_SOL, ECH = BOXE_ECH, ECART = ECART_BOXE;
    const S = () => Sauvegarde.donnees.boxe;

    let genre = genre_boxe();
    let bot = null, gauche = null, ring = null, combat = null;
    let manches, coups, esquives, contres;  // de chacun
    let garde, axeAvant;                    // la touche de garde tenue ; où était le stick
    let phase = '', numero = 1, t = 0, age = 0, arret = 0;
    let choc = 0, cogneur = 0;              // un uppercut vient de porter : son effet, et celui qui l'a placé
    let propre = true;                      // aucune triche depuis le début
    let dernier = null;                     // le dernier coup du premier boxeur à avoir porté
    let tenues = [null, null];              // l'identifiant de celle de chacun, pour tout le combat
    let sousTitre = null;                   // ce que dit quelqu'un : { qui, texte, t }
    const parfait = bot_parfait();
    let paroles = null, spectacle = null, manchePartDuel = false;   // un duel à part (duel_boxe.js) ; cette manche en suit les règles

    // La boxe s'ouvre en réussissant « Le Ring » ; avant, rien dans le jeu n'en parle
    const possible = () => Campagne.reussie('c2m4');

    /* ---------- Les boxeurs, gardés d'une fois sur l'autre ---------- */
    // Ceux qu'on peut jouer ; un autre n'apparaît nulle part
    const camp = () => Object.keys(PUGILISTES).filter(id => (id === 'sergent' ? CombatSergent.battu() : CONFIG.personnages[id] && Deblocage.est_debloque(id)));
    const nom_boxeur = id => CONFIG.personnages[id]?.nom || T(PUGILISTES[id].nom);
    // cle : 'solo', 'deux' ou 'bots' ; la : ceux entre qui on choisit
    function boxeurs(cle, la = camp()) {
        const l = (S()[cle] || []).filter(id => la.includes(id)).slice(0, 2);
        while (l.length < 2) l.push(la[0]);
        return l;
    }
    function choisir(cle, joueur, sens, la = camp()) {
        const l = boxeurs(cle, la);
        l[joueur] = la[(la.indexOf(l[joueur]) + sens + la.length) % la.length];
        S()[cle] = l;
        Sauvegarde.sauver();
    }

    /* ---------- Une partie ---------- */
    // Un nouveau combat, depuis un écran de choix (une revanche passe par recommencer)
    function lancer(g) {
        genre = g;
        lancer_combat('boxe', g.mode);
    }
    function recommencer() { genre = genre.nouveau(genre); }
    function demarrer() {
        bot = genre.adversaire(genre);
        gauche = genre.gauche ? genre.gauche(genre) : null;
        manches = [0, 0]; coups = [0, 0]; esquives = [0, 0]; contres = [0, 0];
        garde = [false, false]; axeAvant = [0, 0];
        numero = 1;
        t = choc = arret = 0;
        propre = genre.propre && !triches_actives();
        dernier = sousTitre = null;
        tenues = genre.coins.map((id, i) => Garderobe.tenue(genre.garderobe ? genre.garderobe[i] : genre.solo ? 'solo' : 'deux', i, id));
        ring = creer_ring();
        paroles = paroles_duel();
        spectacle = duel_boxe(paroles);
        manchePartDuel = false;
        $('game-container').classList.add('en-boxe');
        if (zombie(0) && remplace() && propre) { Sauvegarde.donnees.stats.boxeZombie = 1; Succes.verifier(); }
        if (genre.entre) { combat = combat_boxe(suites); passer('entree'); } else manche([0, 0]);
        genre.demarre?.();
    }
    function arreter() {
        if (!combat) return;
        combat = null;
        $('game-container').classList.remove('en-boxe');
        genre.arrete?.();
    }
    const passer = p => { phase = p; age = 0; };
    // Chacun garde sa jauge d'une manche à l'autre
    function manche(jauges) {
        manchePartDuel = duel_possible();
        combat = combat_boxe(suites, jauges, manchePartDuel ? DUEL : undefined);
        combat.b.forEach((q, i) => { q.solide = Boolean(PUGILISTES[genre.coins[i]].solide) && !zombie(i); });
        for (const q of [bot, gauche, parfait]) q?.oublier();
        spectacle.oublier(numero, manches[0] === manches[1] ? -1 : manches[0] < manches[1] ? 0 : 1);
        if (!genre.match) { passer('combat'); return; }
        genre.manche?.(numero);
        if (en_duel()) {
            const quand = numero === 1 ? 'entree' : manches[0] + manches[1] === 2 ? 'derniere' : numero === 2 ? 'deuxieme' : '';
            if (quand) paroles.ensemble(quand);
        }
        passer('annonce');
        if (!arrive()) ring.texte(T('MANCHE {n}', { n: numero }), MONDE.largeur / 2, 190, '#ffd060', 26, ANNONCE - 0.1);
    }
    const nom = i => (genre.nom ? genre.nom(i) : genre.solo ? T(i ? 'BOT' : 'TOI') : T('JOUEUR {n}', { n: i + 1 }));
    const vainqueur = () => manches.findIndex(n => n >= POUR_GAGNER);
    // Le bot parfait tient les gants du joueur : en solo, jamais à l'entraînement, ni dans la peau de Gégé, qui n'a qu'un coup
    const remplace = () => BotParfait.actif && genre.solo && genre.match && genre.parfait && (genre.coins[0] !== 'gege' || BotParfait.peau);
    const humains = () => (gauche ? 0 : genre.solo ? 1 : 2);
    // La peau du zombie Boxeur : seulement sur le ring et sur le boxeur du joueur, en solo
    const zombie = i => i === 0 && BotParfait.peau && genre.solo && (!gauche || remplace());

    // Le zombie, avec le bot parfait, contre le Sergent : lui seul sait boxer aussi bien que lui
    const duel_possible = () => zombie(0) && remplace() && genre.coins[1] === 'sergent';
    const en_duel = () => manchePartDuel && duel_possible();
    // Leur entrée, avant la première manche ; le Sergent a déjà la sienne quand on vient le défier
    const arrive = () => en_duel() && numero === 1 && !genre.entre;

    // Sans arrêter le combat, en bas de l'écran
    const dire = (qui, texte) => { sousTitre = { qui: ORATEURS_PERSOS[qui] || qui, texte, t: 0 }; };
    const taire = () => { sousTitre = null; };
    // En l'air, au milieu du ring
    const annoncer = (texte, y, couleur = '#ffffff', taille = 13, duree = 1.4) => ring.texte(texte, MONDE.largeur / 2, y, couleur, taille, duree);

    // Pour les succès : contre un bot seulement, et sans triche. record : c'est le plus grand nombre qui compte
    function compter(quoi, record) {
        if (!genre.solo || !genre.match || !genre.compte || !propre) return;
        const st = Sauvegarde.donnees.stats, avant = Number(st[quoi]) || 0;
        st[quoi] = record === undefined ? avant + 1 : Math.max(avant, record);
        Succes.verifier();
    }

    // Un appui est un ordre ; la garde, elle, se tient
    function geste(i, action, appui) {
        if (action === 'garde') garde[i] = appui;
        else if (appui && (phase === 'entree' || (phase === 'apres' && genre.encore?.()))) { if (action === 'rapide') genre.passer?.(); }
        else if (appui && phase === 'combat' && i < humains() && !remplace()) combat.ordonner(i, action);
    }
    // À la manette (manette.js) ; en solo, elle est toujours à toi
    const a_la_manette = () => (genre.solo ? 0 : Sauvegarde.donnees.duo.manette - 1);
    function manette(b, appui) {
        if (genre.manette?.(appui)) return true;
        const i = a_la_manette();
        if (i < 0) return true;
        if (b.axe < -0.5 && axeAvant[i] >= -0.5) geste(i, 'esquive', true);
        if (b.axe > 0.5 !== axeAvant[i] > 0.5) garde[i] = b.axe > 0.5;
        axeAvant[i] = b.axe;
        if (appui('a') || appui('rt')) geste(i, 'rapide', true);
        if (appui('y')) geste(i, 'lourd', true);
        if (appui('x') || appui('lb') || appui('rb')) geste(i, 'uppercut', true);
        return true;
    }

    function maj(dt) {
        if (genre.avant_image) dt = genre.avant_image(dt);
        avancer(dt);
        if (combat) genre.apres_image?.(dt);
    }
    function avancer(dt) {
        propre &&= !triches_actives();
        if (sousTitre && (sousTitre.t += dt) > duree_phrase()) taire();
        if (en_duel()) { paroles.maj(dt); dt = spectacle.temps(combat, dt); }
        t += dt;
        age += dt;
        choc = Math.max(0, choc - dt);
        for (let i = 0; i < humains(); i++) combat.b[i].garde = garde[i];
        ring.maj(dt);
        if (phase === 'entree') { if (genre.entre(dt)) manche([0, 0]); }
        else if (phase === 'annonce') {
            if (arrive()) {
                if (spectacle.entrer(age - dt, age)) { spectacle.secouer(4); Son.effet('explosion'); ring.chauffer(0.5); }
                if (age - dt < 1.9 && age >= 1.9) ring.texte(T('MANCHE {n}', { n: 1 }), MONDE.largeur / 2, 190, '#ffd060', 26, 1.4);
            }
            if (age < (arrive() ? DUEL.entree : ANNONCE)) return;
            passer('combat');
            Son.effet('cloche');
            ring.texte(T('COMBAT !'), MONDE.largeur / 2, 190, '#ffd060', 26, 0.9);
        } else if (phase === 'combat') {
            if ((arret -= dt) > 0) return;   // un gros coup fige tout un instant
            if (en_duel()) {
                if (spectacle.a_terre()) { spectacle.compte(combat, ring, dt); if (!spectacle.a_terre()) spectacle.secouer(5); return; }
                if (spectacle.en_finale()) { if (!spectacle.finale(combat, ring, dt)) fin_manche(); return; }
                if (spectacle.rafale(combat, ring, dt)) return;
                spectacle.jouer(combat, dt);
            } else {
                bot?.jouer(combat, 1, dt);
                (remplace() ? parfait : gauche)?.jouer(combat, 0, dt);
            }
            combat.maj(dt);
            if (combat.fini && !(en_duel() && decisif() && ((manches[0] === manches[1] && spectacle.compte(combat, ring, 0)) || spectacle.finale(combat, ring, 0)))) fin_manche();
        } else if (phase === 'apres') {
            combat.maj(dt);
            if (vainqueur() >= 0 && genre.encore?.()) return;
            if (age < (vainqueur() < 0 ? APRES : en_duel() ? Math.max(genre.apres, 2 * paroles.DUREE) : genre.apres)) return;   // (le temps de se dire au revoir)
            if (vainqueur() < 0) { numero++; manche(combat.b.map(q => q.jauge)); return; }
            genre.victoires[vainqueur()]++;
            passer('fini');
            const suivant = genre.enchainer?.();
            if (!suivant) { game_over(); return; }
            // Quelqu'un d'autre monte sur le ring (après cette image : une seule boucle à la fois)
            arreter_boucle();
            Sauvegarde.sauver();
            setTimeout(() => lancer(suivant));
        }
    }
    // Cette manche décide du match
    const decisif = () => manches[combat.vainqueur()] === POUR_GAGNER - 1;
    const duree_phrase = () => (en_duel() && paroles.enCours() ? paroles.DUREE : DUREE_SOUS_TITRE);
    function fin_manche() {
        const v = combat.vainqueur();
        if (v >= 0) manches[v]++;
        if (vainqueur() === 0 && dernier === 'uppercut') compter('boxeUppercuts');
        if (vainqueur() >= 0) genre.fini?.(vainqueur());
        if (en_duel()) {
            spectacle.manche_finie();
            if (vainqueur() >= 0) paroles.finir(vainqueur());
            if (propre && vainqueur() === 1) { Sauvegarde.donnees.stats.boxeZombieBattu = 1; Succes.verifier(); }
        }
        passer('apres');
        Son.effet('cloche');
        Son.effet('foule');
        ring.chauffer(1);
        ring.texte(v < 0 ? T('DOUBLE K.-O. !') : T('K.-O. !'), MONDE.largeur / 2, en_duel() ? 200 : 245, COULEURS_JOUEURS[v] || '#ffffff', 30, APRES - 0.3);
        if (v < 0) ring.texte(T('La manche est à refaire'), MONDE.largeur / 2, 271, '#ffffff', 13, APRES - 0.3);
    }

    /* ---------- Ce que donne un coup ---------- */
    // De quel côté il est, et où est sa tête. Pendant le duel, ils glissent sur le ring et échangent parfois leurs places ; leurs jauges, elles, ne bougent pas
    const cote = i => (en_duel() ? spectacle.cote(i) : cote_boxe(i));
    const glisse = () => (en_duel() ? spectacle.centre() : 0);
    const visage = i => MONDE.largeur / 2 + cote(i) * (ECART - 6) + glisse();
    // Celui dont l'uppercut a les effets ; le zombie cogne comme Brutus
    const effets = () => (zombie(cogneur) ? 'brute' : genre.coins[cogneur]);
    function lance(qui, ordre) {
        if (ordre === 'esquive') Son.effet('esquive');
        if (ordre === 'uppercut') Son.effet('pouvoirPret');
    }
    function touche(qui, coup, degats, contre) {
        const gros = contre || coup !== 'rapide', uppercut = coup === 'uppercut', x = visage(qui), y = SOL - 122;
        coups[1 - qui]++;
        if (qui === 1) dernier = coup;
        arret = Math.max(arret, uppercut ? 0.12 : gros ? 0.07 : 0);
        if (en_duel() && spectacle.touche(qui, coup, contre, x, y)) ring.chauffer(0.4);
        Son.effet(gros ? 'coupFort' : 'coupPoing');
        Son.vibrer(gros ? 1 : 0.5, 120);
        ring.eclat(x, y, gros);
        ring.texte('-' + degats, x + cote(qui) * 26, y - 6, contre ? '#ffd060' : '#ffffff', gros ? 17 : 13);
        if (contre) { contres[1 - qui]++; ring.texte(T('CONTRE !'), x, y - 40, '#ffd060', 16, 1); }
        ring.chauffer(gros ? 0.25 : 0.08);
        if (gros && !en_duel()) secouer_ecran(uppercut ? 4 : 2);
        if (uppercut) {
            choc = 0.5;
            cogneur = 1 - qui;
            if (effets() === 'grenadier') Son.effet(tenue(cogneur)?.unique === 'teto' ? 'artifice' : 'explosion');
            if (effets() === 'lassie') Son.effet('foudreImpact');
            if (!contre) ring.texte(T('UPPERCUT !'), x, y - 40, '#ffb040', 16, 1);
        }
        genre.touche?.(qui, coup, contre);
    }
    function bloque(qui) {
        Son.effet('coupBloque');
        ring.texte(T('BLOQUÉ'), visage(qui) + cote(qui) * 10, SOL - 140, '#b8b8c0', 11, 0.6);
        genre.bloque?.(qui);
    }
    function casse(qui) {
        Son.effet('coupFort');
        ring.texte(T('GARDE CASSÉE !'), visage(qui) + cote(qui) * 20, SOL - 162, '#ff6a5a', 15, 1);
        ring.chauffer(0.2);
        genre.casse?.(qui);
    }
    function feinte(qui) {
        if (qui === 0) compter('boxeFeintes');
        Son.effet('esquive');
        ring.texte(T('FEINTE'), visage(qui) + cote(qui) * 10, SOL - 150, '#b8b8c0', 11, 0.6);
        genre.feinte?.(qui);
    }
    function esquive(qui, coup) {
        esquives[qui]++;
        if (qui === 0) compter('boxeEsquives', esquives[0]);
        ring.texte(T('ESQUIVÉ !'), visage(qui) + cote(qui) * 40, SOL - 140, '#7aff9a', 14, 0.8);
        ring.chauffer(0.12);
        if (en_duel()) spectacle.esquive(qui, coup);
        genre.esquive?.(qui);
    }
    const suites = {
        lance, touche, bloque, esquive, casse, feinte,
        // Pendant le duel seulement
        get marge() { return manchePartDuel ? DUEL.reste : 0; },
        sauve: qui => en_duel() && spectacle.sauve(qui),
        intouchable: (qui, coup, degats) => en_duel() && (spectacle.intouchable(qui) || (coup === 'rapide' && combat.b[qui].pv <= degats + DUEL.reste))   // seul un gros coup finit quelqu'un
    };

    /* ---------- Les boxeurs ---------- */
    const tenue = i => (zombie(i) ? null : LOOT.skins[tenues[i]] || null);
    // Un geste, une silhouette : le nom de son image (SPRITES_BOXE)
    function pose(q) {
        if (q.etat === 'frappe') {
            const { impact } = COUPS_BOXE[q.coup], avant = q.age < impact, prepare = q.age < impact - 0.08;
            if (q.coup === 'rapide') return (q.droite ? 'jab' : 'direct') + (!avant && q.age < impact + 0.1 ? 2 : 1);
            if (q.coup === 'lourd') return prepare ? (q.age < 0.2 ? 'arme' : 'arme2') : avant ? 'direct1' : q.age < impact + 0.16 ? 'direct2' : 'retour';
            return prepare ? 'accroupi' : avant ? 'uppercut2' : q.age > impact + 0.2 ? 'retombe' : 'uppercut3';
        }
        if (q.etat === 'repos') return 'garde' + (1 + Math.floor(t * 6) % 4);
        if (q.etat === 'ko') return q.age > CHUTE ? 'ko' : q.age < CHUTE * 0.4 ? 'chute1' : 'chute2';
        return { garde: 'bloc', esquive: 'penche', decouvert: 'redresse', ouvert: 'etourdi', sonne: 'touche', victoire: 'victoire' }[q.etat];
    }
    // Un boxeur dans la tenue qu'il porte, sur sa toile de 80 sur 80 : filtre et armure qui brille compris
    function habiller(ctx, skin, img, debout, x, y, l, h, temps) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, h / l);   // (quand il se baisse, ses lumières se tassent avec lui)
        if (!skin?.unique || !TenuesUniques.boxeur(ctx, skin, img, l, temps, debout)) ctx.drawImage(image_filtree(img, Loot.filtre_skin(skin, temps)), 0, 0, l, l);
        ctx.restore();
    }
    // Sa garde, dans un menu
    function en_garde(ctx, id, skin, l, temps) {
        const e = l / 80, plus = SPRITES_BOXE.toile(id) - 80;   // une toile plus grande déborde sur les côtés et vers le haut
        habiller(ctx, LOOT.skins[skin] || null, SPRITES_BOXE.boxeur(id, skin).poses.garde1, true, -plus / 2 * e, -plus * e, l + plus * e, l + plus * e, temps);
    }
    // De combien il s'avance (ou recule, en négatif) vers l'autre
    const avance = q => (q.duree ? Math.min(1, q.age / q.duree) : 1);
    function elan(q) {
        switch (q.etat) {
            case 'frappe': {
                const { impact } = COUPS_BOXE[q.coup], recul = { rapide: -5, lourd: -4, uppercut: -8 }[q.coup], prepare = impact - 0.08;
                if (q.age < prepare) return recul * Math.sin(Math.PI / 2 * q.age / prepare);
                if (q.age < impact) return recul + (16 - recul) * (q.age - prepare) / 0.08;
                return 16 * Math.max(0, 1 - (q.age - impact) / 0.25);
            }
            case 'esquive': return -46 * Math.sin(Math.PI / 2 * Math.min(1, q.age / 0.09));
            case 'decouvert': return -46 * (1 - avance(q));
            case 'sonne': return -20 * (1 - avance(q));
            case 'ouvert': return 14 + 5 * Math.sin(q.age * 11);   // il vacille
            case 'ko': return -22 * Math.min(1, q.age / CHUTE);
            default: return 0;
        }
    }
    // Il se penche en arrière, hors du coup
    const baisse = q => (q.etat === 'esquive' ? 4 * Math.sin(Math.PI / 2 * Math.min(1, q.age / 0.09)) : q.etat === 'decouvert' ? 4 * (1 - avance(q)) : 0);

    // Le second est le premier dans un miroir : ses effets aussi
    function boxeur(ctx, i) {
        if (genre.present && !genre.present(i)) return;
        const duel = en_duel(), q = combat.b[i], cx = MONDE.largeur / 2, x = cx - ECART + elan(q) + (genre.decalage ? genre.decalage(i) : 0) + (duel ? spectacle.pas(i) : 0), bas = baisse(q);
        const enFrappe = q.etat === 'frappe' && q.age < COUPS_BOXE[q.coup].impact;
        ctx.save();
        if (cote(i) > 0) miroir(ctx);
        ctx.globalAlpha = 0.6; ctx.fillStyle = COULEURS_JOUEURS[i]; ovale(ctx, x - 4, SOL, 44, 9);
        ctx.globalAlpha = 0.45; ctx.fillStyle = '#000'; ovale(ctx, x - 4, SOL, 38, 6.5);
        if (enFrappe && q.coup === 'uppercut') for (let k = 0; k < 7; k++) {   // il se charge : on doit le voir venir
            const h = (t * 90 + k * 23) % 90;
            ctx.globalAlpha = 0.8 * (1 - h / 90);
            ctx.fillStyle = k % 2 ? '#ff8a2a' : '#ffd060';
            ctx.fillRect(x - 44 + k * 13, SOL - h - 6, 4, 12);
        }
        ctx.globalAlpha = 1;
        const id = zombie(i) ? 'zombie' : genre.coins[i], toile = SPRITES_BOXE.toile(id), tx = Math.round(x - (toile / 2 - 11) * ECH), ty = Math.round(SOL - (toile - 9) * ECH + bas - (duel ? spectacle.hauteur(i) : 0));
        const image = (duel && (phase === 'annonce' && arrive() && spectacle.accroupi(i, age) ? 'accroupi' : spectacle.pose(i))) || pose(q), img = SPRITES_BOXE.boxeur(id, tenues[i]).pose(image, t);
        if (duel && spectacle.impact()) { spectacle.silhouette(ctx, img, tx, ty, 80 * ECH, 80 * ECH - bas); ctx.restore(); return; }
        if (duel) spectacle.derriere(ctx, i, q, img, tx, ty, 80 * ECH, 80 * ECH - bas, elan(q));
        habiller(ctx, tenue(i), img, q.etat !== 'ko', tx, ty, toile * ECH, toile * ECH - bas, t);
        if (id === 'sergent') CombatSergent.cigare(ctx, q, image, tx, ty, t);
        genre.parer?.(ctx, i, tx, ty);
        if (q.etat === 'garde') {   // la garde se voit de loin ; elle rougit en s'usant
            const use = 1 - Math.max(0, q.souffle), m = x + 42 + (toile - 80) * 0.4;   // (Gégé est plus large)
            ctx.strokeStyle = `rgba(${150 + 105 * use}, ${215 - 135 * use}, ${255 - 185 * use}, 0.67)`;
            ligne(ctx, [[m, SOL - 132], [m + 7, SOL - 112], [m + 7, SOL - 84], [m, SOL - 64]], 3);
        }
        ctx.restore();

        const vrai = cote(i) > 0 ? 2 * cx - x : x;
        if (q.etat === 'ouvert') ring.etoiles(ctx, vrai - cote(i) * 12, SOL - 142);
        else if (q.etat === 'ko' && q.age > CHUTE) ring.etoiles(ctx, vrai + cote(i) * 45, SOL - 44);
        if (enFrappe && q.coup !== 'rapide') texte_cerne(ctx, q.coup === 'lourd' ? '!' : '!!', vrai, SOL - 176, 26, 5, q.coup === 'lourd' ? '#ffd060' : '#ff4a3a');
        else if (q.etat !== 'ko' && !genre.solo) numero_joueur(ctx, i, vrai - 7, SOL - 179, 14);
    }

    /* ---------- Dessin ---------- */
    function dessiner(ctx) {
        const qui = choc > 0 ? effets() : null;
        const effet = () => UppercutsBoxe.dessiner(ctx, qui, choc, cote(cogneur) > 0 ? 1 : 0, zombie(cogneur) ? null : tenues[cogneur]);
        const duel = en_duel(), d = spectacle;
        ctx.save();
        if (duel && d.cadrer(ctx)) ctx.drawImage(TRICHES.decor ? TRICHES.decor() : decor_arene(), 0, 0, MONDE.largeur, MONDE.hauteur);   // (la salle suit l'image)
        ring.derriere(ctx);
        if (duel) {
            d.feux(ctx, false);
            d.sol(ctx);
            d.salle(ctx);
            if (d.impact()) d.choc(ctx);
            ctx.translate(d.centre(), 0);
        }
        if (qui === 'brute') effet();   // (le sol tremble sous leurs pieds)
        const devant = combat.b[1].etat === 'frappe' && combat.b[0].etat !== 'frappe' ? 1 : 0;   // celui qui frappe passe devant
        boxeur(ctx, 1 - devant);
        boxeur(ctx, devant);
        if (qui && qui !== 'brute') effet();
        if (duel) { ctx.translate(-d.centre(), 0); d.devant(ctx); }
        if (!duel || !d.impact()) ring.devant(ctx);
        if (duel) d.feux(ctx, true);
        if (genre.decorer) { ctx.save(); genre.decorer(ctx); ctx.restore(); }
        ring.dessiner_eclats(ctx);
        ring.dessiner_textes(ctx);
        ctx.restore();
        if (phase !== 'entree') tableau(ctx, duel && d.en_finale());
        if (duel) d.blanc(ctx);
        if (sousTitre) dessiner_sous_titre(ctx, sousTitre, duree_phrase());   // (campagne.js)
    }
    // Les jauges, les manches, et leurs touches au début (cache : rien ne doit couvrir le dernier échange d'un duel)
    function tableau(ctx, cache) {
        if (cache) return;
        for (let i = 0; i < 2; i++) jauges(ctx, i);
        if (!genre.match) return;
        if (genre.solo && !gauche && phase === 'annonce') {   // ses ceintures, à côté de son nom
            ctx.font = 'bold 12px monospace';
            Championnat.dessiner_ceintures(ctx, 26 + ctx.measureText(nom(0)).width, 113, 38);
        }
        texte_cerne(ctx, manches.join(' - '), MONDE.largeur / 2, 134, 20, 4, '#ffffff');
        if (phase === 'annonce' || (phase === 'combat' && numero === 1 && age < 9)) for (let i = 0; i < humains(); i++) aide(ctx, i, phase === 'annonce' ? 1 : Math.min(1, (9 - age) / 1.5));
    }
    function jauges(ctx, i) {
        const q = combat.b[i], l = Math.min(260, MONDE.largeur * 0.36), y = 124, x = i ? MONDE.largeur - 16 - l : 16, l2 = l * 0.6, x2 = i ? x + l - l2 : x, part = q.jauge / REGLES_BOXE.jauge;
        const pret = part >= 1;
        jauge_boxeur(ctx, x, l, combat.vie(i), combat.vie(i) > 0.35 ? '#4ad060' : '#e83a3a', zombie(i) ? T('ZOMBIE BOXEUR') : nom(i), i === 1);
        ctx.fillStyle = COULEURS_JOUEURS[i]; ctx.fillRect(i ? x + l - 40 : x, y + 13, 40, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x2 - 2, y + 18, l2 + 4, 8);
        ctx.fillStyle = pret && Math.floor(t * 6) % 2 ? '#fff0a0' : '#ff8a2a'; ctx.fillRect(i ? x2 + l2 * (1 - part) : x2, y + 20, l2 * part, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x2 - 2, y + 27, l2 + 4, 7);   // ce qu'il reste de sa garde
        ctx.fillStyle = q.souffle < 0.35 && Math.floor(t * 8) % 2 ? '#ff6a5a' : '#7ac8ff'; ctx.fillRect(i ? x2 + l2 * (1 - q.souffle) : x2, y + 29, l2 * Math.max(0, q.souffle), 3);
        if (pret) texte_cerne(ctx, '★ ' + T('UPPERCUT') + (gauche || (genre.solo && i) ? '' : ` (${libelle(genre.solo, i, 'uppercut')})`), i ? x + l : x, y + 47, 11, 3, '#ffd060', i ? 'right' : 'left');
    }
    // Ses touches, de son côté
    function aide(ctx, i, a) {
        const l = 190, x = i ? MONDE.largeur - 12 - l : 12, y = 176;
        ctx.save();
        ctx.globalAlpha = 0.78 * a; ctx.fillStyle = '#000'; ctx.fillRect(x, y, l, 88);
        ctx.globalAlpha = a; ctx.fillStyle = COULEURS_JOUEURS[i]; ctx.fillRect(i ? x + l - 3 : x, y, 3, 88);
        ACTIONS_BOXE.forEach(([action, texte], k) => {
            ctx.font = '11px monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#ccc'; ctx.fillText(T(texte), x + 12, y + 17 + k * 16);
            ctx.font = 'bold 11px monospace'; ctx.textAlign = 'right'; ctx.fillStyle = COULEURS_JOUEURS[i]; ctx.fillText(libelle(genre.solo, i, action), x + l - 12, y + 17 + k * 16);
        });
        ctx.restore();
    }
    // Sa touche, ou son bouton de manette
    function libelle(enSolo, i, action) {
        if (manette_branchee() && i === (enSolo ? 0 : Sauvegarde.donnees.duo.manette - 1)) return { esquive: 'Stick ↑', garde: 'Stick ↓', rapide: 'A', lourd: 'Y', uppercut: 'X' }[action];
        return TOUCHES[enSolo ? 'boxe' : 'boxe2'].libelle(action + (i + 1));
    }

    /* ---------- La fin (main.js : habiller_fin) ---------- */
    function fin() {
        const v = vainqueur(), bilan = genre.bilan?.(v);
        ADeux.fin({
            titre: genre.titre ? genre.titre(v) : !genre.solo ? T('JOUEUR {n} GAGNE !', { n: v + 1 }) : v ? T('LE BOT GAGNE !') : T('TU GAGNES !'), vainqueur: v,
            sous: el('p', 'fin-score', manches.join(' - ')),
            cotes: genre.coins.map((id, i) => el('div', '', ADeux.tete(id, 64, tenues[i]), el('div', '', el('strong', '', nom(i)),
                el('span', '', T('Coups portés : {n}', { n: coups[i] })), el('span', '', T('Esquives : {n}', { n: esquives[i] })), el('span', '', T('Contres : {n}', { n: contres[i] }))))),
            manches: [T('COMBATS GAGNÉS :'), ...genre.victoires],
            bilan, suite: genre.suite?.()
        });
    }

    return {
        lancer, recommencer, demarrer, arreter, maj, dessiner, geste, manette, fin, dire, taire, annoncer,
        possible, camp, boxeurs, choisir, nom_boxeur, en_garde, libelle, vainqueur,
        choix: () => camp().length > 1,
        actif: () => Boolean(combat),
        parle: () => Boolean(sousTitre),
        phrase: () => sousTitre,                  // ce qui se dit : { qui, texte, t }
        sans_triche: () => propre,
        decor: () => decor_arene(),
        deux: () => !genre.solo,
        touches: () => TOUCHES[genre.solo ? 'boxe' : 'boxe2'],
        autre_touche: code => genre.autre_touche?.(code),
        touches_changees: () => genre.touches_changees?.(),
        quitte: () => genre.arrete?.(),           // la partie s'arrête (main.js) ; le ring reste à l'image
        risque: () => genre.risque,
        musique() { const m = genre.musique(genre); return m && duel_possible() ? DUEL.musique : m; },
        duel: duel_possible,
        apres_fin: () => genre.quitter?.(),       // le bouton de la fin mène ailleurs qu'à une revanche
        ont_joue: () => genre.coins,
        // Pour les genres, la console et les vérifications
        etat: () => ({ genre, combat, ring, spectacle, numero, manches, phase, propre, victoires: genre.victoires })
    };
})();
