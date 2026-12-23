/* =========================================================================
   LES RÈGLES BIZARRES de la partie sur mesure (sur_mesure.js), à cocher et à mélanger.
   Ici : la liste, les choix du joueur, et ce que font celles qui ont leur propre rythme.
   Les autres sont lues là où elles agissent, avec bizarre('…') : la taille et la mort des
   monstres (zombie.js, morts.js), les tirs (tir_joueur.js), le perso (deplacement_joueur.js).
   Chaque partie a les siennes : rien n'en reste pour la suivante.
   Une règle grisée (impossible ici) garde sa coche pour plus tard.
   L'écran où l'on coche : ecran_bizarre.js. Sauvegarde : surMesure.regles (les ids cochés).
   ========================================================================= */

/* Il pleut des Chiens : ils tombent du ciel, leur ombre au sol, puis repartent en courant (aussi la commande « chiens ») */
const PluieDeChiens = (() => {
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
            const image = SPRITES_PROMENEUR.chien[0], t = CONFIG.chien.taille * facteur_taille();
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
    return {
        tomber(nombre) {
            for (let k = 0; k < nombre; k++) chute.push({ x: MONDE.largeur * (0.35 + Math.random() * 0.55), sol: y_aleatoire(MONDE.hauteur), hauteur: 420 + k * 60 + Math.random() * 60, sens: Math.random() < 0.5 ? -1 : 1 });
        }
    };
})();

const Bizarreries = (() => {
    const persos = () => Object.keys(CONFIG.personnages).filter(Deblocage.est_debloque);
    // possible (selon le décor choisi), et sinon pourquoi
    const LISTE = [
        { id: 'geants', nom: 'Zombies géants', phrase: 'Tout le monde a bien grandi.', contraire: 'minuscules' },
        { id: 'minuscules', nom: 'Zombies minuscules', phrase: 'Vise bien, et vise bas.', contraire: 'geants' },
        { id: 'inverse', nom: 'Commandes inversées', phrase: 'Haut descend, bas monte.' },
        { id: 'miroir', nom: 'Miroir', phrase: 'Tout est retourné : ils arrivent de l\'autre côté.' },
        { id: 'chiens', nom: 'Il pleut des Chiens', phrase: 'Une averse de temps en temps.', empeche: 'Pas encore : il manque un monstre à rencontrer.', possible: () => SurMesure.connu('chien') },
        { id: 'moonwalk', nom: 'Moonwalk', phrase: 'Les zombies avancent à reculons.' },
        { id: 'disco', nom: 'Disco', phrase: 'Les lumières de la piste, toute la partie.' },
        { id: 'train', nom: 'Heure de pointe', phrase: 'Le train fantôme passe sans arrêt.', empeche: 'Il faut un décor avec des rails.', possible: () => Boolean(Surprises.VOIES[SurMesure.lieu().id]) },
        { id: 'verre', nom: 'Verre', phrase: 'Tout se casse en un coup. Toi aussi.' },
        { id: 'popcorn', nom: 'Popcorn', phrase: 'Un zombie mort en fait parfois sauter deux petits.' },
        { id: 'roulette', nom: 'Roulette', phrase: 'Ton perso change au hasard toutes les 20 secondes.', empeche: 'Il faut au moins deux persos débloqués.', possible: () => persos().length > 1 },
        { id: 'soleil', nom: 'Un, deux, trois, soleil', phrase: 'Ils n\'avancent que si tu bouges ou tires.' },
        { id: 'levure', nom: 'Levure', phrase: 'Plus un zombie attend, plus il gonfle.' },
        { id: 'savonnette', nom: 'Savonnette', phrase: 'Le sol glisse : tu continues sur ta lancée.' },
        { id: 'ballons', nom: 'Ballons', phrase: 'Les zombies morts gonflent et s\'envolent.' },
        { id: 'ricochet', nom: 'Ricochet', phrase: 'Les tirs ratés rebondissent sur les bords.' },
        { id: 'fausse_alerte', nom: 'Fausse alerte', phrase: 'On annonce un boss. Il vient une fois sur cinq.' }
    ];
    const S = () => Sauvegarde.donnees.surMesure;
    const entre = (a, b) => a + Math.random() * (b - a);

    /* ---------- Les choix ---------- */
    const possible = b => !b.possible || b.possible();
    const cochee = b => S().regles.includes(b.id);
    function cocher(b) { S().regles = [...S().regles.filter(id => id !== b.id && id !== b.contraire), b.id]; }
    function basculer(b) {
        if (cochee(b)) S().regles = S().regles.filter(id => id !== b.id); else cocher(b);
        Sauvegarde.sauver();
    }
    const actives = () => LISTE.filter(b => cochee(b) && possible(b));
    function tout_decocher() { S().regles = []; Sauvegarde.sauver(); }
    // Deux ou trois, qui vont ensemble
    function au_hasard() {
        S().regles = [];
        let reste = LISTE.filter(possible);
        for (let n = Math.random() < 0.5 ? 2 : 3; n > 0; n--) {
            const b = reste[Math.floor(Math.random() * reste.length)];
            cocher(b);
            reste = reste.filter(x => x !== b && x.id !== b.contraire);
        }
        Sauvegarde.sauver();
    }

    /* ---------- La partie ---------- */
    const TOUR = 20;                                      // Roulette : secondes avec chacun
    const POPCORN = { chance: 0.35, monstres: 30 };       // au-delà de tant de monstres, plus de petits
    let regles = new Set(), grains = [];                  // grains : où des petits vont sortir
    let averse = 0, alerte = 0, tour = 0;
    const a = id => regles.has(id);

    function demarrer() {
        regles = new Set(actives().map(b => b.id));
        grains = [];
        averse = 6;
        alerte = entre(20, 35);
        tour = TOUR;
        if (a('train')) Surprises.guetter(true);
        if (a('verre')) { etat.vies = 1; $('hud-prix-vie').classList.add('hidden'); maj_hud(); }   // (Vagues.arreter remet le prix)
    }
    // À chaque pas, même quand les monstres sont figés
    function toujours(dt) {
        if (a('roulette') && (tour -= dt) <= 0) tourner();
        eclore();
        if (a('train')) Surprises.passer(dt);
    }
    // Roulette : un autre perso, sans rien garder des gestes de celui d'avant ; la jauge passe à lui, comme elle est
    function tourner() {
        tour = TOUR;
        const autres = persos().filter(id => id !== joueur.perso);
        if (!autres.length) return;
        const id = autres[Math.floor(Math.random() * autres.length)];
        remplacer_joueur(id);
        oublier_gestes();
        noter_auteur();
        pouvoir.charge = Math.min(pouvoir.charge, kills_requis());
        maj_hud_pouvoir();
        afficher_bandeau(T('{perso} !', { perso: CONFIG.personnages[id].nom.toUpperCase() }));
        Son.effet('pouvoirPret');
    }
    // Popcorn : deux petits sortent d'un mort (et eux n'en font pas sortir)
    function tue(z) {
        if (a('popcorn') && !z.popcorn && !est_boss(z.type) && zombies.length + 2 * grains.length < POPCORN.monstres && Math.random() < POPCORN.chance) grains.push({ x: z.x, y: z.y + z.taille });
    }
    function eclore() {
        for (const q of grains.splice(0)) for (const k of [-1, 1]) {
            const z = creer_zombie('normal', MONDE.largeur, MONDE.hauteur);
            z.popcorn = true;
            changer_taille(z, facteur_taille(z));
            z.x = Math.max(joueur.x + 130, q.x + k * 14);   // (jamais collés au joueur)
            z.y = Math.max(CONFIG.margeHaut + 40, Math.min(MONDE.hauteur - CONFIG.margeBas + 60, q.y + k * 16)) - z.taille;
            eclats.push({ type: 'etincelle', couleur: '#fff4d0', x: z.x + z.taille / 2, y: z.y + z.taille / 2, vx: k * 60, vy: -120, age: 0, duree: 0.5 });
        }
    }
    const annoncer_boss = () => afficher_bandeau(T('UN BOSS ARRIVE !'));
    // Avec les apparitions, quand il n'y a pas de boss ; rend true si un boss est venu
    function maj(dt) {
        if (a('chiens') && (averse -= dt) <= 0) { averse = entre(14, 24); PluieDeChiens.tomber(4 + Math.floor(Math.random() * 3)); }
        if (!a('fausse_alerte') || (alerte -= dt) > 0) return false;
        alerte = entre(30, 55);
        annoncer_boss();
        const connus = SurMesure.MONSTRES.filter(type => est_boss(type) && SurMesure.connu(type));
        if (connus.length && Math.random() < 0.2) {
            faire_apparaitre_boss(MONDE.largeur, MONDE.hauteur, connus[Math.floor(Math.random() * connus.length)]);
            return true;
        }
        Son.effet('bossArrive');
        secouer_ecran(2);
        return false;
    }
    // Un, deux, trois, soleil : tout s'arrête, même ce qui est en l'air
    const fige = () => a('soleil') && joueurs.every(j => !j.bouge && j.animTir <= 0);
    // Savonnette : il met du temps à partir, et bien plus à s'arrêter
    function glisser(voulue, dt) {
        joueur.elan += (voulue - joueur.elan) * Math.min(1, dt * (voulue ? 4 : 1.4));
        const auBord = joueur.y <= CONFIG.margeHaut || joueur.y >= MONDE.hauteur - CONFIG.margeBas;
        if (!voulue && (auBord || Math.abs(joueur.elan) < 0.05)) joueur.elan = 0;
        return joueur.elan;
    }

    return { LISTE, possible, cochee, basculer, actives, tout_decocher, au_hasard, a, demarrer, toujours, tue, maj, annoncer_boss, fige, glisser };
})();
// Cette règle bizarre est-elle en marche ? (rien que dans la partie sur mesure)
const bizarre = id => etat.variante === 'mesure' && Bizarreries.a(id);
