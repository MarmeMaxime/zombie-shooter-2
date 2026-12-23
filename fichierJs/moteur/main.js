/* =========================================================================
   BOUCLE DE JEU, SCORE, VIES ET FIN DE PARTIE
   ========================================================================= */
const canvas = document.getElementById('jeu');

/* ---------- Le mode de jeu en cours ----------
   Chacun a son module : Classique (surprises.js), Vagues (vagues.js), Campagne (campagne.js),
   Boss à la chaîne (chaine_boss.js), Partie sur mesure (sur_mesure.js), Relais (relais.js), À deux (duo.js) et Boxe (boxe_a_deux.js).
   Le moteur demande au mode ce qui change chez lui (son décor, son miroir, sa fin de mission…)
   par du_mode('decor'), sans tester le mode lui-même : un mode qui n'a pas la fonction ne fait rien.
   (Ils sont chargés après ce fichier : on ne les lit qu'au moment de l'appel.) */
const MODES = { classique: () => Classique, vagues: () => Vagues, campagne: () => Campagne, chaine: () => ChaineBoss, mesure: () => SurMesure, relais: () => Relais, duo: () => Duo, duel: () => Duel, boxe: () => BoxeADeux };
// Les monstres, les boss et la nuit y viennent tout seuls (le Relais et le mode à deux ne changent que ceux qui jouent)
const comme_classique = () => ['classique', 'relais', 'duo', 'duel'].includes(etat.variante);
// Tenir longtemps à plusieurs n'est l'exploit de personne en particulier : seules les victimes comptent, à celui qui a tiré
const collectif = () => ['relais', 'duo', 'duel'].includes(etat.variante);
function du_mode(nom, ...args) {
    const module = MODES[etat.variante] && MODES[etat.variante]();
    return module && module[nom] ? module[nom](...args) : undefined;
}
// Rien que pour s'amuser : ni crânes, ni succès, ni défis, ni records
const sans_recompense = variante => variante === 'mesure' || variante === 'boxe';
// Le combat de boxe en cours (il remplace alors tout le reste) : celui de la campagne (boxe.js), ou le mode Boxe
const ring_en_cours = () => (typeof Boxe !== 'undefined' && Boxe.actif() ? Boxe : etat.variante === 'boxe' && BoxeADeux.actif() ? BoxeADeux : null);
const ctx = canvas.getContext('2d', { alpha: false });   // opaque (le décor couvre tout) : moins de travail pour l'affichage


/* ---------- Monde de jeu et plein écran ----------
   Le canvas couvre toute la page et est dessiné à la résolution réelle de
   l'écran (net, pas d'image étirée). Le monde garde une hauteur de référence
   de 400 unités ; sa largeur suit la forme de l'écran.
   echelleX = largeur du monde / 800 (largeur de référence) : les vitesses et
   portées horizontales sont multipliées par ce facteur, donc un zombie met le
   même temps à traverser l'écran quelle que soit sa taille. L'équilibrage
   (vérifié par simulation sur 800×400) reste valable. */
const REFERENCE = { largeur: 800, hauteur: 400, largeurMin: 600 };
const MONDE = { largeur: 800, hauteur: 400, echelleX: 1, echelle: 1, decalageY: 0 };

function redimensionner() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;   // canvas caché (menu) : on garde les dernières dimensions
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // Écran trop étroit (portrait) : bandes noires en haut et en bas plutôt qu'un monde écrasé
    MONDE.echelle = Math.min(canvas.height / REFERENCE.hauteur, canvas.width / REFERENCE.largeurMin);
    MONDE.largeur = canvas.width / MONDE.echelle;
    MONDE.decalageY = (canvas.height - REFERENCE.hauteur * MONDE.echelle) / 2;
    MONDE.echelleX = MONDE.largeur / REFERENCE.largeur;
    if (etat.enCours || !ui.gameOver.classList.contains('hidden')) dessiner();
}
// Échelle de l'interface (menus, HUD, boutons) : 1 pour un écran de 800×400
function maj_echelle_ui() {
    const ui = Math.max(0.8, Math.min(window.innerHeight / 400, window.innerWidth / 800, 2.6));
    document.documentElement.style.setProperty('--ui', ui.toFixed(3));
}
maj_echelle_ui();
window.addEventListener('resize', () => { maj_echelle_ui(); redimensionner(); });

function dessiner() {
    // Décor en pixel art : la zone de combat (combat_decor.js), ou le camp d'entraînement pendant le tutoriel
    // (une mission de la campagne peut avoir son propre décor : la ville, le métro…)
    // (et en mode Vagues, le décor change après chaque boss)
    const decorMission = TRICHES.decor ? TRICHES.decor() : du_mode('decor');
    const fond = decorMission || (etat.tuto && typeof decor_entrainement === 'function' ? decor_entrainement() : decor_combat());
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (MONDE.decalageY > 0) {
        // Écran plus haut que le monde : le décor remplit aussi les bandes, assombri
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(fond, 0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    // Mission « à l'ouest » : on dessine le monde en miroir (le jeu, lui, ne change pas)
    const miroir = du_mode('miroir');
    if (miroir) ctx.setTransform(-MONDE.echelle, 0, 0, MONDE.echelle, canvas.width, MONDE.decalageY);
    else ctx.setTransform(MONDE.echelle, 0, 0, MONDE.echelle, 0, MONDE.decalageY);

    ctx.imageSmoothingEnabled = false;    // tout est en pixel art : net, sans flou
    ctx.drawImage(fond, 0, 0, MONDE.largeur, MONDE.hauteur);
    const ring = ring_en_cours();
    if (ring) { ring.dessiner(ctx); return dessiner_effets_ecran(ctx); }   // le ring, la foule, les deux boxeurs
    du_mode('dessiner_sol', ctx);   // le camion à escorter…
    draw_zombies(ctx);
    draw_balles(ctx);
    chacun(() => draw_pouvoir(ctx));
    du_mode('dessiner_bulle', ctx);   // celui qui vient de prendre le relais
    dessiner_joueurs(ctx, j => !joueur_enfume(j) && !du_mode('joueur_derriere', j));   // (dans la fumée ou derrière un train, il est déjà dessiné, dessous : emeutier.js, surprises.js)
    du_mode('dessiner_nuit', ctx);   // une mission de nuit
    du_mode('dessiner_dessus', ctx);   // les charges en vol, les sous-titres…
    Nuit.dessiner(ctx);   // Classique et Vagues : la nuit qui tombe de temps en temps
    TenuesUniques.dessiner_pluie(ctx);   // l'Orage de la Renarde céleste : elles éclairent la nuit
    du_mode('dessiner_alerte', ctx);   // le train qui arrive : on doit la voir même de nuit
    du_mode('dessiner_devant', ctx);   // à deux, leurs numéros
    chacun(() => draw_flash_pouvoir(ctx));
    for (const calque of TRICHES.calques) calque(ctx);
    dessiner_effets_ecran(ctx);
}
// Le café bizarre (ou la console) : par-dessus tout le reste
function dessiner_effets_ecran(ctx) {
    Disco.dessiner(ctx, MONDE.largeur, MONDE.hauteur);
    Ivresse.dessiner(ctx);
}

const ui = {
    score: document.getElementById('score'),
    vies: document.getElementById('hud-vies'),
    temps: document.getElementById('temps'),
    prixVie: document.getElementById('prix-vie'),
    achatVie: document.getElementById('hud-prix-vie'),
    milieu: document.getElementById('hud-milieu'),
    gameOver: document.getElementById('game-over-overlay'),
    scoreFinal: document.getElementById('final-score'),
    tempsFinal: document.getElementById('final-time'),
    cranesGagnes: document.getElementById('final-cranes')
};

const etat = {
    enCours: false,
    mode: 'normal',
    sousCafe: false,     // le café bizarre (cafe_bizarre.js) : les règles du hardcore, et l'écran qui danse
    perso: 'soldat',
    score: 0,
    vies: CONFIG.viesDepart,
    temps: 0,            // secondes écoulées (calculé avec le delta time, pas setInterval)
    prixVie: CONFIG.prixVieDepart
};

// Les triches qui durent (la console cachée : triche.js), d'une partie à l'autre jusqu'à la fermeture du jeu
const TRICHES = {
    invincible: false,
    pouvoir: false,    // toujours prêt
    gel: false,        // les monstres ne bougent plus
    vitesse: 1,        // du jeu
    taille: 1,         // des monstres
    seul: null,        // la seule espèce qui vient
    // Sans effet sur la difficulté (ou alors, plus dur) : la partie compte quand même
    decor: null,       // une fonction qui rend le décor à montrer
    camp: null,        // l'étape du camp à montrer
    rarete: null,      // le rang de la prochaine caisse
    inverse: false,    // haut et bas échangés
    moonwalk: false,   // les monstres marchent à reculons
    calques: []        // ce qu'on dessine par-dessus la partie : des fonctions (ctx)
};
const triches_actives = () => TRICHES.invincible || TRICHES.pouvoir || TRICHES.gel || TRICHES.vitesse !== 1 || TRICHES.taille !== 1 || TRICHES.seul !== null;

let idAnimation = null;
let dernierInstant = 0;

const partie_en_cours = () => etat.enCours && !etat.pause;

/* ---------- Pause ---------- */
const ecran_pause = document.getElementById('pause-overlay');

// ecran = false : pause sans l'écran « PAUSE » (quand le sergent parle)
function mettre_en_pause(valeur, ecran = true) {
    if (!etat.enCours || etat.pause === valeur) return;
    etat.pause = valeur;
    ecran_pause.classList.toggle('hidden', !(valeur && ecran));
    relacher_commandes();
    if (valeur) {
        if (idAnimation !== null) cancelAnimationFrame(idAnimation);
        idAnimation = null;
        if (du_mode('deux')) { ADeux.rendre_souris(); ADeux.attendre(ecran_pause, 600); }
        if (ecran) { Son.suspendreMusique(); Son.pauseBoucles(true); }   // quand le Sergent parle, la musique continue
        if (typeof suspendre_voix_diva === 'function') suspendre_voix_diva();   // (elle reprendra où en est son chant)
    } else {
        Son.reprendreMusique();
        Son.pauseBoucles(false);   // pluie, alarme, moteur, voix de la Diva : coupées pendant l'écran PAUSE
        if (typeof reprendre_voix_diva === 'function') reprendre_voix_diva();
        dernierInstant = performance.now();   // pas de « saut » de temps à la reprise
        if (idAnimation !== null) cancelAnimationFrame(idAnimation);   // (jamais deux boucles)
        idAnimation = requestAnimationFrame(boucle);
        ADeux.reprendre();
    }
}

/* Une discussion : quelqu'un parle pendant la partie (elle est déjà figée), ou une scène de la campagne
   se joue, avant ou après une mission. L'écran PAUSE s'ouvre alors par-dessus, et elle attend. */
const scene_en_cours = () => document.getElementById('game-container').classList.contains('en-scene');
const en_discussion = () => scene_en_cours() || (typeof Instructeur !== 'undefined' && Instructeur.ouvert());
let pauseDiscussion = false;

function mettre_discussion_en_pause(valeur) {
    if (pauseDiscussion === valeur) return;
    pauseDiscussion = valeur;
    ecran_pause.classList.toggle('hidden', !valeur);
    Instructeur.figer(valeur);
    Campagne.figer_scene(valeur);
    if (valeur) Son.suspendreMusique(); else Son.reprendreMusique();
    Son.pauseBoucles(valeur);
}

const ouvrir_pause = () => { if (!annuler_reprise()) { if (en_discussion()) mettre_discussion_en_pause(true); else mettre_en_pause(true); } };
const fermer_pause = () => { oublier_confirmations(); if (pauseDiscussion) mettre_discussion_en_pause(false); else reprendre_partie(); };

/* On sort de l'écran PAUSE : 3, 2, 1, le temps de reprendre ses repères. La partie reste figée
   jusque-là ; remettre la pause pendant le décompte rouvre l'écran. */
const DECOMPTE = { de: 3, pas: 500 };   // (ms par chiffre)
let reprise = null;                     // le minuteur du décompte
function reprendre_partie() {
    if (!etat.enCours || !etat.pause || reprise !== null) return;
    ecran_pause.classList.add('hidden');
    const affichage = document.getElementById('decompte');
    const compter = n => {
        if (!n) { arreter_decompte(); mettre_en_pause(false); return; }
        affichage.textContent = n;
        affichage.classList.remove('hidden');
        relancer(affichage, 'anime');
        Son.ton(n === 1 ? 660 : 440, 0, 0.08, { type: 'square', vol: 0.04 });
        reprise = setTimeout(() => compter(n - 1), DECOMPTE.pas);
    };
    compter(DECOMPTE.de);
}
function arreter_decompte() {
    if (reprise === null) return false;
    clearTimeout(reprise);
    reprise = null;
    document.getElementById('decompte').classList.add('hidden');
    return true;
}
// Rend true si un décompte était en cours (l'écran PAUSE est alors de retour)
function annuler_reprise() {
    if (!arreter_decompte()) return false;
    ecran_pause.classList.remove('hidden');
    return true;
}

// Toute la discussion d'un coup (Tab, Y à la manette)
function passer_discussion() {
    if (scene_en_cours()) Campagne.passer_scene(); else Instructeur.passer();
}
window.addEventListener('keydown', e => {
    if (e.code !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey || !en_discussion()) return;
    // Un écran par-dessus (pause, réglages) : Tab y passe d'un bouton à l'autre, comme d'habitude
    if (!ecran_pause.classList.contains('hidden') || !document.getElementById('options-overlay').classList.contains('hidden')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) passer_discussion();
}, true);

// La touche (ou le clic) de pause
function basculer_pause(e) {
    if (etat.enCours && Vagues.enBoutique()) return;        // la boutique est ouverte (etat.enCours d'abord : une touche pendant le chargement)
    // Les réglages sont ouverts (la partie reste en pause dessous)
    if (!document.getElementById('options-overlay').classList.contains('hidden') || !(etat.enCours || scene_en_cours())) return;
    e.preventDefault();
    if (ADeux.vient_de_sortir() || ecran_pause.inert) return;
    if (ecran_pause.classList.contains('hidden')) ouvrir_pause(); else fermer_pause();
}
document.addEventListener('keydown', e => {
    if (!e.repeat && (Touches.action(e.code) === 'pause' || (e.code === 'KeyP' && du_mode('touches')))) basculer_pause(e);
});

/* ---------- La souris, quand on joue seul ----------
   En plus du clavier : clic gauche pour tirer, droit pour le pouvoir, molette pour une vie (options.js).
   Elle ne vise pas. À deux et à la boxe, a_deux.js passe avant. */
let clicTir = 0;   // quand il a commencé
window.addEventListener('mousedown', e => {
    if (document.getElementById('game-view').classList.contains('hidden') || du_mode('touches')) return;
    if (e.button === 1) e.preventDefault();   // (pas de défilement automatique)
    const code = code_souris(e), action = Touches.action(code);
    if (!action || (code === 'Souris0' && e.target.closest?.('button, input'))) return;   // un bouton de l'écran : c'est lui qu'on presse
    if (action === 'pause') { basculer_pause(e); return; }
    if (!partie_en_cours()) return;
    e.preventDefault();
    if (action === 'tir') clicTir = performance.now();
    commander(action, true);
});
window.addEventListener('mouseup', e => {
    const action = Touches.action(code_souris(e)), siennes = commandes;
    if (!(action in siennes) || du_mode('touches')) return;
    // (un clic trop bref tomberait entre deux images : on le laisse durer un peu)
    if (action === 'tir' && performance.now() - clicTir < 40) setTimeout(() => { siennes.tir = false; }, 40);
    else commander(action, false);
});
// Ni menu du clic droit pendant une partie, ni juste après
window.addEventListener('contextmenu', e => {
    if (!document.getElementById('game-view').classList.contains('hidden') && !e.target.closest?.('input')) e.preventDefault();
});

// Changer d'onglet ou de fenêtre met le jeu en pause automatiquement
window.addEventListener('pagehide', () => Sauvegarde.sauver());   // onglet fermé, page quittée
window.addEventListener('blur', () => {
    if (annuler_reprise()) return;
    if (etat.enCours && etat.pause && ecran_pause.classList.contains('hidden')) {
        Son.suspendreMusique(); Son.pauseBoucles(true); sansEcranMuet = true;   // un dialogue ou la boutique : pas d'écran PAUSE à mettre
    } else mettre_en_pause(true);
});
// … et reprennent au retour dans l'onglet (l'écran PAUSE, lui, attend qu'on le ferme)
let sansEcranMuet = false;
window.addEventListener('focus', () => {
    if (!sansEcranMuet) return;
    sansEcranMuet = false;
    if (ecran_pause.classList.contains('hidden')) { Son.reprendreMusique(); Son.pauseBoucles(false); }
});
document.getElementById('btn-pause').addEventListener('click', ouvrir_pause);
document.getElementById('btn-reprendre').addEventListener('click', fermer_pause);
// Mission déjà finie (on écoutait le débriefing ou sa scène de fin) : on ne la quitte pas sans faire
// le bilan, sinon ses crânes seraient perdus
const mission_finie = () => etat.enCours && Boolean(du_mode('termine'));
/* RECOMMENCER et ABANDONNER sont juste sous REPRENDRE : en pleine partie, il faut cliquer deux fois
   (rien à perdre à l'entraînement, sur mesure, dans une scène ou une fois la mission finie : un clic suffit) */
const confirmations = [];   // de quoi oublier le premier clic de chaque bouton
const oublier_confirmations = () => { for (const oublier of confirmations) oublier(); };
function avec_confirmation(id, action) {
    const bouton = document.getElementById(id);
    let texte = null, minuteur = null;
    const oublier = () => {
        if (texte === null) return;
        clearTimeout(minuteur);
        bouton.textContent = texte;
        bouton.classList.remove('a-confirmer');
        texte = null;
    };
    bouton.addEventListener('click', e => {
        if (texte !== null || !etat.enCours || etat.tuto || (sans_recompense(etat.variante) && !du_mode('risque')) || mission_finie()) { oublier(); action(); return; }
        texte = bouton.textContent;
        bouton.textContent = T('SÛR ? CLIQUE ENCORE');
        bouton.classList.add('a-confirmer');
        minuteur = setTimeout(oublier, 3000);
        if (!e.detail) setTimeout(() => bouton.focus());   // au clavier : on garde le focus (menu.js l'enlève)
    });
    // L'autre bouton, REPRENDRE… : on oublie
    document.addEventListener('click', e => { if (e.target !== bouton) oublier(); }, true);
    confirmations.push(oublier);
}
// Recommencer depuis le début : la même partie, la même mission, ou l'entraînement
avec_confirmation('btn-recommencer', () => {
    if (!etat.enCours) {   // une scène jouée hors d'une partie (l'intro) : elle reprend au début
        fermer_pause();
        Campagne.recommencer_scene();
        return;
    }
    const { tuto } = etat;
    if (mission_finie()) game_over(); else quitter_partie();
    if (tuto) Tutoriel.demarrer(); else rejouer();
});
avec_confirmation('btn-pause-menu', () => {
    if (mission_finie()) return game_over();   // … l'écran de fin
    quitter_partie();
    retour_menu_principal();
});

/* ---------- HUD ---------- */
// Bandeau animé au centre de l'écran (vagues, nuit, objets ; mission : en plus petit)
function afficher_bandeau(texte, mission = false) {
    const b = document.getElementById('bandeau-vague');
    etat.bandeau = etat.temps;
    b.textContent = texte;
    b.classList.remove('hidden');
    b.classList.toggle('bandeau-mission', mission);
    b.classList.toggle('long', !mission && texte.length > 20);   // plus petit : il doit tenir sur une ligne
    relancer(b, 'anime');
}

// Une annonce est encore à l'écran : la suivante attend
const bandeau_recent = () => etat.temps - etat.bandeau < 2.5;

// 84 secondes : « 1:24 »
const minutes_secondes = s => Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');

// (Boss à la chaîne : le chrono s'arrête au dernier boss)
const maj_temps = () => { ui.temps.textContent = minutes_secondes(du_mode('chrono') ?? etat.temps); };

function maj_hud() {
    ui.score.textContent = etat.score;
    du_mode('maj_hud');   // au duel, les points de chacun
    const equipe = du_mode('vies', ui.vies);   // (au relais, des têtes à la place des cœurs)
    if (!equipe) ui.vies.textContent = etat.vies > 3 ? '❤️×' + etat.vies : '❤️'.repeat(Math.max(0, etat.vies));
    ui.vies.classList.toggle('derniere', !equipe && etat.vies === 1);
    maj_temps();
    ui.prixVie.textContent = etat.prixVie;
    const achatPossible = achat_permis() && etat.score >= etat.prixVie;
    ui.score.classList.toggle('score-ready', achatPossible);
    ui.achatVie.classList.toggle('achetable', achatPossible);
    if (achatPossible && typeof Conseils !== 'undefined') Conseils.score_vert();
}

// Tous ceux qui ont joué dans cette partie (au relais, il peut y en avoir quatre)
const ont_joue = () => du_mode('ont_joue') || [etat.perso];

// Le milieu de la barre ne touche jamais les côtés : s'il manque de place, le temps saute, puis le texte rétrécit
function ajuster_milieu() {
    const dedans = ui.milieu.firstElementChild, largeur = e => e.getBoundingClientRect().width;
    ui.milieu.style.fontSize = '';
    delete ui.milieu.dataset.serre;
    if (!largeur(dedans)) return;   // barre cachée
    const place = () => largeur(ui.milieu) * (1 - 16 / ui.milieu.offsetWidth) + 0.5;   // (sans les marges de la plaque)
    if (largeur(dedans) <= place()) return;
    ui.milieu.dataset.serre = '';
    const trop = largeur(dedans) / place();
    if (trop > 1) ui.milieu.style.fontSize = Math.floor(14 / trop * 4) / 4 + 'px';
}
// Dès qu'un texte de la barre change, d'où que ça vienne (score, jauge, mission, vague), et avant l'image suivante
if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(ajuster_milieu).observe(document.getElementById('info'), { subtree: true, childList: true, characterData: true, attributeFilter: ['class'] });
    window.addEventListener('resize', ajuster_milieu);
}

function ajouter_score(points) {
    etat.score += points;
    etat.gagnes += points;   // total gagné dans la partie (les vies achetées ne le diminuent pas)
    maj_hud();
}

// Une vie payée, et la suivante plus chère (jusqu'au plafond)
function payer_vie(plafond) {
    etat.score -= etat.prixVie;
    etat.vies++;
    etat.prixVie = Math.min(plafond, Math.floor(etat.prixVie * CONFIG.multiplicateurPrixVie));
}

// Mode Vagues : les vies s'achètent uniquement entre deux vagues (vagues.js) ; au relais et au duel, jamais
const achat_permis = () => !['vagues', 'relais', 'duel'].includes(etat.variante);
function acheter_vie() {
    if (!etat.enCours || !achat_permis() || bizarre('verre') || etat.score < etat.prixVie) return;
    payer_vie(CONFIG.prixVieMax);
    maj_hud();
}

// Une attaque part : dessous(j) dit si ce joueur est dedans. Une seule vie en moins, même s'ils sont deux dessous
// (au duel, chacun paie) ; rend true si elle a touché quelqu'un
function frapper(dessous) {
    const touches = joueurs.filter(dessous);
    if (touches.length) perdre_vie(touches);
    return touches.length > 0;
}
// touches : ceux qui prennent le coup (tous, si un monstre est passé)
function perdre_vie(touches = joueurs) {
    if (!etat.enCours) return;
    const sursaut = () => { for (const j of touches) joueur_touche(j); };
    // Mission de campagne déjà finie (camion détruit, boss passé) : son débriefing s'ouvre, on ne meurt plus
    if (du_mode('termine')) return;
    if (du_mode('intouchable')) return;   // il vient de prendre le relais
    if (du_mode('perd', touches)) return;   // au duel, des points
    if (etat.tuto || TRICHES.invincible) { Son.effet('degat'); sursaut(); return; }   // (entraînement : on montre le coup, sans retirer de vie)
    // Mode Vagues : le gilet pare-balles encaisse le coup à sa place
    if (du_mode('gilet')) return;
    etat.vies--;
    etat.viesPerdues = (etat.viesPerdues || 0) + 1;
    maj_hud();
    Son.effet('degat');
    Son.vibrer(1, 200);
    Missions.degat();
    sursaut();
    // (mode Vagues : la trousse de secours relève le joueur une fois ; au relais, le suivant prend sa place)
    if (etat.vies <= 0 && !du_mode('trousse') && !du_mode('releve')) game_over();
}

/* ---------- Boucle principale ---------- */
function boucle(instant) {
    if (!etat.enCours || etat.pause) return;

    // Le 1er horodatage de requestAnimationFrame peut précéder performance.now() : on borne à 0
    const dt = Math.max(0, Math.min((instant - dernierInstant) / 1000, CONFIG.dtMax));
    dernierInstant = instant;

    // Jeu accéléré (la console de triche) : plusieurs petits pas par image, jamais un grand
    let reste = dt * TRICHES.vitesse;
    do {
        const pas = Math.min(reste, CONFIG.dtMax);
        avancer_partie(pas);
        reste -= pas;
    } while (reste > 0 && partie_en_cours());

    dessiner();

    if (etat.enCours && !etat.pause) idAnimation = requestAnimationFrame(boucle);
}

// Un pas de la partie : le temps, puis tout ce qui bouge
function avancer_partie(dt) {
    const secondesAvant = Math.floor(etat.temps);
    etat.temps += dt;
    if (Math.floor(etat.temps) !== secondesAvant) {
        maj_temps();
        if (!etat.tuto) Succes.seconde();   // l'entraînement ne compte pas
    }

    // Mise à jour (un combat de boxe remplace le tir)
    const ring = ring_en_cours();
    if (ring) ring.maj(dt);
    else {
        chacun(() => { update_joueur(dt, MONDE.hauteur); update_pouvoir(dt); });
        TenuesUniques.maj_pluie(dt);
        du_mode('toujours', dt);
        if (!etat.enCours) return;   // (le train de l'heure de pointe a pris la dernière vie)
        update_balles(dt, MONDE.largeur, MONDE.hauteur);
        update_zombies(dt, MONDE.largeur, MONDE.hauteur, etat.temps);
        Nuit.maj(dt);
        Missions.fin_image();   // zombies tués « d'un seul coup » pendant cette image
    }
    if (typeof Tutoriel !== 'undefined') Tutoriel.maj(dt);
}

function arreter_boucle() {
    arreter_decompte();
    etat.enCours = false;
    if (idAnimation !== null) cancelAnimationFrame(idAnimation);
    idAnimation = null;
}

/* ---------- Début / fin de partie ---------- */
// tuto = true : entraînement (tutoriel.js), connu dès le départ pour que la toute
// première image montre déjà le camp et que la marche démarre directement
// variante : 'classique' (infini), ou un des MODES ('campagne' : avec l'id de la mission)
function init_game(mode, perso, tuto = false, variante = 'classique', mission = null) {
    arreter_boucle(); // garantit qu'une seule boucle tourne à la fois
    redimensionner();   // le canvas est affiché : la vraie largeur du monde, avant de placer quoi que ce soit
    joueurs.length = 1;   // (celui de la dernière partie à deux s'en va)
    incarner(joueurs[0]);
    Object.assign(joueur, { victimes: 0, tues: {}, points: 0, surBoss: 0, repit: 0 });
    if (variante === 'duo' || variante === 'duel') perso = Duo.equipe()[0];
    if (variante === 'relais') perso = Relais.equipe_choisie()[0];   // (même quand on rejoue : le premier, pas le dernier tombé)

    const sousCafe = !tuto && variante !== 'boxe' && Sauvegarde.donnees.sousCafe;
    Object.assign(etat, {
        sousCafe,
        enCours: true,
        pause: false,
        mode,
        perso,
        score: 0,
        gagnes: 0,
        tuto,                // entraînement (tutoriel.js)
        variante: tuto ? 'classique' : variante,
        mission: variante === 'campagne' ? mission : null,
        viesPerdues: 0,
        finChapitre: false,     // dernière mission d'un chapitre réussie : épilogue (campagne.js)
        finSecrete: false,      // fin secrète d'une mission (campagne.js)
        victoire: false,
        offert: 0,              // points tombés du ciel (surprises.js) : ils se dépensent, mais ne font pas de crânes
        // une partie trichée ne compte ni pour les records, ni pour les succès (et sur mesure, rien ne compte jamais)
        triche: triches_actives() || (sans_recompense(variante) && !tuto),
        vague: 0,
        bandeau: -9,            // quand la dernière annonce est passée
        vies: CONFIG.viesDepart,
        temps: 0,
        prixVie: CONFIG.prixVieDepart,
        // Bilan de la partie (écran de fin) : victimes par espèce, missions et succès obtenus,
        // records d'avant la partie pour savoir s'ils sont battus
        tues: {},
        missions: [],
        succes: [],
        // record du perso, pour cette difficulté et ce mode (copie d'avant la partie)
        recordAvant: variante === 'campagne' && !tuto ? (Records.migrer(perso), {}) : { ...Records.lire(perso, Records.mode(mode, sousCafe), tuto ? 'classique' : variante) }
    });
    maj_hud();

    reset_joueur(mode, perso);
    reset_pouvoir(perso);
    Missions.debut_partie();
    reset_zombies(mode);
    reset_balles();
    Nuit.demarrer();

    ui.gameOver.classList.add('hidden');
    ecran_pause.classList.add('hidden');
    Son.reprendreMusique();
    const musique = tuto ? 'entrainement' : du_mode('musique') ?? mode;   // ('' : le silence)
    if (musique) Son.jouerAmbiance(musique); else Son.arreterMusique();

    Vagues.arreter();
    Campagne.arreter();
    BoxeADeux.arreter();
    du_mode('demarrer');
    ADeux.installer();
    redimensionner();   // le canvas vient de s'afficher : on prend la taille de l'écran
    dessiner();   // tout de suite : sinon la dernière image de la partie d'avant (ses restes) s'affiche un instant
    dernierInstant = performance.now();
    idAnimation = requestAnimationFrame(boucle);
}

function quitter_partie() {
    arreter_boucle();
    if (pauseDiscussion) mettre_discussion_en_pause(false);
    ecran_pause.classList.add('hidden');
    du_mode('quitte');
    du_mode('garder');     // le record de l'équipe (relais.js), gardé même si on abandonne
    Sauvegarde.sauver();   // les dernières secondes de la partie (victimes, temps…) ne sont pas perdues
    Son.pauseBoucles(false);
    if (typeof couper_voix_diva === 'function') couper_voix_diva();
    Vagues.arreter();
    Campagne.fermer_scene(); Campagne.arreter();   // (une scène de fin de mission en cours se ferme)
    if (typeof Tutoriel !== 'undefined') Tutoriel.arreter();
    if (typeof Instructeur !== 'undefined') Instructeur.cacher();
    relacher_commandes();
    ADeux.ranger();
    Son.arreterMusique();
}

// Les points qui deviennent des crânes : ce qui reste, sans les points offerts (on dépense ceux-là d'abord)
const points_en_cranes = () => (sans_recompense(etat.variante) || etat.variante === 'duel' ? 0 : Math.min(etat.score, Math.max(etat.gagnes, etat.score - etat.offert)));

function game_over() {
    quitter_partie();

    ui.scoreFinal.textContent = etat.score;
    ui.tempsFinal.textContent = Math.floor(etat.temps);
    ui.cranesGagnes.textContent = Loot.gagner(points_en_cranes());
    Succes.fin_partie();
    LootUI.maj_soldes();
    Sauvegarde.point_de_restauration('Fin de partie ({perso}, score {s})', { perso: CONFIG.personnages[etat.perso].nom, s: etat.score });

    habiller_fin();    // (en campagne : la mission enregistre sa réussite et ses succès…)
    remplir_bilan();   // … qui apparaissent donc dans le bilan
    ui.gameOver.classList.remove('hidden');
    ouvertureFin = performance.now();
    ADeux.attendre(ui.gameOver, 1200);   // (on cliquait encore pour tirer)
    if (du_mode('deux')) ouvertureFin += 600;   // (l'autre tirait encore)
}

// Titre et texte de l'écran de fin : ceux d'origine (gardés au premier affichage,
// donc déjà traduits), ou ceux d'une mission de campagne
let FIN_ORIGINE = null;
function habiller_fin() {
    const carte = document.querySelector && document.querySelector('#game-over-overlay .mission-card');
    if (!carte) return;
    FIN_ORIGINE ??= { titre: carte.querySelector('h2').innerHTML, texte: carte.querySelector('.game-over-text').innerHTML };
    carte.querySelector('h2').innerHTML = FIN_ORIGINE.titre;
    carte.querySelector('.game-over-text').innerHTML = FIN_ORIGINE.texte;
    carte.classList.remove('victoire', 'secrete', 'fin-deux');
    document.getElementById('btn-mission-suivante').classList.add('hidden');
    document.getElementById('btn-retour-campagne').classList.add('hidden');
    document.getElementById('btn-echanger').classList.add('hidden');
    document.getElementById('btn-retry').firstChild.textContent = T('RÉESSAYER') + ' ';
    document.getElementById('final-secondes').classList.remove('hidden');
    du_mode('fin');
}

/* ---------- Bilan de la partie (écran de fin) ---------- */
function remplir_bilan() {

    // Records du perso battus (seulement s'il y avait déjà un record à battre)
    const avant = etat.recordAvant, apres = etat.variante === 'campagne' ? {} : Records.lire(etat.perso, Records.mode(), etat.variante), records = [];
    if (avant.vague > 0 && apres.vague > avant.vague) records.push(T('vague (avant : {n})', { n: avant.vague }));
    if (avant.temps > 0 && apres.temps > avant.temps) records.push(T('temps (avant : {n} s)', { n: avant.temps }));
    if (avant.score > 0 && apres.score > avant.score) records.push(T('score (avant : {n})', { n: avant.score }));
    $('bilan-vague').textContent = etat.variante === 'vagues' ? T('🌊 Vague atteinte : {n}', { n: etat.vague }) : '';
    // (en campagne, la ligne est celle du record de la mission : Campagne.fin l'a déjà écrite)
    if (etat.variante !== 'campagne') $('bilan-records').textContent = du_mode('record') ?? (records.length ? T('🏅 Nouveau record de {perso} : {liste} !', { perso: CONFIG.personnages[etat.perso].nom, liste: records.join(T(' et ')) }) : '');

    // Victimes par espèce, avec la vignette du monstre (boss en premier, puis les plus nombreux)
    const especes = Object.entries(etat.tues).filter(([type]) => TYPES_ZOMBIE[type])
        .sort(([a, na], [b, nb]) => (est_boss(b) - est_boss(a)) || nb - na);
    $('bilan-tues').replaceChildren(...especes.map(([type, n]) => {
        const case_ = el('span', 'bilan-espece' + (est_boss(type) ? ' boss' : ''));
        const c = el('canvas');
        c.width = c.height = 32;
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        g.drawImage(TYPES_ZOMBIE[type].images[0], 0, 0, 32, 32);
        const fiche = typeof FICHES !== 'undefined' && FICHES.find(f => f.type === type);
        case_.title = fiche ? fiche.nom : type;
        case_.append(c, el('span', '', `×${n}`));
        return case_;
    }));
    $('bilan-tues-titre').textContent = especes.length ? T('Victimes : {n}', { n: especes.reduce((s, [, n]) => s + n, 0) }) : T('Aucune victime… les zombies te remercient.');

    // Missions et succès obtenus pendant la partie
    const liste = (titre, noms) => (noms.length ? `${titre} (${noms.length}) : ${noms.join(', ')}` : '');
    $('bilan-missions').textContent = liste(T('🎯 Défis réussis'), etat.missions);
    $('bilan-succes').textContent = liste(T('🏆 Succès débloqués'), etat.succes);
}

// La même partie, depuis le début (écran de fin, ou RECOMMENCER dans la pause)
function rejouer() {
    du_mode('recommencer');   // (la boxe : le combat d'après)
    init_game(etat.mode, du_mode('premier') || etat.perso, false, etat.variante, etat.mission);
}
document.getElementById('btn-retry').addEventListener('click', () => { if (!du_mode('apres_fin')) rejouer(); });

// Raccourcis de l'écran de fin : Entrée pour réessayer, Échap pour le menu. Une courte
// attente évite qu'une touche encore enfoncée au moment de mourir ne relance tout de suite.
let ouvertureFin = 0;
document.addEventListener('keydown', e => {
    if (ui.gameOver.classList.contains('hidden') || e.repeat || performance.now() - ouvertureFin < 600) return;
    if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault();
        const suivante = document.getElementById('btn-mission-suivante');
        (suivante && !suivante.classList.contains('hidden') ? suivante : document.getElementById('btn-retry')).click();
    }
    else if (e.code === 'Escape') { e.preventDefault(); document.getElementById('btn-return-menu').click(); }
});
document.getElementById('btn-return-menu').addEventListener('click', () => {
    quitter_partie();
    retour_menu_principal();
});
