/* =========================================================================
   CAMPAGNE : le moteur. L'histoire elle-même est dans histoire.js et les dossiers
   chapitreN/ : un fichier par mission, les règles propres à certaines sortes de
   mission, et les scènes qui ne se passent pas au camp.
   Derrière le soldat se trouve un camp à protéger ; sous le camp, un labo où
   des chercheurs travaillent sur un remède. Le camp s'affiche dans le menu
   (camp_decor.js) et grandit avec la campagne (etape()).
   - Intro de chaque mission : une scène dans le camp (de jour, de nuit au coin
     du feu, avec la brèche…), avec les dialogues du Sergent, du Soldat (muet),
     du labo, de l'éclaireur, de Brutus ou de Gégé, dans la boîte de dialogue du
     tutoriel. Une scène ailleurs (cfg.lieu) est dessinée par son chapitre
     (LIEUX_SCENE). Depuis l'écran de la campagne, on peut revoir l'intro d'une
     mission déjà vue, et l'outro (débriefing, épilogue) d'une mission réussie.
   - Mission : une partie avec ses propres apparitions. Le moteur ne connaît que
     deux buts : « objectif » (zombies à repousser) et « boss » (une horde, puis
     le boss). Tout le reste est une règle de mission (REGLES_MISSION, histoire.js),
     rangée dans son chapitre et appelée quand la mission a le champ du même nom :
     camion, chantier (chapitre 1), brutus, boxe (chapitre 2), charges, orage,
     murets, voitures (chapitre 3), centrale, monteCharge, disjoncteurs, tapis, gala (chapitre 4). Une mission peut avoir
     son décor, se jouer de nuit ou en miroir. Elle se joue en normal comme en
     hardcore et se débloque avec la précédente. La dernière d'un chapitre a un épilogue.
   Une mission peut se jouer au choix avec plusieurs persos (m.persos : on choisit au lancement) ;
   ses répliques, son débriefing et sa sortie peuvent alors changer selon le perso (par_perso).
   Sauvegarde : Sauvegarde.donnees.campagne = { intros: { id: true }, missions: { id: { normal, hardcore } },
                meilleurs: { id: { normal: { temps, vies } } },   (meilleur temps et le plus de vies restantes)
                parfaites, chapitres: { n: true }, secrets: { tirAmi } }
   ========================================================================= */

// Un arc électrique (une scène : Lassie qui se branche) : une ligne brisée qui tremble, avec son halo
function arc_scene(c, x1, y1, x2, y2, instant, force = 1) {
    const n = 14, graine = Math.floor(instant / 45);
    const points = [];
    for (let k = 0; k <= n; k++) {
        const f = k / n, bruit = k === 0 || k === n ? 0 : (Math.sin((graine + k) * 12.9898) * 43758.5453 % 1) * 10;
        points.push([x1 + (x2 - x1) * f, y1 + (y2 - y1) * f + bruit - 4 * Math.sin(f * Math.PI) * 3]);
    }
    c.save();
    c.globalAlpha = force;
    for (const [l, couleur] of [[5, 'rgba(120, 220, 255, 0.35)'], [2, '#bff4ff'], [1, '#ffffff']]) {
        c.strokeStyle = couleur; c.lineWidth = l;
        c.beginPath();
        points.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
    }
    c.restore();
}

// Ce que dit un perso sans arrêter le jeu, en bas de l'écran : « Mira : … », sur deux lignes au plus
// (st : { qui, texte, t }, t depuis combien de temps il est là, sur sa durée ; aussi relais.js)
const DUREE_SOUS_TITRE = 4.5;
function dessiner_sous_titre(ctx, st, duree = DUREE_SOUS_TITRE) {
    const e = MONDE.echelle, W = ctx.canvas.width;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = 'bold ' + Math.max(11, Math.round(12 * e)) + 'px monospace';
    const maxL = Math.min(W - 40, 760 * e);
    // Découpé en lignes une seule fois (de nouveau si l'écran change de taille)
    if (st.e !== e || st.W !== W) {
        const nom = typeof Instructeur !== 'undefined' ? Instructeur.nom(st.qui) : st.qui;
        // Espaces insécables de la typographie française : « », ! ? : ; ne restent jamais seuls en début de ligne
        const texte = T('{qui} : « {texte} »', { qui: T(nom), texte: T(st.texte) }).replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
        const lignes = [''];
        for (const mot of texte.split(' ')) { const l = lignes[lignes.length - 1]; if (ctx.measureText(l + ' ' + mot).width > maxL && l) lignes.push(mot); else lignes[lignes.length - 1] = l ? l + ' ' + mot : mot; }
        Object.assign(st, { e, W, lignes });
    }
    const lignes = st.lignes, h = Math.max(14, Math.round(16 * e)), y0 = ctx.canvas.height - MONDE.decalageY - (lignes.length * h + 16 * e);
    const alpha = Math.min(1, st.t * 4, (duree - st.t) * 2);
    ctx.globalAlpha = alpha * 0.7;
    ctx.fillStyle = '#000';
    ctx.fillRect(W / 2 - maxL / 2 - 10, y0 - 6, maxL + 20, lignes.length * h + 12);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffe8f4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    lignes.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * h));
    ctx.restore();
}

const Campagne = (() => {
    // Chaque réplique de la campagne reste à l'écran au moins 1 s avant de pouvoir être passée :
    // on tire avec Espace, on ne doit pas zapper un texte sans l'avoir vu
    const LECTURE = CONFIG.lecture;
    const S = () => Sauvegarde.donnees.campagne;
    const mission = id => MISSIONS_CAMPAGNE.find(m => m.id === id);
    // Une valeur qui change selon le perso joué ({ soldat: …, brute: …, grenadier: … }), sinon la valeur elle-même
    const PERSOS = ['soldat', 'brute', 'grenadier', 'lassie'];
    const par_perso = (v, perso = etat.perso) => (v && typeof v === 'object' && !Array.isArray(v) && PERSOS.some(p => p in v) ? v[perso] : v);

    /* ---------- Progression ---------- */
    const reussie = (id, mode) => Boolean(S().missions[id] && S().missions[id][mode]);
    const reussieUneFois = id => reussie(id, 'normal') || reussie(id, 'hardcore');
    // Une mission se débloque en réussissant la précédente (dans n'importe quelle difficulté)
    const debloquee = id => { const i = MISSIONS_CAMPAGNE.findIndex(m => m.id === id); return i <= 0 || reussieUneFois(MISSIONS_CAMPAGNE[i - 1].id); };
    // Ancienne sauvegarde : « introVue » valait pour l'intro de la première mission
    const introVue = id => Boolean((S().intros && S().intros[id]) || (id === 'c1m1' && S().introVue));
    // Étape du camp : il grandit avec la campagne (1 : palissade et tour de guet, après « La Brèche » ;
    // 2 : la tente de Brutus, après « La Débandade » ; 3 : celle de Mira, après « La Casse » ;
    // 4 : celle de Lassie, après « Le Courant » ; 5 : le courant de la centrale, après « Dispersez-vous »)
    const ETAPES_CAMP = ['c1m4', 'c2m1', 'c3m5', 'c4m1', 'c4m3'];
    const etape = () => TRICHES.camp ?? ETAPES_CAMP.findLastIndex(reussieUneFois) + 1;

    /* ---------- Mission en cours ----------
       Les buts du moteur : « objectif » (nombre de zombies à repousser) et
       « boss » (une horde, puis le boss). Les autres sont des règles de mission. */
    let arrivee = null;      // où et quand le dernier zombie est arrivé, dans une mission qui les rapproche
    let m = null, chrono = 0, tues = 0, fini = false, phaseBoss = false;
    let regles = [];               // les règles de la mission en cours (REGLES_MISSION)
    let recordsNotes = null;       // records battus, notés dès la victoire (montrés à l'écran de fin)
    let dits = 0;                  // répliques déjà dites pendant la vague
    let soins = 0;                 // soins des Infirmiers pendant la mission (succès « Hôpital fermé »)
    let sousTitre = null;          // ce que dit un perso sans arrêter le jeu : { qui, texte, t }
    let raison = null;             // pourquoi la mission a échoué, quand une règle le dit (« panne ») : son texte remplace l'échec
    let partie = 0;                // numéro de la partie lancée : un minuteur d'une partie quittée ne joue pas dans la suivante
    const toujours = p => p === partie && m && etat.enCours;

    /* Les règles de mission : celles dont la mission a le champ (m.camion, m.orage…).
       Chacune peut répondre à (toutes facultatives) :
       - demarrer(M) / arreter() / terminer(victoire) : début, fin de partie, fin de mission ;
       - go() : après les premières répliques (un bandeau, la cloche…) ;
       - maj(dt) : à chaque image ; true : plus personne n'apparaît à cette image ;
       - apparu(z, a) : un zombie vient d'apparaître ;
       - tue(z) : true si les zombies abattus ne comptent pas (le but est ailleurs) ;
       - objectif_atteint() : true si elle s'en charge (sinon la mission est gagnée) ;
       - hud() : ce que montre la barre de l'objectif, à la place du compte ; suffixe() : ce qu'on y ajoute ;
       - dessiner_sol(ctx) (sous les zombies), dessiner_dessus(ctx) (par-dessus tout) ;
       - apparition() : qui arrive, et à quel rythme (sinon m.apparition) ; neons() : les lumières d'une mission de nuit ;
       - nuit() : l'obscurité du moment, de 0 à 1, quand la mission ne se joue pas de nuit (une panne) ;
       - pouvoir() : le spécial pendant la mission (pouvoirs.js) ; fond() : le décor ;
       - finale() : une arrivée à la fin de la vague (« La Débandade ») ; balle(r) : true si elle arrête ce tir ;
       - resume(mi), texte_echec(mi) : l'objectif dans la liste des missions, le texte d'un échec.
       M est le contexte que le moteur leur prête (ci-dessous). */
    const regles_de = mi => Object.keys(REGLES_MISSION).filter(cle => mi[cle]).map(cle => REGLES_MISSION[cle]);
    // Pour chaque crochet, les règles qui l'ont (calculé une fois par mission : certains sont appelés à chaque image)
    let crochets = {};
    const avec = nom => (crochets[nom] ??= regles.filter(r => r[nom]));
    const appeler = (nom, a, b) => { for (const r of avec(nom)) r[nom](a, b); };
    // La première réponse d'une règle (null si aucune ne répond)
    function premiere(nom, a) {
        for (const r of avec(nom)) { const v = r[nom](a); if (v !== undefined && v !== null && v !== false) return v; }
        return null;
    }
    const M = {
        get m() { return m; },
        terminer, bandeau, par_perso, exploit,
        hud: maj_hud_mission,
        fini: () => fini,
        clore: () => { fini = true; },   // fin sans débriefing (la fin secrète)
        dire: (qui, texte) => { sousTitre = { qui, texte, t: 0 }; },
        taire: () => { sousTitre = null; },
        sous_titre: () => sousTitre,
        // Des répliques à la suite, sur le terrain figé (sans boîte de dialogue, dans le simulateur : on enchaîne)
        raconter: (lignes, ensuite) => dire_epilogue(lignes, 0, ensuite),
        // Plus tard, quand la partie n'est plus en pause ; rien si on l'a quittée entre-temps
        plus_tard: (action, delai) => apres_pause(partie, action, delai)
    };
    const instructeur_la = () => typeof Instructeur !== 'undefined' && document.getElementById('instructeur');

    function demarrer() {
        m = mission(etat.mission);
        partie++;
        arrivee = null;
        chrono = 1.5;          // un court répit avant le premier zombie
        tues = 0;
        fini = false;
        recordsNotes = null;
        etat.victoire = false;
        phaseBoss = false;
        dits = 0;
        soins = 0;
        sousTitre = null;
        raison = null;
        $('hud-mission').classList.remove('hidden', 'alerte');
        regles = regles_de(m);
        crochets = {};
        appeler('demarrer', M);
        maj_hud_mission();
        if (typeof maj_hud_pouvoir === 'function') maj_hud_pouvoir();   // la jauge suit la mission (charges)
        // Deux lignes : le numéro, puis le titre (un long titre tient même sur un écran étroit)
        bandeau(T('MISSION {n}', { n: m.numero }) + '\n' + T(m.titre).toUpperCase());
        // Après les premières répliques : ce que la mission a à montrer (le nom de la rue, la cloche…)
        const p = partie;
        const go = () => {
            if (!toujours(p)) return;
            if (m.bandeauRue) bandeau(T(m.bandeauRue));   // le lotissement : le nom de la rue
            appeler('go');
        };
        const debut = par_perso(m.debut);
        if (debut) apres_pause(p, () => { if (!fini) dire_epilogue(debut, 0, go); }, 1700);
        else apres_pause(p, go, 1700);
    }

    // Un minuteur de la mission : il attend que la partie ne soit plus en pause (écran PAUSE, réglages),
    // et ne joue rien si on a quitté la partie entre-temps
    function apres_pause(p, action, delai) {
        setTimeout(() => {
            if (!toujours(p)) return;
            if (etat.pause) return apres_pause(p, action, 300);
            action();
        }, delai);
    }

    // Bandeau animé au centre de l'écran (le même que pour les vagues, en plus petit)
    function bandeau(texte) { afficher_bandeau(texte, true); }   // (main.js)

    function arreter() {
        m = null;
        // (toutes les règles : une partie quittée en pleine scène n'en laisse aucune tourner)
        for (const r of Object.values(REGLES_MISSION)) if (r.arreter) r.arreter();
        regles = [];
        crochets = {};
        sousTitre = null;
        $('hud-mission').classList.add('hidden');
        $('hud-mission').classList.remove('alerte');
        $('bandeau-vague').classList.remove('bandeau-mission');
    }

    const objectif = () => (m.boss ? m.boss.avant[etat.mode] : m.objectif[etat.mode]);
    function maj_hud_mission() {
        if (!m) return;
        const hud = $('hud-mission');
        const propre = premiere('hud');
        if (propre !== null) { if (hud.textContent !== propre) hud.textContent = propre; return; }
        if (m.boss) {
            // Pendant le combat, sa barre de vie en haut de l'écran suffit (et la barre du haut ne déborde pas)
            hud.classList.toggle('hidden', phaseBoss);
            hud.textContent = '🎯 ' + Math.min(tues, objectif()) + ' / ' + objectif();
            return;
        }
        let texte = '🎯 ' + Math.min(tues, objectif()) + ' / ' + objectif();
        for (const r of avec('suffixe')) texte += r.suffixe();
        hud.textContent = texte;
    }

    // Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
    function maj(dt) {
        if (!m || fini) return;
        if (sousTitre && (sousTitre.t += dt) > DUREE_SOUS_TITRE) sousTitre = null;
        // (une règle peut tout arrêter : compte à rebours, arrivée de Brutus, centrale en vue…)
        let stop = false;
        for (const r of avec('maj')) if (r.maj(dt)) stop = true;
        if (stop || fini) return;
        // Elle a traversé l'écran sans tomber : elle est dans le camp
        if (phaseBoss && !boss) return terminer(false);
        const a = premiere('apparition') || m.apparition[etat.mode];
        chrono -= phaseBoss ? dt / m.boss.ralenti[etat.mode] : dt;
        if (chrono > 0) return;
        if (a.max && zombies.length >= a.max) return;   // il attend qu'une place se libère
        chrono = Math.max(a.min, a.depart - etat.temps * a.acceleration);
        apparaitre(a);
        // Ils arrivent parfois par deux
        if (Math.random() < a.groupe && (!a.max || zombies.length < a.max)) apparaitre(a);
    }

    // Un zombie, ou une espèce selon sa part (« a.tank », « a.joggeur »…)
    function apparaitre(a) {
        const r = Math.random();
        // Les types spéciaux (part de chaque apparition), sinon un zombie normal
        let cumul = 0, type = 'normal';
        for (const t of ['tank', 'joggeur', 'infirmier', 'emeute', 'pondeuse', 'pourri', 'promeneur', 'mineur', 'emeutier', 'chanteuse']) { cumul += a[t] || 0; if (r < cumul) { type = t; break; } }
        const z = creer_zombie(espece_voulue(type), MONDE.largeur, MONDE.hauteur);
        if (a.panique) z.vitesse *= a.panique;   // ils fuient quelque chose : ils courent plus vite
        if (a.ecart) rapprocher(z, a.ecart);
        appeler('apparu', z, a);
    }
    // Jamais plus loin du précédent que cet écart, plus ce que le joueur a eu le temps de parcourir (avec une arme
    // lente, deux arrivées aux deux bouts de l'écran ne laissaient aucune chance)
    function rapprocher(z, ecart) {
        if (arrivee) {
            const loin = ecart + joueur.vitesse * (etat.temps - arrivee.t), haut = Math.max(CONFIG.margeHaut, arrivee.y - loin), bas = Math.min(MONDE.hauteur - CONFIG.margeBas, arrivee.y + loin);
            z.y = haut + Math.random() * (bas - haut);
        }
        arrivee = { y: z.y, t: etat.temps };
    }

    // Un zombie est tombé : objectif atteint ?
    function tue(z) {
        if (!m || fini || premiere('tue', z)) return;
        if (phaseBoss) { if (z && est_boss(z.type)) terminer(true); return; }
        tues++;
        maj_hud_mission();
        dire_pendant();
        if (tues < objectif()) return;
        if (!m.boss) { if (!premiere('objectif_atteint')) terminer(true); return; }
        // La horde est repoussée… et elle arrive
        phaseBoss = true;
        faire_apparaitre_boss(MONDE.largeur, MONDE.hauteur, m.boss.type);
        // Un boss de fin de chapitre peut être plus coriace que le premier boss du Classique (m.boss.pv)
        if (m.boss.pv && boss) boss.pv = boss.pvMax = m.boss.pv[etat.mode];
        bandeau(T(m.boss.bandeau || 'ELLE ARRIVE…'));
        maj_hud_mission();
    }

    // Les exploits d'une mission (succès de la campagne), gardés dans la sauvegarde
    function exploit(nom, valeur = true) { S().exploits = { ...(S().exploits || {}), [nom]: valeur }; }

    // Ce qu'on entend pendant la vague (à une fraction de l'objectif, ou de la horde avant le boss)
    function dire_pendant() {
        const pendant = m.pendant || [];
        if (dits < pendant.length && tues >= pendant[dits].a * objectif() && instructeur_la()) {
            const l = pendant[dits++];
            Instructeur.parler(T(l.texte), T('Compris !'), null, l.qui, LECTURE);
        }
    }

    // Fin de mission : les zombies restants s'enfuient (victoire), le Sergent fait le point
    // pourquoi : la raison d'un échec, quand une règle la donne (son texte : m[pourquoi], m.texteFin[pourquoi])
    function terminer(victoire, pourquoi = null) {
        fini = true;
        etat.victoire = victoire;
        raison = pourquoi;
        // (la pluie et les alarmes se taisent, les exploits d'un combat sont notés…)
        appeler('terminer', victoire);
        if (typeof couper_voix_diva === 'function') couper_voix_diva();
        if (victoire) {
            Son.effet('fanfare');
            zombies.length = 0;
            if (typeof dessiner === 'function') dessiner();   // l'image figée montre le terrain dégagé
        }
        const fin = () => game_over();
        const texte = victoire ? par_perso(m.debrief)[etat.mode] : par_perso(raison && m[raison] ? m[raison] : m.echec);
        // Dernière mission d'un chapitre, réussie pour la première fois : l'épilogue suit le débriefing
        const epilogue = victoire && !chapitre_fini(m.chapitre) && derniere_du_chapitre(m) ? EPILOGUES[m.chapitre] : null;
        etat.finChapitre = Boolean(epilogue);
        if (victoire) { enregistrer_victoire(m); recordsNotes = noter_record(m.id); Sauvegarde.sauver(); }
        // Une mission loin du camp peut finir sur sa propre scène (m.sortie : « Averse », l'orage s'éloigne)
        // Les scènes de fin se jouent partie figée : le chrono (meilleur temps, succès) ne tourne pas pendant qu'on les lit
        const enScene = (id, ensuite, lignes) => () => { mettre_en_pause(true, false); intro(id, ensuite, lignes); };
        // (dans l'ordre : la scène de sortie de la mission, puis l'épilogue du chapitre, puis l'écran de fin)
        const sceneEpilogue = epilogue && SCENES_CAMPAGNE['epilogue' + m.chapitre];
        const apresSortie = !epilogue ? fin : sceneEpilogue ? enScene('epilogue' + m.chapitre, fin, epilogue) : () => dire_epilogue(epilogue, 0, fin);
        // (une mission loin du camp peut aussi finir par le retour au camp : m.retour, sa scène SCENES_CAMPAGNE[id + 'retour'])
        const sortie = par_perso(m.sortie);
        const retour = victoire && m.retour && SCENES_CAMPAGNE[m.id + 'retour'] ? enScene(m.id + 'retour', apresSortie, par_perso(m.retour)) : apresSortie;
        const suite = victoire && sortie && SCENES_CAMPAGNE[m.id] ? enScene(m.id, retour, sortie) : retour;
        if (texte && instructeur_la())
            Instructeur.parler(T(texte), T(victoire ? 'Mission accomplie !' : (m.echecBouton || 'Compris, sergent…')), suite, par_perso(m.debriefQui) || 'sergent', LECTURE);
        else fin();
    }

    // Les répliques de l'épilogue, une par une, sur le terrain figé
    function dire_epilogue(lignes, i, ensuite, relue = false) {
        const l = lignes[i];
        if (!l || !instructeur_la()) return ensuite();
        Instructeur.parler(T(l.texte, l.vars), T(l.bouton || 'Suite ▶'), () => dire_epilogue(lignes, i + 1, ensuite), l.qui, relue ? 0 : LECTURE, i < lignes.length - 1,
            i > 0 ? () => dire_epilogue(lignes, i - 1, ensuite, true) : null);
    }
    const chapitre_fini = n => Boolean(S().chapitres && S().chapitres[n]);
    function derniere_du_chapitre(mi) {
        const du_chapitre = MISSIONS_CAMPAGNE.filter(x => x.chapitre === mi.chapitre);
        return du_chapitre[du_chapitre.length - 1] === mi;
    }

    // Sous les zombies : ce que dessinent les règles (le camion, Brutus, le pont, les murets…)
    function dessiner_sol(ctx) {
        if (m) for (const r of avec('dessiner_sol')) r.dessiner_sol(ctx);
    }

    // Par-dessus tout le reste : ce que dessinent les règles, et ce que dit un perso sans arrêter le jeu
    function dessiner_dessus(ctx) {
        if (m) for (const r of avec('dessiner_dessus')) r.dessiner_dessus(ctx);
        if (sousTitre) dessiner_sous_titre(ctx, sousTitre);
    }

    // Mission de nuit : à la lampe (nuit.js), avec les néons du quai dans le métro
    function dessiner_nuit(ctx) {
        if (!m) return;
        const noir = m.nuit ? 1 : premiere('nuit') || 0;   // (une règle peut couper la lumière : la panne de « Second tour »)
        if (noir) dessiner_lampe(ctx, premiere('neons') || m.neons, noir);
    }

    // Meilleur temps (le plus court) et le plus de vies restantes, par mission et par difficulté.
    // Renvoie ce qui a été battu (rien la toute première fois : il n'y avait pas de record à battre).
    const duree = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    function noter_record(id) {
        if (etat.triche) return [];
        S().meilleurs ??= {};
        const tous = S().meilleurs[id] ??= {};
        const temps = Math.floor(etat.temps), vies = etat.vies, battus = [];
        const fusion = a => (a ? { temps: Math.min(a.temps, temps), vies: Math.max(a.vies, vies) } : { temps, vies });
        // Une mission qui se joue au choix : on annonce le record du perso ; celui de la mission suit sans rien dire
        const recordsPerso = mission(id) && mission(id).persos ? (((S().meilleursPerso ??= {})[id] ??= {})[etat.perso] ??= {}) : tous;
        const avant = recordsPerso[etat.mode];
        if (avant && temps < avant.temps) battus.push(T('temps (avant : {n})', { n: duree(avant.temps) }));
        if (avant && vies > avant.vies) battus.push(T('vies (avant : {n})', { n: avant.vies }));
        recordsPerso[etat.mode] = fusion(avant);
        if (recordsPerso !== tous) tous[etat.mode] = fusion(tous[etat.mode]);
        return battus;
    }

    // Écran de fin d'une mission (appelé par game_over) : victoire ou échec, et sauvegarde
    // La réussite d'une mission : notée dès la victoire (terminer), et de nouveau à l'écran de fin
    let ringOuvre = false;   // … et ici, le mode Boxe
    let cafeOuvre = false;   // cette victoire vient d'ouvrir la réserve du torréfacteur : l'écran de fin l'annonce
    function enregistrer_victoire(mi) {
        const id = mi.id, cafeFerme = !Loot.cafe_ouvert(), ringFerme = !BoxeADeux.possible();
        S().missions[id] = { ...(S().missions[id] || {}), [etat.mode]: true };
        if (etat.sousCafe && !etat.triche) S().missions[id].cafe = true;   // (pour les succès : une partie trichée ne compte pas)
        if (cafeFerme && Loot.cafe_ouvert()) cafeOuvre = true;
        if (ringFerme && BoxeADeux.possible()) ringOuvre = true;
        if (!etat.viesPerdues) S().parfaites = { ...(S().parfaites || {}), [id]: true };   // sans perdre une vie
        if (id === 'c2m3' && !soins) exploit('terminusSansSoin');                          // aucun Infirmier n'a soigné
        if (etat.finChapitre) S().chapitres = { ...(S().chapitres || {}), [mi.chapitre]: true };
    }

    function fin() {
        const id = etat.mission, mi = mission(id);
        let records = [];
        if (etat.victoire) {
            enregistrer_victoire(mi);
            records = recordsNotes ?? noter_record(id);   // (déjà noté à la victoire : on ne le compare pas à lui-même)
            recordsNotes = null;
            Sauvegarde.sauver();
            if (typeof Succes !== 'undefined') Succes.verifier();   // succès de campagne
            if (typeof Deblocage !== 'undefined') Deblocage.verifier();   // un perso qui rejoint le camp se débloque
            if (cafeOuvre) Succes.notifier(T('☕ Le café est arrivé : Monsieur Andrée ouvre sa réserve, dans la boutique !'));
            if (ringOuvre) Succes.notifier(T('🥊 Gégé te prête son ring : le mode Boxe est ouvert !'));
            cafeOuvre = ringOuvre = false;
        }
        $('bilan-records').textContent = records.length ? T('🏅 Record de la mission : {liste} !', { liste: records.join(T(' et ')) }) : '';
        const carte = document.querySelector('#game-over-overlay .mission-card');
        carte.querySelector('h2').textContent = etat.finChapitre ? T('CHAPITRE {n} TERMINÉ', { n: mi.chapitre })
            : etat.victoire ? T('MISSION ACCOMPLIE') : T('MISSION ÉCHOUÉE');
        carte.querySelector('.game-over-text').textContent = etat.finChapitre
            ? (CHAPITRES.some(c => c.numero > mi.chapitre)
                ? T('Fin du chapitre {n}. Le chapitre {s} t\'attend dans la campagne.', { n: mi.chapitre, s: mi.chapitre + 1 })
                : T('Fin du chapitre {n}. La suite de l\'histoire arrive bientôt…', { n: mi.chapitre }))
            : mi.texteFin
            ? T(par_perso(etat.victoire ? mi.texteFin.victoire : raison && mi.texteFin[raison] ? mi.texteFin[raison] : mi.texteFin.echec))   // une mission qui ne se passe pas au camp
            : etat.victoire
            ? T('Le camp tient. Le labo aussi. Pour l\'instant.')
            : regles_de(mi).map(r => r.texte_echec && r.texte_echec(mi)).find(Boolean)   // (le camion n'est jamais arrivé…)
                || ((mi.boss && etat.vies > 0)
                    ? T('Elle est entrée dans le camp. Elle te cherche toujours. Le Sergent s\'est caché dans la jeep.')
                    : T('Le camp est tombé. Le labo avec. Le Sergent va être de très mauvaise humeur.'));
        carte.classList.toggle('victoire', etat.victoire);
        carte.classList.toggle('secrete', Boolean(etat.finSecrete));
        if (etat.finSecrete) {
            carte.querySelector('h2').textContent = T('FIN SECRÈTE : TIR AMI');
            carte.querySelector('.game-over-text').textContent = T('Ça ne compte pas : Brutus va bien. Enfin, il ira bien.');
        }
        $('btn-retry').firstChild.textContent = etat.victoire ? T('REJOUER') + ' ' : T('RÉESSAYER') + ' ';
        // Victoire : on enchaîne directement sur la mission suivante (avec son intro la première fois)
        const suivante = MISSIONS_CAMPAGNE[MISSIONS_CAMPAGNE.findIndex(x => x.id === id) + 1];
        $('btn-mission-suivante').classList.toggle('hidden', !(etat.victoire && suivante));
        $('btn-mission-suivante').dataset.mission = suivante ? suivante.id : '';
        $('btn-retour-campagne').classList.remove('hidden');   // retour direct à la liste des missions
    }

    // Un élément de l'interface, avec sa classe et son texte

    /* ---------- Lancer une mission (avec son intro la première fois) ---------- */
    // perso : celui qu'on a choisi, pour une mission qui se joue au choix (m.persos)
    function lancer(id, perso = null) {
        const mi = mission(id);
        cacher_ecrans();
        if (!introVue(id) && SCENES_CAMPAGNE[id]) return intro(id, () => lancer(id, perso));
        if (mi.persos && !perso) return choisir_perso(id);
        if (perso) { S().persoMission = { ...(S().persoMission || {}), [id]: perso }; Sauvegarde.sauver(); }
        afficher(ecrans.menu, false);
        afficher(ecrans.jeu, true);
        init_game(difficulte_choisie, perso || mi.perso, false, 'campagne', id);
    }

    function cacher_ecrans() {
        for (const e of ['choix-variante', 'mesure-overlay', 'regles-overlay', 'relais-overlay', 'deux-overlay', 'campagne-overlay', 'choix-perso-mission']) $(e).classList.add('hidden');
    }

    /* Le choix du perso, au lancement d'une mission qui se joue au choix : une carte par perso
       (sa tenue, son arme, son record sur la mission). Celui de la dernière fois a le focus. */
    function choisir_perso(id) {
        const mi = mission(id), liste = $('choix-perso-liste');
        const cartes = mi.persos.map(perso => {
            const p = CONFIG.personnages[perso], carte = el('button', 'carte-perso');
            const img = el('img');
            img.src = Loot.sprites(perso).arret.src;
            img.alt = '';
            const filtre = Loot.filtre(perso, 0);
            if (filtre) img.style.filter = filtre;
            const record = S().meilleursPerso && S().meilleursPerso[id] && S().meilleursPerso[id][perso] && S().meilleursPerso[id][perso][difficulte_choisie];
            carte.append(img, el('span', 'nom', T(p.nom)), el('span', 'arme', T(CONFIG.armes[p.arme].nom)),
                el('span', 'description', record ? T('🏅 {temps} · ❤ {vies}', { temps: duree(record.temps), vies: record.vies }) : T('Pas encore de record')));
            carte.addEventListener('click', () => { Son.bouton(); lancer(id, perso); });
            return carte;
        });
        liste.replaceChildren(...cartes);
        $('choix-perso-titre').textContent = T('Mission {n} — {titre}', { n: mi.numero, titre: T(mi.titre) });
        afficher(ecrans.menu, false);
        afficher(ecrans.jeu, true);
        $('choix-perso-mission').classList.remove('hidden');
        const avant = S().persoMission && S().persoMission[id];
        (cartes[Math.max(0, mi.persos.indexOf(avant))] || cartes[0]).focus();
    }

    /* ---------- Scène d'intro, dans le camp ---------- */
    let scene = null, jetonScene = 0;

    // On quitte la partie pendant une scène (de fin de mission) : la scène se ferme sans rien enchaîner
    function fermer_scene(fonduSon = 0.2) {
        if (!scene) return;
        if (scene.moteur) scene.moteur.arreter(0.2);
        if (scene.son) scene.son.arreter(fonduSon);
        scene = null;
        Instructeur.cacher();
        $('scene-campagne').classList.add('hidden');
        $('btn-passer-intro').classList.add('hidden');
        $('instructeur').classList.remove('dans-scene');
        $('game-container').classList.remove('en-scene');
    }

    // lignes : d'autres répliques que celles de l'intro, dans le même décor (l'outro)
    // perso : le perso de la scène, pour une mission qui se joue au choix (sinon celui de la partie)
    function intro(id, ensuite, lignes = null, perso = null) {
        cacher_ecrans();
        afficher(ecrans.menu, false);
        afficher(ecrans.jeu, true);
        $('scene-campagne').classList.remove('hidden');
        $('btn-passer-intro').replaceChildren(T(lignes ? 'Passer ▶' : 'Passer l\'intro ▶'), raccourci_passer());
        $('btn-passer-intro').classList.remove('hidden');
        Son.jouerAmbiance('menu');   // la musique du camp, même en enchaînant depuis l'écran de fin
        $('instructeur').classList.add('dans-scene');
        $('game-container').classList.add('en-scene');   // pas de commandes de jeu pendant l'intro
        // (une mission peut changer de décor pour son outro : decorOutro, « Mèche courte » finit sur la route)
        const cfg = { ...(lignes ? { ...SCENES_CAMPAGNE[id], ...((SCENES_CAMPAGNE[id] || {}).decorOutro || {}), lignes, outro: true } : SCENES_CAMPAGNE[id]), ...(perso ? { perso } : {}) };
        const jeton = ++jetonScene;
        scene = { id, cfg, debut: performance.now(), ligne: -1, vue: -1, ensuite, jeton, fige: null, rejouer: () => intro(id, ensuite, lignes, perso), parle: qui => { const l = cfg.lignes[scene.ligne]; return Boolean(l && l.qui === qui && Instructeur.parleEncore()); } };
        // La jeep qui arrive : on entend son moteur, qui s'arrête quand elle se gare
        if (cfg.jeep) { scene.moteur = Son.moteur(0.8); apres_scene(jeton, () => { if (scene.moteur) scene.moteur.arreter(0.6); }, 2300); }
        dessiner_scene(performance.now(), jeton);   // tout de suite : sinon la scène d'avant s'affiche un instant
        apres_scene(jeton, () => dire(0), cfg.attente);
    }

    // Un minuteur de la scène : il attend que l'écran PAUSE soit fermé, et ne joue rien si la scène a changé
    function apres_scene(jeton, action, delai) {
        setTimeout(() => {
            if (!scene || scene.jeton !== jeton) return;
            if (scene.fige !== null) return apres_scene(jeton, action, 200);
            action();
        }, delai);
    }

    // L'écran PAUSE s'ouvre par-dessus la scène : elle s'arrête sur son image. À la reprise, tous ses
    // repères de temps (son début, ses actions) sont décalés d'autant : rien ne saute.
    function figer_scene(valeur) {
        if (!scene || valeur === (scene.fige !== null)) return;
        if (valeur) { scene.fige = performance.now(); return; }
        const duree = performance.now() - scene.fige;
        scene.fige = null;
        for (const cle of new Set(['debut', ...scene.cfg.lignes.map(l => l.action)])) if (typeof scene[cle] === 'number') scene[cle] += duree;
    }

    function recommencer_scene() {
        if (!scene) return;
        const { rejouer } = scene;
        fermer_scene();
        rejouer();
    }

    function dire(i) {
        if (!scene) return;
        const l = scene.cfg.lignes[i];
        if (!l) return terminer_intro();
        scene.ligne = i;
        // On est revenu en arrière (◀) : ce qui s'est passé reste fait, et on n'attend plus pour avancer
        const relue = i <= scene.vue;
        scene.vue = Math.max(scene.vue, i);
        // Une action (l.action) : la scène note quand elle a eu lieu (scene.coup, scene.lassie…), son dessin s'en sert ; et son bruit
        if (l.action && !relue) { scene[l.action] = performance.now(); if (SONS_ACTION[l.action]) SONS_ACTION[l.action](); }
        const qui = l.qui === 'sergent' && scene.cfg.sergent && scene.cfg.sergent.pyjama ? 'sergentPyjama' : l.qui;
        Instructeur.parler(T(l.texte), T(l.bouton || 'Suite ▶'), () => dire(i + 1), qui, relue ? 0 : LECTURE, false, i > 0 ? () => dire(i - 1) : null);
    }

    const SONS_ACTION = {
        coup: () => Son.effet('impactTerre'),
        sirene: () => { if (!Son.fichier('sirene')) sirene(); },
        tonnerre: () => Son.effet('tonnerre'),
        etincelle: () => Son.effet('foudreImpact'),
        branche: () => Son.effet('foudre'),            // Lassie rallume le labo (le retour au camp de « Le Courant »)
        boum: () => Son.effet('explosion'),           // la charge de Mira (« Au fond du trou »)
        fissure: () => Son.effet('grognementTank'),   // le sol qui gronde
        chute: () => Son.effet('impactTerre'),
        lumieres: () => Son.effet('foudre'),          // la place de la préfecture se rallume (« Dispersez-vous »)
        reveil: () => Son.effet('grognementTank'),
        ondes: () => Son.effet('megaphone'),
        mur: () => Son.effet('eboulement'),           // Brutus entre dans l'entrepôt (« Retour à l'envoyeur »)
        appel: () => Son.effet('radio'),              // Lassie appelle le camp
        etiquette: () => Son.effet('impactTerre'),        // Brutus retourne une caisse
        sonnette: () => Son.effet('megaphone'),       // la sono du Candidat (« Second tour »)
        livraison: () => Son.effet('impactTerre'),    // Brutus pose les caisses
        tasse: () => Son.effet('pouvoirPret'),        // la tasse de Lassie (l'épilogue du chapitre 4)
        pluie: () => { if (!scene.son) { scene.son = Son.pluie(); scene.son.force(1); } }
    };

    function terminer_intro() {
        if (!scene) return;
        const { ensuite, id } = scene;
        fermer_scene(0.4);
        S().intros = { ...(S().intros || {}), [id]: true };
        Sauvegarde.sauver();
        if (ensuite) ensuite();
    }

    // Sirène d'alerte : trois montées et descentes
    function sirene() {
        const jeton = scene && scene.jeton;
        const note = (f1, f2, delai) => setTimeout(() => { if (scene && scene.jeton === jeton && scene.fige === null) Son.ton(f1, 0, 0.7, { type: 'sawtooth', vol: 0.05, f2 }); }, delai * 1000);
        for (let k = 0; k < 3; k++) { note(520, 900, k * 1.4); note(900, 520, k * 1.4 + 0.7); }
    }

    /* La brèche : le mur éventré là où le camion est passé, des sacs éparpillés,
       et le camion garé de travers… sur le feu de camp. */
    function dessiner_breche(c) {
        const B = CAMP.bord, sacs = [[B - 40, 300], [B - 52, 318], [B + 18, 296], [B + 24, 330], [B - 30, 342], [B + 6, 352]];
        c.fillStyle = '#b28456'; c.fillRect(B - 18, 286, 34, 74);
        c.fillStyle = 'rgba(126, 86, 52, 0.5)';
        for (let y = 290; y < 356; y += 6) c.fillRect(B - 16 + (y % 12), y, 3, 2);
        for (const [x, y] of sacs) {
            c.fillStyle = 'rgba(90, 52, 32, 0.3)'; c.fillRect(x + 3, y + 4, 12, 3);
            c.fillStyle = '#b9a578'; c.fillRect(x, y, 12, 6);
            c.fillStyle = '#d6c49a'; c.fillRect(x, y, 12, 1);
            c.fillStyle = '#8a7a54'; c.fillRect(x, y + 5, 12, 1);
        }
        c.save();
        c.translate(CAMP.feu.x - 70, CAMP.feu.y - 92);
        c.rotate(-0.06);
        c.drawImage(OBJETS_CAMP.camion, 0, 0);
        c.restore();
        // Un filet de fumée : le feu n'a pas apprécié
        c.fillStyle = 'rgba(160, 160, 160, 0.5)';
        const t = performance.now() / 1000;
        for (let k = 0; k < 4; k++) c.fillRect(Math.round(CAMP.feu.x + 30 + Math.sin(t * 2 + k) * 3), Math.round(CAMP.feu.y - 30 - ((t * 12 + k * 9) % 36)), 3, 3);
    }

    function dessiner_scene(instant, jeton) {
        if (!scene || scene.jeton !== jeton) return;   // la scène a changé : cette boucle-ci s'arrête
        requestAnimationFrame(t => dessiner_scene(t, jeton));   // en premier : une image ratée n'arrête pas la scène
        if (scene.fige !== null) return;
        const toile = $('scene-toile'), c = toile.getContext('2d', { alpha: false });   // (opaque : moins de travail pour l'affichage)
        const dpr = window.devicePixelRatio || 1;
        if (toile.width !== Math.round(toile.clientWidth * dpr)) { toile.width = Math.round(toile.clientWidth * dpr); toile.height = Math.round(toile.clientHeight * dpr); }
        if (!toile.width || !toile.height) return;   // fenêtre réduite ou cachée
        const cfg = scene.cfg;
        // Caméra : on se rapproche du camp (on voit 300 de haut, à partir de y = cfg.camera ou 40).
        // Écran en hauteur : le camp entier tient dans la largeur, en haut de l'écran,
        // et la boîte de dialogue se met en dessous.
        const portrait = toile.height > toile.width;
        const echelle = portrait ? toile.width / (CAMP.bord + 30) : toile.height / 300;
        const L = Math.max(toile.width / echelle, CAMP.bord + 40), haut = portrait ? (cfg.camera ?? 40) - 10 : cfg.camera ?? 40;
        const t = Math.max(0, instant - scene.debut) / 1000;   // (l'heure de la première image peut précéder le début)
        let sx = 0, sy = 0;
        if (scene.coup && instant - scene.coup < 350) { sx = (Math.random() - 0.5) * 4; sy = (Math.random() - 0.5) * 4; }
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = '#000';
        c.fillRect(0, 0, toile.width, toile.height);   // sous le monde (écran en hauteur) : du noir
        c.setTransform(echelle, 0, 0, echelle, sx * echelle, (sy - haut) * echelle);
        c.imageSmoothingEnabled = false;
        if (LIEUX_SCENE[cfg.lieu]) return LIEUX_SCENE[cfg.lieu](c, L, t, instant, scene);   // une scène loin du camp (son chapitre la dessine)
        c.drawImage(decor_camp(L, 400, cfg.etape ?? etape()), 0, 0);
        if (cfg.breche) dessiner_breche(c);
        else dessiner_feu(c, t);

        // La jeep : elle arrive par la gauche et se gare (chapitre 1), ou elle est déjà là
        if (cfg.jeep) {
            const arrivee = Math.min(1, t / 2.4), ease = 1 - Math.pow(1 - arrivee, 3);
            const jx = -110 + (CAMP.jeep.x + 110) * ease;
            c.drawImage(OBJETS_CAMP.jeep, Math.round(jx), CAMP.jeep.y + (arrivee < 1 ? Math.round(Math.sin(t * 30)) : 0));
        } else c.drawImage(OBJETS_CAMP.jeep, CAMP.jeep.x, CAMP.jeep.y);

        // Le Sergent (il bouge la bouche quand il parle ; il peut sortir de sa tente)
        const ligne = cfg.lignes[scene.ligne];
        const parle = ligne && ligne.qui === 'sergent' && Instructeur.parleEncore() && Math.floor(instant / 130) % 2;
        const sg = cfg.sergent, images = sg.pyjama ? SPRITES_SERGENT.pyjama : SPRITES_SERGENT;
        const sortie = sg.sortDe !== undefined ? Math.min(1, t / 1.2) : 1;
        const sgx = sg.sortDe !== undefined ? Math.round(sg.sortDe + (sg.x - sg.sortDe) * sortie) : sg.x;
        // Il trottine en sortant de sa tente ; sinon il respire et fume (camp_decor.js)
        if (sortie < 1) c.drawImage(images[parle ? 1 : 0], sgx, sg.y + Math.round(Math.abs(Math.sin(t * 12))));
        else dessiner_sergent(c, sgx, sg.y, t, images, parle);
        // Le voyant du labo s'allume quand le labo parle (et reste allumé une fois que Lassie a rallumé le courant)
        if ((ligne && ligne.qui === 'labo' && Math.floor(instant / 200) % 2) || (scene.branche && instant - scene.branche > 300)) c.drawImage(PORTE_LABO.campAllume, CAMP.labo.x, CAMP.labo.y);
        // Le Soldat (avec sa tenue équipée)
        if (t > (cfg.soldat.apparait || 0)) {
            // Il change d'appui de temps en temps (un pixel), à un autre rythme que le Sergent
            const appui = Math.sin(t * 0.9) > 0.6 ? 1 : 0;
            Loot.dessiner(c, 'soldat', Loot.sprites('soldat').arret, cfg.soldat.x + appui, cfg.soldat.y + Math.round((Math.sin(t * 1.7 + 1) + 1) / 2), 64, 64, t);
        }
        // Brutus au coin du feu, tourné vers les autres (il parle avec les mains : il se balance)
        if (cfg.brutus) {
            const parleB = ligne && ligne.qui === 'brutus' && Instructeur.parleEncore();
            c.save();
            // (versDroite : il regarde à droite, vers Mira qui arrive, à la fin du chapitre 3)
            c.translate(cfg.brutus.x + (cfg.brutus.versDroite ? 0 : 64), cfg.brutus.y + (parleB ? Math.round(Math.abs(Math.sin(t * 8))) : Math.round((Math.sin(t * 1.3) + 1) / 2)));
            if (!cfg.brutus.versDroite) c.scale(-1, 1);
            Loot.dessiner(c, 'brute', Loot.sprites('brute').arret, 0, 0, 64, 64, t);
            c.restore();
        }
        // Mira (fin du chapitre 3) : elle arrive à pied par la droite, tournée vers les autres
        if (cfg.mira) {
            const M = cfg.mira, arrivee = Math.min(1, t / 2.6);
            const mx = Math.round(M.depuis + (M.x - M.depuis) * arrivee);
            const parleM = ligne && ligne.qui === 'mira' && Instructeur.parleEncore();
            const sp = Loot.sprites('grenadier'), img = arrivee < 1 && M.depuis !== M.x ? sp.marche[Math.floor(t * 14) % sp.marche.length] : sp.arret;   // (déjà là : elle ne marche pas)
            c.save();
            c.translate(M.versDroite ? mx : mx + 64, M.y - (parleM ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0));
            if (!M.versDroite) c.scale(-1, 1);
            Loot.dessiner(c, 'grenadier', img, 0, 0, 64, 64, t);
            c.restore();
        }
        // Lassie (chapitre 4) : elle arrive à pied par la droite, tournée vers les autres ;
        // quand elle se branche (action « branche »), un arc électrique file de sa main à la porte du labo
        if (cfg.lassie) {
            const Lc = cfg.lassie, arrivee = Math.min(1, t / 2.6);
            const lx = Math.round(Lc.depuis + (Lc.x - Lc.depuis) * arrivee);
            const parleL = ligne && ligne.qui === 'lassie' && Instructeur.parleEncore();
            const marche = arrivee < 1 && Lc.depuis !== Lc.x;
            const sp = Loot.sprites('lassie'), img = marche && sp.marche ? sp.marche[Math.floor(t * 14) % sp.marche.length] : sp.arret;
            const versDroite = Lc.versDroite && !marche;   // (arrivée, elle se tourne vers les autres)
            c.save();
            c.translate(versDroite ? lx : lx + 64, Lc.y - (parleL ? Math.round(Math.abs(Math.sin(t * 10)) * 1.5) : 0));
            if (!versDroite) c.scale(-1, 1);
            Loot.dessiner(c, 'lassie', img, 0, 0, 64, 64, t);
            c.restore();
            // Sa tasse (l'épilogue du chapitre 4) : son nom dessus, un petit camion, et la vapeur
            if (scene.tasse) {
                const x = lx + 8, y = Lc.y + 32 - Math.round(Math.max(0, 1 - (instant - scene.tasse) / 300) * 8);
                for (const [dx, dy, l, h, couleur] of [[-1, -1, 12, 12, '#2a1c14'], [-4, 1, 4, 7, '#2a1c14'], [-3, 2, 2, 5, '#f4efe2'], [0, 0, 10, 10, '#f4efe2'], [0, 0, 10, 1, '#5a3418'], [1, 3, 7, 1, '#2a50c8'], [2, 6, 4, 2, '#c8382c'], [6, 7, 2, 1, '#c8382c'], [2, 8, 1, 1, '#1a1a1a'], [6, 8, 1, 1, '#1a1a1a']]) { c.fillStyle = couleur; c.fillRect(x + dx, y + dy, l, h); }
                c.fillStyle = 'rgba(255, 255, 255, 0.45)'; for (let k = 0; k < 4; k++) c.fillRect(Math.round(x + 4 + Math.sin(t * 3 + k) * 2), y - 3 - k * 3, 2, 2);
            }
            const branche = scene.branche ? (instant - scene.branche) / 1000 : -1;
            if (branche >= 0 && branche < 1.6) arc_scene(c, versDroite ? lx + 46 : lx + 18, Lc.y + 30, CAMP.labo.x + 40, CAMP.labo.y + 34, instant, branche < 1.2 ? 1 : 1 - (branche - 1.2) / 0.4);
        }
        // Albert, sorti du labo pour l'occasion
        if (cfg.albert) {
            const parleA = ligne && ligne.qui === 'albert' && Instructeur.parleEncore() && Math.floor(instant / 160) % 2;
            c.drawImage(SPRITES_ALBERT[parleA ? 1 : 0], cfg.albert.x, cfg.albert.y + Math.round((Math.sin(t * 1.1 + 2) + 1) / 2));
        }
        // La nuit : seul le feu éclaire (il vacille), et un peu le voyant du labo
        // Une lanterne devant la tente de Brutus (sinon on ne la verrait pas, la nuit)
        if (cfg.lanterne) {
            const { x, y } = cfg.lanterne;
            c.fillStyle = '#2a2a2a'; c.fillRect(x, y - 6, 1, 3); c.fillRect(x - 2, y - 3, 5, 1);
            c.fillStyle = Math.sin(t * 9) > -0.8 ? '#ffd060' : '#e0a040'; c.fillRect(x - 1, y - 2, 3, 4);
            c.fillStyle = '#2a2a2a'; c.fillRect(x - 2, y + 2, 5, 1);
        }
        if (cfg.nuit) {
            const vacille = 1 + Math.sin(t * 7) * 0.05 + Math.sin(t * 13) * 0.03;
            const lumieres = [
                { x: CAMP.feu.x, y: CAMP.feu.y - 6, r: 110 * vacille, force: 0.95 },
                { x: CAMP.labo.x + 58, y: CAMP.labo.y + 6, r: 14, force: 0.6 }
            ];
            if (cfg.lanterne) lumieres.push({ x: cfg.lanterne.x, y: cfg.lanterne.y, r: 46 * vacille, force: 0.8 });
            if ((cfg.etape ?? etape()) >= 5) for (const a of ampoules_camp()) lumieres.push({ x: a.x + 1, y: a.y + 1, r: 16, force: 0.75 });
            nuit(c, L, 400, lumieres, 0.86);
        }
        // Sirène : l'écran clignote en rouge
        if (scene.sirene) {
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.fillStyle = `rgba(200, 0, 0, ${0.12 + doux(0.12) * Math.sin((instant - scene.sirene) / 120)})`;
            c.fillRect(0, 0, toile.width, toile.height);
        }
    }

    /* ---------- Écran de la campagne ---------- */
    function ouvrir() {
        cacher_ecrans();
        if (!introVue('c1m1')) return lancer('c1m1');   // toute première fois : on plonge dans l'histoire
        remplir_ecran();
        $('campagne-overlay').classList.remove('hidden');
    }

    // Le bouton CONTINUER du menu : la première mission pas encore réussie (une fois l'histoire commencée)
    const prochaine = () => (introVue('c1m1') ? MISSIONS_CAMPAGNE.find(x => !reussieUneFois(x.id)) : null);
    function maj_continuer() {
        const mi = prochaine();
        $('btn-continuer').classList.toggle('hidden', !mi);
        if (mi) $('continuer-mission').textContent = T(mi.titre);
    }

    function revenir_ecran() { maj_continuer(); afficher(ecrans.jeu, false); afficher(ecrans.menu, true); ouvrir(); }

    /* L'outro d'une mission réussie, à revoir depuis l'écran de la campagne : les
       retrouvailles (« La Débandade »), le débriefing (dans une difficulté déjà réussie,
       celle choisie de préférence), et l'épilogue si c'est la fin d'un chapitre. */
    function lignes_outro(mi, perso = perso_outro(mi)) {
        const mode = [difficulte_choisie, 'normal', 'hardcore'].find(d => reussie(mi.id, d)) || difficulte_choisie;
        const lignes = [...(mi.brutus || [])];
        if (mi.debrief) lignes.push({ qui: par_perso(mi.debriefQui, perso) || 'sergent', texte: par_perso(mi.debrief, perso)[mode] });
        if (mi.sortie) lignes.push(...par_perso(mi.sortie, perso));
        if (derniere_du_chapitre(mi) && EPILOGUES[mi.chapitre] && !SCENES_CAMPAGNE['epilogue' + mi.chapitre]) lignes.push(...EPILOGUES[mi.chapitre]);
        const fin = lignes[lignes.length - 1];
        lignes[lignes.length - 1] = { ...fin, bouton: fin.bouton || 'Fin ▶' };
        return lignes;
    }

    // Le perso de l'outro d'une mission qui se joue au choix : le dernier choisi
    const perso_outro = mi => (mi.persos ? (S().persoMission && S().persoMission[mi.id]) || mi.persos[0] : mi.perso);

    // Joue l'outro d'une mission (puis son retour au camp et l'épilogue du chapitre, s'il y en a), sans jouer la mission
    function revoir_outro(mi, ensuite, perso = perso_outro(mi)) {
        // (un épilogue qui a sa scène se joue ensuite, dans son décor)
        const ep = derniere_du_chapitre(mi) && EPILOGUES[mi.chapitre] && SCENES_CAMPAGNE['epilogue' + mi.chapitre] ? 'epilogue' + mi.chapitre : null;
        const apresRetour = ep ? () => intro(ep, ensuite, EPILOGUES[mi.chapitre]) : ensuite;
        // (et le retour au camp d'une mission qui en a un : m.retour)
        const apresOutro = mi.retour && SCENES_CAMPAGNE[mi.id + 'retour'] ? () => intro(mi.id + 'retour', apresRetour, par_perso(mi.retour, perso)) : apresRetour;
        intro(mi.id, apresOutro, lignes_outro(mi, perso), perso);
    }

    // L'intro ou l'outro d'une mission, même jamais jouée (la console de triche)
    function voir_scene(id, outro, perso) {
        // (la campagne pas encore commencée : retour au menu, ouvrir sa liste lancerait la première mission)
        const ensuite = () => (introVue('c1m1') ? revenir_ecran() : retour_menu_principal());
        if (outro) revoir_outro(mission(id), ensuite, perso || undefined); else intro(id, ensuite);
    }

    function remplir_ecran() {
        const liste = $('campagne-liste');
        // La difficulté une seule fois, en haut (les boutons restent courts)
        const lignes = [el('p', 'campagne-difficulte', T('Difficulté : {d}', { d: T(Sauvegarde.donnees.sousCafe ? 'Sous café' : difficulte_choisie === 'normal' ? 'Normal' : 'Hardcore') }))];
        let derniere = null;
        for (const ch of CHAPITRES) {
            lignes.push(el('p', 'campagne-chapitre', T('Chapitre {n} — {titre}', { n: ch.numero, titre: T(ch.titre) })));
            for (const mi of MISSIONS_CAMPAGNE.filter(x => x.chapitre === ch.numero)) {
                const ouverte = debloquee(mi.id);
                const ligne = el('div', 'campagne-ligne' + (ouverte ? '' : ' verrouillee'));
                const texte = el('span');
                const coche = mode => (reussie(mi.id, mode) ? '✔ ' : '✗ ') + T({ normal: 'Normal', hardcore: 'Hardcore', cafe: 'Sous café' }[mode]);
                texte.append(el('strong', '', (mi.nuit ? '🌙 ' : '') + T('Mission {n} — {titre}', { n: mi.numero, titre: T(mi.titre) })),
                    el('small', '', ouverte
                        ? (regles_de(mi).map(r => r.resume && r.resume(mi)).find(Boolean) || (mi.boss ? T('Repousser la horde, puis l\'abattre') : T('Repousser {n} zombies', { n: mi.objectif[difficulte_choisie] }))) + ' · ' + coche('normal') + ' · ' + coche('hardcore') + (Sauvegarde.donnees.sousCafe || reussie(mi.id, 'cafe') ? ' · ' + coche('cafe') : '')
                        : T('🔒 Réussis la mission précédente pour la débloquer')));
                const record = S().meilleurs && S().meilleurs[mi.id] && S().meilleurs[mi.id][difficulte_choisie];
                if (record) texte.append(el('small', 'campagne-record', T('🏅 {temps} · ❤ {vies}', { temps: duree(record.temps), vies: record.vies })));
                ligne.append(texte);
                const boutons = el('span', 'campagne-boutons');
                if (ouverte && introVue(mi.id)) {
                    const revoir = el('button', '', '🎬');
                    revoir.title = T('Revoir l\'intro');
                    revoir.addEventListener('click', () => { Son.bouton(); intro(mi.id, revenir_ecran); });
                    boutons.append(revoir);
                }
                if (ouverte && reussieUneFois(mi.id)) {
                    const outro = el('button', '', '🏁');
                    outro.title = T('Revoir l\'outro');
                    outro.addEventListener('click', () => { Son.bouton(); revoir_outro(mi, revenir_ecran); });
                    boutons.append(outro);
                }
                const jouer = el('button', ouverte ? 'campagne-jouer' : '', T('JOUER'));
                jouer.disabled = !ouverte;
                if (ouverte) jouer.addEventListener('click', () => { Son.bouton(); lancer(mi.id); });
                // La manette joue la dernière mission débloquée
                if (ouverte) { liste.dataset.derniere = mi.id; derniere = ligne; }
                boutons.append(jouer);
                ligne.append(boutons);
                lignes.push(ligne);
            }
        }
        liste.replaceChildren(...lignes);
        // La liste défile : on l'ouvre sur la dernière mission débloquée
        requestAnimationFrame(() => { if (derniere) liste.scrollTop = Math.max(0, derniere.offsetTop - liste.offsetTop - liste.clientHeight + derniere.offsetHeight + 8); });
    }

    // La campagne débloque les persos : on vérifie maintenant qu'elle est chargée, et les cartes verrouillées disent quelle mission réussir
    if (typeof Deblocage !== 'undefined') Deblocage.verifier(false);
    if (typeof rafraichir_cartes_persos === 'function') rafraichir_cartes_persos();

    // Objectif des succès de campagne : le nombre de missions du chapitre
    if (typeof SUCCES !== 'undefined') {
        for (const s of SUCCES) {
            const ch = /^campagne_c(\d+)/.exec(s.id);
            if (ch) s.objectif = MISSIONS_CAMPAGNE.filter(x => x.chapitre === Number(ch[1])).length;
        }
    }

    // Boutons (absents du simulateur : on vérifie qu'ils existent)
    if ($('btn-campagne') && $('btn-campagne').addEventListener) {
        // (le son de clic est déjà joué pour tous les boutons : menu.js)
        $('btn-campagne').addEventListener('click', () => ouvrir());
        $('btn-continuer').addEventListener('click', () => { const mi = prochaine(); if (mi && !ecran_ouvert()) lancer(mi.id); });
        maj_continuer();
        $('btn-close-campagne').addEventListener('click', () => $('campagne-overlay').classList.add('hidden'));
        $('btn-close-choix-perso').addEventListener('click', () => { $('choix-perso-mission').classList.add('hidden'); revenir_ecran(); });
        $('btn-passer-intro').addEventListener('click', () => terminer_intro());
        $('btn-retour-campagne').addEventListener('click', () => {
            quitter_partie();
            if (Langue.appliquer('btn-campagne')) return;
            retour_menu_principal();
            ouvrir();
        });
        $('btn-mission-suivante').addEventListener('click', () => {
            ui.gameOver.classList.add('hidden');
            lancer($('btn-mission-suivante').dataset.mission);
        });
    }

    // Le décor d'une mission (m.decor ; sinon le désert), quand ce n'est pas une règle qui le fournit (fond)
    const DECORS = { ville: decor_ville, metro: decor_metro, arene: decor_arene, pont: decor_pont, lotissement: decor_lotissement, bouchon: decor_bouchon, casse: decor_casse, mine: decor_mine, prefecture: decor_prefecture, entrepot: decor_entrepot, gala: decor_gala };

    return { demarrer, arreter, fermer_scene, figer_scene, recommencer_scene, passer_scene: terminer_intro, finale: () => Boolean(m && !fini && premiere('finale')), termine: () => Boolean(m && fini), maj, tue, fin, lancer, ouvrir, maj_continuer, etape, dessiner_nuit, dessiner_sol, dessiner_dessus,
        balle: r => Boolean(m && premiere('balle', r)),   // tir_joueur.js : une balle que la mission arrête (Brutus qui arrive, une caisse)
        miroir: () => Boolean(m && m.miroir),
        decor: () => (!m ? null : premiere('fond') || (DECORS[m.decor] ? DECORS[m.decor]() : null)),
        pouvoir: () => (m ? premiere('pouvoir') : null),
        cible: () => (m ? premiere('cible') : null),   // où la mission veut le perso (sa hauteur), ou null
        finir: victoire => { if (m && !fini) terminer(victoire); }, voir_scene,   // la console de triche
        reussie: reussieUneFois,
        connue: id => introVue(id) || reussieUneFois(id),   // le joueur a déjà vu cette mission (sur_mesure.js : son décor)
        soin: () => { soins++; } };
})();
