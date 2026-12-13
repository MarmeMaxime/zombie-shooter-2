/* =========================================================================
   BOSS « LE CANDIDAT » (chapitre 4, mission 5 : « Second tour » ; et à tour de rôle
   avec les autres boss en Classique et en Vagues, boss.js)
   Il a perdu les élections, coupé le courant et armé la foule pour se rattraper ;
   la soirée a mal tourné, et il fait toujours campagne. Il s'installe au milieu
   de la salle, suit la ligne du joueur, et enchaîne :
   - le bouchon : il pointe sa bouteille (un trait montre où), et le bouchon part ;
   - la promesse : micro à la bouche, sa sono repasse un bout de discours. Si on le
     touche assez pendant qu'il parle, le micro tombe : le voilà sans voix, et il
     prend double. Sinon la salle l'acclame : tout le monde accélère un moment ;
   - le bain de foule : des fumigènes, il disparaît dedans et ressort plus loin,
     avec des Émeutiers ;
   - la panne : il coupe la lumière (la salle : chapitre4/gala.js). Seulement dans la
     mission : ailleurs, pas de courant à couper, ni de boîtier pour le rallumer ;
   - ses réserves : quand il ne lui reste que 20 % de vie, des fumigènes tombent partout,
     jusque là où marche le joueur, tant qu'il est debout.
   Hors de sa mission, il amène aussi son public : des zombies arrivent tout au long du
   combat, et ce sont eux que ses promesses font courir.
   Colère : s'il est encore debout au bout d'un moment, il descend vers le joueur.
   Ce qu'on entend (la sono, Lassie) est dit par la règle de la mission.
   Réglages : CONFIG.candidat ; sprites : assets/monstres/candidat/.
   ========================================================================= */
let bouchons = [];   // les bouchons de champagne en vol : { x, y, age }

const BOUTEILLE = { x: 18, y: 56 };   // le goulot, quand il vise (pixels du sprite de 128)

// Ce que la mission en fait (la sono, la panne) ; rien hors de la campagne
const salle_gala = () => (etat.variante === 'campagne' && typeof REGLES_MISSION !== 'undefined' && REGLES_MISSION.gala.active() ? REGLES_MISSION.gala : null);
const dire_gala = cle => { const s = salle_gala(); if (s) s.evenement(cle); };

const ACTES_CANDIDAT = ['promesse', 'foule', 'panne'];

// Où il s'installe : au fond de la salle dans sa mission ; ailleurs, à portée du fusil à pompe
const arret_candidat = () => MONDE.largeur * (salle_gala() ? CONFIG.candidat.xArretGala : CONFIG.candidat.xArret);

TYPES_ZOMBIE.candidat = {
    config: CONFIG.candidat,
    images: SPRITES_CANDIDAT.marche,
    estBoss: true,
    mort: { style: 'colosse', couleurs: ['#2f5fc0', '#f6f4ec', '#d03038', '#ffe060'], particules: 60 },
    comportement: {
        // acte : ce qu'il fait ({ nom, reste }) ; null : il marche, ou il suit la ligne du joueur
        creer(z) {
            const cfg = CONFIG.candidat;
            z.tribun = { acte: null, suivant: 0, repos: parMode(cfg.repos) * 0.7, bouchon: parMode(cfg.bouchon.delai), recu: 0, age: 0, public: 1.5, enfume: 0 };
        },

        degats(z, degats) {
            const c = z.tribun, acte = c.acte && c.acte.nom;
            if (acte === 'coupe') return degats * 2;
            if (acte === 'promesse' && (c.recu += degats) >= parMode(CONFIG.candidat.promesse.couper)) {
                c.acte = { nom: 'coupe', reste: CONFIG.candidat.promesse.sansVoix };
                z.etape = 0;
                Son.effet('megaphone');   // le larsen du micro qui tombe
                Succes.compter('promessesCoupees');
                dire_gala('coupe');
            }
            return degats;
        },

        // Dans sa fumée, il n'est plus là : les tirs passent
        sousTerre: z => Boolean(z.tribun.acte && z.tribun.acte.nom === 'absent'),

        maj(z, dt) {
            const cfg = CONFIG.candidat, c = z.tribun;
            c.age += dt;
            maj_nom_candidat(z);
            if (!salle_gala() && (c.public -= dt) <= 0) { c.public = parMode(cfg.public.delai); faire_venir_public(parMode(cfg.public.groupe)); }
            if (z.pv <= z.pvMax * cfg.enfume.seuil && (c.enfume -= dt) <= 0) { c.enfume = cfg.enfume.delai; enfumer_terrain(); }
            if (c.acte) {
                if ((c.acte.reste -= dt) <= 0) finir_acte(z);
                return;
            }
            // Il suit la ligne du joueur : c'est là qu'il pointera sa bouteille
            const cible = Math.max(-10, Math.min(MONDE.hauteur - z.taille + 10, joueur.y + joueur.taille / 2 - BOUTEILLE.y));
            z.y += Math.sign(cible - z.y) * Math.min(Math.abs(cible - z.y), parMode(cfg.suivi) * dt);
            if (z.x > arret_candidat() + 30) return;   // (pas encore au milieu de la salle)
            c.repos -= dt;
            c.bouchon -= dt;
            if (c.repos <= 0) commencer_acte(z);
            else if (c.bouchon <= 0) { c.acte = { nom: 'vise', reste: parMode(cfg.bouchon.annonce) }; z.etape = 0; Son.effet('muselet'); }
        },

        vitesse(z) {
            const cfg = CONFIG.candidat;
            if (z.tribun.acte) return 0;
            if (z.tribun.age >= cfg.colere) return cfg.vitesseColere;
            return z.x > arret_candidat() ? z.vitesse : 0;
        },

        images(z) {
            const acte = z.tribun.acte && z.tribun.acte.nom, S = SPRITES_CANDIDAT;
            if (acte === 'promesse' || acte === 'panne') return S.discours;
            return acte === 'coupe' ? S.coupe : S.marche;
        },

        dessiner(ctx, z) {
            const c = z.tribun, acte = c.acte && c.acte.nom, S = SPRITES_CANDIDAT, t = performance.now() / 1000;
            if (acte === 'absent') return;
            const x = Math.round(z.x), y = Math.round(z.y);
            ctx.save();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath(); ctx.ellipse(x + 66, y + 121, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
            if (acte === 'vise') {
                // La bouteille pointée, et le trait doré de ce qui va partir
                const p = 1 - c.acte.reste / parMode(CONFIG.candidat.bouchon.annonce);
                ctx.fillStyle = '#ffd860';
                ctx.globalAlpha = 0.25 + 0.5 * p;
                for (let k = x + BOUTEILLE.x - 8; k > 0; k -= 14) ctx.fillRect(k - Math.round(t * 60) % 14, y + BOUTEILLE.y, 7, 2);
                ctx.globalAlpha = 1;
                ctx.drawImage(S.bouchon[0], x + (p > 0.6 ? Math.round(Math.sin(t * 70)) : 0), y, z.taille, z.taille);
            } else if (acte === 'tire') ctx.drawImage(S.bouchon[1], x + 2, y, z.taille, z.taille);
            else { const imgs = this.images(z); ctx.drawImage(imgs[z.etape % imgs.length], x, y, z.taille, z.taille); }
            if (acte === 'promesse') {
                // Sa voix (des ondes), et, au-dessus de lui, ce qu'il reste avant les applaudissements
                ctx.strokeStyle = '#ffe890'; ctx.lineWidth = 2;
                for (let k = 0; k < 3; k++) { const r = ((t * 40 + k * 16) % 48) + 8; ctx.globalAlpha = 0.8 * (1 - r / 58); ctx.beginPath(); ctx.arc(x + 38, y + 36, r, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke(); }
                ctx.globalAlpha = 1;
                const n = parMode(CONFIG.candidat.promesse.couper), part = 1 - c.acte.reste / CONFIG.candidat.promesse.duree;
                ctx.fillStyle = '#141418'; ctx.fillRect(x + 34, y - 8, 64, 8);
                ctx.fillStyle = '#ffd860'; ctx.fillRect(x + 36, y - 6, Math.round(60 * part), 4);
                for (let k = 0; k < n; k++) { ctx.fillStyle = k < c.recu ? '#5ae6ff' : '#50545c'; ctx.fillRect(x + 36 + k * 10, y - 16, 7, 5); }   // les tirs qu'il faut pour le couper
            } else if (acte === 'coupe') {
                for (let k = 0; k < 4; k++) { const a = t * 4 + k * 1.57; ctx.fillStyle = k % 2 ? '#ffe860' : '#5ae6ff'; ctx.fillRect(Math.round(x + 60 + Math.cos(a) * 24), Math.round(y + 12 + Math.sin(a) * 6), 4, 4); }
            }
            if (c.age >= CONFIG.candidat.colere && !acte) { ctx.globalAlpha = 0.18 + 0.1 * Math.sin(t * 8); ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.ellipse(x + 62, y + 66, 44, 62, 0, 0, Math.PI * 2); ctx.fill(); }
            ctx.restore();
        }
    }
};

// Le nom dans la barre du boss : quand il est sans voix, c'est là qu'il faut taper
function maj_nom_candidat(z) {
    if (z !== boss) return;
    const texte = CONFIG.candidat.nom + (z.tribun.acte && z.tribun.acte.nom === 'coupe' ? ' · ' + T('SANS VOIX !') : '');
    if (ui_boss.nom.textContent !== texte) ui_boss.nom.textContent = texte;
}

// Son public (hors de sa mission) : des zombies de toutes sortes, par le bord de l'écran
function faire_venir_public(n) {
    const cfg = CONFIG.candidat.public, venus = [];
    for (let k = 0; k < n && zombies.length <= parMode(cfg.max); k++) venus.push(creer_zombie(cfg.especes[Math.floor(Math.random() * cfg.especes.length)], MONDE.largeur, MONDE.hauteur));
    return venus;
}

// Ses dernières réserves : des cartouches tombent d'en haut, sur toute la hauteur où marche
// le joueur, puis un peu partout devant lui (en quinconce)
function enfumer_terrain() {
    const lacher = (x, sol) => fumigenes.push({
        x: x + (Math.random() - 0.5) * 24, y: -10 - Math.random() * 90, vx: (Math.random() - 0.5) * 30, vy: 0,
        sol: sol + (Math.random() - 0.5) * 16, age: 0, rotation: Math.random() * 6, vr: (Math.random() - 0.5) * 18, souffle: 0,
        cadence: CONFIG.candidat.enfume.cadence    // (elles sont nombreuses : chacune fume moins)
    });
    for (let k = 0; k < 5; k++) lacher(joueur.x + joueur.taille / 2, 75 + k * 75);
    const colonnes = Math.round(MONDE.largeur / 200);   // (plus l'écran est large, plus il en faut)
    for (let col = 0; col < colonnes; col++) for (let k = 0; k < 3; k++) lacher(MONDE.largeur * (0.3 + col * 0.6 / (colonnes - 1)), 100 + k * 110 + (col % 2) * 50);
    Son.effet('pschitt');
    Son.effet('fumigene');
    dire_gala('enfume');
}

function commencer_acte(z) {
    const cfg = CONFIG.candidat, c = z.tribun, s = salle_gala();
    const actes = s ? ACTES_CANDIDAT : ACTES_CANDIDAT.filter(a => a !== 'panne');
    let nom = actes[c.suivant++ % actes.length];
    if (nom === 'panne' && !s.peut_couper()) nom = 'foule';   // (il fait déjà noir)
    z.etape = 0;
    c.recu = 0;
    if (nom === 'foule') {
        lacher_fumigenes(z.x + 60, z.y + 60, z.y + z.taille - 16, cfg.foule.fumigenes);
        c.acte = { nom: 'disparait', reste: cfg.foule.entree };
    } else c.acte = { nom, reste: nom === 'promesse' ? cfg.promesse.duree : cfg.panne.geste };
    if (nom === 'promesse') Son.effet('megaphone');
    dire_gala(nom);
}

function finir_acte(z) {
    const cfg = CONFIG.candidat, c = z.tribun, nom = c.acte.nom;
    c.acte = null;
    z.etape = 0;
    if (nom === 'vise') {
        bouchons.push({ x: z.x + BOUTEILLE.x, y: z.y + BOUTEILLE.y, age: 0 });
        Son.effet('bouchon');
        c.acte = { nom: 'tire', reste: 0.35 };
        c.bouchon = parMode(cfg.bouchon.delai);
        return;
    }
    if (nom === 'tire') return;
    if (nom === 'disparait') { c.acte = { nom: 'absent', reste: cfg.foule.absence }; return; }
    c.repos = parMode(cfg.repos);
    c.bouchon = Math.max(c.bouchon, 1);
    if (nom === 'promesse') {
        // On l'a laissé finir : la salle est debout
        if (!salle_gala()) faire_venir_public(parMode(cfg.public.promesse));
        for (const x of zombies) if (x !== z) x.acclame = cfg.promesse.acclame;
        for (let k = 0; k < parMode(cfg.promesse.invites); k++) creer_zombie('normal', MONDE.largeur, MONDE.hauteur).acclame = cfg.promesse.acclame;
        Son.effet('foule');
        dire_gala('acclame');
    } else if (nom === 'panne') salle_gala() && salle_gala().couper();
    else if (nom === 'absent') {
        // Il ressort ailleurs, bien entouré
        let y;
        do { y = -10 + Math.random() * (MONDE.hauteur - z.taille + 20); } while (Math.abs(y - z.y) < 70);
        z.y = y;
        if (!salle_gala()) faire_venir_public(parMode(cfg.public.foule));
        lacher_fumigenes(z.x + 60, y + 70, y + z.taille - 16, 1);
        for (let k = 0; k < parMode(cfg.foule.emeutiers); k++) {
            const e = creer_zombie('emeutier', MONDE.largeur, MONDE.hauteur);
            e.x = z.x + 40;
            e.y = Math.max(CONFIG.margeHaut, Math.min(MONDE.hauteur - CONFIG.margeBas, y + 32 + (k % 2 ? 62 : -62)));
        }
    }
}

EXTENSIONS.push({
    reset() { bouchons = []; },
    maj(dt) {
        const cfg = CONFIG.candidat;
        // Ceux qui l'acclament pressent le pas
        for (const z of zombies) if (z.acclame > 0) { z.acclame -= dt; z.x -= (z.vitesseActuelle || 0) * (cfg.promesse.elan - 1) * MONDE.echelleX * dt; }
        if (!bouchons.length) return;
        if (!boss) { bouchons = []; return; }   // (il est tombé : son dernier bouchon aussi)
        const zone = hitbox(joueur.x, joueur.y, joueur.taille), v = parMode(cfg.bouchon.vitesse) * MONDE.echelleX;
        bouchons = bouchons.filter(b => {
            b.age += dt;
            b.x -= v * dt;
            if (collision(zone, { x: b.x - 6, y: b.y - 5, largeur: 14, hauteur: 10 })) { perdre_vie(); return false; }
            return b.x > -20;
        });
    },
    dessiner(ctx) {
        for (const z of zombies) if (z.acclame > 0 && !sous_terre(z)) {
            // Les bras au ciel : des confettis au-dessus de ceux qui courent
            for (let k = 0; k < 4; k++) { const p = (z.acclame * 1.6 + k * 0.25) % 1; ctx.fillStyle = ['#ffe060', '#e84a7a', '#5ac8e0', '#f4f0e0'][k]; ctx.fillRect(Math.round(z.x + z.taille * 0.35 + k * 6), Math.round(z.y - 2 - (1 - p) * 12), 3, 2); }
        }
        for (const b of bouchons) {
            const x = Math.round(b.x), y = Math.round(b.y);
            for (let k = 1; k < 7; k++) { ctx.fillStyle = `rgba(255, 250, 225, ${0.55 - k * 0.07})`; ctx.fillRect(x + 4 + k * 7, y - 2 + Math.round(Math.sin(b.age * 30 + k) * 3), 5, 3); }   // la mousse
            ctx.fillStyle = '#3a2410'; ctx.fillRect(x - 7, y - 5, 14, 10);
            ctx.fillStyle = '#c99a5e'; ctx.fillRect(x - 6, y - 4, 12, 8);
            ctx.fillStyle = '#e8c48c'; ctx.fillRect(x - 6, y - 4, 12, 2);
            ctx.fillStyle = '#e8b830'; ctx.fillRect(x - 6, y - 4, 3, 8);
        }
    }
});
