/* =========================================================================
   BOSS : apparition toutes les 3 minutes, à tour de rôle le Mastodonte, le Fossoyeur
   (fossoyeur.js), le Ferrailleur (ferrailleur.js) et le Candidat (candidat.js), barre de
   vie en haut de l'écran.
   LE MASTODONTE : crachats d'acide (deux de suite sous la moitié de sa vie), invocations.
   Réglages : CONFIG.boss ; sprite : assets/monstres/mastodonte/ ; il fait partie de la liste
   « zombies » (zombie.js) pour les tirs et les collisions.
   ========================================================================= */
// Sprite (assets/monstres/mastodonte/) : 8 images de marche + 8 de charge (gueule ouverte)
TYPES_ZOMBIE.boss = {
    config: CONFIG.boss,
    images: SPRITES_BOSS.marche,
    estBoss: true,
    mort: { style: 'colosse' },
    comportement: {
        // Avant de cracher : gueule ouverte, pustules allumées, il gonfle et tremble
        dessiner(ctx, z) {
            const charge = z.charge;
            const gonfle = charge ? 1 + 0.05 * Math.sin(performance.now() / 40) : 1;
            const t = z.taille * gonfle;
            const img = (charge ? SPRITES_BOSS.charge : SPRITES_BOSS.marche)[z.etape];
            if (charge) {
                // halo d'acide autour de la gueule
                ctx.save();
                ctx.globalAlpha = 0.35 + 0.2 * Math.sin(performance.now() / 60);
                ctx.fillStyle = '#b8ff4a';
                ctx.beginPath();
                ctx.ellipse(z.x + z.taille * 0.14, z.y + z.taille * 0.45, 22, 16, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            ctx.drawImage(img, z.x - (t - z.taille) / 2, z.y - (t - z.taille), t, t);
        }
    }
};
// Sous la moitié de leur vie, le Mastodonte et le Fossoyeur frappent deux fois de suite
const frappe_double = (z, cfg) => z.pv <= z.pvMax * cfg.double.seuil;
const est_boss = type => Boolean(TYPES_ZOMBIE[type] && TYPES_ZOMBIE[type].estBoss);

// L'ordre d'arrivée en Classique et en Vagues (puis on recommence)
const TOUR_DES_BOSS = ['boss', 'fossoyeur', 'ferrailleur', 'candidat'];

let boss = null;
let prochainBoss = CONFIG.boss.intervalle;
let bossApparus = 0;
let dernierBoss = -9;   // quand le dernier est arrivé
// Un boss vient d'arriver, ou va le faire : pas d'autre annonce en même temps
const boss_arrive = () => etat.temps - dernierBoss < 5 || (!boss && prochainBoss - etat.temps < 5);
let crachats = [];
const ui_boss = { barre: document.getElementById('boss-barre'), vie: document.getElementById('boss-vie'), nom: document.getElementById('boss-nom') };

function reset_boss() {
    boss = null;
    prochainBoss = CONFIG.boss.intervalle;
    bossApparus = 0;
    dernierBoss = -9;
    crachats = [];
    ui_boss.barre.classList.add('hidden');
}

function faire_apparaitre_boss(largeurCanvas, hauteurCanvas, typeImpose = null) {
    // À tour de rôle (une mission de la campagne peut imposer le sien)
    const type = typeImpose || TOUR_DES_BOSS[bossApparus % TOUR_DES_BOSS.length];
    const cfg = TYPES_ZOMBIE[type].config;
    const pv = Math.min(cfg.pvMax, cfg.pvBase + cfg.pvParBoss * bossApparus) * (du_mode('renfort') || 1);   // chaque boss est plus résistant que le précédent
    bossApparus++;
    dernierBoss = etat.temps;
    for (const j of joueurs) j.surBoss = 0;
    boss = {
        type, x: largeurCanvas, y: (hauteurCanvas - cfg.taille) / 2, taille: cfg.taille,
        vitesse: cfg.vitesse || cfg.vitesseMin, pv, pvMax: pv, tempsImage: 0, etape: 0,
        chronoCrachat: cfg.delaiCrachat, chronoInvocation: cfg.delaiInvocation / 2, secondCrachat: 0, charge: false
    };
    ui_boss.nom.textContent = cfg.nom;   // déjà traduit (i18n.js) ; avant creer, qui peut le compléter (les plaques du Ferrailleur)
    if (comportement(boss).creer) comportement(boss).creer(boss);
    zombies.push(boss);
    ui_boss.barre.classList.remove('hidden');
    placer_barre_boss();
    Son.effet('bossArrive');
    secouer_ecran(2);
}

/* La barre du boss se place juste sous la barre d'infos, qui peut passer sur
   deux lignes (écran étroit, mission en cours…) : elle ne la chevauche jamais. */
function placer_barre_boss() {
    const info = document.getElementById('info'), parent = ui_boss.barre.offsetParent;
    if (!parent || !info.getBoundingClientRect || ui_boss.barre.classList.contains('hidden')) return;
    const zoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1;
    const bas = info.getBoundingClientRect().bottom - parent.getBoundingClientRect().top;
    ui_boss.barre.style.top = Math.round(bas / zoom + 4) + 'px';   // la barre du boss est agrandie par --ui
}
window.addEventListener('resize', placer_barre_boss);
// La barre d'infos change de taille (un chiffre de plus, une ligne de plus) : la barre du boss suit.
// (le navigateur prévient tout seul, sans qu'on remesure la page à chaque victime)
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { if (boss) placer_barre_boss(); }).observe(document.getElementById('info'));

function fin_boss() {
    boss = null;
    // Le Fossoyeur vaincu : sa terre encore en vol retombe sans effet (sinon une pelletée
    // coûtait une vie après sa mort). Ses tombes restent : elles s'ouvriront quand même.
    pelletees = [];
    crachats = [];     // l'acide du Mastodonte encore en vol
    ferrailles = [];   // pareil pour la ferraille qui roulait encore (ferrailleur.js)
    prochainBoss = etat.temps + CONFIG.boss.intervalle;
    ui_boss.barre.classList.add('hidden');
}

// Même tremblement que celui des lootbox (lootbox.js)
const secouer_ecran = niveau => EffetsLoot.trembler(niveau);

// Un crachat d'acide sur la ligne où se trouve le joueur
function cracher() {
    const j = viser(boss.y + boss.taille / 2);
    crachats.push({ x: boss.x + 10, y: j.y + j.taille / 2 - 8, taille: 16 });
    Son.effet('crachat');
}

function gerer_boss(dt, largeurCanvas, hauteurCanvas, tempsJeu) {
    if (!boss) {
        // Les autres modes que le Classique et le Relais font venir leurs boss eux-mêmes
        if (comme_classique() && tempsJeu >= prochainBoss) faire_apparaitre_boss(largeurCanvas, hauteurCanvas);
        return;
    }
    const cfg = CONFIG.boss;
    ui_boss.vie.style.width = `${(100 * boss.pv) / boss.pvMax}%`;
    if (boss.type !== 'boss') return;   // le Fossoyeur a son propre comportement (fossoyeur.js)

    // Crachat d'acide (annoncé : il rougit et gonfle), puis un second s'il est à moitié mort
    if (boss.secondCrachat > 0) {
        boss.secondCrachat -= dt;
        if (boss.secondCrachat <= 0) cracher();
    }
    boss.chronoCrachat -= dt;
    boss.charge = boss.chronoCrachat <= cfg.annonceCrachat || boss.secondCrachat > 0;
    if (boss.chronoCrachat <= 0) {
        boss.chronoCrachat = cfg.delaiCrachat;
        cracher();
        if (frappe_double(boss, cfg)) boss.secondCrachat = cfg.double.ecart;
    }

    // Invocation de deux zombies à ses côtés
    boss.chronoInvocation -= dt;
    if (boss.chronoInvocation <= 0) {
        boss.chronoInvocation = cfg.delaiInvocation;
        for (const decalage of [-40, boss.taille - 24]) {
            creer_zombie('normal', largeurCanvas, hauteurCanvas);
            const z = zombies[zombies.length - 1];
            z.x = boss.x + 30;
            z.y = Math.max(CONFIG.margeHaut, Math.min(hauteurCanvas - CONFIG.margeBas, boss.y + decalage));
        }
    }
}

function update_crachats(dt) {
    crachats = crachats.filter(c => {
        c.x -= CONFIG.boss.vitesseCrachat * MONDE.echelleX * dt;
        if (frapper(j => collision(zone_joueur(j), { x: c.x, y: c.y, largeur: c.taille, hauteur: c.taille }))) return false;
        return c.x + c.taille > 0;
    });
}

function draw_crachats(ctx) {
    for (const c of crachats) {
        ctx.fillStyle = '#7dff3a';
        ctx.strokeStyle = '#1f5a0a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(c.x + 8, c.y + 8, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(125, 255, 58, 0.4)';
        ctx.fillRect(c.x + 14, c.y + 5, 14, 6);   // traînée
    }
}
