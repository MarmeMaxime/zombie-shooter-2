/* =========================================================================
   ZOMBIES : types, apparitions, collisions, dégâts, mise à jour et dessin.
   Tous les monstres sont dans la même liste « zombies ». Animations de mort :
   morts.js.

   Ici, seulement les monstres sans comportement propre (zombie, tank, magical
   girl). Chaque autre ennemi a son fichier dans ennemis/ (joggeur.js,
   emeute.js, pondeuse.js…) et s'ajoute lui-même à TYPES_ZOMBIE :
     TYPES_ZOMBIE.x = { config, images, mort, comportement }
   - mort : { style, couleurs, particules, images } pour son animation de mort
     (morts.js), ou une fonction z => {…} quand elle dépend de son état.
   - comportement (tout est facultatif) :
       creer(z)                 à l'apparition (son état à lui : z.joggeur…)
       maj(z, dt)               à chaque image
       vitesse(z)               vitesse du moment (sinon z.vitesse)
       rythme(z)                vitesse de l'animation de marche (sinon 1)
       images(z)                série d'images en cours (sinon config.images)
       degats(z, degats, tir)   dégâts réellement reçus ; null = tir ignoré
       blesse(z)                touché sans être tué
       mort(z)                  au moment de sa mort
       dessiner(ctx, z)         dessin propre (sinon l'image de marche)
       sousTerre(z)             true : hors d'atteinte (tirs, explosions, foudre, pouvoirs),
                                sauf l'onde de choc de Brutus, qui secoue le sol
       pasDeCadavre             pas de corps qui tombe (ou une fonction z => true/false)
   Leurs effets à l'écran passent par EXTENSIONS : { reset(), maj(dt), dessiner(ctx) }.
   ========================================================================= */
// Images de marche d'un monstre : assets/monstres/<dossier>/marche1..n.png
const imagesNumerotees = (dossier, nombre) =>
    Array.from({ length: nombre }, (_, i) => chargerImage(`./assets/monstres/${dossier}/marche${i + 1}.png`));

const TYPES_ZOMBIE = {
    normal: {
        config: CONFIG.zombie,
        images: imagesNumerotees('zombie', 6)
    },
    tank: {
        config: CONFIG.tank,
        images: imagesNumerotees('tank', 12),
        mort: { style: 'dos', particules: 18 }   // projeté en arrière
    },
    // Elle se téléporte (config.delaiTeleport : voir gerer_teleport)
    magicalgirl: {
        config: CONFIG.magicalgirl,
        images: imagesNumerotees('magicalgirl', 12),
        mort: { style: 'paillettes' }
    }
};

// Effets propres à certains ennemis (soins, éclaboussures…), ajoutés par leur fichier
const EXTENSIONS = [];
const SANS_COMPORTEMENT = Object.freeze({});   // (un seul objet vide : rien à créer à chaque appel)
const comportement = z => TYPES_ZOMBIE[z.type].comportement || SANS_COMPORTEMENT;
// Images de l'animation en cours (certains ennemis en ont plusieurs séries)
const images_zombie = z => (comportement(z).images ? comportement(z).images(z) : TYPES_ZOMBIE[z.type].images);

let zombies = [];
let effets = [];        // étincelles de téléportation
let difficulte = 'normal';
const chronos = {};     // temps écoulé depuis la dernière apparition, par type

function reset_zombies(mode) {
    zombies = [];
    effets = [];
    cadavres = [];
    eclats = [];
    reset_boss();
    for (const e of EXTENSIONS) e.reset();
    difficulte = mode;
    for (const type in TYPES_ZOMBIE) chronos[type] = 0;
}

/* ---------- Collisions ---------- */
function collision(a, b) {
    return a.x < b.x + b.largeur && a.x + a.largeur > b.x &&
           a.y < b.y + b.hauteur && a.y + a.hauteur > b.y;
}

function hitbox(x, y, taille) {
    const r = CONFIG.reductionHitbox * Math.min(1, taille / 64);   // les petits (larves) gardent une hitbox utile
    return { x: x + r, y: y + r, largeur: taille - 2 * r, hauteur: taille - 2 * r };
}

// Un monstre de forme particulière (le Rampant, au ras du sol) peut avoir sa propre hitbox ;
// sous terre (le Mineur), il n'en a plus : rien ne peut le toucher, et il ne touche personne
const sous_terre = z => Boolean(comportement(z).sousTerre && comportement(z).sousTerre(z));
const HORS_ATTEINTE = { x: -1e6, y: -1e6, largeur: 0, hauteur: 0 };
// Le corps : ce qui touche le joueur, et ce que souffle une explosion
const hitbox_corps = z => (sous_terre(z) ? HORS_ATTEINTE : comportement(z).hitbox ? comportement(z).hitbox(z) : hitbox(z.x, z.y, z.taille));

// Pour les tirs, la hitbox va du haut du crâne jusqu'aux pieds, mesurés sur les sprites (fractions de
// leur hauteur). Ceux qui ne sont pas dans la liste remplissent toute leur image.
const SILHOUETTES = {
    joggeur: [0.08, 1], emeute: [0.05, 1], pondeuse: [0.14, 1], infirmier: [0.08, 0.98], boxeur: [0.06, 0.94],
    larve: [0.19, 0.9], chien: [0.19, 0.94], rampant: [0.46, 0.98], tombe: [0.16, 1],
    fossoyeur: [0.03, 0.97], ferrailleur: [0.09, 0.98], candidat: [0.07, 0.97]
};
const DEBOUT = [0, 1];
function hitbox_zombie(z) {
    const h = hitbox_corps(z);
    if (h === HORS_ATTEINTE) return h;
    const [tete, pieds] = SILHOUETTES[z.type] || DEBOUT;
    return { x: h.x, y: z.y + z.taille * tete, largeur: h.largeur, hauteur: z.taille * (pieds - tete) };
}

// Zombie touché le plus proche du joueur (le plus à gauche ; le plus à droite pour un tir qui revient)
function trouver_cible(zone, revient = false) {
    let cible = null;
    for (const z of zombies) {
        if (collision(zone, hitbox_zombie(z)) && (!cible || (revient ? z.x > cible.x : z.x < cible.x))) cible = z;
    }
    return cible;
}

/* ---------- Apparition ---------- */
const parMode = valeur => (typeof valeur === 'object' ? valeur[difficulte] : valeur);

function y_aleatoire(hauteurCanvas) {
    const yMin = CONFIG.margeHaut;
    const yMax = hauteurCanvas - CONFIG.margeBas;
    return yMin + Math.random() * (yMax - yMin);
}

// Le type d'un monstre qui arrive de lui-même : une seule espèce, si la console de triche l'a demandé
const espece_voulue = type => TRICHES.seul || type;

function creer_zombie(type, largeurCanvas, hauteurCanvas) {
    const cfg = TYPES_ZOMBIE[type].config;
    const z = {
        type,
        x: largeurCanvas,
        y: y_aleatoire(hauteurCanvas),
        taille: cfg.taille,
        vitesse: parMode(cfg.vitesseMin) + Math.random() * cfg.vitesseAleatoire,
        pv: cfg.pv || 1,
        pvMax: cfg.pv || 1,
        tempsImage: 0,
        etape: 0
    };
    if (cfg.delaiTeleport) z.teleport = { chrono: cfg.delaiTeleport, annonce: false, y: z.y };
    if (!est_boss(type) && facteur_taille() !== 1) changer_taille(z, facteur_taille());
    if (comportement(z).creer) comportement(z).creer(z);
    zombies.push(z);
    return z;
}

// De combien les monstres sont plus grands ou plus petits que d'habitude : la console de triche, et les règles
// bizarres (z : celui-là, qui peut gonfler ou sortir d'un autre ; sans z, un nouveau). Jamais les boss
function facteur_taille(z) {
    let k = TRICHES.taille * (bizarre('geants') ? 1.6 : bizarre('minuscules') ? 0.55 : 1);
    if (z && z.popcorn) k *= 0.55;
    if (z && bizarre('levure')) k = Math.max(k, Math.min(2.4, k * (1 + (z.levain || 0) / 15)));   // levain : depuis combien de temps il gonfle
    return Math.max(0.3, k);
}
// Les pieds sur la même ligne
function changer_taille(z, facteur) {
    const taille = TYPES_ZOMBIE[z.type].config.taille * facteur;
    z.y += z.taille - taille;
    z.taille = taille;
}

function intervalle_apparition(type, tempsJeu) {
    const cfg = TYPES_ZOMBIE[type].config;
    if (type !== 'normal') return parMode(cfg.intervalle);
    return Math.max(parMode(cfg.intervalleMin), cfg.intervalleDepart - tempsJeu * cfg.accelerationParSeconde) / (du_mode('renfort') || 1);
}

/* Un ennemi spécial remplace un zombie normal (le prochain normal est repoussé
   d'autant) et leur nombre à l'écran est plafonné : quand le plafond est atteint,
   le suivant attend qu'une place se libère. Ceux qui n'apparaissent jamais seuls
   (larves, Rampant, chien du Promeneur : config.invoque) ne comptent pas. */
// Les tombes comptent tant que le Fossoyeur est là ; celles d'un Fossoyeur vaincu ne doivent pas bloquer les autres spéciaux
const est_special = z => {
    if (z === boss || z.type === 'normal') return false;
    if (z.type === 'tombe') return Boolean(boss);
    return !TYPES_ZOMBIE[z.type].config.invoque;
};

function gerer_apparitions(dt, largeurCanvas, hauteurCanvas, tempsJeu) {
    let speciaux = zombies.filter(est_special).length;
    const places = du_mode('places') || parMode(CONFIG.apparitions.maxSpeciaux);
    for (const type in TYPES_ZOMBIE) {
        if (type === 'boss') continue;   // le boss a sa propre logique
        const cfg = TYPES_ZOMBIE[type].config;
        if (cfg.invoque) continue;         // n'apparaît jamais seul (larves de la Pondeuse)
        if (cfg.modes && !cfg.modes.includes(difficulte)) continue;
        if (tempsJeu < (parMode(cfg.premiereApparition) || 0)) continue;

        chronos[type] += dt;
        if (chronos[type] >= intervalle_apparition(type, tempsJeu)) {
            const special = type !== 'normal';
            if (special && speciaux >= places) continue;   // il attend une place
            chronos[type] = 0;
            creer_zombie(espece_voulue(type), largeurCanvas, hauteurCanvas);
            if (special) {
                speciaux++;
                // il prend la place d'un zombie normal (ou d'une partie ; plus pour ceux qui viennent à plusieurs)
                chronos.normal -= parMode(cfg.remplacement ?? CONFIG.apparitions.remplacement) * intervalle_apparition('normal', tempsJeu);
            }
        }
    }
}

/* ---------- Téléportation (magical girl) ---------- */
function gerer_teleport(z, dt, hauteurCanvas) {
    const cfg = TYPES_ZOMBIE[z.type].config;
    const t = z.teleport;

    // Trop proche du joueur : elle arrête de se téléporter (sinon ce serait injuste)
    if (z.x < cfg.xMinTeleport * MONDE.echelleX) {
        t.annonce = false;
        return;
    }

    t.chrono -= dt;

    // Annonce : on choisit la destination et on affiche le cercle magique
    if (!t.annonce && t.chrono <= cfg.dureeAnnonce) {
        do { t.y = y_aleatoire(hauteurCanvas); } while (Math.abs(t.y - z.y) < cfg.distanceTeleportMin);
        t.annonce = true;
    }

    if (t.chrono <= 0) {
        ajouter_effet(z.x, z.y);
        z.y = t.y;
        ajouter_effet(z.x, z.y);
        t.annonce = false;
        t.chrono = cfg.delaiTeleport;
    }
}

function ajouter_effet(x, y) {
    effets.push({ x: x + 32, y: y + 32, age: 0 });
}

/* ---------- Dégâts ---------- */
function toucher_zombie(z, degats = 1, tir) {
    const index = zombies.indexOf(z);
    if (index < 0) return;   // déjà mort (sinon splice(-1) retirerait le dernier zombie de la liste)
    const comp = comportement(z);
    if (comp.degats) {
        degats = comp.degats(z, degats, tir);
        if (degats === null) return;   // tir sans effet sur lui
    }
    if (degats > 0 && bizarre('verre')) degats = Math.max(degats, z.pv);
    const { joueur: tireur } = auteur_du_tir(tir);
    if (z === boss) tireur.surBoss += Math.min(degats, z.pv);
    z.pv -= degats;
    if (z.pv > 0) {
        if (comp.blesse) comp.blesse(z);
        return;
    }
    zombies.splice(index, 1);
    // Le Pourri ne meurt pas vraiment : son buste continue en Rampant (config.devient). Les deux
    // ne comptent que pour une victime, à la mort du Rampant (jauge, missions, succès, bilan).
    const victime = !TYPES_ZOMBIE[z.type].config.devient;
    if (victime && etat.tues) etat.tues[z.type] = (etat.tues[z.type] || 0) + 1;   // bilan de fin de partie
    if (!(typeof comp.pasDeCadavre === 'function' ? comp.pasDeCadavre(z) : comp.pasDeCadavre)) ajouter_cadavre(z);
    if (comp.mort) comp.mort(z);
    const points = Math.round(TYPES_ZOMBIE[z.type].config.points * Nuit.bonus());   // la nuit rapporte plus
    if (!du_mode('marquer', z, tireur, points)) ajouter_score(points);
    if (!victime) { Son.effet('mort'); return; }
    tireur.victimes++;
    tireur.tues[z.type] = (tireur.tues[z.type] || 0) + 1;
    avec_joueur(tireur, pouvoir_zombie_tue);
    Son.effet('mort');
    if (z === boss) {
        fin_boss();
        secouer_ecran(4);
        Son.effet('bossMort');
    }
    if (typeof Succes !== 'undefined' && !etat.tuto) Succes.zombie_tue(z.type, tir);
    du_mode('tue', z);
}

/* ---------- Mise à jour ---------- */
/* Grognements : un de temps en temps, plus souvent quand ils sont nombreux
   (jamais plus d'un toutes les 1,5 s : la musique passe avant). */
let chronoGrognement = 2;
function grogner(dt) {
    chronoGrognement -= dt;
    if (chronoGrognement > 0 || !zombies.length) return;
    chronoGrognement = Math.max(1.5, (2.5 + Math.random() * 4) / Math.sqrt(zombies.length));
    const z = zombies[Math.floor(Math.random() * zombies.length)];
    if (!est_boss(z.type)) Son.effet(z.type === 'tank' ? 'grognementTank' : 'grognement');
}

// Qui fait venir les monstres : le mode Vagues, la mission de campagne, ou les apparitions classiques
function piloter_apparitions(dt, largeurCanvas, hauteurCanvas, tempsJeu) {
    // Entraînement : seuls les zombies placés par le sergent ; pendant un boss, seules ses invocations
    du_mode('maj', dt);   // les autres modes que le Classique et le Relais font venir leurs monstres eux-mêmes
    if (!etat.enCours) return;   // (la partie vient de finir : le temps du duel, un train…)
    if (comme_classique() && !boss && !etat.tuto) gerer_apparitions(dt, largeurCanvas, hauteurCanvas, tempsJeu);
    if (!etat.tuto) gerer_boss(dt, largeurCanvas, hauteurCanvas, tempsJeu);
}

// Un monstre avance d'une image. Renvoie false s'il doit disparaître (tombe ouverte…).
function maj_zombie(z, dt, hauteurCanvas) {
    const cfg = TYPES_ZOMBIE[z.type].config;
    const comp = comportement(z);
    // Première apparition de ce monstre : il entre au bestiaire
    if (!z.vu && !etat.tuto) {
        z.vu = true;
        if (typeof Bestiaire !== 'undefined') Bestiaire.rencontre(z.type);
        if (typeof Conseils !== 'undefined') Conseils.monstre(z.type);   // le sergent présente le nouveau venu
    }
    if (bizarre('levure') && !est_boss(z.type)) { z.levain = (z.levain || 0) + dt; changer_taille(z, facteur_taille(z)); }
    if (comp.maj) comp.maj(z, dt);
    if (z.retirer) return false;
    z.vitesseActuelle = comp.vitesse ? comp.vitesse(z) : z.vitesse;
    // même temps de traversée sur tout écran ; agrippé au camion (campagne.js), c'est le camion qui l'emmène
    if (!z.surCamion) z.x -= z.vitesseActuelle * MONDE.echelleX * dt;
    if (z.teleport) gerer_teleport(z, dt, hauteurCanvas);

    z.tempsImage += dt * (comp.rythme ? comp.rythme(z) : 1);
    if (z.tempsImage >= cfg.dureeImage) {
        z.tempsImage -= cfg.dureeImage;
        z.etape = (z.etape + 1) % images_zombie(z).length;
    }
    return true;
}

// Un monstre a atteint quelqu'un (touches : qui) ou est sorti de l'écran : ça coûte une vie
function zombie_passe(z, touches) {
    if (du_mode('finale')) return;   // la vague est finie : Brutus arrive
    if (du_mode('arrive', z, touches)) {   // au duel, des points
        if (z === boss) { fin_boss(); secouer_ecran(3); }
        return;
    }
    if (z !== boss) { perdre_vie(touches.length ? touches : joueurs); return; }
    // Le boss passe : grosse perte, mais la partie continue
    fin_boss();
    secouer_ecran(3);
    // (en campagne, c'est la mission qui échoue : campagne.js s'en charge)
    // (au relais, il n'emporte que celui qui joue : le suivant est intouchable un instant)
    if (etat.variante !== 'campagne') for (let k = 0; k < CONFIG.boss.degatsSiPasse; k++) perdre_vie();
}

function update_effets(dt) {
    for (const e of effets) e.age += dt;
    effets = effets.filter(e => e.age < 0.35);
}

function update_zombies(dt, largeurCanvas, hauteurCanvas, tempsJeu) {
    if (TRICHES.gel) { update_eclats(dt); update_cadavres(dt); return; }   // figés : seuls les corps finissent de tomber
    if (du_mode('fige')) {   // « Un, deux, trois, soleil » : les effets et la fumée, eux, finissent aussi
        update_effets(dt);
        for (const e of EXTENSIONS) if (e.memeFige) e.maj(dt);
        update_eclats(dt);
        update_cadavres(dt);
        return;
    }
    grogner(dt);
    piloter_apparitions(dt, largeurCanvas, hauteurCanvas, tempsJeu);
    update_crachats(dt);

    const zones = joueurs.map(zone_joueur);
    // À l'envers : on peut retirer un monstre sans sauter le suivant (les nouveaux arrivent en fin de liste)
    for (let i = zombies.length - 1; i >= 0; i--) {
        const z = zombies[i];
        // (il s'occupe du plus proche)
        if (!avec_joueur(viser(z.y + z.taille / 2), () => maj_zombie(z, dt, hauteurCanvas))) { zombies.splice(i, 1); continue; }
        const corps = hitbox_corps(z), touches = joueurs.filter((j, k) => collision(zones[k], corps));
        if (touches.length || z.x + z.taille < 0) {
            zombies.splice(i, 1);
            zombie_passe(z, touches);
        }
    }

    update_effets(dt);
    update_eclats(dt);
    for (const e of EXTENSIONS) e.maj(dt);
    update_cadavres(dt);
}

/* ---------- Dessin ---------- */
function dessiner_etoile(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.3, y - r * 0.3);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r * 0.3, y + r * 0.3);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.3, y + r * 0.3);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - r * 0.3, y - r * 0.3);
    ctx.closePath();
    ctx.fill();
}

// Cercle magique à l'endroit où la magical girl va apparaître
function dessiner_annonce(ctx, z) {
    const cfg = TYPES_ZOMBIE[z.type].config;
    const progression = 1 - Math.max(0, z.teleport.chrono) / cfg.dureeAnnonce; // 0 -> 1
    const cx = z.x + z.taille / 2;
    const cy = z.teleport.y + z.taille - 6;

    ctx.save();
    ctx.globalAlpha = 0.6 + 0.4 * progression;
    ctx.fillStyle = 'rgba(255, 110, 199, 0.35)';
    ctx.strokeStyle = '#ff6ec7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffe14d';
    for (let k = 0; k < 4; k++) {
        const angle = progression * Math.PI * 2 + k * Math.PI / 2;
        dessiner_etoile(ctx, cx + Math.cos(angle) * 30, cy + Math.sin(angle) * 9 - 6, 5);
    }
    ctx.restore();
}

function dessiner_effets(ctx) {
    ctx.save();
    ctx.fillStyle = '#ff9ad5';
    for (const e of effets) {
        const r = 6 + e.age * 80;
        ctx.globalAlpha = 1 - e.age / 0.35;
        for (let k = 0; k < 6; k++) {
            const angle = k * Math.PI / 3;
            dessiner_etoile(ctx, e.x + Math.cos(angle) * r, e.y + Math.sin(angle) * r, 4);
        }
    }
    ctx.restore();
}

/* Le monde recule de dx (la route de la centrale, quand on avance) : les zombies, et tout ce
   qui est posé par terre avec eux (corps tombés et leurs éclaboussures, jambes du Pourri,
   flaques de la Pondeuse, boucliers et étincelles, cartouches et fumée de l'Émeutier). Un corps n'est qu'un dessin : il recule
   avec la route, mais ne compte toujours pour rien (pas dans zombies : ni victime, ni passage, ni contact). */
function decaler_monde(dx) {
    const decaler = o => { o.x -= dx; };
    for (const z of zombies) if (!z.surCamion) decaler(z);
    for (const c of cadavres) { decaler(c); c.particules.forEach(decaler); c.poussiere.forEach(decaler); }
    for (const liste of [typeof jambesPourries !== 'undefined' && jambesPourries, typeof eclaboussures !== 'undefined' && eclaboussures, typeof eclats !== 'undefined' && eclats,
        typeof fumigenes !== 'undefined' && fumigenes, typeof fumees !== 'undefined' && fumees, typeof chapeaux !== 'undefined' && chapeaux, effets]) {
        if (liste) liste.forEach(decaler);
    }
}

// Dessiné retourné : le moonwalk de la console, ou un zombie que le Danseur fait danser (il se tourne en rythme).
// Pas le Candidat : le trait qui annonce son tir partirait du mauvais côté
const a_l_envers = z => z.type !== 'candidat' && (TRICHES.moonwalk || bizarre('moonwalk')) !== (z.danse > 0 && Math.floor(etat.temps * 3) % 2 === 1);
// Où tombe un point x de son dessin, s'il est retourné
const retourner = (z, x) => (a_l_envers(z) ? 2 * z.x + z.taille - x : x);

function draw_zombie(ctx, z) {
    if (z.teleport && z.teleport.annonce) dessiner_annonce(ctx, z);

    const comp = comportement(z);
    const retourne = a_l_envers(z);
    if (retourne) { ctx.save(); ctx.translate(2 * z.x + z.taille, 0); ctx.scale(-1, 1); }
    if (comp.dessiner) comp.dessiner(ctx, z);
    else { const imgs = images_zombie(z); ctx.drawImage(imgs[z.etape % imgs.length], z.x, z.y, z.taille, z.taille); }
    if (retourne) ctx.restore();

    // Barre de vie des zombies blessés (celle d'un boss est en haut de l'écran)
    if (z !== boss && z.pv < z.pvMax && !sous_terre(z)) {
        const largeur = z.taille - 16;
        ctx.fillStyle = '#400';
        ctx.fillRect(z.x + 8, z.y - 6, largeur, 4);
        ctx.fillStyle = '#f33';
        ctx.fillRect(z.x + 8, z.y - 6, largeur * z.pv / z.pvMax, 4);
    }
}

function draw_zombies(ctx) {
    draw_cadavres(ctx);
    draw_crachats(ctx);
    // (un train passe : ceux qui sont derrière lui sont dessinés avant, surprises.js ; il rend les autres)
    for (const z of du_mode('dessiner_derriere', ctx) || zombies) draw_zombie(ctx, z);
    dessiner_effets(ctx);
    draw_eclats(ctx);
    for (const e of EXTENSIONS) e.dessiner(ctx);
}
