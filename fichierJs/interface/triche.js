/* =========================================================================
   CONSOLE DE TRICHE (cachée) : pour se servir et tester plus vite.
   Pour l'ouvrir : trois clics de suite sur le titre « OPTIONS » des réglages.
   - Chaque commande est dans COMMANDES : { nom, args, desc, faire(args) }. « faire » rend le
     message à afficher, ou lance refuser('…') quand ce n'est pas possible. En ajouter une
     ligne suffit : elle apparaît toute seule dans la liste.
   - La première triche garde une copie de la vraie progression (sauvegarde.js) : « restaurer » la rend.
   - Une partie où l'on a triché (etat.triche) ne compte ni pour les records, ni pour les succès, ni pour les défis.
   Les triches qui durent sont dans TRICHES (main.js), lues là où elles agissent ; « stop » les arrête toutes.
   Une commande « libre » n'est pas une triche : elle ne fait que montrer quelque chose, ou compliquer le jeu.
   ========================================================================= */
const Triche = (() => {
    const D = () => Sauvegarde.donnees;
    const refuser = message => { throw { refus: message }; };
    // « Débloquer » ou « DEBLOQUER », c'est pareil
    const simplifier = texte => texte.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // Un nombre écrit dans la commande (sinon celui par défaut), entre 1 et max
    function combien(texte, defaut, max) {
        if (texte === undefined) return defaut;
        const n = Number(texte);
        if (!Number.isInteger(n) || n < 1) refuser(`« ${texte} » : il faut un nombre entier, à partir de 1.`);
        return Math.min(n, max);
    }

    /* ---------- Ce qu'on peut faire, et quand ---------- */
    function en_jeu() {
        if (!etat.enCours || etat.tuto) refuser('Il faut être dans une partie.');
        if (en_discussion()) refuser('Attends la fin de la discussion.');
        if (mission_finie()) refuser('La mission est déjà finie.');
        etat.triche = true;
    }
    function hors_campagne() {
        if (etat.enCours && etat.variante === 'campagne') refuser('Pas dans une mission de la campagne.');
        en_jeu();
    }
    function sur_le_terrain() {
        en_jeu();
        if (Boxe.actif()) refuser('Pas pendant le combat de boxe.');
        if (Vagues.enBoutique()) refuser('Lance d\'abord la vague suivante.');
    }
    // On ferme la console et les réglages, et la partie reprend tout de suite
    function reprendre() {
        fermer();
        $('options-overlay').classList.add('hidden');
        if (!Vagues.enBoutique()) mettre_en_pause(false);
    }

    /* ---------- La progression ---------- */
    const PERSOS = { soldat: 'soldat', brutus: 'brute', brute: 'brute', mira: 'grenadier', grenadier: 'grenadier', lassie: 'lassie' };
    function trouver_perso(texte) {
        return PERSOS[texte] || refuser('Au choix : soldat, brutus, mira, lassie.');
    }
    // « c3m2 », « 3.2 » ou « 3-2 »
    function trouver_mission(texte = '') {
        const r = /^c?(\d+)[m.-](\d+)$/.exec(texte);
        return (r && MISSIONS_CAMPAGNE.find(m => m.id === `c${r[1]}m${r[2]}`)) || refuser('Quelle mission ? Par exemple : c3m2.');
    }
    function reussir(missions) {
        const faites = D().campagne.missions;
        for (const m of missions) faites[m.id] = { ...(faites[m.id] || {}), normal: true };
    }
    const donner_persos = () => { for (const id of Object.keys(CONFIG.personnages)) if (!D().persosDebloques.includes(id)) D().persosDebloques.push(id); };
    function donner_tenues() {
        const toutes = Object.entries(LOOT.skins).flatMap(([id, s]) => (s.perso ? [s.perso] : Object.keys(CONFIG.personnages)).map(p => `${p}:${id}`));
        D().loot.possedes = [...new Set([...D().loot.possedes, ...toutes])];
    }
    const donner_bestiaire = () => { D().bestiaire = [...new Set([...D().bestiaire, ...FICHES.map(f => f.type)])]; };
    const donner_succes = () => { D().succes = [...new Set([...D().succes, ...SUCCES.map(s => s.id)])]; };

    /* ---------- Les monstres ---------- */
    // (sauf la tombe du Fossoyeur et le zombie attaché de l'entraînement : ils ne bougent pas, une vague ne finirait jamais)
    const types = boss => Object.keys(TYPES_ZOMBIE).filter(t => est_boss(t) === boss && !['tombe', 'attache'].includes(t));
    // Un monstre par son type (« emeute ») ou par son nom du bestiaire (« Anti-émeute »)
    function trouver_monstre(texte, boss) {
        const fiche = FICHES.find(f => simplifier(f.nom).replace(/^(le |la |l')/, '') === texte);
        const type = types(boss).find(t => t === texte) || (fiche && types(boss).find(t => t === fiche.type));
        return type || refuser(`Au choix : ${types(boss).join(', ')}.`);
    }

    const pas_sous_cafe = () => { if (D().sousCafe) refuser('Tu es sous café : demande l\'antidote à Monsieur Andrée.'); };

    // Les décors, par leur nom
    const DECORS = {
        desert: decor_combat, entrainement: decor_entrainement, ville: decor_ville, metro: decor_metro, arene: decor_arene, pont: decor_pont,
        lotissement: decor_lotissement, bouchon: decor_bouchon, casse: decor_casse, ligne: decor_ligne, mine: decor_mine,
        prefecture: decor_prefecture, entrepot: decor_entrepot, gala: decor_gala
    };

    /* ---------- Les commandes ---------- */
    const COMMANDES = [
        { titre: 'Progression' },
        { nom: 'debloquer', desc: 'Tout débloquer d\'un coup : campagne, persos, tenues, bestiaire, succès, 100 000 💀 et 1 000 grains',
            faire() {
                donner_succes(); reussir(MISSIONS_CAMPAGNE); donner_persos(); donner_tenues(); donner_bestiaire();
                D().loot.cranes += 100000; D().loot.grains += 1000;
                return 'Tout est débloqué.';
            } },
        { nom: 'cranes', args: '[nombre]', desc: 'Des crânes pour la boutique (10 000 sans nombre)',
            faire([n]) { D().loot.cranes += combien(n, 10000, 1e9); return `Tu as ${nombre(D().loot.cranes)} 💀.`; } },
        { nom: 'grains', args: '[nombre]', desc: 'Des grains de café (500 sans nombre)',
            faire([n]) { D().loot.grains += combien(n, 500, 1e9); return `Tu as ${nombre(D().loot.grains)} grains.`; } },
        { nom: 'persos', desc: 'Débloquer les quatre personnages', faire() { donner_persos(); return 'Tous les personnages sont là.'; } },
        { nom: 'tenues', desc: 'Avoir toutes les tenues', faire() { donner_tenues(); return 'Le vestiaire est plein.'; } },
        { nom: 'bestiaire', desc: 'Découvrir tous les monstres', faire() { donner_bestiaire(); return 'Le bestiaire est complet.'; } },
        { nom: 'succes', desc: 'Débloquer tous les succès (sans leurs 💀)', faire() { donner_succes(); return 'Tous les succès sont débloqués.'; } },
        { nom: 'campagne', args: '[mission]', desc: 'Ouvrir la campagne jusqu\'à une mission (c3m2), ou en entier ; « campagne zero » la recommence du début',
            faire([id]) {
                if (!id) { reussir(MISSIONS_CAMPAGNE); return 'Toute la campagne est réussie.'; }
                if (id === 'zero' || id === '0') {
                    if (etat.enCours) refuser('Reviens d\'abord au menu.');
                    D().campagne = { introVue: false, intros: {}, missions: {}, meilleurs: {}, parfaites: {}, chapitres: {}, secrets: {}, exploits: {} };
                    return 'La campagne est à recommencer. Tes persos et tes tenues restent là.';
                }
                const m = trouver_mission(id);
                reussir(MISSIONS_CAMPAGNE.slice(0, MISSIONS_CAMPAGNE.indexOf(m)));
                return `La campagne est ouverte jusqu'à ${m.id}.`;
            } },
        { nom: 'restaurer', desc: 'Retrouver la progression d\'avant la première triche (la page se recharge)',
            faire() {
                if (etat.enCours || scene_en_cours()) refuser('Reviens d\'abord au menu.');
                if (!Sauvegarde.annuler_triches()) refuser('Rien à annuler.');
                location.reload();
                return 'C\'est comme si rien ne s\'était passé.';
            } },

        { titre: 'Aller quelque part' },
        { nom: 'mission', args: '[mission] [perso]', desc: 'Lancer une mission, même verrouillée, dans la difficulté du menu. Par exemple : mission c3m2',
            faire([id, perso]) {
                const m = trouver_mission(id), choisi = perso === undefined ? null : trouver_perso(perso);
                if (perso !== undefined && !(m.persos ? m.persos.includes(choisi) : m.perso === choisi)) refuser('Cette mission ne se joue pas avec ce perso.');
                if (en_discussion()) refuser('Attends la fin de la discussion.');
                partir();
                Campagne.lancer(m.id, choisi);
            } },
        { nom: 'scene', args: '[mission] [fin] [perso]', desc: 'Voir l\'intro d\'une mission sans la jouer, ou sa fin. Par exemple : scene c1m2, ou scene c1m2 fin',
            faire([id, ...reste]) {
                const m = trouver_mission(id), fin = reste.includes('fin'), qui = reste.find(x => x !== 'fin');
                const perso = qui && trouver_perso(qui);
                if (perso && !(m.persos || [m.perso]).includes(perso)) refuser('Cette mission ne se joue pas avec ce perso.');
                if (en_discussion()) refuser('Attends la fin de la discussion.');
                partir();
                Campagne.voir_scene(m.id, fin, perso);
            } },
        { nom: 'vague', args: '[numéro]', desc: 'Aller à une vague (lance le mode Vagues s\'il le faut). Par exemple : vague 10',
            faire([n]) {
                const numero = combien(n, 10, 999);
                if (en_discussion()) refuser('Attends la fin de la discussion.');
                if (etat.enCours && etat.variante === 'vagues') { reprendre(); etat.triche = true; } else { partir(); lancer_combat('vagues'); etat.triche = true; }
                Vagues.aller(numero);
            } },

        { titre: 'Pendant la partie' },
        { nom: 'invincible', desc: 'Ne plus perdre de vie (à refaire pour arrêter ; une mission peut encore échouer)',
            faire() { return basculer('invincible', 'Invincible'); } },
        { nom: 'pouvoir', desc: 'Le pouvoir spécial toujours prêt (à refaire pour arrêter)',
            faire() { const r = basculer('pouvoir', 'Pouvoir infini'); if (etat.enCours) maj_hud_pouvoir(); return r; } },
        { nom: 'vies', args: '[nombre]', desc: 'Des vies en plus (10 sans nombre)',
            faire([n]) { const v = combien(n, 10, 9999); en_jeu(); etat.vies += v; maj_hud(); return `${etat.vies} vies.`; } },
        { nom: 'score', args: '[nombre]', desc: 'Des points en plus (5 000 sans nombre)',
            faire([n]) { const s = combien(n, 5000, 1e7); en_jeu(); etat.score += s; maj_hud(); if (Vagues.enBoutique()) Vagues.rafraichir(); return `${nombre(etat.score)} points.`; } },
        { nom: 'zombie', args: '[monstre] [nombre]', desc: `Faire venir un monstre : ${types(false).join(', ')}`,
            faire([type = '', n]) {
                const t = trouver_monstre(type, false), total = combien(n, 1, 50);
                sur_le_terrain();
                for (let k = 0; k < total; k++) creer_zombie(t, MONDE.largeur, MONDE.hauteur);
                return `${total} × ${t} en approche.`;
            } },
        { nom: 'boss', args: '[nom]', desc: `Faire venir un boss : ${types(true).join(', ')} (boss : le Mastodonte)`,
            faire([type = '']) {
                const t = trouver_monstre(type, true);
                sur_le_terrain();
                if (boss) refuser('Il y a déjà un boss.');
                faire_apparaitre_boss(MONDE.largeur, MONDE.hauteur, t);
                return 'Il arrive.';
            } },
        { nom: 'tuer', desc: 'Tuer tout ce qui est à l\'écran',
            faire() {
                sur_le_terrain();
                reprendre();
                // Plusieurs passages : un bouclier encaisse d'abord, le Pourri se relève en Rampant…
                for (let k = 0; k < 40 && zombies.length && !mission_finie(); k++) for (const z of zombies.slice()) toucher_zombie(z, 1e6, ++compteurTirs);
            } },
        { nom: 'gagner', desc: 'Réussir tout de suite la mission en cours',
            faire() {
                en_jeu();
                if (etat.variante !== 'campagne') refuser('Seulement dans une mission de la campagne.');
                reprendre();
                Campagne.finir(true);
            } },
        { nom: 'avancer', args: '[secondes]', desc: 'Avancer d\'un coup en tuant tout ce qui arrive (30 sans nombre) ; s\'arrête à un boss',
            faire([n]) {
                const secondes = combien(n, 30, 600);
                sur_le_terrain();
                if (boss) refuser('Pas pendant un boss.');
                reprendre();
                sauter(secondes);
            } },
        { nom: 'perdre', desc: 'Échouer tout de suite : la mission, ou la partie',
            faire() {
                en_jeu();
                if (Vagues.enBoutique()) refuser('Lance d\'abord la vague suivante.');
                reprendre();
                if (etat.variante === 'campagne') Campagne.finir(false); else game_over();
            } },
        { nom: 'jouer', args: '[perso]', desc: 'Changer de perso en pleine partie (Classique et Vagues) : soldat, brutus, mira, lassie',
            faire([qui]) {
                const id = trouver_perso(qui);
                hors_campagne();
                changer_perso(id);
                return `Perso : ${CONFIG.personnages[id].nom}.`;
            } },
        { nom: 'nuit', desc: 'Faire tomber la nuit, ou lever le jour (Classique et Vagues)',
            faire() {
                hors_campagne();
                if (boss && etat.variante === 'classique') refuser('Pas pendant un boss : le jour se relèverait aussitôt.');
                reprendre();
                Nuit.basculer();
            } },
        { nom: 'objets', desc: 'Les quatre objets du mode Vagues',
            faire() {
                en_jeu();
                if (etat.variante !== 'vagues') refuser('Seulement en mode Vagues.');
                Vagues.tout_donner();
                return 'Gilet, trousse, munitions et barricade.';
            } },

        { nom: 'surprise', args: '[nom]', desc: 'Un événement surprise du mode Vagues : train, caisse, brouillard',
            faire([nom]) {
                if (!Surprises.SORTES.includes(nom)) refuser('Au choix : train, caisse, brouillard.');
                sur_le_terrain();
                if (etat.variante !== 'vagues') refuser('Seulement en mode Vagues.');
                if (!Surprises.lancer(nom)) refuser('Pas de voie libre ici : il faut des rails, sans barricade dessus.');
                reprendre();
            } },

        { nom: 'espece', args: '[monstre]', desc: 'Une seule espèce de monstre vient (sans nom : tout le monde). Par exemple : espece tank',
            faire([type]) {
                if (!type) return regler('seul', null, 'Tout le monde revient.');
                const t = trouver_monstre(type, false);
                return regler('seul', t, `Seulement : ${t}.`);
            } },

        { titre: 'Régler le jeu' },
        { nom: 'stop', libre: true, desc: 'Arrêter d\'un coup toutes les commandes qui durent', faire: tout_arreter },
        { nom: 'difficulte', libre: true, args: '[normal ou hardcore]', desc: 'Changer de difficulté ; la partie en cours recommence dedans',
            faire([d = etat.enCours ? (etat.mode === 'normal' ? 'hardcore' : 'normal') : (difficulte_choisie === 'normal' ? 'hardcore' : 'normal')]) {
                if (!['normal', 'hardcore'].includes(d)) refuser('Au choix : normal, hardcore.');
                if (etat.enCours && etat.tuto) refuser('Pas pendant l\'entraînement.');
                pas_sous_cafe();
                if (en_discussion()) refuser('Attends la fin de la discussion.');
                choisir_difficulte(d);
                if (!etat.enCours) return `Difficulté : ${d}.`;
                partir();
                etat.mode = d;
                rejouer();
            } },
        { nom: 'vitesse', args: '[nombre]', desc: 'Accélérer ou ralentir le jeu, de 0.1 à 10 (1 ou rien : normal)',
            faire([n = '1']) {
                const v = Number(n.replace(',', '.'));
                if (!(v >= 0.1 && v <= 10)) refuser('De 0.1 à 10.');
                return regler('vitesse', v, v === 1 ? 'Vitesse normale.' : `Vitesse × ${v}.`);
            } },
        { nom: 'geler', desc: 'Figer les monstres sur place (à refaire pour arrêter)', faire: () => basculer('gel', 'Monstres figés') },
        { nom: 'infos', libre: true, desc: 'Afficher les images par seconde, les monstres, le temps et la position du perso',
            faire() { return `Infos : ${basculer_infos() ? 'affichées' : 'cachées'}.`; } },

        { titre: 'Voir et entendre' },
        { nom: 'contacts', libre: true, desc: 'Montrer les contacts. Vert : ton perso ; rouge : ce qui te touche ; jaune : où tirer ; blanc : tes tirs',
            faire: () => `Contacts : ${calque(dessiner_zones) ? 'affichées' : 'cachées'}.` },
        { nom: 'decor', libre: true, args: '[lieu]', desc: `Changer le décor (sans nom : le vrai) : ${Object.keys(DECORS).join(', ')}`,
            faire([nom]) {
                if (nom && !Object.hasOwn(DECORS, nom)) refuser(`Au choix : ${Object.keys(DECORS).join(', ')}.`);
                TRICHES.decor = nom ? DECORS[nom] : null;
                redessiner();
                return nom ? `Décor : ${nom}.` : 'Le vrai décor est de retour.';
            } },
        { nom: 'camp', libre: true, args: '[étape]', desc: 'Montrer le camp du menu à une étape, de 0 à 5 (sans nombre : la vraie)',
            faire([n]) {
                if (n !== undefined && !/^[0-5]$/.test(n)) refuser('De 0 à 5.');
                TRICHES.camp = n === undefined ? null : Number(n);
                return n === undefined ? 'Le camp est comme dans ta campagne.' : `Camp à l'étape ${n} : ferme la console pour le voir au menu.`;
            } },
        { nom: 'son', libre: true, args: '[bruitage]', desc: 'Jouer un bruitage (sans nom : la liste)',
            faire([nom]) {
                const noms = ['fusil', ...Object.keys(Son.FICHIERS)], choisi = noms.find(x => x.toLowerCase() === nom);
                if (!choisi) refuser(`Au choix : ${noms.join(', ')}.`);
                if (!Son.estActif()) refuser('Le son est coupé dans les options.');
                Son.effet(choisi);
                return `♪ ${choisi}`;
            } },
        { nom: 'caisse', args: '[rang]', desc: `Ouvrir une caisse gratuite d'un rang choisi : ${LOOT.raretes.map(r => r.id).join(', ')}`,
            faire([rang]) {
                if (!LOOT.raretes.some(r => r.id === rang)) refuser(`Au choix : ${LOOT.raretes.map(r => r.id).join(', ')}.`);
                if ($('main-menu').classList.contains('hidden') || etat.enCours) refuser('Reviens d\'abord au menu.');
                if (rang === 'unique' && !Loot.poids_effectifs().some(r => r.id === 'unique')) refuser('Tu as déjà toutes les tenues uniques.');
                partir();
                D().loot.cranes += LOOT.prix;   // (offerte)
                $('btn-caisses').click();
                $('onglet-caisse').click();
                TRICHES.rarete = rang;
                $('btn-ouvrir').click();
                TRICHES.rarete = null;
            } },

        { titre: 'Pour rire' },
        { nom: 'disco', libre: true, args: '[1 à 3]', desc: 'Des lumières de toutes les couleurs (niveau 3 sans nombre ; à refaire pour arrêter)',
            faire([n]) {
                if (n !== undefined && !/^[1-3]$/.test(n)) refuser('De 1 à 3.');
                pas_sous_cafe();
                Disco.regler(n ? Number(n) : Disco.niveau() ? 0 : Disco.max);
                redessiner();
                return ['La fête est finie.', 'On tamise.', 'Que la fête commence.', 'Montez le son !'][Disco.niveau()];
            } },
        { nom: 'danseur', desc: 'Faire venir le Danseur',
            faire() { sur_le_terrain(); creer_zombie('danseur', MONDE.largeur, MONDE.hauteur); return 'Regarde bien ses pieds.'; } },
        { nom: 'cafe', libre: true, desc: 'Boire le café bizarre de Monsieur Andrée, ou son antidote (hors partie)',
            faire() {
                if (etat.enCours) refuser('Reviens d\'abord au menu.');
                D().sousCafe = !D().sousCafe;
                maj_difficulte();
                LootUI.maj_soldes();
                return D().sousCafe ? 'Tu es sous café.' : 'L\'antidote fait effet.';
            } },
        { nom: 'ivre', libre: true, args: '[1 à 3]', desc: 'Le terrain ondule et le perso glisse (niveau 3 sans nombre ; à refaire pour arrêter)',
            faire([n]) {
                if (n !== undefined && !/^[1-3]$/.test(n)) refuser('De 1 à 3.');
                pas_sous_cafe();
                Ivresse.regler(n ? Number(n) : Ivresse.niveau() ? 0 : Ivresse.max);
                redessiner();
                return ['Tu as dessaoulé.', 'Un petit verre.', 'Tu tiens debout ?', 'C\'est lequel, le vrai zombie ?'][Ivresse.niveau()];
            } },
        { nom: 'inverse', libre: true, desc: 'Haut et bas échangés (à refaire pour arrêter)', faire: () => basculer('inverse', 'Commandes inversées') },
        { nom: 'moonwalk', libre: true, desc: 'Les monstres marchent à reculons (à refaire pour arrêter)', faire: () => basculer('moonwalk', 'Moonwalk') },
        { nom: 'geant', desc: 'Des monstres géants (à refaire pour arrêter ; pas les boss)', faire: () => tailler(1.8, 'Ils ont bien mangé.') },
        { nom: 'mini', desc: 'Des monstres minuscules (à refaire pour arrêter ; pas les boss)', faire: () => tailler(0.5, 'Vise bien.') },
        { nom: 'chiens', args: '[nombre]', desc: 'Il pleut des Chiens (20 sans nombre)',
            faire([n]) {
                const total = combien(n, 20, 100);
                sur_le_terrain();
                reprendre();
                for (let k = 0; k < total; k++) chute.push({ x: MONDE.largeur * (0.35 + Math.random() * 0.55), sol: y_aleatoire(MONDE.hauteur), hauteur: 420 + k * 60 + Math.random() * 60, sens: Math.random() < 0.5 ? -1 : 1 });
            } }
    ];
    const connues = COMMANDES.filter(c => c.nom);
    // Les noms d'avant marchent encore
    const ANCIENS = { tout: 'debloquer', annuler: 'restaurer', sauter: 'avancer', perso: 'jouer', seul: 'espece', normal: 'stop', zones: 'contacts', pluie: 'chiens' };

    function basculer(cle, nom) {
        return regler(cle, !TRICHES[cle], `${nom} : ${TRICHES[cle] ? 'non' : 'oui'}.`);
    }
    function regler(cle, valeur, message) {
        TRICHES[cle] = valeur;
        if (triches_actives() && etat.enCours) etat.triche = true;
        return message;
    }
    // Géants, minis, ou de nouveau normaux si on redemande la même taille (aussi pour ceux déjà là)
    function tailler(facteur, message) {
        const taille = TRICHES.taille === facteur ? 1 : facteur;
        for (const z of zombies) if (!est_boss(z.type)) changer_taille(z, taille);
        return regler('taille', taille, taille === 1 ? 'Taille normale.' : message);
    }
    // Le nouveau perso prend la place de l'autre : son arme, sa tenue, son pouvoir (les améliorations des Vagues restent)
    function changer_perso(id) {
        const vitesse = p => CONFIG.personnages[p].vitesse || 1;
        joueur.vitesse *= vitesse(id) / vitesse(etat.perso);
        joueur.arme = CONFIG.armes[CONFIG.personnages[id].arme];
        joueur.sprites = Loot.sprites(id);
        joueur.perso = etat.perso = id;
        joueur.etapeMarche = 0;
        Object.assign(pouvoir, { id: CONFIG.personnages[id].pouvoir, charge: 0, rafale: 0 });
        maj_hud_pouvoir();
        etat.recordAvant = { ...Records.lire(id, Records.mode(), etat.variante) };   // (l'écran de fin compare avec les siens)
    }

    // Tout ce qui dure s'arrête (sauf la partie : si elle a été trichée, elle le reste)
    function tout_arreter() {
        for (const z of zombies) if (!est_boss(z.type)) changer_taille(z, 1);
        Object.assign(TRICHES, { invincible: false, pouvoir: false, gel: false, vitesse: 1, taille: 1, seul: null, decor: null, camp: null, inverse: false, moonwalk: false, calques: [] });
        Ivresse.regler(0);
        Disco.regler(0);
        if (panneau) basculer_infos();
        if (etat.enCours) maj_hud_pouvoir();
        redessiner();
        return D().sousCafe ? 'Tout est redevenu normal, sauf le café : seul Monsieur Andrée a l\'antidote.' : 'Tout est redevenu normal.';
    }

    /* Avance la partie de n secondes sans rien dessiner : le perso ne risque rien, tout ce qui arrive
       tombe aussitôt, et les discussions sont passées. S'arrête à un boss, à la boutique ou à la fin. */
    function sauter(secondes) {
        const { effet } = Son, { invincible } = TRICHES, debut = etat.temps;
        Son.effet = () => {};   // (sinon, des centaines de bruits d'un coup)
        TRICHES.invincible = true;
        try {
            while (etat.temps - debut < secondes && etat.enCours && !boss && !mission_finie() && !Vagues.enBoutique()) {
                if (etat.pause && Instructeur.ouvert()) Instructeur.passer();
                if (etat.pause) break;
                // Ce que la mission attend du perso : avancer, se mettre au bon endroit, poser ses charges
                commandes.avancer = joueur.peutAvancer;
                joueur.y = du_mode('cible') ?? joueur.y;
                if (pouvoir_mission()) activer_pouvoir();
                avancer_partie(CONFIG.dtMax);
                for (const z of zombies.slice()) if (z !== boss && !mission_finie()) toucher_zombie(z, 1e6, ++compteurTirs);
            }
        } finally {
            Son.effet = effet;
            TRICHES.invincible = invincible;
            commandes.avancer = false;
            joueur.touche = 0;
        }
        const passe = Math.round(etat.temps - debut);
        ecrire(`${passe} s passées.`);
        if (etat.enCours && !mission_finie() && !Vagues.enBoutique()) { redessiner(); afficher_bandeau(`+ ${passe} s`); }
    }

    /* ---------- Ce qui se voit ---------- */
    // La partie est figée sous la console : on refait son image pour montrer le changement
    function redessiner() { if (etat.enCours) dessiner(); }
    // Ajoute ou retire un dessin par-dessus la partie ; rend true s'il est maintenant affiché
    function calque(dessin) {
        const la = TRICHES.calques.includes(dessin);
        TRICHES.calques = la ? TRICHES.calques.filter(d => d !== dessin) : [...TRICHES.calques, dessin];
        redessiner();
        return !la;
    }
    function dessiner_zones(ctx) {
        const cadre = (r, couleur) => { ctx.strokeStyle = couleur; ctx.strokeRect(r.x, r.y, r.largeur, r.hauteur); };
        ctx.save();
        ctx.lineWidth = 1.5;
        for (const z of zombies) if (!sous_terre(z)) { cadre(hitbox_zombie(z), '#ffe14d'); cadre(hitbox_corps(z), '#ff3b3b'); }
        for (const c of crachats) cadre({ x: c.x, y: c.y, largeur: c.taille, hauteur: c.taille }, '#ff3b3b');
        for (const p of projectiles) cadre(p, '#ffffff');
        cadre(hitbox(joueur.x, joueur.y, joueur.taille), '#3cff7a');
        ctx.restore();
    }
    /* La pluie de Chiens : ils tombent du ciel, leur ombre au sol, puis repartent en courant */
    let chute = [];
    EXTENSIONS.push({
        reset() { chute = []; },
        maj(dt) {
            for (const c of chute) c.hauteur -= 420 * dt;
            for (const c of chute.filter(x => x.hauteur <= 0)) {
                const z = creer_zombie('chien', MONDE.largeur, MONDE.hauteur);
                z.x = c.x;
                z.y = c.sol + 64 - z.taille;
            }
            chute = chute.filter(c => c.hauteur > 0);
        },
        dessiner(ctx) {
            const image = SPRITES_PROMENEUR.chien[0], t = CONFIG.chien.taille * TRICHES.taille;
            for (const c of chute) {
                if (c.hauteur > 460) continue;
                const x = c.x + t / 2, sol = c.sol + 64;
                ctx.save();
                ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
                ctx.beginPath();
                ctx.ellipse(x, sol, t * 0.4 * (1 - c.hauteur / 700), 4, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.translate(x, sol - t / 2 - c.hauteur);
                ctx.rotate(c.sens * c.hauteur / 60);
                ctx.drawImage(image, -t / 2, -t / 2, t, t);
                ctx.restore();
            }
        }
    });

    /* Les infos, dans le coin de l'écran pendant la partie */
    let panneau = null, images = 0, mesure = 0;
    function basculer_infos() {
        if (panneau) { panneau.remove(); panneau = null; return false; }
        panneau = el('pre');
        panneau.id = 'triche-infos';
        $('game-view').append(panneau);
        images = 0;
        mesure = performance.now();
        const ici = panneau;
        const suivre = () => {
            if (panneau !== ici) return;
            requestAnimationFrame(suivre);
            images++;
            const ecoule = performance.now() - mesure;
            if (ecoule < 250) return;
            const mode = etat.variante === 'campagne' ? etat.mission : etat.variante === 'vagues' ? `vague ${etat.vague}` : { chaine: 'boss à la chaîne', mesure: 'sur mesure' }[etat.variante] || 'classique';
            panneau.textContent = [`${Math.round(images * 1000 / ecoule)} images/s`, `${mode} (${etat.mode})`, `${zombies.length} monstres`,
                `${etat.temps.toFixed(1)} s`, `perso : y ${Math.round(joueur.y)}`, `vitesse × ${TRICHES.vitesse}`].join('\n');
            images = 0;
            mesure = performance.now();
        };
        suivre();
        return true;
    }
    // On quitte ce qu'on faisait (une partie, l'écran de fin) pour aller ailleurs
    function partir() {
        fermer();
        $('options-overlay').classList.add('hidden');
        if (etat.enCours) quitter_partie();
        ui.gameOver.classList.add('hidden');
    }

    function executer(ligne) {
        const [nom, ...args] = simplifier(ligne).split(/\s+/).filter(Boolean);
        if (!nom) return;
        const c = connues.find(x => x.nom === (ANCIENS[nom] || nom));
        ecrire('> ' + ligne.trim(), 'tapee');
        if (!c) return ecrire(`Commande inconnue : ${nom}. Regarde la liste au-dessus.`, 'refus');
        try {
            // (« infos » ne change rien : ce n'est pas une triche)
            if (c.nom !== 'restaurer' && !c.libre && !Sauvegarde.garder_avant_triches()) refuser('Impossible de garder une copie de ta progression : rien n\'a été changé.');
            const message = c.faire(args);
            if (c.nom !== 'restaurer') {
                Sauvegarde.sauver();
                rafraichir();
            }
            if (message) ecrire(message);
        } catch (e) {
            if (!e || !e.refus) throw e;
            ecrire(e.refus, 'refus');
        }
    }
    // Ce que les menus affichent déjà
    function rafraichir() {
        LootUI.maj_soldes();
        rafraichir_cartes_persos();
        Campagne.maj_continuer();
    }

    /* ---------- L'écran ---------- */
    const ecran = $('triche-overlay'), saisie = $('triche-saisie'), journal = $('triche-journal');
    const tapees = [];      // les commandes déjà tapées (flèches haut et bas)
    let rang = 0;

    function ecrire(texte, classe = '') {
        journal.append(el('p', classe, texte));
        while (journal.children.length > 50) journal.firstChild.remove();
        journal.scrollTop = journal.scrollHeight;
    }
    function ouvrir() {
        Options.ouvrir();   // (elle reste dessous ; une touche qu'on était en train de régler est oubliée)
        ecran.classList.remove('hidden');
        saisie.focus();
    }
    function fermer() { ecran.classList.add('hidden'); saisie.blur(); }

    // La liste : cliquer sur une commande l'écrit, il ne reste qu'à la compléter
    $('triche-liste').append(...COMMANDES.map(c => {
        if (c.titre) return el('h3', '', c.titre);
        const b = el('button', '', el('strong', '', c.nom + (c.args ? ' ' + c.args : '')), el('small', '', c.desc));
        b.addEventListener('click', () => { saisie.value = c.nom + (c.args ? ' ' : ''); saisie.focus(); });
        return b;
    }));

    // Les touches tapées ici ne vont pas au jeu
    ecran.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.code === 'Escape') { e.preventDefault(); fermer(); return; }
        if (e.target !== saisie) return;
        if (e.key === 'Enter' && !e.repeat) {
            const ligne = saisie.value;
            saisie.value = '';
            if (ligne.trim()) tapees.push(ligne);
            rang = tapees.length;
            executer(ligne);
        } else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
            e.preventDefault();
            rang = Math.max(0, Math.min(tapees.length, rang + (e.code === 'ArrowUp' ? -1 : 1)));
            saisie.value = tapees[rang] || '';
        }
    });
    $('btn-close-triche').addEventListener('click', fermer);

    // Trois clics de suite sur « OPTIONS » (moins d'une seconde entre deux)
    let clics = 0, dernierClic = 0;
    $('options-titre').addEventListener('click', () => {
        const t = performance.now();
        clics = t - dernierClic < 1000 ? clics + 1 : 1;
        dernierClic = t;
        if (clics === 3) { clics = 0; ouvrir(); }
    });

    return { ouvrir, fermer, executer };
})();
