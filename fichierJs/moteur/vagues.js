/* =========================================================================
   MODE VAGUES (en plus du mode classique, choisi au lancement)
   - Une vague = des groupes de monstres séparés par un répit, puis l'assaut
     final. Elle est finie quand tout est tué ; la partie se fige et l'écran
     entre deux vagues s'ouvre.
   - Les espèces spéciales arrivent au fil des vagues, un boss toutes les
     5 vagues (à tour de rôle : TOUR_DES_BOSS, boss.js). Deux vagues sur cinq
     ont un thème (la Horde, le Footing…) ; après la 15e, deux à la fois.
   - Le décor change après chaque boss (désert, ville, métro) ; certaines
     vagues se jouent de nuit, à la lampe (nuit.js).
   - Entre deux vagues : deux améliorations proposées, on en achète une avec
     ses points (ou aucune), valable jusqu'à la fin de la partie. Les points
     achètent aussi des objets qui servent une fois (gilet, trousse, munitions
     incendiaires, barricade) et des vies.
   - Pendant une vague, parfois une surprise : un train, une caisse, le brouillard (surprises.js).
   Réglages : CONFIG.vagues.
   ========================================================================= */
const Vagues = (() => {
    const CFG = CONFIG.vagues;
    let numero = 0, groupes = [], chrono = 0, boutique = false;
    let enRepit = false;      // entre deux groupes
    let plan = null;          // la vague en cours, puis (entre deux vagues) la suivante : voir preparer
    let dernierTheme = null;  // jamais deux fois le même thème de suite
    let niveaux = {};         // niveau de chaque amélioration choisie
    let ralenti = 1;          // les Barbelés : vitesse des monstres qui arrivent

    function melanger(liste) {
        for (let i = liste.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [liste[i], liste[j]] = [liste[j], liste[i]]; }
        return liste;
    }
    const dans_ce_mode = modes => !modes || modes.includes(etat.mode);
    const est_boss_vague = n => n % CFG.bossToutesLes === 0;
    const au_dela = n => Math.max(0, n - CFG.sansFin.vague);   // vagues passées depuis la 15e

    /* ---------- Composition ---------- */
    // Les thèmes de la vague n : aucun, un, ou deux après la 15e
    function choisir_themes(n) {
        if (!CFG.rangsThemes.includes(n % CFG.bossToutesLes)) return [];
        const possibles = Object.keys(CFG.themes).filter(id => n >= CFG.themes[id].premiere && dans_ce_mode(CFG.themes[id].modes) && id !== dernierTheme);
        const choisis = melanger(possibles).slice(0, au_dela(n) ? 2 : 1);
        dernierTheme = choisis[0] || null;
        return choisis.map(id => CFG.themes[id]);
    }

    // Les monstres de la vague n, mélangés (sans le boss)
    function composer(n, themes) {
        const normaux = Math.min(CFG.normaux.max, CFG.normaux.base + CFG.normaux.parVague * n);
        const liste = [];
        const ajouter = (type, nombre) => { for (let k = 0; k < nombre; k++) liste.push(type); };
        if (themes.length) {
            const moyenne = cle => themes.reduce((s, t) => s + (t[cle] || 1), 0) / themes.length;
            const total = Math.round(normaux * moyenne('nombre') * (1 + CFG.sansFin.speciaux * au_dela(n) / 2));
            // (à deux thèmes, chacun garde les deux tiers de ses monstres)
            for (const t of themes) for (const [type, part] of Object.entries(t.parts)) ajouter(type, Math.max(1, Math.round(total * part * (themes.length > 1 ? 0.67 : 1))));
            ajouter('normal', total - liste.length);
            return melanger(liste);
        }
        const moitie = est_boss_vague(n) ? 0.5 : 1;   // le boss prend la place de la moitié des monstres
        ajouter('normal', Math.round(normaux * moitie));
        for (const [type, [premiere, parVague, max]] of Object.entries(CFG.speciaux)) {
            if (n < premiere || !dans_ce_mode(TYPES_ZOMBIE[type].config.modes)) continue;
            const plafond = max * (1 + CFG.sansFin.speciaux * au_dela(n));
            ajouter(type, Math.floor(Math.min(plafond, 1 + Math.floor((n - premiere) * parVague))) * moitie);
        }
        return melanger(liste);
    }

    // Les groupes : le boss seul en tête s'il y en a un, des groupes serrés, puis l'assaut final
    function decouper(n, liste) {
        const g = CFG.groupe, taille = Math.round(Math.min(g.max, g.base + g.parVague * n));
        const decoupe = [], assaut = est_boss_vague(n) ? [] : liste.splice(0, Math.round(liste.length * CFG.assaut.part));
        while (liste.length) {
            // (un reste de un ou deux monstres rejoint le groupe d'avant)
            const nombre = liste.length < taille + 3 ? liste.length : taille;
            decoupe.push({ liste: liste.splice(0, nombre) });
        }
        if (est_boss_vague(n)) decoupe.unshift({ liste: ['boss'] });
        if (assaut.length) decoupe.push({ liste: assaut, assaut: true });
        return decoupe;
    }

    // Tout ce qu'il faut savoir d'une vague avant qu'elle commence (annoncée entre deux vagues)
    function preparer(n) {
        const themes = choisir_themes(n), nuit = CONFIG.nuit.vagues;
        return {
            n, themes,
            boss: est_boss_vague(n),
            // De nuit ? Jamais une vague de boss ; une vague à thème, seulement si c'est dans son thème
            deNuit: themes.length ? themes.some(t => t.nuit) : !est_boss_vague(n) && n >= nuit.premiere && Math.random() < nuit.chance,
            rythme: themes.reduce((m, t) => Math.min(m, t.rythme || 1), 1),
            groupes: decouper(n, composer(n, themes))
        };
    }
    // « LE FOOTING + L'ÉMEUTE · 🌙 DE NUIT » (vide pour une vague ordinaire)
    const annonce = p => [p.boss ? T('BOSS') : '', p.themes.map(t => T(t.nom)).join(' + '), p.deNuit ? T('🌙 DE NUIT') : ''].filter(Boolean).join(' · ');

    // Décor de la vague en cours : il change après chaque boss
    const NOMS_DECORS = { desert: 'LE DÉSERT', ville: 'LA VILLE', metro: 'LE MÉTRO' };
    const nom_decor = () => {
        const liste = CFG.decors;
        return liste[Math.floor(Math.max(0, numero - 1) / CFG.bossToutesLes) % liste.length];
    };
    const decor = () => ({ ville: decor_ville, metro: decor_metro }[nom_decor()] || decor_combat)();

    /* ---------- Déroulement ---------- */
    const intervalle = groupe => Math.max(CFG.intervalle.min, CFG.intervalle.depart - CFG.intervalle.parVague * numero)
        * CFG.lenteur[etat.mode] * plan.rythme * (groupe.assaut ? CFG.assaut.rythme : 1);
    const repit = () => Math.max(CFG.repit.min, CFG.repit.depart - CFG.repit.parVague * numero);
    const vitesse_monstres = () => Math.min(CFG.sansFin.vitesseMax, 1 + CFG.sansFin.vitesse * au_dela(numero)) * ralenti;

    function bandeau(texte) { afficher_bandeau(texte); }   // (main.js)

    function demarrer() {
        numero = 0;
        etat.vies = CFG.viesDepart;
        maj_hud();
        niveaux = {};
        ralenti = 1;
        sac = {};
        achats = {};
        barricade = null;
        dernierTheme = null;
        Surprises.demarrer();
        boutique = false;
        $('hud-vague').classList.remove('hidden');
        // Pas d'achat de vie par V : on cache le prix
        $('hud-prix-vie').classList.add('hidden');
        plan = preparer(1);
        suivante();
    }

    function suivante() {
        numero = plan.n;
        etat.vague = numero;
        groupes = plan.groupes;
        chrono = -CFG.pause;
        enRepit = false;
        boutique = false;
        Nuit.regler(plan.deNuit, nom_decor() === 'metro' ? NEONS_METRO : null);
        sortir_objets();
        Surprises.preparer(numero, plan.boss, plan.deNuit);   // (après la barricade : pas de train à travers)
        // L'Élan : un peu de jauge offerte
        if (niveaux.elan) {
            pouvoir.charge = Math.min(kills_requis(), pouvoir.charge + Math.round(kills_requis() * CFG.ameliorations.elan.effet * niveaux.elan));
            maj_hud_pouvoir();
        }
        // Bandeau « VAGUE n » au centre de l'écran (avec le nouveau décor à la première vague d'une série)
        const lieu = (numero - 1) % CFG.bossToutesLes === 0 && numero > 1 ? T(NOMS_DECORS[nom_decor()]) : '';
        bandeau([T('VAGUE {n}', { n: numero }), lieu, annonce(plan)].filter(Boolean).join(' · '));
        maj_hud_vague();
    }

    // Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
    function maj(dt) {
        if (boutique) return;
        Surprises.maj(dt);
        if (!etat.enCours) return;   // (le train a eu la dernière vie)
        chrono += dt;
        // Plus personne à l'écran : inutile de faire attendre le groupe suivant
        if (enRepit && !zombies.length) chrono = Math.max(chrono, -CFG.repit.vide);
        while (groupes.length && chrono >= 0) {
            const groupe = groupes[0];
            if (groupe.assaut && !groupe.annonce) { groupe.annonce = true; bandeau(T('ASSAUT FINAL')); Son.effet('grognementTank'); }
            enRepit = false;
            apparaitre(groupe.liste.shift());
            if (groupe.liste.length) chrono -= intervalle(groupe);
            else { groupes.shift(); chrono = -repit(); enRepit = true; }
        }
        maj_hud_vague();
        if (!groupes.length && !zombies.length && !boss && !Surprises.train_la()) terminer();
    }

    function apparaitre(type) {
        if (type === 'boss') faire_apparaitre_boss(MONDE.largeur, MONDE.hauteur);
        else creer_zombie(espece_voulue(type), MONDE.largeur, MONDE.hauteur).vitesse *= vitesse_monstres();
    }

    let restantAffiche = -1;
    function maj_hud_vague() {
        const reste = groupes.reduce((s, g) => s + g.liste.length, 0) + zombies.length;
        if (reste === restantAffiche && $('vague-num').textContent === String(numero)) return;
        restantAffiche = reste;
        $('vague-num').textContent = numero;
        $('vague-reste').textContent = reste;
    }

    function terminer() {
        boutique = true;
        Surprises.ramasser();
        Surprises.arreter();
        joueur.incendiaire = false;   // (les munitions incendiaires ne durent qu'une vague)
        const st = Sauvegarde.donnees.stats;
        if (!etat.triche) st.meilleureVague = Math.max(st.meilleureVague || 0, numero);
        Records.maj({ vague: numero });
        if (typeof Succes !== 'undefined') Succes.verifier();
        Son.effet('succes');
        mettre_en_pause(true, false);   // la partie attend, sans l'écran « PAUSE »
        plan = preparer(numero + 1);
        ouvrir_boutique();
    }

    /* ---------- Entre deux vagues : une amélioration à acheter parmi deux, et des vies ---------- */
    const AMELIORATIONS = [
        { id: 'cadence', icone: '🔥', nom: 'Cadence de tir', desc: 'Tu tires plus souvent (+11 %).', effet: e => { joueur.multCadence *= e; } },
        { id: 'vitesse', icone: '👟', nom: 'Bottes de course', desc: 'Tu te déplaces plus vite (+8 %).', effet: e => { joueur.vitesse *= e; } },
        { id: 'pouvoir', icone: '⭐', nom: 'Entraînement spécial', desc: 'Ton pouvoir demande 15 % de victimes en moins.', effet: e => { pouvoir.reduction *= e; maj_hud_pouvoir(); } },
        { id: 'critique', icone: '🎯', nom: 'Balles perforantes', desc: '+10 % de chances de faire un dégât de plus.', effet: e => { joueur.critique += e; } },
        { id: 'elan', icone: '⚡', nom: 'Élan', desc: 'Chaque vague commence avec 20 % de jauge ★ en plus.', effet: () => {} },   // (donné par suivante)
        { id: 'barbeles', icone: '🚧', nom: 'Barbelés', desc: 'Les monstres arrivent moins vite (-6 %).', effet: e => { ralenti *= e; } },
        // Gratuit et sans niveau maximum : de quoi proposer quelque chose quand tout est au maximum
        { id: 'butin', icone: '💰', nom: 'Butin', desc: '150 points, à dépenser tout de suite ou à garder.', effet: e => { etat.score += e; } }
    ];
    const reglage = a => CFG.ameliorations[a.id];
    const niveau = a => niveaux[a.id] || 0;
    const cout = (cfg, n) => Math.round(cfg.prix * Math.pow(cfg.hausse, n || 0));   // le prix monte à chaque achat
    const prix = a => cout(reglage(a), niveau(a));
    const abordable = a => etat.score >= prix(a);
    let prete = false, deblocage = null;     // au début, rien ne s'achète et rien ne la ferme (CONFIG.lecture)
    let propositions = [], choisie = null;   // les deux cartes du moment, et celle qui a été achetée

    function choisir(a) {
        if (!prete || choisie || !propositions.includes(a) || !abordable(a)) return;
        choisie = a;
        etat.score -= prix(a);
        niveaux[a.id] = niveau(a) + 1;
        a.effet(reglage(a).effet);
        apres_achat();
    }
    const apres_achat = () => { Son.effet('pouvoirPret'); maj_hud(); remplir(); };   // (maj_hud : score et vies, main.js)

    /* ---------- Les objets : un de chaque à la fois, ils servent une fois, et se rachètent ----------
       Le gilet et la trousse attendent le coup qu'il faut (perdre_vie, main.js) ; les munitions
       et la barricade servent pendant la vague suivante. */
    const OBJETS = [
        { id: 'gilet', icone: '🦺', nom: 'Gilet pare-balles', desc: 'Encaisse le prochain coup à ta place.' },
        { id: 'trousse', icone: '🚑', nom: 'Trousse de secours', desc: 'Si tu meurs, tu repars avec une vie.' },
        { id: 'incendiaire', icone: '🔥', nom: 'Munitions incendiaires', desc: 'Pendant la prochaine vague, chaque tir fait un dégât de plus.' },
        { id: 'barricade', icone: '🧱', nom: 'Barricade', desc: 'Un mur sur ta ligne, à la prochaine vague. Il tient jusqu\'à ce qu\'ils le cassent.' }
    ];
    const OBJ = CFG.objets;
    let sac = {};               // les objets en réserve (id -> true)
    let achats = {};            // combien de fois chaque objet a été acheté : son prix monte à chaque fois, sans plafond
    let barricade = null;       // la barricade debout : { x, a, b, pv }

    const prix_objet = o => cout(OBJ[o.id], achats[o.id]);
    // En réserve, ou déjà en service (la barricade debout, les munitions chargées) : pas de deuxième
    const en_service = o => sac[o.id] || (o.id === 'barricade' && barricade) || (o.id === 'incendiaire' && joueur.incendiaire);
    const objet_possible = o => !en_service(o) && etat.score >= prix_objet(o);
    function acheter_objet(o) {
        if (!prete || !objet_possible(o)) return;
        etat.score -= prix_objet(o);
        achats[o.id] = (achats[o.id] || 0) + 1;   // (aussi lu par le simulateur : objets_achetes)
        sac[o.id] = true;
        apres_achat();
    }

    // Sort l'objet du sac s'il y est, avec son bandeau (rend true s'il a servi)
    function utiliser(id, message) {
        if (!sac[id]) return false;
        sac[id] = false;
        bandeau(T(message));
        maj_hud_objets();
        return true;
    }
    // Le gilet encaisse un coup ; la trousse relève le joueur tombé à zéro vie
    function gilet() {
        if (!utiliser('gilet', '🦺 Le gilet a encaissé le coup !')) return false;
        Son.effet('degat');
        return true;
    }
    function trousse() {
        if (!utiliser('trousse', '🚑 Trousse de secours : encore une vie !')) return false;
        etat.vies = 1;
        maj_hud();
        return true;
    }
    // Au début d'une vague : les munitions se chargent, la barricade se monte sur la ligne du joueur
    function sortir_objets() {
        joueur.incendiaire = Boolean(sac.incendiaire);
        sac.incendiaire = false;
        if (sac.barricade) {
            sac.barricade = false;
            const ligne = joueur.y + CONFIG.canon.y, h = OBJ.barricade.hauteur / 2;
            barricade = { x: Math.round(OBJ.barricade.x * MONDE.largeur), a: ligne - h, b: ligne + h, pv: OBJ.barricade.pv };
        }
        maj_hud_objets();
    }
    // Les icônes des objets à côté du numéro de vague (en réserve, ou en service)
    function maj_hud_objets() {
        const icones = OBJETS.filter(en_service).map(o => o.icone);
        $('vague-objets').textContent = icones.join('');
    }

    /* La barricade, après le déplacement des monstres (EXTENSIONS, zombie.js) : ceux qui arrivent dessus
       sur sa bande restent collés derrière et la cognent ; les boss et les chiens passent sans s'arrêter. */
    const EPAIS = 14;
    const ligne_de = z => z.y + z.taille - 34;   // la ligne d'un monstre, lue à ses pieds (comme les murets)
    function maj_barricade(dt) {
        if (!barricade) return;
        let coups = 0;
        for (const z of zombies) {
            if (est_boss(z.type) || z.type === 'chien' || sous_terre(z)) continue;
            const l = ligne_de(z), devant = z.x + z.taille * 0.32;
            if (l < barricade.a || l > barricade.b || devant > barricade.x + EPAIS || devant < barricade.x - 6) continue;
            z.x = barricade.x + EPAIS - z.taille * 0.32;   // collé derrière
            coups++;
        }
        barricade.pv -= coups * dt;
        if (barricade.pv <= 0) { barricade = null; Son.effet('explosion'); maj_hud_objets(); }
    }
    // Des planches clouées en travers, qui se fendent à mesure qu'on les cogne
    function dessiner_barricade(ctx) {
        if (!barricade) return;
        const x = barricade.x, y0 = Math.round(barricade.a + 26), y1 = Math.round(barricade.b + 40), usure = 1 - barricade.pv / OBJ.barricade.pv;
        ctx.fillStyle = '#3a2614';
        ctx.fillRect(x - 1, y0 - 1, EPAIS + 2, y1 - y0 + 2);
        for (let y = y0, k = 0; y < y1; y += 10, k++) {
            ctx.fillStyle = k % 2 ? '#8a5a2c' : '#9c6a34';
            ctx.fillRect(x, y, EPAIS, Math.min(9, y1 - y));
            ctx.fillStyle = '#c8c0b0';
            ctx.fillRect(x + 2, y + 4, 2, 2);   // les clous
            ctx.fillRect(x + EPAIS - 4, y + 4, 2, 2);
            if (usure > 0.4 && k % 3 === 1) { ctx.fillStyle = '#2a1a0c'; ctx.fillRect(x + 5, y + 1, 2, 7); }   // fendue
            if (usure > 0.75 && k % 4 === 2) { ctx.fillStyle = '#2a1a0c'; ctx.fillRect(x, y, EPAIS / 2, 9); }    // arrachée
        }
    }
    EXTENSIONS.push({ reset() {}, maj: maj_barricade, dessiner: dessiner_barricade });

    const vie_possible = () => etat.score >= etat.prixVie;
    function acheter_une_vie() {
        if (!prete || !vie_possible()) return;
        payer_vie(Infinity);   // (main.js) sans plafond de prix, comme les objets
        apres_achat();
    }

    function carte(a) {
        const c = document.createElement('button'), max = reglage(a).max;
        c.className = 'carte-choix' + (a === choisie ? ' choisie' : choisie ? ' ecartee' : !abordable(a) ? ' indisponible' : '');
        c.disabled = Boolean(choisie) || !abordable(a);
        c.append(el('span', 'carte-icone', a.icone), el('strong', '', T(a.nom)),
            el('span', 'carte-niveau', max ? '●'.repeat(niveau(a)) + '○'.repeat(max - niveau(a)) : ''), el('small', '', T(a.desc)),
            el('span', 'carte-prix', a === choisie ? T('Acheté') : prix(a) ? `${prix(a)} pts` : T('Gratuit')));
        c.addEventListener('click', () => choisir(a));
        return c;
    }
    function remplir() {
        const suite = annonce(plan);
        $('boutique-titre').textContent = T('VAGUE {n} TERMINÉE', { n: numero });
        $('boutique-suite').textContent = T('Vague {n}', { n: plan.n }) + (suite ? ' : ' + suite : '');
        $('boutique-points').textContent = etat.score;
        $('boutique-vies').textContent = etat.vies;
        $('boutique-prix-vie').textContent = `${etat.prixVie} pts`;
        $('btn-acheter-vie').classList.toggle('indisponible', !vie_possible());
        $('boutique-liste').replaceChildren(...propositions.map(carte));
        $('boutique-objets').replaceChildren(...OBJETS.map(objet));
    }
    function objet(o) {
        const b = document.createElement('button'), pret = en_service(o);
        b.className = 'objet' + (pret ? ' en-reserve' : !objet_possible(o) ? ' indisponible' : '');
        b.append(el('span', 'objet-icone', o.icone), el('span', 'objet-nom', T(o.nom)), el('small', 'objet-desc', T(o.desc)),
            el('strong', 'objet-prix', pret ? T('En réserve') : `${prix_objet(o)} pts`));
        b.addEventListener('click', () => acheter_objet(o));
        return b;
    }

    function ouvrir_boutique() {
        choisie = null;
        propositions = melanger(AMELIORATIONS.filter(a => !reglage(a).max || niveau(a) < reglage(a).max)).slice(0, 2);
        remplir();
        bloquer(true);
        deblocage = setTimeout(() => bloquer(false), CONFIG.lecture);
        $('boutique-overlay').classList.remove('hidden');
    }
    function bloquer(oui) {
        clearTimeout(deblocage);
        prete = !oui;
        $('boutique-overlay').classList.toggle('bloquee', oui);
    }
    // Une touche encore enfoncée n'appuie sur aucun bouton, même une fois la boutique débloquée
    window.addEventListener('keydown', e => {
        if (boutique && (!prete || e.repeat) && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    const vague_suivante = () => { if (prete) fermer_boutique(); };
    function fermer_boutique() {
        bloquer(true);
        $('boutique-overlay').classList.add('hidden');
        mettre_en_pause(false);
        suivante();
    }
    // Les quatre objets d'un coup (la console de triche) : en pleine vague, ils servent tout de suite
    function tout_donner() {
        for (const o of OBJETS) sac[o.id] = true;
        if (boutique) { remplir(); maj_hud_objets(); } else sortir_objets();
    }
    // Va tout de suite à la vague n (la console de triche)
    function aller(n) {
        plan = preparer(n);
        if (boutique) return fermer_boutique();
        zombies.length = 0;
        if (boss) fin_boss();
        suivante();
    }
    $('btn-vague-suivante').addEventListener('click', vague_suivante);
    $('btn-acheter-vie').addEventListener('click', acheter_une_vie);

    function arreter() {
        boutique = false;
        bloquer(true);
        groupes = [];
        sac = {};
        barricade = null;
        Surprises.arreter();
        $('boutique-overlay').classList.add('hidden');
        $('hud-vague').classList.add('hidden');
        $('vague-objets').textContent = '';
        $('hud-prix-vie').classList.remove('hidden');
        $('bandeau-vague').classList.add('hidden');
    }

    return {
        demarrer, maj, arreter, vague_suivante, debloquer: () => bloquer(false), boutique_prete: () => prete, aller, tout_donner, rafraichir: remplir, decor, nom_decor, gilet, trousse,
        // La barricade coupe-t-elle le passage, entre ces deux hauteurs (au sol) ?
        barre: (haut, bas) => Boolean(barricade) && barricade.a + 30 < bas && barricade.b + 30 > haut,
        // Les surprises (surprises.js)
        dessiner_derriere: Surprises.dessiner_derriere, joueur_derriere: Surprises.joueur_derriere, dessiner_dessus: Surprises.dessiner_brouillard,
        dessiner_alerte: Surprises.dessiner_alerte, phare: Surprises.phare, ouvre_caisse: Surprises.tiree, souffle: Surprises.souffle,
        enBoutique: () => boutique,
        // Pour le simulateur (outils/simulation.js) : la boutique, comme un joueur la voit
        propositions: () => propositions.map(a => a.id),
        choisir: id => choisir(AMELIORATIONS.find(a => a.id === id)),
        acheter: id => acheter_objet(OBJETS.find(o => o.id === id)),
        acheter_vie: acheter_une_vie,
        prix_objet: id => prix_objet(OBJETS.find(o => o.id === id)),
        en_reserve: id => Boolean(sac[id]),
        objets_achetes: () => ({ ...achats })
    };
})();
