/* =========================================================================
   JOUEUR : sprites, état, déplacement et animation
   ========================================================================= */
function chargerImage(src) {
    const img = new Image();
    img.src = src_lisible(src);
    return img;
}

// Images d'un perso ou d'une tenue : un dossier avec arret.png, tir.png, marche1..8.png
function charger_sprites(dossier) {
    return {
        arret: chargerImage(`./assets/${dossier}/arret.png`),
        tir: chargerImage(`./assets/${dossier}/tir.png`),
        marche: [1, 2, 3, 4, 5, 6, 7, 8].map(n => chargerImage(`./assets/${dossier}/marche${n}.png`))
    };
}

const SPRITES_PERSO = {};
for (const id in CONFIG.personnages) SPRITES_PERSO[id] = charger_sprites('persos/' + CONFIG.personnages[id].sprites);

const nouveau_joueur = () => ({
    x: CONFIG.joueur.x,
    y: 200,
    taille: CONFIG.joueur.taille,
    vitesse: CONFIG.joueur.vitesse.normal,
    perso: 'soldat',
    arme: CONFIG.armes.fusil,
    sprites: SPRITES_PERSO.soldat,

    tempsImage: 0,
    etapeMarche: 0,
    bouge: false,
    peutAvancer: false,  // une mission où l'on avance (la route de la centrale) : la touche Avancer sert
    avance: false,       // il avance en ce moment (posé par cette mission)

    rechargeTir: 0,      // temps restant avant de pouvoir retirer
    animTir: 0,          // temps restant d'affichage du sprite de tir
    gachetteRelachee: true,

    // Rien que pour les yeux : les tenues uniques (tenues_uniques.js)
    depuisTir: 99, depuisOnde: 99,   // secondes depuis son dernier tir, son dernier pouvoir (la chèvre du Vétéran sursaute)
    foreuse: 0,                      // les anglaises de Teto tournent encore, en secondes
    energie: 0, force: 0,            // les lignes du Prototype s'emballent pendant la Rafale (force : de 0 à 1)
    elan: 0,                         // quand il glisse (ivresse.js, savonnette)

    // État des commandes (clavier et manette écrivent au même endroit)
    // avancer : les missions où l'on avance (chapitre 4), en même temps que monter ou descendre
    commandes: { haut: false, bas: false, tir: false, avancer: false },
    pouvoir: null,                   // sa jauge et ses effets (pouvoirs.js)

    // À deux : ce que chacun a abattu (à la fin), ses points au duel, ce qu'il a infligé au boss du moment, son répit
    victimes: 0, tues: {}, points: 0, surBoss: 0, repit: 0
});

/* Ceux qui jouent : un seul, sauf à deux (duo.js). joueur, commandes et pouvoir sont toujours ceux
   du même : le premier, ou celui dont on s'occupe le temps d'avec_joueur(). */
let joueur = nouveau_joueur(), { commandes } = joueur;
const joueurs = [joueur];
function incarner(j) { joueur = j; ({ commandes, pouvoir } = j); }
function avec_joueur(j, fn) {
    if (j === joueur) return fn(j);
    const avant = joueur;
    incarner(j);
    try { return fn(j); } finally { incarner(avant); }
}
const chacun = fn => { for (const j of joueurs) avec_joueur(j, fn); };
const zone_joueur = j => hitbox(j.x, j.y, j.taille);
// Celui que vise un monstre : le plus proche de cette hauteur
const viser = cy => joueurs.reduce((proche, j) => (Math.abs(j.y + j.taille / 2 - cy) < Math.abs(proche.y + proche.taille / 2 - cy) ? j : proche));

function reset_joueur(mode, perso) {
    joueur.perso = perso;
    joueur.arme = CONFIG.armes[CONFIG.personnages[perso].arme];
    joueur.sprites = Loot.sprites(perso);   // tenue équipée (lootbox) ou sprites de base
    oublier_gestes();
    joueur.y = 200;
    // Vitesse de base du mode, multipliée par celle du personnage (le Soldat est le plus mobile)
    joueur.vitesse = CONFIG.joueur.vitesse[mode] * (CONFIG.personnages[perso].vitesse || 1);
    joueur.multCadence = 1;
    joueur.critique = 0;   // Vagues : chance qu'un projectile fasse un dégât de plus
    joueur.incendiaire = false;   // Vagues : munitions incendiaires, un dégât de plus pendant une vague
    joueur.gachetteRelachee = true;
    relacher_commandes();
}

// Un autre prend sa place en pleine partie (relais.js, triche.js) : son arme, sa tenue, son pouvoir, sa vitesse
function remplacer_joueur(id) {
    const vitesse = p => CONFIG.personnages[p].vitesse || 1;
    joueur.vitesse *= vitesse(id) / vitesse(etat.perso);
    joueur.arme = CONFIG.armes[CONFIG.personnages[id].arme];
    joueur.sprites = Loot.sprites(id);
    joueur.perso = etat.perso = id;
    joueur.etapeMarche = 0;
    Object.assign(pouvoir, { id: CONFIG.personnages[id].pouvoir, rafale: 0 });
}

// Rien ne reste des gestes d'avant : ceux de la dernière partie (dont le flash rouge du coup qui a tué),
// ou, au relais, ceux du perso qui vient de tomber
function oublier_gestes() {
    Object.assign(joueur, { tempsImage: 0, etapeMarche: 0, rechargeTir: 0, animTir: 0, touche: 0, depuisTir: 99, depuisOnde: 99, foreuse: 0, energie: 0, force: 0, elan: 0 });
}

function relacher_commandes() {
    for (const { commandes: c } of joueurs) {
        c.haut = c.bas = c.tir = c.tirAuto = c.avancer = false;
        c.axe = 0;
    }
}

function update_joueur(dt, hauteurCanvas) {
    // Déplacement : stick de la manette (analogique, -1 à 1) s'il est utilisé, sinon le clavier
    // (haut + bas en même temps = immobile)
    const voulue = (commandes.axe || ((commandes.bas ? 1 : 0) - (commandes.haut ? 1 : 0))) * (TRICHES.inverse || bizarre('inverse') ? -1 : 1);
    const direction = bizarre('savonnette') ? Bizarreries.glisser(voulue, dt) : Ivresse.direction(voulue, dt);
    joueur.bouge = direction !== 0 || joueur.avance;
    joueur.y += direction * joueur.vitesse * dt;
    joueur.y = Math.max(CONFIG.margeHaut, Math.min(hauteurCanvas - CONFIG.margeBas, joueur.y));

    // Tir : un tir par appui au clavier, limité par la cadence.
    // Le bouton de tir de la manette maintenu (tirAuto) tire en continu à la cadence de l'arme.
    joueur.rechargeTir = Math.max(0, joueur.rechargeTir - dt);
    joueur.animTir = Math.max(0, joueur.animTir - dt);

    if (!commandes.tir || commandes.tirAuto) joueur.gachetteRelachee = true;
    if (commandes.tir && joueur.gachetteRelachee && joueur.rechargeTir === 0) {
        joueur.gachetteRelachee = false;
        joueur.rechargeTir = joueur.arme.delai * joueur.multCadence;   // Vagues : tir plus rapide
        tirer(joueur);
    }

    // Animation de marche
    if (joueur.bouge) {
        joueur.tempsImage += dt;
        if (joueur.tempsImage >= CONFIG.joueur.dureeImageMarche) {
            joueur.tempsImage -= CONFIG.joueur.dureeImageMarche;
            joueur.etapeMarche = (joueur.etapeMarche + 1) % joueur.sprites.marche.length;
        }
    } else {
        joueur.tempsImage = 0;
    }
    joueur.touche = Math.max(0, joueur.touche - dt);
    animer_tenue(dt);
}

// Ce que retiennent les tenues uniques, d'une image à l'autre
function animer_tenue(dt) {
    joueur.foreuse = Math.max(0, joueur.foreuse - dt);
    joueur.depuisTir += dt;
    const avant = joueur.depuisOnde;
    joueur.depuisOnde += dt;
    if (avant < TenuesUniques.BELE && joueur.depuisOnde >= TenuesUniques.BELE && tenue_unique() === 'veteran') Son.effet('chevre');
    joueur.force = Math.max(0, Math.min(1, joueur.force + (pouvoir.rafale > 0 ? 6 : -1.5) * dt));
    joueur.energie += dt * (0.8 + 2.4 * joueur.force);
}
// Celle que porte le joueur : 'prototype', 'veteran', 'teto', 'celeste', ou undefined
const tenue_unique = () => Loot.skin_equipe(joueur.perso)?.unique;

// Appelée quand le joueur perd une vie : il clignote en rouge et recule un peu
function joueur_touche(j = joueur) { j.touche = 0.5; }

/* ---------- Dessin animé du joueur ----------
   En plus des images (arrêt, tir, 8 de marche), le corps est animé en deux
   parties, buste et jambes, coupées à la hanche :
   - arrêt : il respire (le buste monte et descend d'un pixel)
   - marche : rien de plus, le balancement est déjà dans les images
   - tir : recul de l'arme et du buste
   - perte d'une vie : clignote en rouge et recule
   Ça marche pour tous les personnages et toutes les tenues. */
const HANCHE_JOUEUR = 0.62;      // hauteur de la hanche dans le sprite (fraction depuis le haut)
const FILTRE_TOUCHE = 'brightness(1.4) sepia(1) hue-rotate(-50deg) saturate(6)';

// Les jambes (fixes), puis le buste décalé verticalement
function dessiner_corps(ctx, img, x, y, t, busteY) {
    const nw = img.naturalWidth || img.width || 64, nh = img.naturalHeight || img.height || 64;
    ctx.drawImage(img, 0, nh * HANCHE_JOUEUR, nw, nh * (1 - HANCHE_JOUEUR), x, y + t * HANCHE_JOUEUR, t, t * (1 - HANCHE_JOUEUR));
    ctx.drawImage(img, 0, 0, nw, nh * HANCHE_JOUEUR, x, y + busteY, t, t * HANCHE_JOUEUR);
}

// Ceux qui répondent à lesquels(j), du plus loin au plus proche : celui du bas passe devant
function dessiner_joueurs(ctx, lesquels) {
    for (const j of joueurs.filter(lesquels).sort((a, b) => a.y - b.y)) avec_joueur(j, () => draw_joueur(ctx));
}
// La bulle de celui que rien ne peut toucher : il vient de prendre le relais (relais.js), ou un coup au duel (duo.js)
function dessiner_bulle_joueur(ctx, j) {
    const t = j.taille;
    ctx.save();
    ctx.fillStyle = ctx.strokeStyle = '#8fe0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(j.x + t / 2, j.y + t / 2, t * 0.62, t * 0.66, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.22 + 0.08 * Math.sin(etat.temps * 9);
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.stroke();
    ctx.restore();
}
function draw_joueur(ctx) {
    const temps = performance.now() / 1000, tire = joueur.animTir > 0, unique = tenue_unique(), fore = unique === 'teto' && joueur.foreuse > 0;
    let img = tire ? joueur.sprites.tir : joueur.bouge ? joueur.sprites.marche[joueur.etapeMarche] : joueur.sprites.arret;
    if (fore) img = TenuesUniques.teto_foreuse(img, tire, temps);
    else if (unique === 'teto' && !tire && !joueur.bouge) img = TenuesUniques.teto_repos(img, temps);

    let busteY = 0, dx = 0;
    if (tire) {
        // Recul : tout le corps part en arrière au moment du coup, puis revient
        const r = joueur.animTir / CONFIG.joueur.dureeAnimTir;
        if (unique !== 'veteran') dx = -2 * Math.max(0, r * 2 - 1);   // (lui a le sien, et sa chèvre avec)
        busteY = r > 0.6 ? 1 : 0;
    } else if (!joueur.bouge) busteY = Math.sin(temps * Math.PI * 1.2) > 0.2 ? 1 : 0;   // respiration
    if (joueur.touche > 0) dx -= 3 * (joueur.touche / 0.5);

    // Filtre : clignotement rouge quand il est touché, sinon le skin équipé
    const filtre = joueur.touche > 0 && Math.floor(joueur.touche * 16) % 2 === 0 ? FILTRE_TOUCHE : '';
    const x = joueur.x + dx, y = joueur.y;
    Loot.dessiner_debout(ctx, Loot.skin_equipe(joueur.perso), img, x, y, joueur.taille, busteY, temps,
        { filtre, energie: joueur.energie, force: joueur.force, pas: joueur.bouge ? joueur.etapeMarche : -1, tir: joueur.depuisTir, onde: joueur.depuisOnde });
    if (fore) TenuesUniques.teto_etincelles(ctx, x, y + busteY, temps);
}

/* =========================================================================
   CLAVIER (la souris : main.js)
   ========================================================================= */
// Les touches sont réglables (options.js) : Touches.action(code) dit à quoi sert une touche
function gerer_touche(e, appui) {
    const action = Touches.action(e.code);
    if (!partie_en_cours() || !action || action === 'pause') return;
    e.preventDefault();   // ni défilement de la page, ni bouton qui a le focus
    if (!e.repeat || action in commandes) commander(action, appui);
}
// Ce que fait une action, au clavier comme à la souris
function commander(action, appui) {
    if (action in commandes) commandes[action] = appui;   // haut, bas, tir, avancer
    else if (appui && action === 'vie') acheter_vie();
    else if (appui && action === 'pouvoir') activer_pouvoir();
}

document.addEventListener('keydown', e => gerer_touche(e, true));
document.addEventListener('keyup', e => gerer_touche(e, false));

// Si la fenêtre perd le focus, on relâche tout (sinon le joueur continue de bouger)
window.addEventListener('blur', relacher_commandes);
