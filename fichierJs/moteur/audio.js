/* =========================================================================
   GESTION DU SON
   Un seul lecteur MP3 (la playlist hardcore) ; le menu, le mode normal et
   l'entraînement ont des musiques générées (Web Audio, plus bas) :
   les gros fichiers MP3 ne sont téléchargés que lorsqu'ils sont joués.
   Les bruitages sont des MP3 rangés par dossier dans assets/son/bruitages/
   (FICHIERS) ; tant que le fichier d'un bruitage manque, il est synthétisé
   (BRUITAGES, Web Audio). Pareil pour les musiques générées : leur MP3 est
   dans assets/son/musiques/ (MUSIQUES), sinon elles sont générées.
   ========================================================================= */
const Son = (() => {
    const PISTES = {
        hardcore: [
            './assets/son/hardcore_gamer_music.mp3',
            './assets/son/hardcore_gamer2.mp3',
            './assets/son/hardcore_gamer3.mp3',
            './assets/son/hardcore_gamer4.mp3',
            './assets/son/hardcore_gamer5.mp3'
        ]
    };
    const VOLUME_HARDCORE = 0.05;
    // Un morceau enregistré moins fort que les autres : de combien le remonter
    const RATTRAPAGE = { './assets/son/hardcore_gamer5.mp3': 1.65 };

    const musique = new Audio();
    musique.preload = 'none';

    const sonBouton = new Audio('./assets/son/button_sound.mp3');
    sonBouton.volume = 0.5;

    const sonTir = new Audio('./assets/son/bruitages/armes/america.mp3');
    sonTir.volume = 0.4;

    // Réglages gardés dans la sauvegarde : son activé de base, volumes de 0 à 1.
    // Les navigateurs bloquent le son tant que la page n'a pas été touchée :
    // la musique démarre à la première touche ou au premier clic (écran titre).
    const reglages = Sauvegarde.donnees.son;
    let actif = reglages.actif;
    let volumeBase = 0.1;       // volume propre au morceau en cours (avant le réglage « musique »)
    let presence = 1, retenue = 0;   // (plus bas : retenir)
    let ambiance = null;        // 'menu' | 'normal' | 'entrainement' | 'hardcore' | null
    let compoEnCours = null;    // musique générée de l'ambiance (null : lecteur MP3)
    let indexHardcore = 0;
    let debloque = false;       // la page a été touchée : le navigateur autorise le son

    // play() renvoie une promesse rejetée si le navigateur refuse la lecture
    const lire = (audio) => audio.play().catch(() => {});

    /* Les musiques générées, enregistrées en MP3 (assets/son/musiques/<nom>.mp3) : jouées à la place
       de la génération, au même volume, et elles reprennent là où elles s'étaient arrêtées.
       Une musique dont le fichier manque est générée, comme avant. Les noms : ceux des compositions
       (menu, entrainement, normal, siege, traque, rempart, percee) et des musiques des caisses (boutique, cafe, suspense). */
    const MUSIQUES = ['menu', 'entrainement', 'normal', 'siege', 'traque', 'rempart', 'percee', 'boutique', 'cafe', 'suspense'];
    // Le mode normal est une playlist : quand sa musique se termine, une autre est tirée au hasard (plus bas)
    const PLAYLIST_NORMALE = ['normal', 'siege', 'traque', 'rempart', 'percee'];
    const musiquesMp3 = {};   // nom → son lecteur, une fois le fichier trouvé
    for (const nom of MUSIQUES) {
        const a = new Audio();
        a.preload = nom === 'menu' ? 'auto' : 'metadata';   // (celle du menu est jouée à chaque lancement : chargée d'avance)
        a.loop = nom !== 'suspense' && !PLAYLIST_NORMALE.includes(nom);
        a.addEventListener('loadedmetadata', () => { a.volume = reglages.musique; musiquesMp3[nom] = a; mp3_arrive(nom); }, { once: true });
        if (PLAYLIST_NORMALE.includes(nom)) a.addEventListener('ended', () => { if (compoEnCours && compoEnCours.nom === nom) musique_suivante(); });
        a.src = `./assets/son/musiques/${nom}.mp3`;
    }
    const mp3_de = compo => musiquesMp3[compo.nom] || null;
    // Depuis le début… ou presque : celle du menu commence par un long silence, on le saute
    const DEBUTS = { menu: 0.8 };
    const au_debut = nom => { musiquesMp3[nom].currentTime = DEBUTS[nom] || 0; };
    // Le MP3 de la musique en cours vient d'arriver (au lancement du jeu) : il la joue tout de suite, si le
    // navigateur l'accepte déjà (après un rafraîchissement, souvent) ; sinon au premier geste (debloquer)
    function mp3_arrive(nom) {
        if (!compoEnCours || compoEnCours.nom !== nom) return;
        au_debut(nom);
        if (actif && !suspendue) jouer_compo(compoEnCours);
    }
    const AMBIANCES_MP3 = ['menu', 'entrainement', 'normal', 'siege', 'traque', 'rempart', 'percee'];
    const pause_ambiances_mp3 = () => { for (const nom of AMBIANCES_MP3) if (musiquesMp3[nom]) musiquesMp3[nom].pause(); };
    // Une musique d'ambiance : son MP3 s'il est là (la génération s'arrête), sinon générée
    function jouer_compo(compo) {
        const a = mp3_de(compo);
        if (!a) { pause_ambiances_mp3(); return demarrer_piste(compo); }
        arreter_piste();
        lire(a);
    }
    // Playlist du mode normal : la musique est finie (son MP3, ou deux tours de la version générée),
    // une autre lui succède, jamais la même deux fois de suite
    function musique_suivante() {
        if (ambiance !== 'normal') return;
        arreter_piste();
        pause_ambiances_mp3();
        compoEnCours = choisir_compo('normal');
        compoEnCours.reprise = compoEnCours.tours = 0;
        if (mp3_de(compoEnCours)) au_debut(compoEnCours.nom);
        if (actif && !suspendue) jouer_compo(compoEnCours);
    }

    // Les musiques des caisses (lootbox.js) en MP3 : false si le fichier manque (elle est alors générée)
    let musiqueCaisse = null;
    function jouer_musique_caisse(nom, reprendre = false) {
        const a = musiquesMp3[nom];
        if (!a) return false;
        arreter_musique_caisse(0.15);
        if (!actif) return true;
        clearInterval(a.fondu);
        a.volume = reglages.musique;
        if (!reprendre) a.currentTime = 0;
        lire(a);
        musiqueCaisse = a;
        return true;
    }
    // Elle s'éteint en douceur (fondu en s), puis s'arrête
    function arreter_musique_caisse(fondu = 0.3) {
        const a = musiqueCaisse;
        if (!a) return;
        musiqueCaisse = null;
        const depart = a.volume, t0 = performance.now();
        clearInterval(a.fondu);
        a.fondu = setInterval(() => {
            const k = Math.min(1, (performance.now() - t0) / (fondu * 1000 || 1));
            a.volume = depart * (1 - k);
            if (k < 1) return;
            clearInterval(a.fondu);
            a.pause();
            a.volume = reglages.musique;
        }, 30);
    }

    function chargerPiste(src, volume, enBoucle) {
        musique.src = src;
        volumeBase = volume;
        presence = 1;
        retenue = 0;
        regler_musique();
        musique.loop = enBoucle;
        musique.currentTime = 0;
    }

    /* Un morceau à lui (duel_boxe.js) : il peut se taire un moment sans rien perdre, puis repartir d'un instant précis.
       presence : de 0 (silence) à 1 ; retenue : jusqu'à quand il se tait (performance.now) */
    const A_PART = { sergentVSzombie: 0.06 };   // son volume : il est enregistré beaucoup plus fort que les autres
    const EXTINCTION = 0.35, MONTEE = 0.25;     // (secondes)
    function regler_musique() { musique.volume = volumeBase * reglages.musique * presence * presence * (3 - 2 * presence); }
    let fonduMusique = null;
    function fondre_musique() {
        let avant = performance.now();
        fonduMusique ??= setInterval(() => {
            const la = performance.now(), dt = (la - avant) / 1000, seTait = la < retenue;
            avant = la;
            if (!(ambiance in A_PART) || (presence === 1 && !seTait)) { clearInterval(fonduMusique); fonduMusique = null; return; }
            if (suspendue || !actif) return;
            presence = Math.max(0, Math.min(1, presence + (seTait ? -dt / EXTINCTION : dt / MONTEE)));
            regler_musique();
            if (seTait && presence === 0) musique.pause();
            else if (!seTait && musique.paused) lire(musique);
        }, 25);
    }
    // À redemander tant que le silence doit durer
    function retenir(secondes) { if (ambiance in A_PART) { retenue = performance.now() + secondes * 1000; fondre_musique(); } }
    function reprendre_a(nom, secondes) {
        if (ambiance !== nom) return;
        retenue = 0;
        presence = 1;
        regler_musique();
        musique.currentTime = secondes;
        if (actif && !suspendue) lire(musique);
    }

    function charger_hardcore() {
        const src = PISTES.hardcore[indexHardcore];
        chargerPiste(src, VOLUME_HARDCORE * (RATTRAPAGE[src] || 1), false);
    }

    // Passage automatique au morceau suivant en mode hardcore
    musique.addEventListener('ended', () => {
        if (ambiance !== 'hardcore') return;
        indexHardcore = (indexHardcore + 1) % PISTES.hardcore.length;
        charger_hardcore();
        if (actif) lire(musique);
    });

    function jouerAmbiance(nom) {
        // Déjà en train de jouer cette musique (son MP3, ou générée) : on la laisse continuer
        if (nom === ambiance && compoEnCours && (mp3_de(compoEnCours) ? !mp3_de(compoEnCours).paused : piste && compoEnCours === piste.compo)) return;
        ambiance = nom;
        arreter_piste();
        pause_ambiances_mp3();
        // Le menu, le mode normal et l'entraînement ont leur musique générée (plus bas), ou son MP3
        compoEnCours = choisir_compo(nom);
        if (compoEnCours) {
            musique.pause();
            compoEnCours.reprise = compoEnCours.tours = 0;   // nouvelle ambiance : depuis le début
            if (mp3_de(compoEnCours)) au_debut(compoEnCours.nom);
            if (actif) jouer_compo(compoEnCours);
            return;
        }
        if (nom in A_PART) chargerPiste(`./assets/son/musiques/${nom}.mp3`, A_PART[nom], true);
        else {
            indexHardcore = Math.floor(Math.random() * PISTES.hardcore.length);
            charger_hardcore();
        }
        if (actif) lire(musique);
    }

    function arreterMusique() {
        ambiance = null;
        compoEnCours = null;
        suspendue = false;   // (partie abandonnée depuis l'écran PAUSE : la musique suivante n'est pas en pause)
        musique.pause();
        arreter_piste();
        pause_ambiances_mp3();
    }

    // Musique de l'ambiance en cours : la playlist hardcore, ou une musique générée (ou son MP3)
    function jouer() { if (compoEnCours) jouer_compo(compoEnCours); else lire(musique); }
    function couper() { musique.pause(); arreter_piste(); pause_ambiances_mp3(); }

    function setActif(valeur) {
        actif = valeur;
        reglages.actif = valeur;
        Sauvegarde.sauver();
        maj_boucles();
        if (!actif) arreter_musique_caisse(0.1);   // (celle de l'écran des caisses aussi)
        if (!ambiance) return;
        if (actif && !suspendue) jouer();
        else couper();
    }

    // Silence temporaire (écran des caisses) : la musique reprend là où elle s'était arrêtée
    let suspendue = false;
    function suspendreMusique() { suspendue = true; couper(); }
    function reprendreMusique() { suspendue = false; if (actif && ambiance) jouer(); }

    /* La musique peut se figer toute seule (le navigateur l'a coupée, ou n'a pas pu la lire) : on
       vérifie chaque seconde qu'elle avance, et au bout de 3 s sur place on la recharge au même endroit. */
    let derniereMusique = null, dernierePosition = 0, surPlace = 0;
    function surveiller_musique() {
        const a = compoEnCours ? mp3_de(compoEnCours) : musique;
        if (!debloque || !actif || !ambiance || suspendue || !a || presence < 1) { surPlace = 0; return; }
        if (a !== derniereMusique || a.currentTime !== dernierePosition) { derniereMusique = a; dernierePosition = a.currentTime; surPlace = 0; return; }
        if (++surPlace < 3) return;
        surPlace = 0;
        const position = a.ended ? 0 : a.currentTime;
        a.load();
        a.currentTime = position;
        jouer();
    }
    setInterval(surveiller_musique, 1000);

    /* Plusieurs lecteurs par bruitage, pour superposer des tirs rapprochés, mais toujours les mêmes, réutilisés :
       le navigateur n'en accepte qu'un nombre limité, et au-delà plus rien ne se lit, même la musique. */
    const LECTEURS_MAX = 6;
    const lecteurs = new Map();   // bruitage → ses lecteurs, du plus ancien utilisé au plus récent
    function lecteur_libre(audio) {
        if (!lecteurs.has(audio)) lecteurs.set(audio, []);
        const liste = lecteurs.get(audio);
        let i = liste.findIndex(a => a.paused || a.ended);
        if (i < 0 && liste.length >= LECTEURS_MAX) i = 0;   // tous occupés : le plus ancien recommence
        const a = i < 0 ? audio.cloneNode() : liste.splice(i, 1)[0];
        if (a.currentTime > 0) a.currentTime = 0;
        liste.push(a);
        return a;
    }

    // vitesse < 1 : son plus grave (chaque arme a ainsi sa propre détonation)
    function jouerEffet(audio, vitesse = 1, force = 1) {
        if (!actif) return;
        const copie = lecteur_libre(audio);
        copie.volume = audio.volume * reglages.effets * force;
        copie.preservesPitch = false;
        copie.playbackRate = vitesse;
        lire(copie);
    }

    /* ---------- Bruitages en MP3 (assets/son/bruitages/<dossier>/<nom>.mp3) ----------
       Le nom de l'effet (Son.effet('pompe')) → son fichier. Chaque fichier est chargé au
       démarrage ; s'il manque (ou pas encore chargé), on joue le son synthétisé (BRUITAGES). */
    const FICHIERS = {
        // armes/ (le fusil : armes/america.mp3, sonTir plus haut)
        pompe: 'armes/rebecca', grenade: 'armes/grenada', foudre: 'armes/zeus', foudreImpact: 'armes/zeus-partage',
        explosion: 'armes/boom', artifice: 'armes/artifiSon-bouquet', pschitt: 'armes/petard-mouillee',
        // pouvoirs/
        pouvoirPret: 'pouvoirs/pouvoir-pret', rafale: 'pouvoirs/rafale', onde: 'pouvoirs/onde', sifflement: 'pouvoirs/sifflement', orage: 'pouvoirs/orage',
        // joueur/ : une vie perdue, un succès (ou un niveau des Vagues)
        degat: 'joueur/skill-issue', succes: 'joueur/timothe', chevre: 'joueur/chevreSon',
        // zombies/
        mort: 'zombies/gg', grognement: 'zombies/grognement', grognementTank: 'zombies/grognement-tank', cri: 'zombies/cri-joggeur',
        eclatement: 'zombies/sploutch', soin: 'zombies/soin', esquive: 'zombies/tu-miss', ricochet: 'zombies/foutu-ricochet',
        bouclierBrise: 'zombies/bouclier-mort', pelletee: 'zombies/creuse', impactTerre: 'zombies/impact-creuse', tombe: 'zombies/toi',
        aboiement: 'zombies/kobi', couinement: 'zombies/kobi-miaule', chant: 'zombies/chant-faux',
        // boss/
        bossArrive: 'boss/boss-arrive', bossMort: 'boss/boss-mort', crachat: 'boss/crachat', clang: 'boss/clang',
        roulement: 'boss/ferraille-roule', creuse: 'boss/creuse', armure: 'boss/plot-armor',
        // boxe/
        coupPoing: 'boxe/daron', coupFort: 'boxe/daron-prime', coupBloque: 'boxe/anti-daron', cloche: 'boxe/ding-ding',
        foule: 'boxe/foule', rugissement: 'boxe/rugissement',
        // campagne/
        fanfare: 'campagne/la-win', sirene: 'campagne/alerte-psychopate', tonnerre: 'campagne/pika-pika', pierre: 'campagne/tape-pierre',
        eboulement: 'campagne/mort-pierre', bipCharge: 'campagne/bip-boom', panneCourant: 'campagne/panne-courant',
        // boucles/ : jouées en boucle tant qu'on ne les arrête pas
        moteur: 'boucles/horreur', pluie: 'boucles/pluie', alarme: 'boucles/car-jacking',
        // voix/ : le petit son de chaque syllabe des dialogues (radio : le grésillement au début d'un message)
        voixSergent: 'voix/sergent', voixBrutus: 'voix/brutus', voixLabo: 'voix/labo', voixMira: 'voix/mira',
        voixCommandant: 'voix/commandant', voixRadio: 'voix/radio', radio: 'voix/radio-gresillement',
        voixOdette: 'voix/odette', voixLassie: 'voix/lassie',
        // caisses/ : la roulette, l'ouverture, et la révélation de chaque rareté
        tick: 'caisses/tick', ouverture: 'caisses/ouverture', commun: 'caisses/commun', rare: 'caisses/rare', epique: 'caisses/epique',
        legendaire: 'caisses/legendaire', mythique: 'caisses/mythique', unique: 'caisses/unique'
    };
    // Les MP3 enregistrés depuis les sons synthétisés (outils/sons/) ont déjà leur volume : joués tels quels
    const VOLUME_FICHIER = 1, VOLUME_BOUCLE = 1;
    const VOLUMES = { chevre: 0.4, artifice: 0.5 };   // … sauf ceux-là, trop forts tels quels
    // Ceux qui changent un peu à chaque fois (comme leur version synthétisée) : une hauteur un peu différente
    const VARIES = new Set(['grognement', 'grognementTank', 'clang', 'armure', 'chevre', 'voixSergent', 'voixBrutus', 'voixLabo', 'voixMira', 'voixCommandant', 'voixRadio', 'voixOdette', 'voixLassie']);
    const charges = {};   // les fichiers chargés (un fichier absent n'y est jamais)
    for (const [nom, chemin] of Object.entries(FICHIERS)) {
        const a = new Audio();
        a.preload = 'auto';
        a.volume = VOLUMES[nom] ?? VOLUME_FICHIER;
        a.addEventListener('canplaythrough', () => { charges[nom] = a; }, { once: true });
        a.src = `./assets/son/bruitages/${chemin}.mp3`;
    }

    // Joue le MP3 d'un bruitage ; false s'il n'est pas là (on joue alors sa version synthétisée)
    function fichier(nom, vitesse = 1, force = 1) {
        const a = charges[nom];
        if (!a) return false;
        jouerEffet(a, VARIES.has(nom) ? vitesse * (0.92 + Math.random() * 0.16) : vitesse, force);
        return true;
    }

    // Une boucle en MP3 (moteur, pluie, alarme, Diva) : au volume des bruitages, muette quand le son est
    // coupé ou la partie en pause (comme sortieBoucles) ; niveau : son volume à elle. null si le fichier manque.
    const bouclesMp3 = new Set();
    const regler_boucle = b => { b.audio.volume = Math.min(1, VOLUME_BOUCLE * b.niveau * reglages.effets * (actif && !bouclesEnPause ? 1 : 0)); };
    function boucle_fichier(nom, niveau = 1, enBoucle = true) {
        const a = charges[nom];
        if (!a) return null;
        const b = { audio: a.cloneNode(), niveau, fini: false };
        b.audio.loop = enBoucle;
        b.audio.preservesPitch = false;
        bouclesMp3.add(b);
        regler_boucle(b);
        lire(b.audio);
        return b;
    }
    // Elle s'éteint en douceur (duree en s), puis s'arrête
    function arreter_boucle(b, duree) {
        if (b.fini) return;
        b.fini = true;
        const depart = b.niveau, t0 = performance.now();
        const pas = setInterval(() => {
            const k = Math.min(1, (performance.now() - t0) / (duree * 1000 || 1));
            b.niveau = depart * (1 - k);
            regler_boucle(b);
            if (k < 1) return;
            clearInterval(pas);
            b.audio.pause();
            b.audio.removeAttribute('src');   // son lecteur est rendu au navigateur
            b.audio.load();
            bouclesMp3.delete(b);
        }, 30);
    }

    /* ---------- Bruitages synthétisés (Web Audio, aucun fichier) ---------- */
    let ac = null, bruitBlanc = null, sortieEffets = null, sortieMusique = null, sortieBoucles = null;
    let bouclesEnPause = false;
    // Les sons en boucle (pluie, alarme, moteur, voix de la Diva) passent par sortieBoucles : muette quand le son
    // est désactivé ou que la partie est en pause (écran PAUSE, réglages), sinon au volume des bruitages
    function maj_boucles() {
        if (sortieBoucles) sortieBoucles.gain.setTargetAtTime(actif && !bouclesEnPause ? 1 : 0, ac.currentTime, 0.05);
        for (const b of bouclesMp3) regler_boucle(b);
    }
    function pauseBoucles(valeur) { bouclesEnPause = valeur; maj_boucles(); }
    function contexte() {
        if (!ac) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            ac = new AC();
            // 1 s de bruit blanc, réutilisé pour les détonations et explosions
            bruitBlanc = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
            const d = bruitBlanc.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            // Deux volumes généraux : les bruitages, et les musiques jouées en Web Audio (caisses)
            sortieEffets = ac.createGain();
            sortieEffets.gain.value = reglages.effets;
            sortieEffets.connect(ac.destination);
            sortieMusique = ac.createGain();
            sortieMusique.gain.value = reglages.musique;
            sortieMusique.connect(ac.destination);
            sortieBoucles = ac.createGain();
            sortieBoucles.gain.value = actif && !bouclesEnPause ? 1 : 0;
            sortieBoucles.connect(sortieEffets);
        }
        if (ac.state === 'suspended') ac.resume();
        return ac;
    }

    // Souffle filtré : coup de feu, explosion, pas lourd…
    function bruit(debut, duree, { vol = 0.3, filtre = 1200, filtreFin = null, type = 'lowpass', sortie = null, absolu = false } = {}) {
        const c = contexte(); if (!c || !actif) return;
        const t = absolu ? debut : c.currentTime + debut;
        const src = c.createBufferSource(); src.buffer = bruitBlanc;
        const f = c.createBiquadFilter(); f.type = type;
        f.frequency.setValueAtTime(filtre, t);
        if (filtreFin) f.frequency.exponentialRampToValueAtTime(filtreFin, t + duree);
        const g = c.createGain();
        g.gain.value = vol;                  // (dès maintenant : sinon il peut partir à plein volume un instant, un « clic »)
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
        src.connect(f).connect(g).connect(sortie || sortieEffets);
        src.loop = true;                     // le tampon fait 1 s : en boucle, les longs souffles vont jusqu'au bout
        src.start(t, Math.random() * 0.5); src.stop(t + duree + 0.05);
    }

    /* Une note : fréquence f1 (ou glissando de f1 à f2), départ et durée en secondes.
       Options : type d'onde, volume, attaque (montée en douceur, en s), sortie
       (un nœud audio, par exemple le volume d'une musique), absolu (départ = heure
       du contexte audio au lieu de « dans X secondes »). Partagée avec lootbox.js. */
    function ton(f1, debut, duree, { type = 'sine', vol = 0.2, f2 = null, attaque = 0, sortie = null, absolu = false } = {}) {
        const c = contexte(); if (!c || !actif) return;
        const t = absolu ? debut : c.currentTime + debut;
        const o = c.createOscillator(); o.type = type;
        o.frequency.setValueAtTime(f1, t);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + duree);
        const g = c.createGain();
        if (attaque > 0) {
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + attaque);
        } else {
            g.gain.setValueAtTime(vol, t);
        }
        g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
        o.connect(g).connect(sortie || sortieEffets);
        o.start(t); o.stop(t + duree + 0.05);
    }

    const BRUITAGES = {
        // Le fusil garde le son d'origine du jeu
        fusil: () => jouerEffet(sonTir, 1),
        // Grosse détonation grave, puis le « chk-chk » de la pompe
        pompe: () => {
            bruit(0, 0.35, { vol: 0.5, filtre: 2500, filtreFin: 300 });
            ton(110, 0, 0.18, { vol: 0.35, f2: 45 });
            bruit(0.28, 0.05, { vol: 0.25, filtre: 3000, type: 'highpass' });
            bruit(0.38, 0.06, { vol: 0.3, filtre: 2200, type: 'highpass' });
        },
        // « Thoomp » creux du lance-grenades
        grenade: () => {
            ton(180, 0, 0.22, { vol: 0.4, f2: 60 });
            bruit(0, 0.12, { vol: 0.2, filtre: 900, filtreFin: 200 });
        },
        explosion: () => {
            bruit(0, 0.8, { vol: 0.6, filtre: 1800, filtreFin: 80 });
            ton(70, 0, 0.6, { vol: 0.4, f2: 30 });
        },
        mort: () => bruit(0, 0.12, { vol: 0.08, filtre: 600, filtreFin: 150 }),
        bossArrive: () => {
            ton(60, 0, 1.6, { type: 'sawtooth', vol: 0.18, f2: 90 });
            ton(62, 0, 1.6, { type: 'sawtooth', vol: 0.18, f2: 85 });
            bruit(0, 1.4, { vol: 0.25, filtre: 500, filtreFin: 1500 });
        },
        crachat: () => { bruit(0, 0.25, { vol: 0.2, filtre: 1500, filtreFin: 400, type: 'bandpass' }); ton(300, 0, 0.2, { vol: 0.1, f2: 120 }); },
        bossMort: () => {
            bruit(0, 1.8, { vol: 0.7, filtre: 2000, filtreFin: 60 });
            ton(80, 0, 1.5, { type: 'sawtooth', vol: 0.2, f2: 25 });
            [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.9 + i * 0.12, 0.5, { type: 'square', vol: 0.06 }));
        },
        // Pistolet électrique : « bzzt » aigu
        foudre: () => {
            ton(1800, 0, 0.12, { type: 'square', vol: 0.07, f2: 600 });
            bruit(0, 0.1, { vol: 0.15, filtre: 4000, type: 'highpass' });
        },
        // Crépitement de la foudre qui saute de zombie en zombie
        foudreImpact: () => {
            for (let k = 0; k < 4; k++) bruit(k * 0.05, 0.06, { vol: 0.22, filtre: 3000, type: 'highpass' });
            ton(140, 0, 0.25, { type: 'sawtooth', vol: 0.08, f2: 60 });
        },
        // Cri aigu du Joggeur avant sa charge
        cri: () => {
            ton(950, 0, 0.4, { type: 'sawtooth', vol: 0.12, f2: 380 });
            ton(1400, 0.02, 0.3, { type: 'square', vol: 0.05, f2: 700 });
            bruit(0, 0.3, { vol: 0.15, filtre: 2500, type: 'bandpass' });
        },
        // Balle qui ricoche sur le bouclier de l'Anti-émeute
        ricochet: () => {
            ton(2400, 0, 0.12, { type: 'triangle', vol: 0.08, f2: 3200 });
            bruit(0, 0.05, { vol: 0.12, filtre: 5000, type: 'highpass' });
        },
        // Bouclier qui vole en éclats
        bouclierBrise: () => {
            for (let k = 0; k < 5; k++) bruit(k * 0.04, 0.08, { vol: 0.2, filtre: 2500 + k * 600, type: 'highpass' });
            ton(520, 0, 0.3, { type: 'square', vol: 0.06, f2: 180 });
        },
        // Pouvoirs spéciaux
        pouvoirPret: () => [660, 880, 1320].forEach((f, i) => ton(f, i * 0.07, 0.25, { type: 'triangle', vol: 0.1 })),
        rafale: () => { ton(220, 0, 0.3, { type: 'sawtooth', vol: 0.1, f2: 880 }); bruit(0, 0.2, { vol: 0.15, filtre: 3000, type: 'highpass' }); },
        onde: () => {
            bruit(0, 0.9, { vol: 0.7, filtre: 900, filtreFin: 50 });
            ton(55, 0, 0.7, { vol: 0.5, f2: 25 });
        },
        // Le train fantôme : deux coups de klaxon, puis son passage
        klaxonTrain: () => {
            for (const [debut, duree] of [[0, 0.5], [0.65, 1.1]]) for (const f of [311, 370, 466, 554]) {
                ton(f, debut, duree, { type: 'square', vol: 0.02, f2: f * 0.985 });
                ton(f, debut, duree, { vol: 0.05, f2: f * 0.985 });
            }
        },
        train: () => {
            bruit(0, 2.1, { vol: 0.5, filtre: 420, filtreFin: 160 });
            for (let k = 0; k < 14; k++) for (const d of [0, 0.055]) {
                bruit(k * 0.14 + d, 0.05, { vol: 0.28, filtre: 1800 });
                ton(92, k * 0.14 + d, 0.07, { vol: 0.16, f2: 60 });
            }
        },
        sifflement: () => [0, 0.12, 0.24].forEach(d => ton(1800, d, 0.6, { type: 'sine', vol: 0.05, f2: 500 })),
        orage: () => {
            bruit(0, 1.2, { vol: 0.6, filtre: 6000, filtreFin: 200 });
            ton(45, 0.05, 1.0, { type: 'sawtooth', vol: 0.15, f2: 30 });
        },
        // La Pondeuse éclate, l'Infirmier soigne, le Boxeur esquive
        eclatement: () => {
            bruit(0, 0.35, { vol: 0.35, filtre: 700, filtreFin: 120 });
            ton(160, 0, 0.3, { type: 'sawtooth', vol: 0.1, f2: 50 });
            for (let k = 0; k < 3; k++) bruit(0.12 + k * 0.06, 0.05, { vol: 0.12, filtre: 1800, type: 'bandpass' });
        },
        soin: () => [523, 659, 880].forEach((f, i) => ton(f, i * 0.06, 0.3, { type: 'sine', vol: 0.07, attaque: 0.02 })),
        esquive: () => bruit(0, 0.14, { vol: 0.12, filtre: 900, filtreFin: 3000, type: 'bandpass' }),
        // Le Fossoyeur : la pelletée part, retombe ; les tombes sortent de terre
        pelletee: () => { bruit(0, 0.25, { vol: 0.2, filtre: 600, filtreFin: 2500, type: 'bandpass' }); ton(220, 0, 0.2, { type: 'triangle', vol: 0.05, f2: 440 }); },
        impactTerre: () => { bruit(0, 0.3, { vol: 0.35, filtre: 500, filtreFin: 80 }); ton(70, 0, 0.25, { vol: 0.2, f2: 40 }); },
        tombe: () => { bruit(0, 0.6, { vol: 0.25, filtre: 300, filtreFin: 900 }); ton(55, 0, 0.6, { type: 'sawtooth', vol: 0.08, f2: 45 }); },
        succes: () => [784, 988, 1175, 1568].forEach((f, i) => ton(f, i * 0.09, 0.35, { type: 'triangle', vol: 0.15 })),
        degat: () => { ton(220, 0, 0.25, { type: 'square', vol: 0.12, f2: 90 }); bruit(0, 0.15, { vol: 0.15, filtre: 800 }); },
        // Le combat de boxe (boxe.js) : coups, garde, cloche du ring, foule, rugissement
        coupPoing: () => { bruit(0, 0.08, { vol: 0.22, filtre: 1400, filtreFin: 250 }); ton(160, 0, 0.09, { vol: 0.14, f2: 70 }); },
        coupFort: () => { bruit(0, 0.18, { vol: 0.32, filtre: 1100, filtreFin: 120 }); ton(110, 0, 0.18, { vol: 0.22, f2: 45 }); },
        coupBloque: () => { bruit(0, 0.05, { vol: 0.12, filtre: 600, filtreFin: 300 }); ton(240, 0, 0.05, { type: 'triangle', vol: 0.05, f2: 180 }); },
        cloche: () => [0, 0.32].forEach(t => { ton(1180, t, 1.1, { type: 'sine', vol: 0.09 }); ton(2950, t, 0.6, { type: 'sine', vol: 0.03 }); }),
        foule: () => bruit(0, 1.1, { vol: 0.09, filtre: 900, filtreFin: 1600, type: 'bandpass' }),
        rugissement: () => { ton(150, 0, 0.9, { type: 'sawtooth', vol: 0.07, f2: 95, attaque: 0.05 }); ton(300, 0, 0.7, { type: 'square', vol: 0.02, f2: 190 }); bruit(0, 0.8, { vol: 0.1, filtre: 700, filtreFin: 300, type: 'bandpass' }); },

        /* Grognements de zombies, de temps en temps pendant les parties (plus graves
           pour les Tanks). Assez aigus pour passer sur des haut-parleurs de portable,
           qui ne rendent presque rien sous 150 Hz. */
        grognement: () => {
            const f = 120 + Math.random() * 50;
            ton(f, 0, 0.6, { type: 'sawtooth', vol: 0.024, f2: f * 0.7, attaque: 0.06 });
            ton(f * 2, 0, 0.5, { type: 'square', vol: 0.008, f2: f * 1.4, attaque: 0.06 });
            bruit(0, 0.5, { vol: 0.03, filtre: 700, filtreFin: 350, type: 'bandpass' });
        },
        grognementTank: () => {
            ton(85, 0, 0.85, { type: 'sawtooth', vol: 0.027, f2: 60, attaque: 0.1 });
            ton(170, 0, 0.7, { type: 'square', vol: 0.011, f2: 120, attaque: 0.1 });
            bruit(0, 0.8, { vol: 0.033, filtre: 500, filtreFin: 250, type: 'bandpass' });
        },

        /* Voix des dialogues : une « syllabe » à chaque mouvement de bouche.
           Le Sergent bougonne, le labo grésille dans son haut-parleur, l'éclaireur parle par radio. */
        voixSergent: () => {
            const f = 150 + Math.random() * 60;
            ton(f, 0, 0.08, { type: 'square', vol: 0.075, f2: f * 0.85 });
            bruit(0, 0.05, { vol: 0.04, filtre: 1200 });
        },
        voixBrutus: () => {   // plus grave et plus enjoué que le Sergent
            const f = 110 + Math.random() * 70;
            ton(f, 0, 0.1, { type: 'sawtooth', vol: 0.06, f2: f * 1.15 });
            bruit(0, 0.05, { vol: 0.035, filtre: 900 });
        },
        voixLabo: () => {
            const f = 320 + Math.random() * 120;
            ton(f, 0, 0.07, { type: 'square', vol: 0.055, f2: f * 1.1 });
            bruit(0, 0.07, { vol: 0.03, filtre: 3000, type: 'highpass' });
        },
        voixMira: () => {   // aiguë et pétillante : la voix monte à chaque syllabe
            const f = 380 + Math.random() * 140;
            ton(f, 0, 0.07, { type: 'triangle', vol: 0.08, f2: f * 1.25 });
            bruit(0, 0.03, { vol: 0.02, filtre: 2600 });
        },
        voixCommandant: () => {   // lente, nasale, fatiguée : elle retombe
            const f = 170 + Math.random() * 40;
            ton(f, 0, 0.12, { type: 'square', vol: 0.06, f2: f * 0.75 });
            bruit(0, 0.04, { vol: 0.03, filtre: 1500 });
        },
        voixOdette: () => {   // la contremaîtresse : ferme, un peu rauque, la syllabe tombe sec
            const f = 230 + Math.random() * 60;
            ton(f, 0, 0.09, { type: 'square', vol: 0.06, f2: f * 0.88 });
            bruit(0, 0.06, { vol: 0.035, filtre: 2000 });
        },
        voixLassie: () => {   // claire et vive, avec un petit grésillement électrique
            const f = 340 + Math.random() * 90;
            ton(f, 0, 0.08, { type: 'triangle', vol: 0.08, f2: f * 1.12 });
            ton(f * 4, 0, 0.04, { type: 'square', vol: 0.012, f2: f * 5 });
            bruit(0, 0.03, { vol: 0.025, filtre: 5000, type: 'highpass' });
        },
        voixRadio: () => {
            const f = 240 + Math.random() * 90;
            ton(f, 0, 0.08, { type: 'sawtooth', vol: 0.07, f2: f * 0.9 });
            bruit(0, 0.09, { vol: 0.1, filtre: 1800, type: 'bandpass' });
        },
        radio: () => {   // grésillement au début d'un message radio, puis le bip
            bruit(0, 0.28, { vol: 0.15, filtre: 2200, filtreFin: 900, type: 'bandpass' });
            ton(1400, 0.24, 0.08, { vol: 0.08 });
        },

        // Le chien du Promeneur : lâché, il aboie ; touché, il couine
        aboiement: () => [0, 0.16].forEach(d => { ton(420, d, 0.09, { type: 'square', vol: 0.06, f2: 260 }); bruit(d, 0.07, { vol: 0.08, filtre: 1400, type: 'bandpass' }); }),
        // La boutique : le piano invendu, un peu faux (vitesse : la note, à partir du do), et le chat qui ronronne
        piano: (vitesse, force) => {
            for (let k = 1; k < 6; k++) ton(261.6 * k * vitesse, 0, 1 - k * 0.13, { vol: 0.23 / (k * k) * force });
            ton(264.5 * vitesse, 0, 0.7, { vol: 0.05 * force });
            bruit(0, 0.02, { vol: 0.08 * force, filtre: 3000 });
        },
        ronron: (vitesse, force) => { for (let k = 0; k < 28; k++) bruit(k * 0.045, 0.035, { vol: 0.5 * Math.sin(Math.PI * (k + 1) / 29) * force, filtre: 900 }); },
        // Le Danseur : quelques notes de basse funk à son arrivée, une cymbale quand il prend la pose
        danseur: () => [[82.4, 0], [82.4, 0.25], [98, 0.38], [110, 0.63], [123.5, 0.88], [110, 1.01], [146.8, 1.26], [82.4, 1.51]].forEach(([f, d]) => {
            ton(f, d, 0.13, { type: 'sawtooth', vol: 0.09, f2: f * 0.97 }); ton(f * 2, d, 0.06, { type: 'square', vol: 0.03 });
        }),
        pose: () => { bruit(0, 0.5, { vol: 0.09, filtre: 7000, type: 'highpass' }); ton(1318, 0, 0.12, { type: 'triangle', vol: 0.07 }); ton(1760, 0.1, 0.25, { type: 'triangle', vol: 0.07 }); },
        couinement: () => ton(1100, 0, 0.22, { type: 'triangle', vol: 0.06, f2: 1600 }),
        // Le Ferrailleur : une pièce d'armure arrachée, la ferraille qui roule, il creuse, il se rhabille
        clang: () => { ton(820 + Math.random() * 300, 0, 0.35, { type: 'square', vol: 0.04, f2: 610 }); ton(1930, 0, 0.25, { type: 'sine', vol: 0.05 }); bruit(0, 0.08, { vol: 0.12, filtre: 4000, type: 'highpass' }); },
        roulement: () => { bruit(0, 0.6, { vol: 0.12, filtre: 400, filtreFin: 900, type: 'bandpass' }); ton(95, 0, 0.5, { type: 'square', vol: 0.03, f2: 140 }); },
        creuse: () => { bruit(0, 0.7, { vol: 0.25, filtre: 350, filtreFin: 1200 }); ton(70, 0, 0.6, { type: 'sawtooth', vol: 0.06, f2: 50 }); },
        armure: () => [0, 0.09, 0.18, 0.27].forEach(d => ton(500 + Math.random() * 500, d, 0.2, { type: 'square', vol: 0.035, f2: 350 })),
        // « Averse » : le tonnerre qui roule après l'éclair, et une grenade à la mèche mouillée
        tonnerre: () => {
            bruit(0, 0.25, { vol: 0.45, filtre: 3500, filtreFin: 600 });
            bruit(0.15, 2.4, { vol: 0.5, filtre: 420, filtreFin: 60 });
            ton(48, 0.1, 1.8, { type: 'sawtooth', vol: 0.06, f2: 32 });
        },
        // Kasane Teto : la fusée monte au lancer (son feu d'artifice, lui, est un fichier)
        fusee: (vitesse = 1) => { ton(900 * vitesse, 0, 0.32 / vitesse, { vol: 0.07, f2: 2600 * vitesse }); bruit(0, 0.3 / vitesse, { vol: 0.025, filtre: 9000 }); },
        pschitt: () => bruit(0, 0.35, { vol: 0.12, filtre: 5000, filtreFin: 2500, type: 'highpass' }),
        // Le Candidat (candidat.js) : le muselet qu'il tord, et le bouchon qui part
        muselet: () => [0, 0.09, 0.18].forEach(d => ton(1500 + d * 1800, d, 0.05, { type: 'triangle', vol: 0.07 })),
        bouchon: () => { ton(240, 0, 0.09, { vol: 0.4, f2: 900 }); bruit(0.04, 0.5, { vol: 0.12, filtre: 5200, type: 'highpass' }); },
        // Le mégaphone de la police : un larsen, puis une voix de tôle
        megaphone: () => {
            ton(1900, 0, 0.35, { type: 'sine', vol: 0.04, f2: 2300 });
            for (const t of [0.4, 0.56, 0.7, 0.9, 1.25, 1.4, 1.55, 1.75, 1.9]) { ton(210 + Math.random() * 60, t, 0.12, { type: 'square', vol: 0.05, f2: 180 }); bruit(t, 0.1, { vol: 0.05, filtre: 1500, type: 'bandpass' }); }
        },
        // Les cartouches de l'Émeutier : un long sifflement de gaz qui s'échappe
        fumigene: () => bruit(0.15, 1.6, { vol: 0.09, filtre: 3200, filtreFin: 1400, type: 'bandpass' }),
        // Le lotissement : un muret de pierre qui encaisse, puis qui s'écroule
        pierre: () => { bruit(0, 0.12, { vol: 0.3, filtre: 1800, filtreFin: 500 }); ton(140, 0, 0.08, { type: 'square', vol: 0.05, f2: 90 }); },
        eboulement: () => { bruit(0, 0.9, { vol: 0.45, filtre: 900, filtreFin: 120 }); for (let k = 0; k < 6; k++) bruit(0.1 + k * 0.09, 0.06, { vol: 0.18, filtre: 1600, type: 'bandpass' }); },

        // Petite fanfare de victoire (fin de mission de campagne)
        fanfare: () => {
            [523, 659, 784].forEach((f, i) => { ton(f, i * 0.12, 0.16, { type: 'sawtooth', vol: 0.07 }); ton(f, i * 0.12, 0.16, { type: 'triangle', vol: 0.12 }); });
            for (const f of [523, 659, 784, 1047]) { ton(f, 0.38, 0.7, { type: 'triangle', vol: 0.1, attaque: 0.02 }); ton(f, 0.38, 0.6, { type: 'sawtooth', vol: 0.035, attaque: 0.02 }); }
        }
    };

    /* Moteur (camion, jeep) : un ronronnement en fond, bien sous la musique. Il
       monte et redescend dans les tours de temps en temps (accélérations, bosses
       de la piste), le filtre s'ouvre avec lui. Renvoie de quoi l'arrêter en douceur.
       Silencieux si le son est coupé. */
    function moteur(force = 1) {
        const b = boucle_fichier('moteur', force);
        if (b) {
            // Les tours changent : il accélère un peu, puis retombe
            const regime = setInterval(() => { b.audio.playbackRate = 0.88 + Math.random() * 0.34; }, 900 + Math.random() * 600);
            return { arreter(duree = 0.5) { clearInterval(regime); arreter_boucle(b, duree); } };
        }
        const c = contexte();
        if (!c) return { arreter() {} };
        const g = c.createGain(), fl = c.createBiquadFilter(), lfo = c.createOscillator(), prof = c.createGain();
        fl.type = 'lowpass'; fl.frequency.value = 600;
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.005 * force, c.currentTime + 0.4);
        lfo.frequency.value = 11; prof.gain.value = 0.0018 * force;
        lfo.connect(prof).connect(g.gain);
        const BASES = [55, 110, 165];
        const oscs = BASES.map((f, i) => {
            const o = c.createOscillator(); o.type = i === 2 ? 'square' : 'sawtooth'; o.frequency.value = f; o.connect(fl); o.start(); return o;
        });
        fl.connect(g).connect(sortieBoucles);
        lfo.start();
        // Les tours changent : une accélération de temps en temps, puis le moteur retombe
        const regime = setInterval(() => {
            const r = 0.88 + Math.random() * 0.34, t = c.currentTime;
            oscs.forEach((o, i) => o.frequency.setTargetAtTime(BASES[i] * r, t, 0.35));
            lfo.frequency.setTargetAtTime(9 + r * 4, t, 0.35);
            fl.frequency.setTargetAtTime(450 + r * 300, t, 0.35);
        }, 900 + Math.random() * 600);
        let fini = false;
        return {
            arreter(duree = 0.5) {
                if (fini) return;
                fini = true;
                clearInterval(regime);
                g.gain.setTargetAtTime(0.0001, c.currentTime, duree / 3);
                setTimeout(() => { for (const o of [...oscs, lfo]) o.stop(); g.disconnect(); }, duree * 1000 + 200);
            }
        };
    }

    /* Pluie (« Averse ») : du bruit blanc en boucle, filtré comme un crépitement.
       force(v) : de 0 (éclaircie, juste quelques gouttes) à 1 (l'averse). Silencieuse si le son est coupé. */
    function pluie() {
        const b = boucle_fichier('pluie', 0);   // (à 0,4 au plus fort : au-delà, elle couvre la musique et les voix)
        if (b) return { force(v) { if (!b.fini) { b.niveau = 0.4 * (0.08 + 0.92 * v); regler_boucle(b); } }, arreter(duree = 0.8) { arreter_boucle(b, duree); } };
        const c = contexte();
        if (!c) return { force() {}, arreter() {} };
        const src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
        src.buffer = bruitBlanc; src.loop = true;
        fl.type = 'bandpass'; fl.frequency.value = 2600; fl.Q.value = 0.6;
        g.gain.setValueAtTime(0.0001, c.currentTime);
        src.connect(fl).connect(g).connect(sortieBoucles);
        src.start();
        let fini = false;
        return {
            force(v) { if (!fini) g.gain.setTargetAtTime(0.004 + 0.05 * v, c.currentTime, 0.6); },
            arreter(duree = 0.8) {
                if (fini) return;
                fini = true;
                g.gain.setTargetAtTime(0.0001, c.currentTime, duree / 3);
                setTimeout(() => { src.stop(); g.disconnect(); }, duree * 1000 + 200);
            }
        };
    }

    /* Alarme de voiture (« Bouchon ») : la sirène à deux tons qui monte et descend, en boucle,
       jusqu'à ce qu'on l'arrête. Silencieuse si le son est coupé. */
    function alarme() {
        const b = boucle_fichier('alarme');
        if (b) return { arreter(duree = 0.15) { arreter_boucle(b, duree); } };
        const c = contexte();
        if (!c) return { arreter() {} };
        const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), prof = c.createGain(), hach = c.createOscillator(), hachG = c.createGain();
        o.type = 'square'; o.frequency.value = 880;
        lfo.type = 'square'; lfo.frequency.value = 2.2; prof.gain.value = 220;   // deux tons qui alternent
        lfo.connect(prof).connect(o.frequency);
        hach.type = 'square'; hach.frequency.value = 9; hachG.gain.value = 0.012;   // le « bip-bip » rapide
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.014, c.currentTime + 0.05);
        hach.connect(hachG).connect(g.gain);
        o.connect(g).connect(sortieBoucles);
        o.start(); lfo.start(); hach.start();
        let fini = false;
        return {
            arreter(duree = 0.15) {
                if (fini) return;
                fini = true;
                g.gain.setTargetAtTime(0.0001, c.currentTime, duree / 3);
                setTimeout(() => { for (const x of [o, lfo, hach]) x.stop(); g.disconnect(); }, duree * 1000 + 200);
            }
        };
    }

    // Réglage d'un volume ('musique' ou 'effets', de 0 à 1), gardé dans la sauvegarde
    function setVolume(quoi, valeur) {
        reglages[quoi] = Math.max(0, Math.min(1, valeur));
        if (quoi === 'musique') {
            regler_musique();
            if (sortieMusique) sortieMusique.gain.value = reglages.musique;
            for (const a of Object.values(musiquesMp3)) a.volume = reglages.musique;
        } else {
            if (sortieEffets) sortieEffets.gain.value = reglages.effets;
            for (const b of bouclesMp3) regler_boucle(b);
        }
        Sauvegarde.sauver();
    }

    /* ---------- Musique de l'entraînement (générée, en boucle) ----------
       Même famille que les musiques du menu et du mode normal : sombre et
       cinématique, en la mineur harmonique (le sol# qui grince), 104 BPM.
       Bourdon grave, tambours façon taiko, nappes sombres, ostinato de cordes,
       « braams » de cuivres graves, et quelques roulements de caisse claire
       militaires pour rappeler qu'on est au camp. 32 mesures (≈ 74 s) en
       4 parties : installation, montée, pic, respiration.
       Les notes sont programmées un peu à l'avance (Web Audio) : la musique ne
       dépend pas des images du jeu et continue quand le sergent fige la partie. */
    const TEMPO = 104, DOUBLE = 60 / TEMPO / 4;     // durée d'une double croche
    const hz = n => 440 * Math.pow(2, (n - 69) / 12); // numéro MIDI -> fréquence
    // Accords (notes MIDI) : la mineur harmonique, l'accord de mi majeur (sol#) en tension
    const ACCORDS = {
        Am: { basse: 33, nappe: [57, 60, 64], arpege: [69, 72, 76, 72] },
        F: { basse: 29, nappe: [57, 60, 65], arpege: [69, 72, 77, 72] },
        Dm: { basse: 38, nappe: [57, 62, 65], arpege: [69, 74, 77, 74] },
        E: { basse: 28, nappe: [56, 59, 64], arpege: [68, 71, 76, 71] },
        G: { basse: 31, nappe: [55, 59, 62], arpege: [67, 71, 74, 71] },
        Bb: { basse: 34, nappe: [58, 62, 65], arpege: [70, 74, 77, 74] }
    };
    const GRILLE = [
        'Am', 'Am', 'F', 'E', 'Am', 'Am', 'Dm', 'E',       // installation
        'Am', 'Am', 'F', 'E', 'Am', 'Dm', 'Bb', 'E',       // montée
        'F', 'G', 'Am', 'E', 'F', 'G', 'E', 'E',           // pic
        'Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E'         // respiration
    ];
    // Motifs de tambours sur 16 doubles croches (1 = coup fort, 0.5 = coup léger)
    const TAIKO = [1, 0, 0, 0.5, 0, 0, 1, 0, 1, 0, 0, 0.5, 0, 0.5, 1, 0];
    const TAIKO_PIC = [1, 0, 0.5, 0.5, 1, 0, 1, 0, 1, 0, 0.5, 0.5, 1, 0.5, 1, 0.5];
    let piste = null;

    // Réverbération de grande salle : réponse impulsionnelle de bruit qui s'éteint.
    // Une seule par musique en cours, débranchée à l'arrêt (sinon elles s'accumulent).
    function salle(c) {
        const duree = 3, n = Math.floor(c.sampleRate * duree);
        const ir = c.createBuffer(2, n, c.sampleRate);
        for (let canal = 0; canal < 2; canal++) {
            const d = ir.getChannelData(canal);
            for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
        }
        const conv = c.createConvolver();
        conv.buffer = ir;
        return conv;
    }

    function demarrer_piste(compo) {
        if (piste || !actif) return;
        const c = contexte(); if (!c) return;
        // Son direct + beaucoup de réverbération, vers le volume « musique »
        const bus = c.createGain();
        bus.gain.value = compo.volume;   // réglé pour sonner aussi fort que les MP3
        const reverb = salle(c), mouille = c.createGain();
        mouille.gain.value = compo.reverb;
        bus.connect(sortieMusique);
        bus.connect(reverb).connect(mouille).connect(sortieMusique);
        // Reprend là où elle s'était arrêtée (pause, écran des caisses), au début de la mesure
        // (tours : ceux déjà joués avant une pause, pour la playlist du mode normal)
        piste = { compo, bus, reverb, mouille, prochain: c.currentTime + 0.1, pas: compo.reprise || 0, tours: compo.tours || 0, minuterie: setInterval(programmer_piste, 50) };
        programmer_piste();
    }
    function arreter_piste() {
        if (!piste) return;
        clearInterval(piste.minuterie);
        const { bus, reverb, mouille, compo } = piste, c = contexte();
        compo.reprise = Math.floor(piste.pas / 16) * 16;
        compo.tours = piste.tours;
        if (c) {
            bus.gain.setTargetAtTime(0, c.currentTime, 0.15);
            setTimeout(() => { bus.disconnect(); reverb.disconnect(); mouille.disconnect(); }, 2500);
        }
        piste = null;
    }
    function programmer_piste() {
        const c = contexte(); if (!c || !piste) return;
        // Musique finie (playlist du mode normal) : la suivante démarre quand sa dernière note a sonné
        if (piste.finie) { if (c.currentTime >= piste.prochain) musique_suivante(); return; }
        const { compo } = piste, total = compo.mesures * 16;
        // Minuterie en retard (onglet en arrière-plan, gros calcul) : on saute les notes
        // passées au lieu de les jouer toutes d'un coup
        // Avance d'une double croche ; true quand la musique est finie : deux tours entiers d'une
        // musique du mode normal (comme son MP3), la suivante prend alors le relais (plus haut)
        const avancer = () => {
            piste.prochain += duree_pas(compo, piste.pas);
            piste.pas = (piste.pas + 1) % total;
            if (piste.pas === 0 && ++piste.tours >= 2 && ambiance === 'normal' && PLAYLIST_NORMALE.includes(compo.nom)) piste.finie = true;
            return piste.finie;
        };
        while (piste.prochain < c.currentTime) if (avancer()) return;
        while (piste.prochain < c.currentTime + 0.4) {
            compo.jouer(piste.pas, piste.prochain);
            if (avancer()) return;
        }
    }
    // Durée d'une double croche : fixe, sauf pour une musique dont le tempo change (compo.duree)
    const duree_pas = (compo, pas) => (compo.duree ? compo.duree(pas) : compo.double);
    // Durée d'un tour complet d'une musique générée, en secondes (pour l'enregistrer)
    function longueur_musique(nom) {
        const compo = Object.values(COMPOSITIONS).flat().find(c => c.nom === nom);
        let s = 0;
        for (let pas = 0; pas < compo.mesures * 16; pas++) s += duree_pas(compo, pas);
        return s;
    }

    /* Une voix : oscillateurs désaccordés, filtre passe-bas qui peut s'ouvrir
       (balayage), enveloppe douce, vibrato léger éventuel. */
    function voix(f, t, duree, { vol, type = 'sawtooth', filtre = 900, filtreFin = null, attaque = 0.05, sortie = 0.3, desaccord = [-8, 8], vibrato = 0 }) {
        const c = contexte();
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + attaque);
        g.gain.setValueAtTime(vol, t + Math.max(attaque, duree - sortie));
        g.gain.exponentialRampToValueAtTime(0.0001, t + duree + sortie);
        const fl = c.createBiquadFilter();
        fl.type = 'lowpass';
        fl.Q.value = 0.8;
        fl.frequency.setValueAtTime(filtre, t);
        if (filtreFin) fl.frequency.exponentialRampToValueAtTime(filtreFin, t + duree);
        fl.connect(g).connect(piste.bus);
        let profondeur = null;
        if (vibrato) {
            const lfo = c.createOscillator();
            lfo.frequency.value = 5;
            profondeur = c.createGain();
            profondeur.gain.setValueAtTime(0, t);
            profondeur.gain.linearRampToValueAtTime(vibrato, t + Math.min(0.5, duree * 0.6));
            lfo.connect(profondeur);
            lfo.start(t); lfo.stop(t + duree + sortie + 0.05);
        }
        for (const cents of desaccord) {
            const o = c.createOscillator();
            o.type = type;
            o.frequency.value = f;
            o.detune.value = cents;
            if (profondeur) profondeur.connect(o.detune);
            o.connect(fl);
            o.start(t); o.stop(t + duree + sortie + 0.05);
        }
    }

    // Tambour grave façon taiko : coup de hauteur qui chute + claquement de peau
    function taiko(t, force, grave = false) {
        const o = { sortie: piste.bus, absolu: true };
        ton(grave ? 62 : 92, t, grave ? 0.9 : 0.5, { vol: 0.34 * force, f2: grave ? 34 : 48, ...o });
        bruit(t, 0.12, { vol: 0.09 * force, filtre: 700, filtreFin: 200, ...o });
    }

    function jouer_double(i, t) {
        const o = { sortie: piste.bus, absolu: true };
        const mesure = Math.floor(i / 16), pos = i % 16, partie = Math.floor(mesure / 8), dansPartie = mesure % 8;
        const accord = ACCORDS[GRILLE[mesure]], mesureDuree = DOUBLE * 16;

        // Bourdon grave et nappe sombre : posés au début de chaque mesure
        if (pos === 0) {
            voix(hz(accord.basse), t, mesureDuree * 0.98, { vol: 0.07, filtre: 260, attaque: 0.2, sortie: 0.5, desaccord: [-6, 0, 6] });
            voix(hz(accord.basse + 12), t, mesureDuree * 0.98, { vol: 0.03, type: 'square', filtre: 400, attaque: 0.3, sortie: 0.5, desaccord: [0] });
            for (const n of accord.nappe) voix(hz(n), t, mesureDuree * 0.98, { vol: partie === 3 ? 0.02 : 0.016, filtre: 750, attaque: 0.6, sortie: 0.7, vibrato: 6 });
        }

        // « Braam » : gros accord de cuivres graves qui s'ouvre (début de la montée et du pic)
        if (pos === 0 && (partie === 1 || partie === 2) && dansPartie % 4 === 0) {
            for (const n of [accord.basse + 12, accord.basse + 19, accord.basse + 24])
                voix(hz(n), t, mesureDuree * 0.9, { vol: 0.045, filtre: 180, filtreFin: 1600, attaque: 0.08, sortie: 0.9, desaccord: [-14, -5, 5, 14] });
            ton(48, t, 1.6, { vol: 0.32, f2: 28, ...o });                                  // impact sub
            bruit(t, 1.2, { vol: 0.05, filtre: 3000, filtreFin: 200, ...o });
        }

        // Tambours : discrets à l'installation, pleins à la montée, serrés au pic, rares à la respiration
        const motif = partie === 2 ? TAIKO_PIC : TAIKO;
        const force = motif[pos];
        if (force) {
            if (partie === 0 && dansPartie >= 2) { if (pos === 0 || pos === 8) taiko(t, 0.7, true); else if (dansPartie >= 4) taiko(t, force * 0.5); }
            else if (partie === 1 || partie === 2) taiko(t, force, pos === 0 || pos === 8);
            else if (partie === 3 && pos === 0) taiko(t, 0.6, true);
        }
        // Frottement métallique aigu (comme la texture dense des autres musiques)
        if (partie !== 3 && pos % 2 === 0 && (partie > 0 || dansPartie >= 4))
            bruit(t, 0.04, { vol: pos % 4 === 0 ? 0.012 : 0.02, filtre: 7000, type: 'highpass', ...o });

        // Ostinato de cordes en doubles croches (montée et pic), en arpège de l'accord
        if (partie === 1 || partie === 2 || (partie === 0 && dansPartie >= 6)) {
            const n = accord.arpege[pos % 4] + (partie === 2 ? 12 : 0) - 12;
            voix(hz(n), t, DOUBLE * 0.7, { vol: pos % 4 === 0 ? 0.026 : 0.018, filtre: 1800, attaque: 0.01, sortie: 0.06, desaccord: [-7, 7] });
        }
        // Thème lent, aux violoncelles puis aux violons : une note par demi-mesure
        if ((partie === 2 || partie === 3) && pos % 8 === 0) {
            const n = accord.nappe[(dansPartie + pos / 8) % 3] + (partie === 2 ? 12 : 0);
            voix(hz(n), t, DOUBLE * 7.5, { vol: 0.03, filtre: 2200, attaque: 0.15, sortie: 0.4, desaccord: [-9, 0, 9], vibrato: 14 });
        }

        // Roulement de caisse claire militaire à la fin de chaque partie (crescendo)
        if (dansPartie === 7 && pos >= 8) {
            const k = (pos - 8) / 8;
            for (const d of [0, DOUBLE / 2]) bruit(t + d, 0.07, { vol: 0.03 + 0.07 * k, filtre: 2300, filtreFin: 1200, type: 'bandpass', ...o });
        }
    }

    const ENTRAINEMENT = { nom: 'entrainement', double: DOUBLE, mesures: GRILLE.length, volume: 0.16, reverb: 0.55, jouer: jouer_double };

    /* ---------- Musique du menu (générée, en boucle) ----------
       Reprend l'ADN de l'ancien thème du menu : pédale grave sur sol qui
       frissonne d'un demi-ton (fa#, sol#), la aigu tenu au-dessus de sol
       mineur, passage vers mi bémol mineur. Mais retenue : 72 BPM, battement
       de cœur, horloge qui fait tic-tac, piano clairsemé, montées de souffle
       qui n'éclatent jamais… quelque chose est sur le point d'arriver.
       32 mesures (≈ 107 s) : calme, inquiétude, tension, retombée. */
    const M_DOUBLE = 60 / 72 / 4;
    // nappe : l'accord tenu ; haut : 4 notes de l'accord pour le piano et le trémolo
    const M_ACCORDS = {
        Gm: { basse: 31, nappe: [55, 58, 62, 69], haut: [62, 67, 69, 70] },     // sol mineur, avec le la aigu (neuvième)
        Eb: { basse: 27, nappe: [55, 58, 63, 70], haut: [63, 67, 70, 74] },
        Ebm: { basse: 27, nappe: [54, 58, 63, 70], haut: [63, 66, 70, 73] },    // le sol bémol qui assombrit tout
        Cm: { basse: 24, nappe: [55, 60, 63, 67], haut: [60, 63, 67, 70] },
        D: { basse: 26, nappe: [54, 57, 60, 62], haut: [62, 66, 69, 72] }       // ré 7 : la tension qui attend sa résolution
    };
    const M_GRILLE = [
        'Gm', 'Gm', 'Gm', 'Gm', 'Eb', 'Eb', 'Ebm', 'Ebm',   // calme
        'Gm', 'Gm', 'Gm', 'Gm', 'Ebm', 'Ebm', 'D', 'D',     // inquiétude
        'Gm', 'Gm', 'Eb', 'Eb', 'Cm', 'Cm', 'D', 'D',       // tension
        'Ebm', 'Ebm', 'Gm', 'Gm', 'Ebm', 'Ebm', 'D', 'D'    // retombée
    ];
    // Motif de piano : rang de la note dans « haut » (null = silence), une note par croche, sur 2 mesures.
    // Sur sol mineur, ça donne la-sol-ré puis si♭-la-ré ; sur les autres accords, la même forme.
    const M_PIANO = [2, null, 1, null, 0, null, null, null, 3, null, 2, null, 0, null, null, null];
    const MENU = { nom: 'menu', double: M_DOUBLE, mesures: M_GRILLE.length, volume: 0.2, reverb: 0.7, jouer: jouer_menu };

    // Une note de piano : attaque nette, extinction lente, un peu de corps
    function piano(f, t, vol) {
        const o = { sortie: piste.bus, absolu: true };
        ton(f, t, 2.6, { type: 'triangle', vol, ...o });
        ton(f * 2, t, 1.2, { type: 'sine', vol: vol * 0.35, ...o });
        ton(f * 3.01, t, 0.5, { type: 'sine', vol: vol * 0.12, ...o });
    }

    function jouer_menu(i, t) {
        const o = { sortie: piste.bus, absolu: true };
        const mesure = Math.floor(i / 16), pos = i % 16, partie = Math.floor(mesure / 8), dansPartie = mesure % 8;
        const nom = M_GRILLE[mesure], accord = M_ACCORDS[nom], mesureDuree = M_DOUBLE * 16;

        // Pédale grave : relancée toutes les deux mesures, très sombre
        if (pos === 0 && mesure % 2 === 0) {
            voix(hz(accord.basse), t, mesureDuree * 2, { vol: 0.08, filtre: 220, attaque: 1.2, sortie: 1.2, desaccord: [-5, 0, 5] });
            voix(hz(accord.basse + 12), t, mesureDuree * 2, { vol: 0.025, type: 'triangle', filtre: 500, attaque: 1.5, sortie: 1.2, desaccord: [0] });
        }
        // Le frisson de l'original : la basse glisse d'un demi-ton et revient (fin de chaque paire de mesures)
        if (pos === 12 && dansPartie % 2 === 1 && partie !== 0) {
            const voisin = accord.basse + (mesure % 4 === 1 ? 1 : -1);
            voix(hz(voisin), t, M_DOUBLE * 4, { vol: 0.05, filtre: 260, attaque: 0.3, sortie: 0.4, desaccord: [-5, 5] });
        }
        // Nappe de cordes : l'accord, tenu, qui respire (avec le la aigu de l'original)
        if (pos === 0) {
            const vol = [0.012, 0.015, 0.019, 0.014][partie];
            for (const n of accord.nappe) voix(hz(n), t, mesureDuree * 0.98, { vol, filtre: 900, attaque: 1.4, sortie: 1.4, vibrato: 7 });
        }
        // Note aiguë qui tremble au loin (trémolo de violons), à partir de l'inquiétude
        if (partie >= 1 && partie !== 3 && pos % 2 === 0) {
            const n = accord.haut[2] + 12;
            voix(hz(n), t, M_DOUBLE * 1.6, { vol: partie === 2 ? 0.009 : 0.006, filtre: 3000, attaque: 0.04, sortie: 0.1, desaccord: [-10, 10] });
        }

        // Battement de cœur : « boum-boum » une fois par mesure, plus pressant dans la tension
        if (partie >= 1 && (pos === 0 || pos === 3 || (partie === 2 && (pos === 8 || pos === 11)))) {
            const fort = pos === 0 || pos === 8;
            ton(fort ? 58 : 52, t, 0.5, { vol: fort ? 0.3 : 0.2, f2: 30, ...o });
            bruit(t, 0.05, { vol: 0.02, filtre: 300, ...o });
        }
        // Horloge : tic-tac discret à chaque temps (inquiétude et tension)
        if ((partie === 1 || partie === 2) && pos % 4 === 0)
            bruit(t, 0.025, { vol: pos % 8 === 0 ? 0.03 : 0.022, filtre: pos % 8 === 0 ? 5200 : 3800, type: 'bandpass', ...o });

        // Piano clairsemé : le motif du thème, joué doucement (pas dans la toute première partie)
        if (partie >= 1 && pos % 2 === 0) {
            const rang = M_PIANO[(mesure % 2) * 8 + pos / 2];
            if (rang !== null) piano(hz(accord.haut[rang]), t, partie === 3 ? 0.04 : 0.055);
        }
        if (partie === 0 && dansPartie >= 4 && pos === 0) piano(hz(accord.haut[2]), t, 0.035);   // une seule note, qui annonce

        // Montée de souffle sur les deux dernières mesures de chaque partie… qui s'arrête net
        if (dansPartie === 6 && pos === 0) {
            const duree = mesureDuree * 2 - M_DOUBLE * 2;
            bruit(t, duree, { vol: partie === 2 ? 0.05 : 0.03, filtre: 300, filtreFin: 5000, type: 'bandpass', ...o });
            voix(hz(accord.basse + 24), t, duree, { vol: 0.02, filtre: 200, filtreFin: 2500, attaque: duree * 0.85, sortie: 0.3, desaccord: [-20, -8, 8, 20] });
        }
        // Après la tension : un grondement lointain, étouffé (ce qui arrive est encore loin)
        if (partie === 3 && dansPartie === 0 && pos === 0) {
            ton(40, t, 3, { vol: 0.25, f2: 26, ...o });
            bruit(t, 2.5, { vol: 0.04, filtre: 180, filtreFin: 60, ...o });
        }
    }

    /* ---------- Musique du mode normal (générée, en boucle) ----------
       La recette de l'ancienne musique du mode normal : 133 BPM, pédale sur la
       qui frissonne vers sol# et si♭, basse qui rampe chromatiquement (do, do#,
       ré) sous une ligne en la mineur, éclairs de la majeur (do#).
       Pour ne pas lasser pendant une longue partie : 7 parties qui changent de
       basse, de batterie et parfois de tonalité, deux thèmes, un contre-chant,
       des breaks variés en fin de phrase. Et chaque nouveau tour de boucle
       change d'orchestration (thème aux violons, ostinato en plus…).
       88 mesures (≈ 2 min 40). */
    const N_DOUBLE = 60 / 133 / 4;
    // basse : motif de basse ; batterie : motif de batterie ; transpo : demi-tons
    const N_PARTIES = [
        { nom: 'arrivee', mesures: 8, basse: 'pedale', batterie: 'leger', transpo: 0 },
        { nom: 'assaut', mesures: 16, basse: 'rampe', batterie: 'rock', transpo: 0 },
        { nom: 'theme', mesures: 16, basse: 'rampe2', batterie: 'rock2', transpo: 0, theme: 'A' },
        { nom: 'cassure', mesures: 8, basse: 'tenue', batterie: 'demi', transpo: 0, theme: 'B' },
        { nom: 'poursuite', mesures: 16, basse: 'galop', batterie: 'double', transpo: 1 },
        { nom: 'reprise', mesures: 16, basse: 'rampe', batterie: 'toms', transpo: 3, theme: 'A', contrechant: true },
        { nom: 'retombee', mesures: 8, basse: 'pedale', batterie: 'leger', transpo: 0 }
    ];
    const N_DEBUTS = [];
    N_PARTIES.reduce((debut, p) => (N_DEBUTS.push(debut), debut + p.mesures), 0);
    const N_MESURES = N_PARTIES.reduce((n, p) => n + p.mesures, 0);
    const N_BASSES = {
        pedale: m => Array(8).fill([33, 33, 32, 33, 33, 33, 34, 33][m % 8]),   // la, avec sol# et si♭ qui frissonnent
        rampe: () => [36, 36, 37, 37, 38, 38, 37, 37],                         // do, do#, ré, do# : la basse qui rampe
        rampe2: m => m % 4 < 2 ? [36, 36, 37, 37, 38, 38, 37, 37] : [36, 37, 38, 39, 38, 37, 36, 35],
        tenue: m => Array(8).fill([33, 29, 26, 28][Math.floor(m / 2) % 4]),  // la, fa, ré, mi : longues notes
        galop: m => (m % 2 ? [33, 45, 33, 34, 33, 45, 32, 33] : [33, 45, 33, 45, 33, 45, 34, 32])
    };
    // Motifs de batterie sur 16 doubles croches : grosse caisse, caisse claire, charleston (1 = croche, 2 = double)
    const N_BATTERIES = {
        leger: { kick: [0], snare: [], hat: 1 },
        rock: { kick: [0, 8], snare: [4, 12], hat: 1 },
        rock2: { kick: [0, 6, 8, 10], snare: [4, 12], hat: 1 },
        demi: { kick: [0], snare: [8], hat: 0 },
        double: { kick: [0, 4, 8, 12], snare: [4, 12, 14], hat: 2 },
        toms: { kick: [0, 10], snare: [4, 12], hat: 1, toms: [3, 6, 7, 14] }
    };
    // Thèmes : une note par demi-mesure, sur 8 mesures (null = silence)
    const N_THEMES = {
        A: [69, 72, 76, 77, 76, 72, 71, 69, 69, 72, 76, 79, 77, 76, 72, 76],
        B: [76, null, 74, 72, 71, null, 72, 69, 68, null, 69, 71, 72, 71, 69, null]
    };
    const NORMAL = { nom: 'normal', double: N_DOUBLE, mesures: N_MESURES, volume: 0.18, reverb: 0.4, jouer: jouer_normal, tour: 0 };

    // Accord tenu de la mesure (avant transposition)
    function accord_normal(partie, mesure) {
        if (partie.basse === 'pedale') return mesure % 2 ? [57, 60, 64] : [57, 61, 64];   // la mineur / la majeur qui hésitent
        if (partie.basse === 'tenue') return [[57, 60, 64], [57, 60, 65], [57, 62, 65], [56, 59, 64]][Math.floor(mesure / 2) % 4];
        return Math.floor(mesure / 2) % 2 ? [57, 60, 65] : [57, 60, 64];                    // la mineur / fa
    }

    function jouer_normal(i, t) {
        const o = { sortie: piste.bus, absolu: true };
        if (i === 0) NORMAL.tour++;
        const tourPair = NORMAL.tour % 2 === 0;
        const mesure = Math.floor(i / 16), pos = i % 16, mesureDuree = N_DOUBLE * 16;
        let k = N_DEBUTS.length - 1;
        while (N_DEBUTS[k] > mesure) k--;
        const partie = N_PARTIES[k], dans = mesure - N_DEBUTS[k], transpo = partie.transpo;
        const derniere = dans === partie.mesures - 1;
        const nappe = accord_normal(partie, mesure).map(n => n + transpo);

        // Crash au début de chaque partie (sauf la toute première)
        if (pos === 0 && dans === 0 && k > 0) bruit(t, 1.4, { vol: 0.05, filtre: 6000, filtreFin: 3000, type: 'highpass', ...o });

        // Basse
        const motif = N_BASSES[partie.basse](mesure);
        if (partie.basse === 'galop') {
            // Galop : deux doubles croches + une croche, en boucle
            if (pos % 4 !== 1) {
                const n = motif[Math.floor(pos / 2)] + transpo;
                voix(hz(n), t, N_DOUBLE * 0.9, { vol: pos % 4 === 0 ? 0.08 : 0.055, filtre: 700, attaque: 0.005, sortie: 0.05, desaccord: [-7, 7] });
            }
        } else if (partie.basse === 'tenue') {
            if (pos === 0) voix(hz(motif[0] + transpo), t, mesureDuree * 0.98, { vol: 0.05, filtre: 300, attaque: 0.15, sortie: 0.4, desaccord: [-6, 0, 6] });
        } else if (pos % 2 === 0) {
            const n = motif[pos / 2] + transpo, accent = pos % 8 === 0;
            voix(hz(n), t, N_DOUBLE * 1.7, { vol: accent ? 0.07 : 0.05, filtre: accent ? 650 : 450, attaque: 0.008, sortie: 0.07, desaccord: [-7, 7] });
            if (partie.basse !== 'pedale') voix(hz(n + 12), t, N_DOUBLE * 1.5, { vol: 0.02, type: 'square', filtre: 900, attaque: 0.008, sortie: 0.06, desaccord: [0] });
        }

        // Nappe sombre ; la aigu tenu pendant les parties de combat
        if (pos === 0) {
            const vol = partie.basse === 'tenue' ? 0.012 : 0.011;
            for (const n of nappe) voix(hz(n), t, mesureDuree * 0.98, { vol, filtre: partie.basse === 'tenue' ? 1300 : 900, attaque: 0.25, sortie: 0.4, vibrato: 6 });
            if (partie.basse !== 'pedale' && partie.basse !== 'tenue') voix(hz(81 + transpo), t, mesureDuree * 0.98, { vol: 0.006, filtre: 2600, attaque: 0.3, sortie: 0.4, desaccord: [-10, 10], vibrato: 12 });
        }

        // Batterie (allégée au début de l'arrivée ; break à la fin de certaines phrases)
        const bat = N_BATTERIES[partie.batterie];
        const finPhrase = dans % 4 === 3, typeBreak = Math.floor(mesure / 4) % 3;
        const arret = finPhrase && typeBreak === 2 && pos >= 12 && partie.batterie !== 'leger';   // silence net avant la reprise
        const debutLeger = partie.batterie === 'leger' && dans < 2 && k === 0;
        if (!arret && !debutLeger) {
            if (bat.kick.includes(pos)) { ton(70, t, 0.35, { vol: 0.32, f2: 40, ...o }); bruit(t, 0.03, { vol: 0.04, filtre: 900, ...o }); }
            if (bat.snare.includes(pos)) {
                const fantome = pos === 14;
                bruit(t, 0.2, { vol: fantome ? 0.05 : 0.13, filtre: 1900, filtreFin: 900, type: 'bandpass', ...o });
                if (!fantome) ton(185, t, 0.12, { type: 'triangle', vol: 0.08, f2: 140, ...o });
            }
            const pasHat = bat.hat === 2 ? 1 : bat.hat === 1 ? 2 : 4;
            if (pos % pasHat === 0 && (partie.batterie !== 'leger' || dans >= 4))
                bruit(t, pos % 8 === 6 && bat.hat === 1 ? 0.12 : 0.035, { vol: pos % 4 === 2 ? 0.022 : 0.013, filtre: 7500, type: 'highpass', ...o });
            if (bat.toms && bat.toms.includes(pos)) taiko(t, 0.55, pos === 14);
        }
        // Breaks de fin de phrase, qui changent : toms qui dévalent, roulement de caisse claire, ou arrêt net
        if (finPhrase && pos >= 12 && partie.batterie !== 'leger' && partie.batterie !== 'demi') {
            if (typeBreak === 0) taiko(t, 0.6 + (pos - 12) * 0.1, pos === 15);
            else if (typeBreak === 1) for (const d of [0, N_DOUBLE / 2]) bruit(t + d, 0.06, { vol: 0.05 + (pos - 12) * 0.015, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        }

        // Cordes en contretemps (assaut, thème, reprise)
        if ((partie.basse === 'rampe' || partie.basse === 'rampe2') && pos % 4 === 2)
            for (const n of [nappe[1] + 12, nappe[2] + 12]) voix(hz(n), t, N_DOUBLE * 0.8, { vol: 0.014, filtre: 2200, attaque: 0.006, sortie: 0.05, desaccord: [-6, 6] });
        // Ostinato de cordes en doubles croches : la poursuite, et l'assaut un tour sur deux
        if (partie.nom === 'poursuite' || (partie.nom === 'assaut' && !tourPair && dans >= 8)) {
            const n = [nappe[0], nappe[1], nappe[2], nappe[1]][pos % 4] + 12;
            voix(hz(n), t, N_DOUBLE * 0.7, { vol: pos % 4 === 0 ? 0.02 : 0.014, filtre: 2000, attaque: 0.005, sortie: 0.05, desaccord: [-7, 7] });
        }

        // Thèmes : A aux cuivres (aux violons, une octave au-dessus, un tour sur deux), B aux violoncelles
        if (partie.theme && pos % 8 === 0) {
            const n = N_THEMES[partie.theme][(dans % 8) * 2 + pos / 8];
            if (n !== null) {
                const note = n + transpo;
                if (partie.theme === 'B') voix(hz(note - 12), t, N_DOUBLE * 7.6, { vol: 0.035, filtre: 1100, attaque: 0.12, sortie: 0.3, desaccord: [-8, 0, 8], vibrato: 10 });
                else if (tourPair) {
                    voix(hz(note), t, N_DOUBLE * 7.4, { vol: 0.03, filtre: 1500, attaque: 0.05, sortie: 0.15, desaccord: [-7, 0, 7] });
                    voix(hz(note - 12), t, N_DOUBLE * 7.4, { vol: 0.02, filtre: 900, attaque: 0.05, sortie: 0.15, desaccord: [-5, 5] });
                } else voix(hz(note + 12), t, N_DOUBLE * 7.4, { vol: 0.022, filtre: 3000, attaque: 0.08, sortie: 0.2, desaccord: [-9, 0, 9], vibrato: 14 });
            }
        }
        // Contre-chant (reprise) : réponse en croches entre les notes du thème
        if (partie.contrechant && pos % 2 === 0 && pos >= 8) {
            const n = [nappe[2], nappe[1], nappe[0], nappe[1]][(pos - 8) / 2 % 4] + 12;
            voix(hz(n), t, N_DOUBLE * 1.6, { vol: 0.012, filtre: 2500, attaque: 0.01, sortie: 0.08, desaccord: [-6, 6] });
        }
        // Cassure : quelques notes de piano au loin
        if (partie.nom === 'cassure' && pos % 4 === 0 && (pos / 4 + mesure) % 3 === 0) piano(hz(nappe[(pos / 4) % 3] + 12), t, 0.03);

        // « Braam » au début des parties de combat et toutes les 4 mesures des thèmes
        if (pos === 0 && ((dans === 0 && partie.basse !== 'pedale' && partie.basse !== 'tenue') || (partie.theme === 'A' && dans % 4 === 0))) {
            for (const n of [45, 52, 57]) voix(hz(n + transpo), t, mesureDuree * 0.9, { vol: 0.04, filtre: 180, filtreFin: 1500, attaque: 0.06, sortie: 0.6, desaccord: [-14, -5, 5, 14] });
            ton(46, t, 1.3, { vol: 0.3, f2: 28, ...o });
            bruit(t, 1, { vol: 0.04, filtre: 3000, filtreFin: 200, ...o });
        }
        // Montée avant chaque nouvelle partie : roulement de caisse claire qui grossit
        if (derniere && pos >= 8) {
            const r = (pos - 8) / 8;
            for (const d of [0, N_DOUBLE / 2]) bruit(t + d, 0.06, { vol: 0.03 + 0.07 * r, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        }
    }

    /* ---------- Seconde musique du mode normal : « Le Siège » ----------
       Même famille (sombre, dense, cinématique) mais un autre caractère : mi
       phrygien dominant (mi, fa, sol#, la, si, do, ré : la couleur orientale la
       plus noire), 140 BPM, un riff grave obstiné sur une batterie en 3-3-2,
       un thème de cuivres, une respiration, puis une montée où le riff grimpe
       marche après marche jusqu'à l'assaut final. Un tour sur deux, le thème
       passe aux violoncelles et un contre-riff s'ajoute.
       80 mesures (≈ 2 min 17). */
    const S_DOUBLE = 60 / 140 / 4;
    const S_PARTIES = [
        { nom: 'veille', mesures: 8 },
        { nom: 'riff', mesures: 16 },
        { nom: 'cuivres', mesures: 16 },
        { nom: 'souffle', mesures: 8 },
        { nom: 'montee', mesures: 16 },
        { nom: 'final', mesures: 12 },
        { nom: 'fin', mesures: 4 }
    ];
    const S_DEBUTS = [];
    S_PARTIES.reduce((debut, p) => (S_DEBUTS.push(debut), debut + p.mesures), 0);
    // Le riff, en croches, sur deux mesures : mi-mi-fa-mi, puis la réponse
    const S_RIFF = [[40, 40, 41, 40, 44, 45, 44, 41], [40, 40, 41, 40, 47, 48, 47, 45]];
    // Thème aux cuivres : une note par demi-mesure, sur 8 mesures (null = silence)
    const S_THEME = [76, 77, 76, 74, 72, 71, 72, 74, 76, 77, 80, 81, 80, 77, 76, null];
    // Respiration : accords tenus mi majeur, fa, ré mineur, mi (la cadence phrygienne)
    const S_SOUFFLE = [[52, 56, 59], [53, 57, 60], [50, 53, 57], [52, 56, 59]];
    const SIEGE = { nom: 'siege', double: S_DOUBLE, mesures: 80, volume: 0.14, reverb: 0.45, jouer: jouer_siege, tour: 0 };

    function jouer_siege(i, t) {
        const o = { sortie: piste.bus, absolu: true };
        if (i === 0) SIEGE.tour++;
        const tourPair = SIEGE.tour % 2 === 0;
        const mesure = Math.floor(i / 16), pos = i % 16, mesureDuree = S_DOUBLE * 16;
        let k = S_DEBUTS.length - 1;
        while (S_DEBUTS[k] > mesure) k--;
        const partie = S_PARTIES[k].nom, dans = mesure - S_DEBUTS[k], derniere = dans === S_PARTIES[k].mesures - 1;
        // La montée fait grimper le riff toutes les 4 mesures : mi, fa, sol, la
        const transpo = partie === 'montee' ? [0, 1, 3, 5][Math.floor(dans / 4)] : 0;
        const accordFa = mesure % 4 === 3;                       // une mesure sur quatre, l'accord de fa qui grince
        const nappe = (partie === 'souffle' ? S_SOUFFLE[Math.floor(dans / 2) % 4] : accordFa ? [53, 57, 60] : [52, 56, 59]).map(n => n + transpo);

        if (pos === 0 && dans === 0 && k > 0) bruit(t, 1.4, { vol: 0.05, filtre: 6000, filtreFin: 3000, type: 'highpass', ...o });

        // Le riff grave (pas pendant la respiration ; seulement des bribes à la fin)
        const riff = partie !== 'souffle' && (partie !== 'fin' || pos < 8);
        if (riff && pos % 2 === 0) {
            const n = S_RIFF[mesure % 2][pos / 2] + transpo;
            const pizz = partie === 'veille';
            voix(hz(n - 12), t, S_DOUBLE * (pizz ? 1 : 1.7), { vol: pizz ? 0.05 : 0.065, filtre: pizz ? 500 : 700, attaque: 0.006, sortie: pizz ? 0.12 : 0.06, desaccord: [-7, 7] });
            if (!pizz) voix(hz(n), t, S_DOUBLE * 1.5, { vol: 0.022, type: 'square', filtre: 1000, attaque: 0.006, sortie: 0.05, desaccord: [0] });
        }
        // Pédale de mi tout au fond, et nappe
        if (pos === 0) {
            if (partie !== 'fin') voix(hz(28 + transpo), t, mesureDuree * 0.98, { vol: 0.04, filtre: 180, attaque: 0.2, sortie: 0.4, desaccord: [-5, 5] });
            const vol = partie === 'souffle' ? 0.016 : 0.01;
            for (const n of nappe) voix(hz(n), t, mesureDuree * 0.98, { vol, filtre: partie === 'souffle' ? 1400 : 900, attaque: 0.3, sortie: 0.5, vibrato: 7 });
        }

        // Batterie en 3-3-2 (grosse caisse sur 0, 3, 6 puis 8, 11, 14)
        const plein = partie === 'riff' || partie === 'cuivres' || partie === 'montee' || partie === 'final';
        if (plein) {
            const kicks = partie === 'final' ? [0, 2, 3, 6, 8, 10, 11, 14] : [0, 3, 6, 8, 11, 14];
            if (kicks.includes(pos)) { ton(68, t, 0.32, { vol: 0.3, f2: 38, ...o }); bruit(t, 0.03, { vol: 0.04, filtre: 900, ...o }); }
            if (pos === 4 || pos === 12) {
                bruit(t, 0.2, { vol: 0.13, filtre: 1800, filtreFin: 850, type: 'bandpass', ...o });
                ton(175, t, 0.12, { type: 'triangle', vol: 0.08, f2: 130, ...o });
            }
            if (pos % 2 === 0) bruit(t, 0.035, { vol: pos % 4 === 0 ? 0.013 : 0.022, filtre: 8000, type: 'highpass', ...o });
            // Fin de phrase : toms ou arrêt sec, en alternance
            if (dans % 4 === 3 && pos >= 12) {
                if (Math.floor(mesure / 4) % 2) taiko(t, 0.55 + (pos - 12) * 0.1, pos === 15);
                else if (pos === 12) taiko(t, 0.9, true);
            }
            // La montée se resserre : roulement de caisse claire sur la dernière mesure de chaque marche
            if (partie === 'montee' && dans % 4 === 3) bruit(t, 0.05, { vol: 0.03 + pos * 0.004, filtre: 2300, type: 'bandpass', ...o });
        } else if (partie === 'veille' && pos === 0 && dans % 2 === 0) taiko(t, 0.7, true);
        else if (partie === 'souffle' && (pos === 0 || pos === 3)) { ton(pos ? 50 : 56, t, 0.5, { vol: pos ? 0.18 : 0.26, f2: 30, ...o }); }   // battement de cœur
        else if (partie === 'fin' && pos === 0 && dans === 3) { ton(44, t, 2, { vol: 0.32, f2: 26, ...o }); bruit(t, 1.5, { vol: 0.04, filtre: 200, filtreFin: 60, ...o }); }

        // Ostinato de cordes en doubles croches (cuivres et final) : mi-fa-mi-sol#
        if ((partie === 'cuivres' || partie === 'final') && pos % 2 === 0) {
            const n = [64, 65, 64, 68][(pos / 2) % 4] + transpo;
            voix(hz(n), t, S_DOUBLE * 1.4, { vol: 0.014, filtre: 2200, attaque: 0.005, sortie: 0.05, desaccord: [-7, 7] });
        }
        // Contre-riff aigu, un tour sur deux pendant le riff
        if (partie === 'riff' && tourPair && dans >= 8 && pos % 4 === 2) {
            const n = S_RIFF[(mesure + 1) % 2][(pos + 2) / 2 % 8] + 24;
            voix(hz(n), t, S_DOUBLE * 1.2, { vol: 0.013, filtre: 2600, attaque: 0.005, sortie: 0.06, desaccord: [-6, 6] });
        }

        // Thème : cuivres (ou violoncelles un tour sur deux), puis en octaves au final
        if ((partie === 'cuivres' || partie === 'final') && pos % 8 === 0) {
            const n = S_THEME[(dans % 8) * 2 + pos / 8];
            if (n !== null) {
                if (partie === 'final' || tourPair) {
                    voix(hz(n), t, S_DOUBLE * 7.4, { vol: 0.03, filtre: 1500, attaque: 0.05, sortie: 0.15, desaccord: [-7, 0, 7] });
                    voix(hz(n - 12), t, S_DOUBLE * 7.4, { vol: 0.02, filtre: 900, attaque: 0.05, sortie: 0.15, desaccord: [-5, 5] });
                }
                if (partie === 'final' || !tourPair) voix(hz(n - (partie === 'final' ? -12 : 12)), t, S_DOUBLE * 7.6, { vol: partie === 'final' ? 0.018 : 0.034, filtre: partie === 'final' ? 3000 : 1100, attaque: 0.1, sortie: 0.25, desaccord: [-8, 0, 8], vibrato: 12 });
            }
        }
        // Respiration : violon seul, très haut, sur la note de l'accord
        if (partie === 'souffle' && pos === 0 && dans % 2 === 0)
            voix(hz(nappe[2] + 24), t, mesureDuree * 1.9, { vol: 0.012, filtre: 3200, attaque: 0.6, sortie: 0.6, desaccord: [-4, 4], vibrato: 16 });

        // « Braams » : début du riff, toutes les 4 mesures des cuivres et du final, à chaque marche de la montée
        if (pos === 0 && ((partie === 'riff' && dans === 0) || ((partie === 'cuivres' || partie === 'final') && dans % 4 === 0) || (partie === 'montee' && dans % 4 === 0))) {
            for (const n of [40, 47, 52]) voix(hz(n + transpo), t, mesureDuree * 0.9, { vol: 0.04, filtre: 180, filtreFin: 1500, attaque: 0.06, sortie: 0.6, desaccord: [-14, -5, 5, 14] });
            ton(44, t, 1.3, { vol: 0.3, f2: 26, ...o });
            bruit(t, 1, { vol: 0.04, filtre: 3000, filtreFin: 200, ...o });
        }
        // Montée de caisse claire avant chaque nouvelle partie
        if (derniere && pos >= 8 && partie !== 'fin') {
            const r = (pos - 8) / 8;
            for (const d of [0, S_DOUBLE / 2]) bruit(t + d, 0.06, { vol: 0.03 + 0.07 * r, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        }
    }

    /* ---------- Troisième musique du mode normal : « La Traque » ----------
       Même famille (sombre, dense, cinématique), autre caractère : ré mineur,
       128 BPM, une basse « lamento » qui descend demi-ton par demi-ton (ré, do#,
       do, si, si♭, la, sol#, la) sous une pulsation de croches en octaves, et
       le glas d'une cloche d'église dans la ville abandonnée. Un thème de cors,
       héroïque et triste ; une clairière où un chœur respire ; une chasse en
       double batterie, un ton plus haut ; puis l'hymne en octaves, et le glas.
       Un tour sur deux, le thème passe aux violons et un contre-chant s'ajoute.
       80 mesures (≈ 2 min 30). */
    const T_DOUBLE = 60 / 128 / 4;
    const T_PARTIES = [
        { nom: 'glas', mesures: 8 },
        { nom: 'traque', mesures: 16 },
        { nom: 'cors', mesures: 16 },
        { nom: 'clairiere', mesures: 8 },
        { nom: 'chasse', mesures: 16 },
        { nom: 'hymne', mesures: 12 },
        { nom: 'fin', mesures: 4 }
    ];
    const T_DEBUTS = [];
    T_PARTIES.reduce((debut, p) => (T_DEBUTS.push(debut), debut + p.mesures), 0);
    // Le lamento, une mesure chacun : basse et accord tenu (ré m, la/do#, ré m/do, sol/si, sol m/si♭, ré m/la, mi/sol#, la)
    const T_LAMENTO = [
        { basse: 38, nappe: [57, 62, 65] }, { basse: 37, nappe: [57, 61, 64] },
        { basse: 36, nappe: [57, 62, 65] }, { basse: 35, nappe: [55, 59, 62] },
        { basse: 34, nappe: [55, 58, 62] }, { basse: 33, nappe: [57, 62, 65] },
        { basse: 32, nappe: [56, 59, 64] }, { basse: 33, nappe: [57, 61, 64] }
    ];
    // La clairière : si♭, fa, sol mineur, la (deux mesures chacun)
    const T_CLAIRIERE = [
        { basse: 34, nappe: [58, 62, 65] }, { basse: 29, nappe: [57, 60, 65] },
        { basse: 31, nappe: [58, 62, 67] }, { basse: 33, nappe: [57, 61, 64] }
    ];
    // Thème des cors : une note par demi-mesure, sur 8 mesures ; la réponse, une octave plus haut (null = silence)
    const T_THEME = [
        [69, 74, 73, 76, 72, 69, 71, 74, 70, 67, 69, 65, 68, 71, 69, null],
        [77, 74, 76, 73, 72, 76, 74, 71, 70, 74, 72, 69, 71, 68, 69, null]
    ];
    const TRAQUE = { nom: 'traque', double: T_DOUBLE, mesures: 80, volume: 0.16, reverb: 0.5, jouer: jouer_traque, tour: 0 };

    // Cloche d'église : partiels inharmoniques (bourdon, fondamentale, tierce mineure, quinte…) qui s'éteignent lentement
    function cloche(f, t, vol) {
        const o = { sortie: piste.bus, absolu: true, type: 'sine' };
        for (const [rapport, part, duree] of [[0.5, 0.5, 5], [1, 1, 4], [1.19, 0.45, 3], [1.5, 0.3, 2.5], [2, 0.35, 2], [2.52, 0.2, 1.4], [3.01, 0.12, 1]])
            ton(f * rapport, t, duree, { vol: vol * part, ...o });
        bruit(t, 0.05, { vol: vol * 0.4, filtre: 3000, type: 'bandpass', ...o });   // le coup du battant
    }

    function jouer_traque(i, t) {
        const o = { sortie: piste.bus, absolu: true };
        if (i === 0) TRAQUE.tour++;
        const tourPair = TRAQUE.tour % 2 === 0;
        const mesure = Math.floor(i / 16), pos = i % 16, mesureDuree = T_DOUBLE * 16;
        let k = T_DEBUTS.length - 1;
        while (T_DEBUTS[k] > mesure) k--;
        const partie = T_PARTIES[k].nom, dans = mesure - T_DEBUTS[k], derniere = dans === T_PARTIES[k].mesures - 1;
        const transpo = partie === 'chasse' ? 2 : 0;                     // la chasse : un ton plus haut
        const accord = partie === 'clairiere' ? T_CLAIRIERE[Math.floor(dans / 2) % 4]
            : partie === 'glas' || partie === 'fin' ? T_LAMENTO[0] : T_LAMENTO[dans % 8];
        const basse = accord.basse + transpo, nappe = accord.nappe.map(n => n + transpo);

        if (pos === 0 && dans === 0 && k > 0 && partie !== 'clairiere') bruit(t, 1.4, { vol: 0.05, filtre: 6000, filtreFin: 3000, type: 'highpass', ...o });

        // Le glas : la cloche sur ré, toutes les deux mesures au début et à la fin, plus loin dans la clairière
        if (pos === 0 && ((partie === 'glas' && dans % 2 === 0) || partie === 'fin' && dans < 3 || (partie === 'clairiere' && dans % 4 === 0)))
            cloche(hz(62), t, partie === 'clairiere' ? 0.035 : 0.06);
        if ((partie === 'cors' || partie === 'hymne') && pos === 0 && dans % 4 === 0) cloche(hz(62 + transpo), t, 0.04);

        // Basse : longue note tenue au glas et à la clairière, sinon la pulsation de croches en octaves
        if (partie === 'glas' || partie === 'clairiere' || partie === 'fin') {
            if (pos === 0 && (partie !== 'glas' || dans >= 2)) {
                voix(hz(basse), t, mesureDuree * 0.98, { vol: 0.07, filtre: 240, attaque: 0.3, sortie: 0.6, desaccord: [-6, 0, 6] });
                if (partie === 'glas' && dans >= 4) voix(hz(basse + 12), t, mesureDuree * 0.98, { vol: 0.02, type: 'triangle', filtre: 500, attaque: 0.5, sortie: 0.6, desaccord: [0] });
            }
            // Pizzicati qui s'installent dans les deux dernières mesures du glas
            if (partie === 'glas' && dans >= 6 && pos % 2 === 0)
                voix(hz(basse + (pos % 4 ? 12 : 0)), t, T_DOUBLE, { vol: 0.045, filtre: 500, attaque: 0.006, sortie: 0.12, desaccord: [-7, 7] });
        } else if (pos % 2 === 0) {
            const haut = pos % 4 === 2, accent = pos % 8 === 0;
            voix(hz(basse + (haut ? 12 : 0)), t, T_DOUBLE * 1.6, { vol: accent ? 0.075 : 0.055, filtre: accent ? 700 : 480, attaque: 0.006, sortie: 0.06, desaccord: [-7, 7] });
            if (pos === 0) voix(hz(basse - 12), t, mesureDuree * 0.9, { vol: 0.03, filtre: 160, attaque: 0.05, sortie: 0.3, desaccord: [-4, 4] });   // le sol du lamento, tout au fond
        }

        // Nappe ; à la clairière, un chœur (« ah ») à la place des cordes
        if (pos === 0) {
            if (partie === 'clairiere') {
                for (const n of nappe) voix(hz(n), t, mesureDuree * 0.98, { vol: 0.016, type: 'triangle', filtre: 1400, attaque: 0.8, sortie: 0.9, desaccord: [-12, -4, 4, 12], vibrato: 10 });
                voix(hz(nappe[2] + 12), t, mesureDuree * 0.98, { vol: 0.008, type: 'triangle', filtre: 2400, attaque: 1, sortie: 1, desaccord: [-10, 10], vibrato: 12 });
            } else {
                const vol = partie === 'glas' || partie === 'fin' ? 0.012 : 0.01;
                for (const n of nappe) voix(hz(n), t, mesureDuree * 0.98, { vol, filtre: 900, attaque: 0.3, sortie: 0.5, vibrato: 6 });
            }
        }

        // Batterie : marche lourde (traque, cors, hymne), double au galop (chasse)
        const plein = partie === 'traque' || partie === 'cors' || partie === 'chasse' || partie === 'hymne';
        if (plein) {
            const chasse = partie === 'chasse';
            const kicks = chasse ? [0, 4, 8, 12, 14] : partie === 'hymne' ? [0, 7, 8, 10] : [0, 8, 10];
            if (kicks.includes(pos)) { ton(68, t, 0.34, { vol: 0.31, f2: 38, ...o }); bruit(t, 0.03, { vol: 0.04, filtre: 900, ...o }); }
            if (pos === 4 || pos === 12) {
                bruit(t, 0.2, { vol: 0.13, filtre: 1850, filtreFin: 880, type: 'bandpass', ...o });
                ton(180, t, 0.12, { type: 'triangle', vol: 0.08, f2: 135, ...o });
            }
            if (chasse || pos % 2 === 0) bruit(t, 0.035, { vol: pos % 4 === 2 ? 0.022 : 0.013, filtre: 7800, type: 'highpass', ...o });
            // Taikos sur le deuxième temps de la marche, et une descente de toms en fin de phrase
            if (!chasse && (pos === 6 || pos === 7)) taiko(t, pos === 6 ? 0.45 : 0.35);
            if (dans % 4 === 3 && pos >= 12) taiko(t, 0.55 + (pos - 12) * 0.1, pos === 15);
        } else if (partie === 'glas' && dans >= 2 && (pos === 0 || pos === 3)) { ton(pos ? 50 : 56, t, 0.5, { vol: pos ? 0.16 : 0.24, f2: 30, ...o }); }   // battement de cœur
        else if (partie === 'clairiere' && pos === 0 && dans % 2 === 1) taiko(t, 0.5, true);
        else if (partie === 'fin' && pos === 0 && dans === 3) { ton(42, t, 2.2, { vol: 0.32, f2: 26, ...o }); bruit(t, 1.6, { vol: 0.04, filtre: 200, filtreFin: 60, ...o }); }

        // Cordes en doubles croches : l'accord en arpège (chasse et hymne, et la traque à partir de la 9e mesure)
        if (partie === 'chasse' || partie === 'hymne' || (partie === 'traque' && dans >= 8)) {
            const n = [nappe[0], nappe[1], nappe[2], nappe[1]][pos % 4] + 12;
            voix(hz(n), t, T_DOUBLE * 0.7, { vol: pos % 4 === 0 ? 0.02 : 0.014, filtre: 2100, attaque: 0.005, sortie: 0.05, desaccord: [-7, 7] });
        }
        // Thème : cors (ou violons un tour sur deux) ; à la chasse, la réponse aux violoncelles ; à l'hymne, en octaves
        const avecTheme = partie === 'cors' || partie === 'chasse' || partie === 'hymne';
        if (avecTheme && pos % 8 === 0) {
            const phrase = partie === 'chasse' ? 1 : Math.floor(dans / 8) % 2;
            const n = T_THEME[phrase][(dans % 8) * 2 + pos / 8];
            if (n !== null) {
                const note = n + transpo;
                if (partie === 'chasse') voix(hz(note - 12), t, T_DOUBLE * 7.6, { vol: 0.034, filtre: 1100, attaque: 0.1, sortie: 0.25, desaccord: [-8, 0, 8], vibrato: 10 });
                else {
                    if (partie === 'hymne' || tourPair) {
                        voix(hz(note), t, T_DOUBLE * 7.4, { vol: 0.03, filtre: 1400, attaque: 0.06, sortie: 0.15, desaccord: [-7, 0, 7] });
                        voix(hz(note - 12), t, T_DOUBLE * 7.4, { vol: 0.02, filtre: 850, attaque: 0.06, sortie: 0.15, desaccord: [-5, 5] });
                    }
                    if (partie === 'hymne' || !tourPair) voix(hz(note + 12), t, T_DOUBLE * 7.4, { vol: partie === 'hymne' ? 0.016 : 0.022, filtre: 3000, attaque: 0.08, sortie: 0.2, desaccord: [-9, 0, 9], vibrato: 14 });
                }
            }
        }
        // Contre-chant en croches, un tour sur deux pendant les cors : il descend avec la basse
        if (partie === 'cors' && !tourPair && dans >= 8 && pos % 2 === 0 && pos >= 8)
            voix(hz([nappe[2], nappe[1], nappe[0], nappe[1]][(pos - 8) / 2] + 12), t, T_DOUBLE * 1.6, { vol: 0.012, filtre: 2500, attaque: 0.01, sortie: 0.08, desaccord: [-6, 6] });
        // Clairière : piano au loin, une note par temps sur deux
        if (partie === 'clairiere' && pos % 8 === 0 && dans % 2 === 0) piano(hz(nappe[(pos / 8 + dans / 2) % 3] + 12), t, 0.035);

        // « Braams » : début de la traque, de la chasse et toutes les 4 mesures de l'hymne
        if (pos === 0 && (((partie === 'traque' || partie === 'chasse') && dans % 8 === 0) || (partie === 'hymne' && dans % 4 === 0))) {
            for (const n of [38, 45, 50]) voix(hz(n + transpo), t, mesureDuree * 0.9, { vol: 0.04, filtre: 180, filtreFin: 1500, attaque: 0.06, sortie: 0.6, desaccord: [-14, -5, 5, 14] });
            ton(44, t, 1.3, { vol: 0.3, f2: 26, ...o });
            bruit(t, 1, { vol: 0.04, filtre: 3000, filtreFin: 200, ...o });
        }
        // Montée de caisse claire avant chaque nouvelle partie (pas avant la clairière : elle arrive d'un coup)
        if (derniere && pos >= 8 && partie !== 'fin' && partie !== 'cors') {
            const r = (pos - 8) / 8;
            for (const d of [0, T_DOUBLE / 2]) bruit(t + d, 0.06, { vol: 0.03 + 0.07 * r, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        }
    }

    /* ---------- Quatrième musique du mode normal : « Dernier Rempart » ----------
       La plus épique : sol mineur, 136 BPM, la grande progression des musiques
       de bataille (sol m, mi♭, si♭, fa) et un refrain qu'on retient : le même
       motif rythmé (ré-ré-si♭, do, ré… puis il s'envole), chanté par les cuivres,
       le chœur et les cordes. On l'entend d'abord au loin (un cor seul), puis le
       couplet, une montée qui s'arrête net… et le refrain. Un pont où le piano le
       fredonne, une seconde montée, et le dernier refrain un ton plus haut, avec
       tout le monde. Un tour sur deux, les violons doublent le refrain à l'octave.
       84 mesures (≈ 2 min 28). */
    const R_DOUBLE = 60 / 136 / 4;
    const R_PARTIES = [
        { nom: 'appel', mesures: 8, grille: ['Gm', 'Gm', 'Gm', 'Gm', 'Eb', 'Eb', 'D', 'D'] },
        { nom: 'couplet', mesures: 16, grille: ['Gm', 'Gm', 'Eb', 'Eb', 'Gm', 'Gm', 'Cm', 'D'] },
        { nom: 'montee', mesures: 8, grille: ['Cm', 'Cm', 'Eb', 'Eb', 'F', 'F', 'D', 'D'] },
        { nom: 'refrain', mesures: 16, grille: ['Gm', 'Eb', 'Bb', 'F'] },
        { nom: 'pont', mesures: 8, grille: ['Eb', 'Eb', 'Bb', 'Bb', 'F', 'F', 'D', 'D'] },
        { nom: 'montee2', mesures: 8, grille: ['Cm', 'Cm', 'Eb', 'Eb', 'F', 'F', 'D', 'D'] },
        { nom: 'refrain2', mesures: 16, grille: ['Gm', 'Eb', 'Bb', 'F'], transpo: 2 },
        { nom: 'fin', mesures: 4, grille: ['Gm'] }
    ];
    const R_DEBUTS = [];
    R_PARTIES.reduce((debut, p) => (R_DEBUTS.push(debut), debut + p.mesures), 0);
    const R_ACCORDS = {
        Gm: { basse: 31, nappe: [55, 58, 62] }, Eb: { basse: 27, nappe: [55, 58, 63] },
        Bb: { basse: 34, nappe: [53, 58, 62] }, F: { basse: 29, nappe: [53, 57, 60] },
        Cm: { basse: 36, nappe: [55, 60, 63] }, D: { basse: 38, nappe: [54, 57, 62] }
    };
    /* Le refrain, sur deux mesures : [départ en doubles croches, note, durée en doubles croches].
       Les deux premiers temps ne changent jamais (ré, ré, si♭, do, ré : le crochet) ; la seconde
       mesure s'envole (A), répond (B) ou retombe sur le sol pour boucler (FIN). */
    const R_CROCHET = [[0, 74, 3], [3, 74, 3], [6, 70, 2], [8, 72, 4], [12, 74, 4]];
    const R_REFRAIN = {
        A: [...R_CROCHET, [16, 79, 6], [22, 77, 2], [24, 75, 4], [28, 74, 4]],
        B: [...R_CROCHET, [16, 77, 6], [22, 75, 2], [24, 74, 4], [28, 72, 4]],
        FIN: [...R_CROCHET, [16, 72, 4], [20, 70, 4], [24, 69, 4], [28, 67, 4]]
    };
    const R_ORDRE = ['A', 'B', 'A', 'FIN'];   // sur 8 mesures
    const REMPART = { nom: 'rempart', double: R_DOUBLE, mesures: 84, volume: 0.15, reverb: 0.5, jouer: jouer_rempart, tour: 0 };

    // La note du refrain qui commence à ce pas (mesure dans la partie, double croche), ou null
    function note_refrain(dans, pos) {
        const phrase = R_REFRAIN[R_ORDRE[Math.floor((dans % 8) / 2)]], pas = (dans % 2) * 16 + pos;
        return phrase.find(e => e[0] === pas) || null;
    }

    function jouer_rempart(i, t) {
        const o = { sortie: piste.bus, absolu: true };
        if (i === 0) REMPART.tour++;
        const tourPair = REMPART.tour % 2 === 0;
        const mesure = Math.floor(i / 16), pos = i % 16, mesureDuree = R_DOUBLE * 16;
        let k = R_DEBUTS.length - 1;
        while (R_DEBUTS[k] > mesure) k--;
        const P = R_PARTIES[k], partie = P.nom, dans = mesure - R_DEBUTS[k], derniere = dans === P.mesures - 1;
        const transpo = P.transpo || 0;
        const accord = R_ACCORDS[P.grille[dans % P.grille.length]];
        const basse = accord.basse + transpo, nappe = accord.nappe.map(n => n + transpo);
        const refrain = partie === 'refrain' || partie === 'refrain2', montee = partie === 'montee' || partie === 'montee2';

        // La montée s'arrête net sur la seconde moitié de sa dernière mesure : rien, puis le refrain
        if (montee && derniere && pos >= 8) return;

        if (pos === 0 && dans === 0 && k > 0 && partie !== 'pont') bruit(t, 1.6, { vol: refrain ? 0.07 : 0.05, filtre: 6000, filtreFin: 3000, type: 'highpass', ...o });
        if (refrain && pos === 0 && dans % 4 === 0 && dans > 0) bruit(t, 1.2, { vol: 0.045, filtre: 6500, filtreFin: 3000, type: 'highpass', ...o });

        // Basse
        if (partie === 'appel' || partie === 'pont' || partie === 'fin') {
            if (pos === 0) {
                voix(hz(basse), t, mesureDuree * 0.98, { vol: 0.07, filtre: 240, attaque: 0.3, sortie: 0.6, desaccord: [-6, 0, 6] });
                voix(hz(basse + 12), t, mesureDuree * 0.98, { vol: 0.02, type: 'triangle', filtre: 500, attaque: 0.5, sortie: 0.6, desaccord: [0] });
            }
        } else if (partie === 'couplet') {
            // En 3-3-2, avec l'octave sur les fins de groupe
            if ([0, 3, 6, 8, 11, 14].includes(pos)) {
                const haut = pos === 6 || pos === 14;
                voix(hz(basse + (haut ? 12 : 0)), t, R_DOUBLE * 2.4, { vol: pos % 8 === 0 ? 0.075 : 0.058, filtre: pos % 8 === 0 ? 700 : 500, attaque: 0.006, sortie: 0.07, desaccord: [-7, 7] });
            }
        } else if (pos % 2 === 0) {
            // Croches qui sautent d'octave (montées, refrains), et un sub tenu au refrain
            voix(hz(basse + (pos % 4 === 2 ? 12 : 0)), t, R_DOUBLE * 1.6, { vol: pos % 8 === 0 ? 0.075 : 0.055, filtre: pos % 8 === 0 ? 750 : 500, attaque: 0.006, sortie: 0.06, desaccord: [-7, 7] });
            if (refrain && pos === 0) voix(hz(basse - 12 < 24 ? basse : basse - 12), t, mesureDuree * 0.9, { vol: 0.035, filtre: 150, attaque: 0.04, sortie: 0.3, desaccord: [-4, 4] });
        }

        // Nappe de cordes ; chœur au pont et aux refrains
        if (pos === 0) {
            const vol = refrain ? 0.009 : partie === 'appel' || partie === 'pont' ? 0.013 : 0.01;
            for (const n of nappe) voix(hz(n), t, mesureDuree * 0.98, { vol, filtre: refrain ? 1300 : 900, attaque: 0.25, sortie: 0.5, vibrato: 6 });
            if (refrain || partie === 'pont' || partie === 'fin')
                for (const n of nappe) voix(hz(n + 12), t, mesureDuree * 0.98, { vol: partie === 'pont' ? 0.01 : 0.008, type: 'triangle', filtre: 2000, attaque: 0.4, sortie: 0.6, desaccord: [-12, -4, 4, 12], vibrato: 10 });
        }

        // Batterie
        if (partie === 'couplet' || refrain) {
            const kicks = partie === 'refrain2' ? [0, 2, 3, 6, 8, 10, 11, 14] : refrain ? [0, 3, 8, 11, 14] : [0, 8, 10];
            if (kicks.includes(pos)) { ton(68, t, 0.34, { vol: 0.31, f2: 38, ...o }); bruit(t, 0.03, { vol: 0.04, filtre: 900, ...o }); }
            if (pos === 4 || pos === 12) {
                bruit(t, 0.22, { vol: 0.14, filtre: 1850, filtreFin: 880, type: 'bandpass', ...o });
                ton(180, t, 0.12, { type: 'triangle', vol: 0.085, f2: 135, ...o });
            }
            if (refrain || pos % 2 === 0) bruit(t, 0.035, { vol: pos % 4 === 2 ? 0.022 : 0.013, filtre: 7800, type: 'highpass', ...o });
            if (refrain && pos === 0) taiko(t, 1, true);                                         // un grand coup à chaque mesure
            if (partie === 'couplet' && (pos === 14 || pos === 15)) taiko(t, pos === 14 ? 0.45 : 0.35);
            if (dans % 4 === 3 && pos >= 12) taiko(t, 0.6 + (pos - 12) * 0.1, pos === 15);
        } else if (montee) {
            // Grosse caisse à chaque temps, puis la caisse claire qui se resserre jusqu'à l'arrêt
            if (pos % 4 === 0) { ton(68, t, 0.34, { vol: 0.28 + dans * 0.01, f2: 38, ...o }); taiko(t, 0.4 + dans * 0.05, pos === 0); }
            const pas = dans < 4 ? 4 : dans < 6 ? 2 : 1;
            if (pos % pas === 0 && (dans >= 2 || pos % 8 === 4))
                bruit(t, 0.06, { vol: 0.04 + 0.012 * dans, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        } else if (partie === 'appel' && pos === 0 && dans % 2 === 0) taiko(t, 0.7, true);
        else if (partie === 'pont' && (pos === 0 || pos === 3)) ton(pos ? 50 : 56, t, 0.5, { vol: pos ? 0.16 : 0.24, f2: 30, ...o });   // battement de cœur
        else if (partie === 'fin' && pos === 0 && dans === 3) { ton(42, t, 2.2, { vol: 0.32, f2: 26, ...o }); bruit(t, 1.6, { vol: 0.04, filtre: 200, filtreFin: 60, ...o }); }

        // Cordes en doubles croches : l'accord en arpège (fin du couplet, montées, refrains)
        if ((partie === 'couplet' && dans >= 8) || montee || refrain) {
            const n = [nappe[0], nappe[1], nappe[2], nappe[1]][pos % 4] + 12 + (refrain ? 12 : 0);
            voix(hz(n), t, R_DOUBLE * 0.7, { vol: pos % 4 === 0 ? 0.018 : 0.012, filtre: 2200, attaque: 0.005, sortie: 0.05, desaccord: [-7, 7] });
        }
        // Couplet : contre-chant de cuivres graves (la fondamentale puis la tierce, deux mesures sur quatre)
        if (partie === 'couplet' && pos === 0 && dans % 4 >= 2)
            voix(hz(nappe[dans % 2 ? 1 : 0] - 12), t, mesureDuree * 0.95, { vol: 0.026, filtre: 700, filtreFin: 1200, attaque: 0.08, sortie: 0.3, desaccord: [-8, 0, 8] });

        // Le refrain
        const e = note_refrain(dans, pos);
        if (e) {
            const [, n0, longueur] = e, n = n0 + transpo, duree = R_DOUBLE * longueur * 0.95;
            if (refrain) {
                voix(hz(n), t, duree, { vol: 0.032, filtre: 1400, filtreFin: 2200, attaque: 0.03, sortie: 0.12, desaccord: [-7, 0, 7] });              // cuivres
                voix(hz(n - 12), t, duree, { vol: 0.022, filtre: 800, attaque: 0.03, sortie: 0.12, desaccord: [-5, 5] });
                voix(hz(n), t, duree, { vol: 0.018, type: 'triangle', filtre: 2200, attaque: 0.05, sortie: 0.2, desaccord: [-12, -4, 4, 12], vibrato: 10 });   // chœur
                if (partie === 'refrain2' || tourPair) voix(hz(n + 12), t, duree, { vol: 0.014, filtre: 3200, attaque: 0.03, sortie: 0.15, desaccord: [-9, 0, 9], vibrato: 14 });   // violons à l'octave
            } else if (partie === 'appel' && dans >= 4) {
                // Au loin : un cor seul, doux
                voix(hz(n - 12), t, duree, { vol: 0.026, filtre: 700, attaque: 0.06, sortie: 0.25, desaccord: [-5, 5], vibrato: 6 });
            } else if (partie === 'pont' && dans < 4) piano(hz(n), t, 0.04);                      // le piano le fredonne
        }

        // « Braams » : début du couplet, toutes les 4 mesures des refrains, et le dernier accord
        if (pos === 0 && ((partie === 'couplet' && dans % 8 === 0) || (refrain && dans % 4 === 0) || (partie === 'fin' && dans === 0))) {
            for (const n of [43, 50, 55]) voix(hz(n + transpo), t, mesureDuree * 0.9, { vol: 0.042, filtre: 180, filtreFin: 1600, attaque: 0.06, sortie: 0.6, desaccord: [-14, -5, 5, 14] });
            ton(44, t, 1.3, { vol: 0.3, f2: 26, ...o });
            bruit(t, 1, { vol: 0.04, filtre: 3000, filtreFin: 200, ...o });
        }
        // Avant l'arrêt des montées : un souffle qui monte et du chœur qui grossit sur les deux dernières mesures
        if (montee && dans === 6 && pos === 0) {
            const duree = mesureDuree * 1.5;
            bruit(t, duree, { vol: 0.05, filtre: 300, filtreFin: 6000, type: 'bandpass', ...o });
            voix(hz(basse + 24), t, duree, { vol: 0.02, filtre: 200, filtreFin: 2600, attaque: duree * 0.85, sortie: 0.05, desaccord: [-20, -8, 8, 20] });
        }
        // Montée de caisse claire avant le couplet et le pont
        if (derniere && pos >= 8 && (partie === 'appel' || partie === 'refrain')) {
            const r = (pos - 8) / 8;
            for (const d of [0, R_DOUBLE / 2]) bruit(t + d, 0.06, { vol: 0.03 + 0.07 * r, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        }
    }

    /* ---------- Cinquième musique du mode normal : « La Percée » ----------
       Aussi épique que « Dernier Rempart », mais lancée à pleine vitesse : do
       mineur, 172 BPM, un riff de violoncelles au galop, double grosse caisse,
       cuivres qui frappent en 3-3-2. Son refrain (do m, la♭, fa m, sol : le sol
       majeur qui tire vers le haut) a un crochet qui tourne sur lui-même.
       Deux fois par tour, au cœur du refrain, l'envolée : quatre mesures où la
       batterie passe en demi-tempo et où la mélodie tient ses notes, une mesure
       chacune, en montant (mi♭, fa, la♭… si, tout en haut), relancées par une
       gamme des violons. Sur la dernière, le temps s'étire (point d'orgue) ; puis
       tout repart à pleine vitesse et le chœur se pose sur le do aigu.
       Au pont, les violoncelles chantent le refrain deux fois plus lentement.
       76 mesures (≈ 1 min 48). Un tour sur deux, les violons doublent le refrain. */
    const P_BPM = 172, P_DOUBLE = 60 / P_BPM / 4;
    const P_PARTIES = [
        { nom: 'eclair', mesures: 4, grille: ['Cm'] },
        { nom: 'charge', mesures: 16, grille: ['Cm', 'Cm', 'Ab', 'Ab', 'Bb', 'Bb', 'G', 'G'] },
        { nom: 'refrain', mesures: 12, grille: ['Cm', 'Ab', 'Fm', 'G'], envolee: 8 },        // l'envolée : ses 4 dernières mesures
        { nom: 'pont', mesures: 8, grille: ['Ab', 'Ab', 'Fm', 'Fm', 'Cm', 'Cm', 'G', 'G'] },
        { nom: 'charge2', mesures: 8, grille: ['Cm', 'Cm', 'Ab', 'Ab', 'Bb', 'Bb', 'G', 'G'] },
        { nom: 'refrain2', mesures: 20, grille: ['Cm', 'Ab', 'Fm', 'G'], envolee: 8 },       // refrain, envolée, refrain
        { nom: 'fin', mesures: 4, grille: ['Cm'] }
    ];
    const P_DEBUTS = [];
    P_PARTIES.reduce((debut, p) => (P_DEBUTS.push(debut), debut + p.mesures), 0);
    const P_ACCORDS = {
        Cm: { basse: 36, nappe: [55, 60, 63] }, Ab: { basse: 32, nappe: [56, 60, 63] },
        Bb: { basse: 34, nappe: [53, 58, 62] }, G: { basse: 31, nappe: [55, 59, 62] },
        Fm: { basse: 29, nappe: [53, 56, 60] }
    };
    // Le refrain, sur deux mesures : [départ en doubles croches, note, durée en doubles croches]
    const P_REFRAIN = {
        A: [[0, 79, 4], [4, 79, 2], [6, 80, 2], [8, 79, 4], [12, 75, 4], [16, 72, 6], [22, 75, 2], [24, 77, 4], [28, 75, 4]],   // sur do m, la♭
        B: [[0, 77, 4], [4, 77, 2], [6, 79, 2], [8, 80, 4], [12, 77, 4], [16, 79, 6], [22, 74, 2], [24, 71, 4], [28, 74, 4]]    // sur fa m, sol
    };
    // Le riff des violoncelles, en doubles croches, au-dessus de la fondamentale (null = silence)
    const P_RIFF = [0, null, 0, 0, 12, null, 0, 0, 3, null, 0, 0, 7, null, 5, 3];
    // L'envolée : ses accords et ses notes tenues, une mesure chacun : mi♭, fa, la♭, si
    const P_ENV_GRILLE = ['Ab', 'Bb', 'Fm', 'G'];
    const P_ENV_NOTES = [75, 77, 80, 83];
    const P_GAMME = [60, 62, 63, 65, 67, 68, 71, 72, 74, 75, 77, 79, 80, 83, 84];   // do mineur harmonique (le si qui monte vers le do)
    const P_POSE = 84;   // le do aigu sur lequel tout se pose après l'envolée
    const PERCEE = { nom: 'percee', double: P_DOUBLE, mesures: 76, volume: 0.13, reverb: 0.5, jouer: jouer_percee, duree: duree_percee, tour: 0 };

    // La partie d'une mesure, et la mesure de l'envolée où on en est (0 à 3 ; -1 : pas d'envolée)
    function partie_percee(mesure) {
        let k = P_DEBUTS.length - 1;
        while (P_DEBUTS[k] > mesure) k--;
        const P = P_PARTIES[k], dans = mesure - P_DEBUTS[k];
        const env = P.envolee !== undefined && dans >= P.envolee && dans < P.envolee + 4 ? dans - P.envolee : -1;
        return { P, k, dans, env };
    }
    // Pleine vitesse, sauf la toute dernière mesure de l'envolée : le point d'orgue, où le temps s'étire
    function duree_percee(i) {
        if (partie_percee(Math.floor(i / 16)).env !== 3) return P_DOUBLE;
        return 60 / (P_BPM - 100 * ((i % 16) / 15)) / 4;
    }
    // Durée réelle de n doubles croches à partir du pas i
    function duree_percee_sur(i, n) {
        let s = 0;
        for (let j = 0; j < n; j++) s += duree_percee((i + j) % (PERCEE.mesures * 16));
        return s;
    }
    // Une note tenue de l'envolée : cuivres, chœur et violons, qui enflent
    function tenue_percee(n, t, d, haut) {
        voix(hz(n), t, d, { vol: 0.034, filtre: 1200, filtreFin: 2600, attaque: d * 0.3, sortie: 0.2, desaccord: [-7, 0, 7] });
        voix(hz(n - 12), t, d, { vol: 0.024, filtre: 800, filtreFin: 1400, attaque: d * 0.3, sortie: 0.2, desaccord: [-5, 5] });
        voix(hz(n), t, d, { vol: 0.022, type: 'triangle', filtre: 2400, attaque: d * 0.2, sortie: 0.4, desaccord: [-12, -4, 4, 12], vibrato: 12 });
        voix(hz(n + 12), t, d, { vol: haut ? 0.016 : 0.011, filtre: 3400, attaque: d * 0.4, sortie: 0.3, desaccord: [-9, 0, 9], vibrato: 16 });
    }

    function jouer_percee(i, t) {
        const o = { sortie: piste.bus, absolu: true };
        if (i === 0) PERCEE.tour++;
        const tourPair = PERCEE.tour % 2 === 0;
        const mesure = Math.floor(i / 16), pos = i % 16;
        const { P, k, dans, env } = partie_percee(mesure);
        const partie = P.nom, derniere = dans === P.mesures - 1, mesureDuree = duree_percee_sur(i - pos, 16);
        const refrain = partie === 'refrain' || partie === 'refrain2', charge = partie === 'charge' || partie === 'charge2';
        const second = partie === 'charge2' || partie === 'refrain2';
        // Juste après l'envolée : on se pose (le refrain qui repart, ou le pont)
        const pose = (partie === 'refrain2' && dans === P.envolee + 4) || (partie === 'pont' && dans === 0);
        const accord = P_ACCORDS[env >= 0 ? P_ENV_GRILLE[env] : P.grille[dans % P.grille.length]];
        const basse = accord.basse, nappe = accord.nappe;

        if (pos === 0 && ((dans === 0 && k > 0) || pose)) bruit(t, 1.8, { vol: refrain || pose ? 0.075 : 0.05, filtre: 6000, filtreFin: 3000, type: 'highpass', ...o });

        /* ----- L'envolée : demi-tempo, notes tenues qui montent, point d'orgue à la fin ----- */
        if (env >= 0) {
            const note = P_ENV_NOTES[env];
            // La note tenue : la mesure (moins la gamme qui relance), la dernière jusqu'au bout du point d'orgue
            if (pos === 0) {
                const pas = env === 3 ? 16 : 12;
                tenue_percee(note, t, duree_percee_sur(i, pas) * 0.98, partie === 'refrain2');
                bruit(t, 2.2, { vol: 0.06, filtre: 7000, filtreFin: 3500, type: 'highpass', ...o });   // cymbale à chaque note
            }
            // La gamme des violons qui relance vers la note suivante (fin de la mesure)
            if (env < 3 && pos >= 12) {
                const cible = P_GAMME.indexOf(P_ENV_NOTES[env + 1]);
                const n = P_GAMME[cible - 4 + (pos - 12)];
                voix(hz(n), t, P_DOUBLE * 0.9, { vol: 0.02, filtre: 3000, attaque: 0.004, sortie: 0.05, desaccord: [-7, 7] });
                voix(hz(n - 12), t, P_DOUBLE * 0.9, { vol: 0.014, filtre: 1800, attaque: 0.004, sortie: 0.05, desaccord: [-6, 6] });
            }
            // Basse tenue, et son octave qui bat les noires
            if (pos === 0) voix(hz(basse), t, mesureDuree * 0.98, { vol: 0.07, filtre: 300, attaque: 0.05, sortie: 0.4, desaccord: [-6, 0, 6] });
            if (pos % 4 === 0) voix(hz(basse + 12), t, P_DOUBLE * 3, { vol: 0.035, filtre: 600, attaque: 0.01, sortie: 0.1, desaccord: [-7, 7] });
            // Nappe et chœur ; trémolo des cordes qui monte en intensité
            if (pos === 0) {
                for (const n of nappe) voix(hz(n), t, mesureDuree * 0.98, { vol: 0.011, filtre: 1300, attaque: 0.2, sortie: 0.4, vibrato: 6 });
                for (const n of nappe) voix(hz(n + 12), t, mesureDuree * 0.98, { vol: 0.009, type: 'triangle', filtre: 2000, attaque: 0.3, sortie: 0.5, desaccord: [-12, -4, 4, 12], vibrato: 10 });
            }
            voix(hz(nappe[(pos >> 2) % 3] + 24), t, duree_pas(PERCEE, i) * 0.8, { vol: 0.006 + env * 0.0025, filtre: 3000, attaque: 0.004, sortie: 0.03, desaccord: [-6, 6] });
            // Batterie en demi-tempo : grosse caisse sur le 1, caisse claire sur le 3, taiko géant
            if (env < 3) {
                if (pos === 0 || pos === 10) { ton(66, t, 0.45, { vol: pos ? 0.22 : 0.33, f2: 34, ...o }); bruit(t, 0.03, { vol: 0.04, filtre: 900, ...o }); }
                if (pos === 0) taiko(t, 0.9, true);
                if (pos === 8) { bruit(t, 0.35, { vol: 0.15, filtre: 1800, filtreFin: 700, type: 'bandpass', ...o }); ton(175, t, 0.15, { type: 'triangle', vol: 0.08, f2: 130, ...o }); }
                if (pos % 4 === 0) bruit(t, 0.05, { vol: 0.015, filtre: 7500, type: 'highpass', ...o });
                if (pos >= 12) taiko(t, 0.45 + (pos - 12) * 0.08, pos === 15);
                // Les deux mesures avant le point d'orgue : la caisse claire se resserre
                if (env >= 1 && pos % 2 === 0) bruit(t, 0.06, { vol: 0.03 + ((env - 1) * 16 + pos) * 0.002, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
            } else {
                // Le point d'orgue : un roulement de timbales qui enfle, et une cymbale qui monte
                if (pos === 0) { ton(44, t, 1.5, { vol: 0.3, f2: 28, ...o }); bruit(t, mesureDuree, { vol: 0.045, filtre: 9000, filtreFin: 4000, type: 'highpass', ...o }); }
                taiko(t, 0.35 + pos * 0.04, pos % 2 === 0);
            }
            return;
        }

        // On se pose : le do aigu tenu deux mesures par le chœur et les violons
        if (pose && pos === 0) {
            voix(hz(P_POSE), t, mesureDuree * 2, { vol: 0.018, type: 'triangle', filtre: 2600, attaque: 0.02, sortie: 1.2, desaccord: [-12, -4, 4, 12], vibrato: 12 });
            voix(hz(P_POSE), t, mesureDuree * 2, { vol: 0.013, filtre: 3400, attaque: 0.02, sortie: 1.2, desaccord: [-9, 9], vibrato: 14 });
        }

        // Basse
        if (partie === 'pont' || partie === 'fin' || (partie === 'eclair' && dans < 2)) {
            if (pos === 0) voix(hz(basse), t, mesureDuree * 0.98, { vol: 0.07, filtre: 260, attaque: 0.1, sortie: 0.5, desaccord: [-6, 0, 6] });
        } else if (pos % 2 === 0) {
            voix(hz(basse + (pos % 4 === 2 ? 12 : 0)), t, P_DOUBLE * 1.7, { vol: pos % 8 === 0 ? 0.072 : 0.052, filtre: pos % 8 === 0 ? 760 : 520, attaque: 0.005, sortie: 0.05, desaccord: [-7, 7] });
            if (refrain && pos === 0) voix(hz(basse - 12 < 24 ? basse : basse - 12), t, mesureDuree * 0.9, { vol: 0.035, filtre: 150, attaque: 0.03, sortie: 0.25, desaccord: [-4, 4] });
        }
        // Le riff des violoncelles : l'éclair (seul, puis avec tout le monde), la charge, plus discret au refrain
        if (partie === 'eclair' || charge || refrain) {
            const d = P_RIFF[pos];
            if (d !== null) voix(hz(basse + 12 + d), t, P_DOUBLE * 0.85, { vol: refrain ? 0.022 : 0.034, filtre: partie === 'eclair' && dans < 2 ? 500 + dans * 400 + pos * 40 : 1200, attaque: 0.004, sortie: 0.05, desaccord: [-8, 8] });
        }

        // Nappe de cordes ; le chœur aux refrains, au pont et à la fin
        if (pos === 0) {
            for (const n of nappe) voix(hz(n), t, mesureDuree * 0.98, { vol: refrain ? 0.009 : 0.011, filtre: refrain ? 1300 : 950, attaque: 0.15, sortie: 0.4, vibrato: 6 });
            if (refrain || partie === 'pont' || partie === 'fin')
                for (const n of nappe) voix(hz(n + 12), t, mesureDuree * 0.98, { vol: partie === 'pont' ? 0.011 : 0.008, type: 'triangle', filtre: 2000, attaque: 0.3, sortie: 0.5, desaccord: [-12, -4, 4, 12], vibrato: 10 });
        }

        // Batterie
        if (charge || refrain) {
            const kicks = second ? [0, 2, 3, 6, 8, 10, 11, 14] : refrain ? [0, 3, 6, 8, 10, 14] : [0, 3, 8, 10];
            if (kicks.includes(pos)) { ton(68, t, 0.3, { vol: 0.3, f2: 38, ...o }); bruit(t, 0.03, { vol: 0.04, filtre: 900, ...o }); }
            if (pos === 4 || pos === 12) {
                bruit(t, 0.2, { vol: 0.14, filtre: 1900, filtreFin: 900, type: 'bandpass', ...o });
                ton(185, t, 0.11, { type: 'triangle', vol: 0.085, f2: 140, ...o });
            }
            bruit(t, 0.03, { vol: pos % 4 === 2 ? 0.02 : 0.011, filtre: 8000, type: 'highpass', ...o });   // charleston en doubles croches
            if (refrain && pos === 0) taiko(t, 1, true);
            if (dans % 4 === 3 && pos >= 12) taiko(t, 0.6 + (pos - 12) * 0.1, pos === 15);
        } else if (partie === 'eclair') {
            if (dans >= 2 && pos % 4 === 0) taiko(t, 0.5 + dans * 0.1, pos === 0);
            if (derniere && pos >= 8) bruit(t, 0.06, { vol: 0.04 + (pos - 8) * 0.01, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        } else if (partie === 'pont') {
            // Demi-tempo : on respire, mais le cœur bat vite
            if (pos === 0) ton(68, t, 0.4, { vol: 0.28, f2: 38, ...o });
            if (pos === 8) { bruit(t, 0.25, { vol: 0.12, filtre: 1800, filtreFin: 800, type: 'bandpass', ...o }); ton(180, t, 0.12, { type: 'triangle', vol: 0.07, f2: 135, ...o }); }
            if (pos % 4 === 0) bruit(t, 0.04, { vol: 0.014, filtre: 7500, type: 'highpass', ...o });
        } else if (partie === 'fin') {
            // Trois coups (3-3-2), puis l'accord tenu et le grondement
            if (dans === 0 && [0, 3, 6].includes(pos)) { taiko(t, 1, true); ton(60, t, 0.5, { vol: 0.3, f2: 32, ...o }); }
            if (dans === 3 && pos === 0) { ton(42, t, 2.2, { vol: 0.32, f2: 26, ...o }); bruit(t, 1.6, { vol: 0.04, filtre: 200, filtreFin: 60, ...o }); }
        }

        // Cordes aiguës au galop (deux doubles croches + une croche) : au refrain
        if (refrain && pos % 4 !== 1) {
            const n = [nappe[0], nappe[2], nappe[1], nappe[2]][pos % 4] + 24;
            voix(hz(n), t, P_DOUBLE * (pos % 4 === 2 ? 1.6 : 0.8), { vol: pos % 4 === 0 ? 0.016 : 0.011, filtre: 2600, attaque: 0.004, sortie: 0.05, desaccord: [-7, 7] });
        }
        // Cuivres qui frappent en 3-3-2 sur la seconde mesure de chaque accord de la charge
        if (charge && dans % 2 === 1 && [0, 3, 6].includes(pos))
            for (const n of nappe) voix(hz(n - 12), t, P_DOUBLE * 2, { vol: 0.02, filtre: 1100, filtreFin: 600, attaque: 0.004, sortie: 0.08, desaccord: [-8, 8] });
        // Seconde charge : les cors tiennent des notes qui montent (ré, fa, sol, si), comme un avant-goût de l'envolée
        if (partie === 'charge2' && dans >= 4 && pos === 0)
            voix(hz([74, 77, 79, 83][dans - 4] - 12), t, mesureDuree * 0.95, { vol: 0.03, filtre: 900, filtreFin: 1500, attaque: 0.1, sortie: 0.3, desaccord: [-7, 0, 7] });

        // Pont : les violoncelles chantent le refrain deux fois plus lentement (A puis B), le piano en écho
        if (partie === 'pont' && pos % 2 === 0) {
            const phrase = P_REFRAIN[dans < 4 ? 'A' : 'B'], s = ((dans % 4) * 16 + pos) / 2;
            const e = phrase.find(x => x[0] === s);
            if (e) {
                voix(hz(e[1] - 12), t, P_DOUBLE * e[2] * 2 * 0.95, { vol: 0.036, filtre: 1100, attaque: 0.08, sortie: 0.3, desaccord: [-8, 0, 8], vibrato: 12 });
                if (e[2] >= 4) piano(hz(e[1]), t + P_DOUBLE * 4, 0.025);
            }
        }

        // Le refrain
        if (refrain) {
            const dansRefrain = dans - (dans >= (P.envolee ?? 99) ? 4 : 0);
            const phrase = P_REFRAIN[(Math.floor(dansRefrain / 2) % 2) ? 'B' : 'A'];
            const e = phrase.find(x => x[0] === (dansRefrain % 2) * 16 + pos);
            if (e) {
                const [, n, longueur] = e, duree = P_DOUBLE * longueur * 0.95;
                const final = partie === 'refrain2' && dans >= P.envolee + 4;   // le dernier refrain : tout le monde
                voix(hz(n), t, duree, { vol: 0.032, filtre: 1400, filtreFin: 2200, attaque: 0.02, sortie: 0.1, desaccord: [-7, 0, 7] });                  // cuivres
                voix(hz(n - 12), t, duree, { vol: 0.022, filtre: 800, attaque: 0.02, sortie: 0.1, desaccord: [-5, 5] });
                voix(hz(n), t, duree, { vol: 0.017, type: 'triangle', filtre: 2200, attaque: 0.04, sortie: 0.15, desaccord: [-12, -4, 4, 12], vibrato: 10 });   // chœur
                if (final || tourPair) voix(hz(n + 12), t, duree, { vol: 0.013, filtre: 3200, attaque: 0.02, sortie: 0.12, desaccord: [-9, 0, 9], vibrato: 14 });   // violons à l'octave
            }
        }

        // « Braams » : début de l'éclair, de la charge, toutes les 4 mesures des refrains, quand on se pose, et la fin
        if (pos === 0 && ((dans === 0 && (partie === 'eclair' || charge || partie === 'fin')) || (refrain && dans % 4 === 0) || pose)) {
            for (const n of [36, 43, 48]) voix(hz(n + basse % 12), t, mesureDuree * 0.9, { vol: 0.042, filtre: 180, filtreFin: 1600, attaque: 0.05, sortie: 0.6, desaccord: [-14, -5, 5, 14] });
            ton(44, t, 1.3, { vol: 0.3, f2: 26, ...o });
            bruit(t, 1, { vol: 0.04, filtre: 3000, filtreFin: 200, ...o });
        }
        // Montée de caisse claire avant chaque nouvelle partie (l'envolée mène elle-même au pont)
        if (derniere && pos >= 8 && (charge || partie === 'pont' || partie === 'refrain2')) {
            const r = (pos - 8) / 8;
            for (const d of [0, P_DOUBLE / 2]) bruit(t + d, 0.06, { vol: 0.03 + 0.07 * r, filtre: 2200, filtreFin: 1200, type: 'bandpass', ...o });
        }
    }

    // Musiques générées par ambiance ; le mode normal en a cinq, en playlist : tirées au hasard, jamais deux fois de suite la même
    const COMPOSITIONS = { menu: [MENU], normal: [NORMAL, SIEGE, TRAQUE, REMPART, PERCEE], entrainement: [ENTRAINEMENT] };
    let dernierNormal = null;
    function choisir_compo(nom) {
        const liste = COMPOSITIONS[nom];
        if (!liste) return null;
        if (liste.length === 1) return liste[0];
        // Au hasard, mais jamais deux fois de suite la même
        const autres = liste.filter(c => c !== dernierNormal);
        return (dernierNormal = autres[Math.floor(Math.random() * autres.length)]);
    }

    /* Vibrations de la manette.
       force de 0 à 1, duree en millisecondes. Désactivables dans le panneau du son. */
    function vibrer(force, duree) {
        if (!reglages.vibrations || typeof navigator === 'undefined') return;
        const manettes = navigator.getGamepads ? [...navigator.getGamepads()] : [];
        for (const gp of manettes) {
            if (gp && gp.vibrationActuator && gp.vibrationActuator.playEffect) {
                gp.vibrationActuator.playEffect('dual-rumble', { duration: duree, strongMagnitude: force, weakMagnitude: Math.min(1, force * 0.6 + 0.2) }).catch(() => {});
            }
        }
    }
    function setVibrations(valeur) { reglages.vibrations = valeur; Sauvegarde.sauver(); }

    /* L'air de la Diva (chanteuse.js), façon voix de synthèse : une onde riche passée dans deux
       filtres de « formants » (la voyelle change à chaque syllabe), des glissés très courts entre
       les notes, un vibrato bien régulier et de petits creux de volume entre les syllabes.
       Elle monte en arpège jusqu'à une note tenue tout en haut. Renvoie { arreter() } :
       si on l'abat en plein air, la voix se coupe net. */
    const VOYELLES = { a: [800, 1250], i: [320, 2400], o: [500, 900], e: [450, 2000] };
    function chanter(duree) {
        if (!actif) return { arreter() {} };
        const b = boucle_fichier('chant', 1, false);
        if (b) {
            // (reprise après une pause : seulement la fin de l'air, ce qu'il en reste)
            if (charges.chant.duration > duree) b.audio.currentTime = charges.chant.duration - duree;
            const fin = setTimeout(() => arreter_boucle(b, 0.05), duree * 1000);
            return { arreter() { clearTimeout(fin); arreter_boucle(b, 0.04); } };   // abattue en plein air : la voix se coupe net
        }
        const c = contexte();
        if (!c) return { arreter() {} };
        const t0 = c.currentTime;
        const voix = c.createOscillator(); voix.type = 'sawtooth';
        const vib = c.createOscillator(); vib.frequency.value = 6.2;             // vibrato
        const vibAmp = c.createGain(); vibAmp.gain.value = 0;
        vib.connect(vibAmp).connect(voix.frequency);
        const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 6;
        const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 9;
        const g1 = c.createGain(); g1.gain.value = 1;
        const g2 = c.createGain(); g2.gain.value = 0.55;
        const vol = c.createGain(); vol.gain.setValueAtTime(0.0001, t0);
        voix.connect(f1).connect(g1).connect(vol);
        voix.connect(f2).connect(g2).connect(vol);
        vol.connect(sortieBoucles);   // coupée en pause (voir maj_boucles)
        // Arpège qui monte (en demi-tons depuis le la 440), puis la note finale tenue
        const notes = [[0, 'a'], [4, 'i'], [7, 'a'], [12, 'o'], [7, 'e'], [12, 'a'], [16, 'i'], [19, 'a'], [24, 'a']];
        const tenue = duree * 0.4, pas = (duree - tenue) / (notes.length - 1);
        notes.forEach(([demiTons, v], i) => {
            const t = t0 + i * pas, f = 440 * Math.pow(2, demiTons / 12);
            voix.frequency.setTargetAtTime(f, t, 0.012);                         // glissé éclair, très « synthé »
            f1.frequency.setTargetAtTime(VOYELLES[v][0], t, 0.02);
            f2.frequency.setTargetAtTime(VOYELLES[v][1], t, 0.02);
            vol.gain.setTargetAtTime(i ? 0.03 : 0.0001, t, 0.008);              // petite coupure entre les syllabes
            vol.gain.setTargetAtTime(0.16, t + 0.03, 0.02);
            vibAmp.gain.setTargetAtTime(f * 0.012, t + pas * 0.4, 0.05);       // le vibrato arrive sur chaque note
        });
        const fin = t0 + duree;
        vibAmp.gain.setTargetAtTime(440 * 4 * 0.03, fin - tenue * 0.6, 0.3);    // la note finale vibre de plus en plus
        vol.gain.setTargetAtTime(0.0001, fin, 0.05);
        voix.start(t0); vib.start(t0);
        voix.stop(fin + 0.4); vib.stop(fin + 0.4);
        return {
            arreter() {
                const t = c.currentTime;
                vol.gain.cancelScheduledValues(t);
                vol.gain.setValueAtTime(vol.gain.value, t);
                vol.gain.linearRampToValueAtTime(0.0001, t + 0.04);
                voix.frequency.cancelScheduledValues(t);
                voix.frequency.setTargetAtTime(voix.frequency.value * 0.6, t, 0.03);   // la note qui s'étrangle
                try { voix.stop(t + 0.08); vib.stop(t + 0.08); } catch { /* déjà arrêtée */ }
            }
        };
    }

    // Première interaction avec la page : le navigateur autorise enfin le son.
    // Certaines touches (Échap…) ne comptent pas : on réessaie à chaque geste, jusqu'à celui qui compte.
    const GESTES = ['pointerdown', 'pointerup', 'click', 'keydown'];
    function debloquer(e) {
        if (actif && ambiance && !suspendue) jouer();
        if (actif) contexte();
        if (navigator.userActivation ? !navigator.userActivation.hasBeenActive : e.type === 'pointerdown') return;
        debloque = true;
        for (const evt of GESTES) document.removeEventListener(evt, debloquer, true);
    }
    for (const evt of GESTES) document.addEventListener(evt, debloquer, true);

    return {
        jouerAmbiance,
        ambiance: () => ambiance,              // ambiance en cours (tests, débogage)
        setVolume,
        vibrer,
        setVibrations,
        vibrations: () => reglages.vibrations,
        volume: quoi => reglages[quoi],
        sortieMusique: () => (contexte(), sortieMusique),
        // le MP3, sinon le son synthétisé (vitesse : plus grave ou plus aigu ; force : de 0 à 1, plus ou moins fort)
        effet: (nom, vitesse = 1, force = 1) => { if (!fichier(nom, vitesse, force) && BRUITAGES[nom]) BRUITAGES[nom](vitesse, force); },
        // le début d'un MP3, qui s'éteint en douceur
        extrait(nom, force, duree) { const b = actif && boucle_fichier(nom, force, false); if (b) arreter_boucle(b, duree); },
        // un MP3 qu'on peut couper avant la fin : { arreter(duree) }
        jingle(nom) { const b = actif && boucle_fichier(nom, 1, false); return b ? { arreter: duree => arreter_boucle(b, duree) } : null; },
        fichier,   // seulement le MP3 (false s'il manque : à l'appelant de jouer autre chose)
        // tous les exemplaires en cours d'un bruitage s'arrêtent
        couper_effet(nom) { for (const a of lecteurs.get(charges[nom]) || []) a.pause(); },
        retenir,        // la musique du duel se tait encore tant de secondes (duel_boxe.js)
        reprendre_a,    // (nom, secondes) : si c'est elle qui joue, elle repart de cet instant
        FICHIERS,  // le nom du fichier de chaque bruitage (outils/sons/exporter.html)
        chanter,
        arreterMusique,
        setActif,
        suspendreMusique,
        reprendreMusique,
        longueurMusique: longueur_musique,         // durée d'un tour d'une musique générée (outils/sons)
        musiqueCaisse: jouer_musique_caisse,       // lootbox.js : la musique des caisses en MP3 (false si elle manque)
        arreterMusiqueCaisse: arreter_musique_caisse,
        estActif: () => actif,
        contexte,   // contexte Web Audio partagé (aussi utilisé par les sons de lootbox)
        ton,
        bruit,
        moteur,
        pluie,
        pauseBoucles,
        alarme,
        bouton: (force = 1) => jouerEffet(sonBouton, 1, force)
    };
})();
