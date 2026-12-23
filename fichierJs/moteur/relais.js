/* =========================================================================
   LE RELAIS
   Toute l'équipe à la suite, une seule vie chacun : quand l'un tombe, le suivant
   prend sa place, son pouvoir déjà prêt, et rien ne peut le toucher le temps de
   s'installer. Pour le reste (monstres, boss, nuit, décor), c'est le Classique.
   Le record est celui de l'équipe : son temps, par nombre de persos et par difficulté
   (sauvegarde : relais.records, « 3-hardcore », en secondes). Le temps et le score ne
   comptent pour personne en particulier ; les victimes, si (auteur_du_tir, tir_joueur.js).
   L'écran où l'on choisit l'ordre : ecran_relais.js.
   ========================================================================= */
const Relais = (() => {
    const REPIT = 2;        // secondes sans pouvoir être touché, pour celui qui entre
    const SOUS_TITRE = 3;   // secondes : ce qu'il dit en arrivant
    // Ce que chacun dit : il « ouvre » la partie, ou il « entre » à la place d'un autre
    const REPLIQUES = {
        soldat: {
            ouvre: ['… (retire la sécurité)'],
            entre: ['… (fait craquer ses doigts)', '… (ramasse le chargeur tombé par terre)', '… (fait signe de reculer)']
        },
        brute: {
            ouvre: ['Je passe devant. De toute façon, derrière moi, on ne voit rien.'],
            entre: ['Poussez-vous, c\'est lourd. Je parle de moi.', 'On m\'a dit de ne rien casser. On ne m\'a rien dit pour eux.', 'Pause terminée. J\'avais même pas fini mon sandwich.']
        },
        grenadier: {
            ouvre: ['Je commence ? Alors il ne restera rien pour les autres.'],
            entre: ['Tout le monde recule. Encore. Encore un peu.', 'Enfin. J\'avais déjà allumé la mèche.', 'J\'ai retrouvé la bombe qui manquait. Bonne nouvelle pour moi.']
        },
        lassie: {
            ouvre: ['Restez au sec, je m\'occupe du reste.'],
            entre: ['Batterie pleine. À qui le tour ?', 'Le premier qui dit "va chercher", je le laisse aux zombies.', 'Ça sent le brûlé. C\'est normal, j\'arrive.']
        }
    };
    const ORATEURS = { soldat: 'soldat', brute: 'brutus', grenadier: 'mira', lassie: 'lassie' };   // (tutoriel.js : sa tête, son nom)
    const S = () => Sauvegarde.donnees.relais;

    let equipe = [], tenus = [];   // qui joue, dans l'ordre, et combien de secondes chacun a tenu
    let rang = 0, repit = 0;
    let sousTitre = null;
    let garde = true;              // le record a déjà été regardé
    let avant = 0, battu = false;  // l'ancien record, en secondes
    let montre = null;             // ce que la barre du haut affiche déjà

    /* ---------- L'équipe, dans l'ordre choisi (gardé d'une fois sur l'autre) ---------- */
    function equipe_choisie() {
        const la = Object.keys(CONFIG.personnages).filter(Deblocage.est_debloque);
        return [...new Set([...S().ordre.filter(id => la.includes(id)), ...la])];   // un nouveau venu se met au bout
    }
    // Avance (-1) ou recule (1) quelqu'un d'une place
    function deplacer(id, sens) {
        const l = equipe_choisie(), i = l.indexOf(id), j = i + sens;
        if (i < 0 || j < 0 || j >= l.length) return;
        [l[i], l[j]] = [l[j], l[i]];
        S().ordre = l;
        Sauvegarde.sauver();
    }
    // Le meilleur temps d'une équipe de cette taille, en secondes (0 : aucun)
    const meilleur = (combien, mode) => S().records[combien + '-' + mode] || 0;

    /* ---------- La partie ---------- */
    const nom = id => CONFIG.personnages[id].nom;
    function parler(quand) {
        const l = REPLIQUES[equipe[rang]][quand];
        sousTitre = { qui: ORATEURS[equipe[rang]], texte: l[Math.floor(Math.random() * l.length)], t: 0 };
    }
    // (init_game a déjà mis en place le premier de l'équipe)
    function demarrer() {
        equipe = equipe_choisie();
        tenus = equipe.map(() => 0);
        rang = repit = avant = 0;
        battu = garde = false;
        montre = null;
        etat.vies = 1;
        noter_auteur();
        $('hud-prix-vie').classList.add('hidden');   // (Vagues.arreter la remet)
        maj_hud();
        afficher_bandeau(T('RELAIS : {perso}', { perso: nom(equipe[0]).toUpperCase() }));
        parler('ouvre');
    }
    function maj(dt) {
        repit = Math.max(0, repit - dt);
        tenus[rang] += dt;
        if (sousTitre && (sousTitre.t += dt) > SOUS_TITRE) sousTitre = null;
    }
    // Celui qui jouait est tombé : true si quelqu'un prend sa place (ce qu'il avait lancé reste en l'air)
    function releve() {
        if (rang + 1 >= equipe.length) return false;
        const id = equipe[++rang];
        repit = REPIT;
        etat.vies = 1;
        remplacer_joueur(id);
        oublier_gestes();
        noter_auteur();
        pouvoir.charge = kills_requis();
        maj_hud_pouvoir();
        maj_hud();
        afficher_bandeau(T('{perso} PREND LE RELAIS', { perso: nom(id).toUpperCase() }));
        parler('entre');
        secouer_ecran(2);
        Son.effet('pouvoirPret');
        return true;
    }

    /* ---------- Dessin ---------- */
    // La bulle de celui qui vient d'entrer, sous lui
    function dessiner_bulle(ctx) {
        if (repit <= 0) return;
        const t = joueur.taille;
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle = '#8fe0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(joueur.x + t / 2, joueur.y + t / 2, t * 0.62, t * 0.66, 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.22 + 0.08 * Math.sin(etat.temps * 9);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.stroke();
        ctx.restore();
    }
    // Sa tête, avec la tenue qu'il porte
    function tete(id, classe) {
        const c = el('canvas', classe);
        c.width = c.height = 22;
        c.title = nom(id);
        if (typeof Instructeur !== 'undefined') Instructeur.visage(c, false, ORATEURS[id]);
        return c;
    }
    // Dans la barre du haut, l'équipe à la place des cœurs : celui qui joue en grand, en gris ceux qui sont tombés
    function vies(plaque) {
        const etape = rang + (etat.vies > 0 ? '' : ' tombé');
        if (montre === etape) return true;
        montre = etape;
        plaque.replaceChildren(...equipe.map((id, i) => {
            const tombe = i < rang || (i === rang && etat.vies <= 0);
            return tete(id, 'relais-tete' + (tombe ? ' tombe' : i === rang ? ' joue' : ''));
        }));
        return true;
    }

    /* ---------- La fin ---------- */
    // En quittant la partie, même abandonnée (main.js)
    function garder() {
        if (garde) return;
        garde = true;
        const cle = equipe.length + '-' + Records.mode(), temps = Math.floor(etat.temps), ancien = S().records[cle] || 0;
        if (etat.triche || equipe.length < 2 || temps <= ancien) return;
        S().records[cle] = temps;
        avant = ancien;
        battu = true;
    }
    // L'écran de fin (main.js : habiller_fin, remplir_bilan)
    function fin() {
        const carte = document.querySelector('#game-over-overlay .mission-card');
        carte.querySelector('h2').textContent = T('L\'ÉQUIPE EST TOMBÉE');
        carte.querySelector('.game-over-text').replaceChildren(T('Ce que chacun a tenu :'), el('span', 'relais-tenus',
            ...equipe.map((id, i) => el('span', '', tete(id), el('strong', '', i > rang ? '—' : minutes_secondes(tenus[i]))))));
        ui.tempsFinal.textContent = minutes_secondes(etat.temps);
        $('final-secondes').classList.add('hidden');
    }
    const record = () => (battu && avant ? '🏅 ' + T('Nouveau record à {n} : {s} (avant : {m}) !', { n: equipe.length, s: minutes_secondes(etat.temps), m: minutes_secondes(avant) }) : '');

    return {
        demarrer, maj, releve, vies, fin, record, garder, dessiner_bulle, equipe_choisie, deplacer, meilleur,
        dessiner_dessus: ctx => { if (sousTitre) dessiner_sous_titre(ctx, sousTitre, SOUS_TITRE); },   // (campagne.js)
        intouchable: () => repit > 0,
        ont_joue: () => equipe.slice(0, rang + 1)
    };
})();
