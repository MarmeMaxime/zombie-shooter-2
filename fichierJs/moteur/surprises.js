/* =========================================================================
   LES SURPRISES DU MODE VAGUES (vagues.js les appelle)
   De temps en temps, à partir de la 3e vague, une seule par vague :
   - le train fantôme, là où il y a des rails (le désert, le métro) : une alerte
     sur la voie, puis il écrase tout ce qui est dessus. Les monstres écrasés ne
     rapportent rien ; un boss y laisse 4 PV sans en mourir ; le perso resté sur
     les rails perd une vie et il est jeté sur le côté. Jamais à travers une barricade.
   - la caisse larguée : un tir l'ouvre. Des points à dépenser, ou un objet inutile.
   - le brouillard : on ne voit plus la moitié droite. Il ne ralentit personne ;
     jamais la nuit, ni avec un boss.
   La même ne vient pas deux fois de suite s'il y a le choix.
   En Classique et à deux, seul le train passe, de temps en temps (guetter, passer) ; jamais
   quand un boss s'annonce, ni par-dessus une autre annonce.
   Réglages : CONFIG.vagues.surprises.
   ========================================================================= */
const Surprises = (() => {
    const CFG = CONFIG.vagues.surprises;
    const SORTES = ['train', 'caisse', 'brouillard'];
    // Le milieu de chaque voie libre (au métro, une rame est garée sur celle du haut)
    const VOIES = { desert: [132, 216], metro: [262] };
    const DEVANT = 30, DERRIERE = 26;   // jusqu'où la voie prend les pieds, plus bas et plus haut que son milieu

    let prevue = null, derniere = null, quand = 0, chrono = 0;
    let train = null;        // { voie, metro, versGauche, alerte, nez, parti, bossTouche, touches : les joueurs déjà renversés } ; nez : l'avant du train
    let caisse = null;       // { x, sol, hauteur, age } ; hauteur : ce qu'il lui reste à descendre
    let brume = 0;           // secondes de brouillard qui restent
    let epaisseur = 0;       // de 0 à 1 : il se lève et se dissipe en douceur

    const entre = (a, b) => a + Math.random() * (b - a);

    /* ---------- Quand ---------- */
    function demarrer() { derniere = null; arreter(); }
    // Une vague commence : lui réserve-t-on quelque chose ?
    function preparer(numero, avecBoss, deNuit) {
        arreter();
        if (numero < CFG.premiere || Math.random() >= CFG.chance) return;
        let possibles = SORTES.filter(s => (s === 'brouillard' ? !avecBoss && !deNuit : s === 'train' ? voies().length : true));
        if (possibles.length > 1) possibles = possibles.filter(s => s !== derniere);
        prevue = possibles[Math.floor(Math.random() * possibles.length)];
        quand = entre(...CFG.quand);
    }
    function arreter() {
        prevue = train = caisse = null;
        chrono = brume = epaisseur = 0;
    }

    // Le décor qu'on voit vraiment (la console de triche peut en changer)
    const decor = () => (!TRICHES.decor ? du_mode('nom_decor') || 'desert' : TRICHES.decor === decor_combat ? 'desert' : TRICHES.decor === decor_metro ? 'metro' : '');
    const voies = () => (VOIES[decor()] || []).filter(v => !du_mode('barre', v - DERRIERE, v + DEVANT));

    const LANCER = {
        train() {
            const libres = voies();
            if (!libres.length || train) return false;
            const versGauche = Math.random() < 0.5;
            train = {
                voie: libres[Math.floor(Math.random() * libres.length)], metro: decor() === 'metro', versGauche,
                alerte: CFG.train.alerte, nez: versGauche ? MONDE.largeur + 30 : -30, parti: false, bossTouche: false, touches: []
            };
            afficher_bandeau(T('LE TRAIN ARRIVE : ÉCARTE-TOI !'));
            Son.effet('klaxonTrain');
            return true;
        },
        caisse() {
            const sol = entre(130, 350);
            caisse = { x: MONDE.largeur * entre(0.34, 0.48), sol, hauteur: sol + 40, age: 0 };
            afficher_bandeau(T('CAISSE LARGUÉE : TIRE DESSUS !'));
            Son.effet('sifflement');
            return true;
        },
        brouillard() {
            brume = CFG.brouillard;
            afficher_bandeau(T('LE BROUILLARD SE LÈVE'));
            Son.effet('fumigene');
            return true;
        }
    };
    // Rend false si ce n'est pas possible ici : pas de rails, ou une barricade dessus
    function lancer(sorte) {
        if (!LANCER[sorte]()) return false;
        derniere = sorte;
        return true;
    }

    function maj(dt) {
        chrono += dt;
        if (prevue && chrono >= quand) {
            const sorte = prevue;
            prevue = null;
            if (!lancer(sorte)) lancer('caisse');
        }
        if (caisse) {
            caisse.hauteur = Math.max(0, caisse.hauteur - CFG.caisse.chute * dt);
            if ((caisse.age += dt) > CFG.caisse.duree) caisse = null;
        }
        brume = Math.max(0, brume - dt);
        epaisseur = Math.max(0, Math.min(1, epaisseur + (brume > 0 ? dt : -dt) / 2.5));
        if (train) rouler(dt);   // (en dernier : il peut finir la partie)
    }

    // Hors des Vagues : le train seul. pointe : l'heure de pointe (sur mesure), il passe sans arrêt
    let attente = 0, pointe = false;
    function guetter(sansArret = false) { pointe = sansArret; attente = pointe ? 3 : 120; }
    function passer(dt) {
        if (etat.tuto) return;
        if (!train && (attente -= dt) <= 0 && (pointe || !(boss_arrive() || bandeau_recent()))) {
            lancer('train');
            attente = pointe ? entre(1.5, 4) : entre(75, 135);
        }
        maj(dt);
    }

    /* ---------- Le train fantôme ---------- */
    const longueur = () => (train.metro ? 3 * 158 : 132 + 3 * 124);
    const gauche = () => (train.versGauche ? train.nez : train.nez - longueur());
    const pieds = z => z.y + z.taille * 0.95;
    const sur_la_voie = y => y > train.voie - DERRIERE && y < train.voie + DEVANT;
    const roule = () => Boolean(train) && train.alerte <= 0;

    function rouler(dt) {
        if ((train.alerte -= dt) > 0) return;
        if (!train.parti) { train.parti = true; Son.effet('train'); secouer_ecran(2); }
        train.nez += (train.versGauche ? -1 : 1) * CFG.train.vitesse * MONDE.echelleX * dt;
        const x0 = gauche(), x1 = x0 + longueur();
        for (const z of zombies.slice()) {
            const cx = z.x + z.taille / 2;
            if (sous_terre(z) || cx < x0 || cx > x1 || !sur_la_voie(pieds(z))) continue;
            if (!est_boss(z.type)) ecraser(z);
            else if (!train.bossTouche) {
                train.bossTouche = true;
                z.pv = Math.max(1, z.pv - CFG.train.degatsBoss);
                secouer_ecran(3);
                Son.effet('clang');
            }
        }
        // Resté sur les rails : une vie en moins, une seule par train, et il est jeté sur le côté
        for (const j of joueurs) {
            if (x0 >= j.x + 46 || x1 <= j.x + 18) continue;
            const y = pieds(j);
            if (sur_la_voie(y)) j.y = Math.max(CONFIG.margeHaut, Math.min(MONDE.hauteur - CONFIG.margeBas, j.y + (y < train.voie + 2 ? -420 : 420) * dt));
            if (!train.touches.includes(j) && y > train.voie - 20 && y < train.voie + 24) {
                train.touches.push(j);
                secouer_ecran(3);
                if (etat.variante === 'classique' || etat.variante === 'vagues') Succes.compter('renverse');
                perdre_vie([j]);
                if (!train) return;   // (c'était la dernière : la partie est finie)
            }
        }
        if (train.versGauche ? x1 < -30 : x0 > MONDE.largeur + 30) train = null;
    }
    // Ni points, ni jauge, rien dans les statistiques : c'est le train qui l'a eu
    function ecraser(z) {
        const comp = comportement(z), i = zombies.indexOf(z);
        if (i < 0) return;
        zombies.splice(i, 1);
        z.ecrase = true;
        if (!(typeof comp.pasDeCadavre === 'function' ? comp.pasDeCadavre(z) : comp.pasDeCadavre)) ajouter_cadavre(z);
        if (comp.mort) comp.mort(z);
        gicler(z.x + z.taille / 2, z.y + z.taille / 2, 8, ['#b01818', '#8a0f0f'], 0.5);
        Son.effet('mort');
    }
    function gicler(x, y, nombre, couleurs, duree) {
        for (let k = 0; k < nombre; k++) eclats.push({ type: 'etincelle', couleur: couleurs[k % couleurs.length], x, y, vx: entre(-160, 160), vy: entre(-200, -50), age: 0, duree });
    }

    // Dessinés une seule fois, le nez à gauche : la rame du métro (comme celle garée dans le décor) et le train de marchandises
    function sprite(largeur, peindre) {
        const c = document.createElement('canvas');
        c.width = largeur; c.height = 56;
        const g = c.getContext('2d');
        let derniereCouleur = '';
        peindre((x, y, l, h, couleur = derniereCouleur) => { g.fillStyle = derniereCouleur = couleur; g.fillRect(x, y, l, h); });
        return c;
    }
    const rame = tete => sprite(158, r => {
        r(154, 20, 4, 16, '#3a3e46');
        r(0, 2, 154, 52, '#5a6068'); r(1, 3, 152, 49, '#c8ccd2'); r(1, 3, 152, 3, '#eceef0'); r(1, 48, 152, 4, '#9aa0a8');
        r(1, 35, 152, 6, '#2a4f9a');
        for (let k = 0; k < 4; k++) { r(18 + k * 34, 10, 24, 15, '#8a9098'); r(20 + k * 34, 12, 20, 11, '#26303a'); r(22 + k * 34, 13, 5, 4, '#4a5a68'); }
        for (let k = 0; k < 2; k++) r(25 + k * 68, 15, 4, 4, '#b8f0c0');   // (les voyageurs n'ont pas l'air frais)
        if (tete) { r(0, 8, 10, 20, '#1c2630'); r(0, 29, 5, 5, '#fff6c0'); r(0, 43, 5, 5, '#fff6c0'); r(0, 50, 14, 4, '#6a1414'); }
    });
    const locomotive = () => sprite(132, r => {
        r(126, 30, 6, 5, '#2a2620');
        for (let k = 0; k < 6; k++) { r(14 + k * 18, 44, 12, 11, '#1c1a18'); r(17 + k * 18, 47, 6, 5, '#5a564e'); }
        r(4, 40, 122, 8, '#2a2620');
        r(8, 16, 76, 25, '#4a2a20'); r(9, 17, 74, 5, '#7a4632'); r(9, 35, 74, 5, '#331c15');
        for (let k = 0; k < 5; k++) r(24 + k * 12, 24, 7, 9, '#2c1812');
        r(84, 4, 40, 37, '#5c3426'); r(80, 2, 48, 5, '#2a1a14'); r(90, 11, 13, 12, '#1a2420'); r(107, 11, 11, 12, '#1a2420');
        r(94, 15, 3, 3, '#8aff9a'); r(99, 15, 2, 3);                  // deux yeux dans la cabine
        r(20, 4, 9, 13, '#1c1a18'); r(18, 2, 13, 4, '#34302a');       // la cheminée
        r(4, 20, 5, 8, '#fff2b0'); r(3, 19, 2, 10, '#8a8060');
        r(0, 42, 8, 11, '#7a1a14'); r(0, 48, 12, 6, '#a02a1e');       // le chasse-zombies
        r(12, 38, 9, 3, '#7a1010'); r(30, 39, 5, 3); r(9, 30, 4, 7);
    });
    const wagon = () => sprite(124, r => {
        r(118, 30, 6, 5, '#2a2620');
        for (const k of [10, 26, 80, 96]) { r(k, 44, 12, 11, '#1c1a18'); r(k + 3, 47, 6, 5, '#5a564e'); }
        r(2, 40, 116, 6, '#2a2620');
        r(2, 6, 116, 35, '#3a2a1c'); r(3, 7, 114, 33, '#7a5a38');
        for (let k = 0; k < 14; k++) r(Math.round(3 + k * 8.2), 7, 1, 33, '#5a4026');
        r(3, 7, 114, 3, '#a07a4c'); r(44, 9, 32, 31, '#4e3822'); r(46, 11, 28, 27, '#684a2c'); r(70, 23, 3, 6, '#c0b090');
        r(14, 18, 20, 2, '#c8b890'); r(14, 22, 14, 2);
        r(88, 15, 16, 9, '#1c140c'); r(91, 18, 3, 3, '#8aff9a'); r(97, 18, 3, 3);   // il y a quelqu'un
    });
    let voitures = null;   // { metro: [tête, voiture], desert: [locomotive, wagon] }, au premier train
    function dessiner_train(ctx) {
        voitures ??= { metro: [rame(true), rame(false)], desert: [locomotive(), wagon()] };
        const x = gauche(), y = train.voie - 30, l = longueur(), [tete, suite] = voitures[train.metro ? 'metro' : 'desert'];
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.fillRect(x + 4, train.voie + 18, l - 4, 10);
        if (!train.versGauche) { ctx.translate(2 * x + l, 0); ctx.scale(-1, 1); }
        ctx.drawImage(tete, x, y);
        for (let k = 0; k < (train.metro ? 2 : 3); k++) ctx.drawImage(suite, x + tete.width + k * suite.width, y);
        ctx.restore();
    }

    /* Avant les zombies (draw_zombies, zombie.js) : la caisse, et si un train passe, ceux qui sont derrière lui
       (leurs pieds sont plus haut que la voie), puis lui. Rend ceux qui restent à dessiner. */
    const derriere = z => pieds(z) < train.voie + 2;
    const joueur_derriere = j => roule() && derriere(j);
    function dessiner_derriere(ctx) {
        let devant = zombies;
        if (roule()) {
            for (const z of zombies) if (derriere(z)) draw_zombie(ctx, z);
            dessiner_joueurs(ctx, joueur_derriere);
            dessiner_train(ctx);
            devant = zombies.filter(z => !derriere(z));
        }
        if (caisse) dessiner_caisse(ctx);
        return devant;
    }

    // L'alerte, par-dessus la nuit : la voie clignote, et des flèches montrent d'où il arrive
    function dessiner_alerte(ctx) {
        if (!train || roule()) return;
        const force = effets_reduits() ? 0.6 : 0.5 + 0.5 * Math.sin(etat.temps * 12), s = train.versGauche ? 1 : -1;
        ctx.save();
        ctx.globalAlpha = 0.15 + 0.25 * force;
        ctx.fillStyle = '#ff2a1a';
        ctx.fillRect(0, train.voie - 17, MONDE.largeur, 34);
        ctx.globalAlpha = 0.6 + 0.4 * force;
        ctx.strokeStyle = '#ffe14d';
        ctx.lineWidth = 5;
        for (let k = 0; k < 3; k++) {
            const x = train.versGauche ? MONDE.largeur - 24 - k * 18 : 24 + k * 18;
            ctx.beginPath();
            ctx.moveTo(x + 6 * s, train.voie - 10); ctx.lineTo(x - 5 * s, train.voie); ctx.lineTo(x + 6 * s, train.voie + 10);
            ctx.stroke();
        }
        ctx.restore();
    }

    /* ---------- La caisse larguée ---------- */
    const COTE = 34;
    // Un tir l'ouvre, s'il ne touche pas un monstre avant elle (tir_joueur.js)
    function tiree(trajet, cible) {
        if (!caisse || (cible && cible.x < caisse.x)) return false;
        if (!collision(trajet, { x: caisse.x - COTE / 2, y: caisse.sol - caisse.hauteur - COTE, largeur: COTE, hauteur: COTE })) return false;
        ouvrir();
        return true;
    }
    function souffle(x, y, rayon) { if (caisse && Math.hypot(caisse.x - x, caisse.sol - caisse.hauteur - COTE / 2 - y) < rayon) ouvrir(); }
    // Fin de la vague : ce qui restait par terre est ramassé
    function ramasser() { if (caisse) ouvrir(); }

    function ouvrir() {
        gicler(caisse.x, caisse.sol - caisse.hauteur - 14, 14, ['#9c6a34', '#5a3a1c'], 0.6);
        caisse = null;
        if (Math.random() < 0.5) {
            const n = 10 * Math.floor(entre(4, 11));   // de 40 à 100
            etat.score += n;
            etat.offert += n;                          // (ils ne feront pas de crânes : main.js)
            maj_hud();
            afficher_bandeau(T('CAISSE : +{n} POINTS', { n }));
            Son.effet('pouvoirPret');
            return;
        }
        const ids = Object.keys(LOOT.dechets), id = ids[Math.floor(Math.random() * ids.length)], tas = Sauvegarde.donnees.loot.dechets;
        if (!etat.triche) tas[id] = (tas[id] || 0) + 1;
        afficher_bandeau(T('CAISSE : {objet}', { objet: LOOT.dechets[id].nom }));
        Son.effet('caisse-commun');
    }

    function dessiner_caisse(ctx) {
        const { x: cx, sol, hauteur, age } = caisse;
        if (age > CFG.caisse.duree - 4 && Math.floor(age * 6) % 2 === 0) return;   // elle va disparaître
        const x = cx - COTE / 2, y = sol - hauteur - COTE, r = (rx, ry, l, h, couleur) => { ctx.fillStyle = couleur; ctx.fillRect(rx, ry, l, h); };
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx, sol, Math.max(4, 20 - hauteur * 0.02), 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (hauteur > 0) {   // son parachute, qui se balance
            const b = Math.sin(age * 3) * 3;
            ctx.strokeStyle = '#d8d0b8';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let k = -2; k <= 2; k++) { ctx.moveTo(cx + b + k * 13, y - 34); ctx.lineTo(cx + k * 5, y + 2); }
            ctx.stroke();
            for (let k = 0; k < 6; k++) { const d = 34 - k * k * 0.9; r(cx + b - d, y - 36 - k * 4, 2 * d, 4, k % 2 ? '#e8e0cc' : '#c84a3a'); }
        }
        r(x, y, COTE, COTE, '#2a1a0c'); r(x + 1, y + 1, COTE - 2, COTE - 2, '#8a5a2c');
        for (let k = 0; k < 4; k++) r(x + 2, y + 2 + k * 8, COTE - 4, 6, k % 2 ? '#9c6a34' : '#a87038');
        r(x + 1, y + 1, 4, COTE - 2, '#6a4420'); r(x + COTE - 5, y + 1, 4, COTE - 2, '#6a4420');
        ctx.fillStyle = '#ffe14d';
        ctx.font = 'bold 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('?', cx, y + 25);
        ctx.restore();
    }

    /* ---------- Le brouillard ---------- */
    let nappe = null;   // une nappe de brume, dessinée une seule fois en paliers, puis recopiée
    function dessiner_nappe() {
        const c = document.createElement('canvas');
        c.width = 96; c.height = 48;
        const g = c.getContext('2d');
        for (let y = 0; y < 48; y++) for (let x = 0; x < 96; x++) {
            const d = Math.hypot((x - 47.5) / 48, (y - 23.5) / 24);
            if (d >= 1) continue;
            g.fillStyle = `rgba(198, 202, 198, ${Math.round((1 - d) * 8) / 8 * 0.67})`;
            g.fillRect(x, y, 1, 1);
        }
        return c;
    }
    // Il cache la moitié droite de l'écran, par-dessus les monstres
    function dessiner_brouillard(ctx) {
        if (epaisseur <= 0) return;
        nappe ??= dessiner_nappe();
        const l = MONDE.largeur, x0 = l * 0.45;
        ctx.save();
        const fond = ctx.createLinearGradient(x0, 0, l * 0.66, 0);
        fond.addColorStop(0, 'rgba(198, 202, 198, 0)');
        fond.addColorStop(1, `rgba(198, 202, 198, ${0.96 * epaisseur})`);
        ctx.fillStyle = fond;
        ctx.fillRect(x0, 0, l - x0 + 1, MONDE.hauteur);
        for (let k = 0; k < 18; k++) {   // les nappes qui glissent
            const large = 190 + k * 37 % 90, x = l * (0.42 + k * 0.618 % 1 * 0.6) + Math.sin(etat.temps * 0.35 + k * 1.7) * 38, y = k * 0.381 % 1 * MONDE.hauteur;
            ctx.globalAlpha = epaisseur * (0.6 + 0.25 * Math.sin(etat.temps * 0.5 + k));
            ctx.drawImage(nappe, x - large / 2, y - large / 4, large, large / 2);
        }
        ctx.restore();
    }

    return {
        SORTES, VOIES, demarrer, preparer, arreter, lancer, maj, guetter, passer, ramasser, tiree, souffle,
        dessiner_derriere, joueur_derriere, dessiner_brouillard, dessiner_alerte,
        train_la: () => Boolean(train),
        // Le bout de ses phares, dans la nuit (nuit.js)
        phare: () => (roule() ? { x: train.nez + (train.versGauche ? -50 : 50), y: train.voie } : null),
        // À cette hauteur, le perso serait sur la voie du train qui arrive (le simulateur)
        danger: y => Boolean(train) && y + 64 * 0.95 > train.voie - 28 && y + 64 * 0.95 < train.voie + 32
    };
})();

// Le train de temps en temps : le Classique, et le mode à deux (duo.js)
const TRAIN_PARFOIS = {
    maj: Surprises.passer, dessiner_derriere: Surprises.dessiner_derriere, joueur_derriere: Surprises.joueur_derriere,
    dessiner_alerte: Surprises.dessiner_alerte, phare: Surprises.phare
};
const Classique = { demarrer: () => Surprises.guetter(), ...TRAIN_PARFOIS };
