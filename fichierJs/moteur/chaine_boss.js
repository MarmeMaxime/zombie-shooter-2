/* =========================================================================
   BOSS À LA CHAÎNE
   Les quatre boss l'un après l'autre (TOUR_DES_BOSS, boss.js), chacun plus
   résistant que le précédent et dans son décor, contre la montre. Un boss qui
   passe coûte ses vies, puis il revient. Au dernier, le chrono s'arrête.
   Le record est le temps le plus court, par perso et par difficulté
   (Records, missions.js : « normal-chaine », en dixièmes de seconde).
   ========================================================================= */
const ChaineBoss = (() => {
    const PREMIER = 2.5, PAUSE = 4;   // secondes avant le premier boss, puis pour souffler entre deux
    const TOTAL = TOUR_DES_BOSS.length;
    const DECORS = [() => decor_combat(), () => decor_ville(), () => decor_metro(), () => decor_combat()];
    let vaincus = 0, attente = 0;
    let temps = 0;        // le chrono final (0 : pas encore fini)
    let avant = 0;        // l'ancien record, en dixièmes de seconde
    let battu = false;

    const dixiemes = () => Math.round(temps * 10);
    // 1274 dixièmes : « 2:07,4 »
    const duree = d => minutes_secondes(Math.floor(d / 10)) + (Langue.code === 'en' ? '.' : ',') + d % 10;

    function maj_hud_chaine() { $('hud-mission').textContent = T('Boss {n} / {m}', { n: Math.min(vaincus + 1, TOTAL), m: TOTAL }); }

    function demarrer() {
        vaincus = temps = avant = 0;
        battu = false;
        attente = PREMIER;
        $('hud-mission').classList.remove('hidden');
        maj_hud_chaine();
        afficher_bandeau(T('BOSS À LA CHAÎNE'));
    }

    // Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
    function maj(dt) {
        if (boss || (attente -= dt) > 0) return;
        if (temps) { game_over(); return; }
        bossApparus = vaincus;   // (sa résistance ; s'il est passé, le même revient)
        faire_apparaitre_boss(MONDE.largeur, MONDE.hauteur, TOUR_DES_BOSS[vaincus]);
        attente = PAUSE;
    }

    function tue(z) {
        if (!est_boss(z.type) || temps) return;
        attente = PAUSE;
        vaincus++;
        maj_hud_chaine();
        if (vaincus < TOTAL) { afficher_bandeau(T('{n} SUR {m}', { n: vaincus, m: TOTAL })); return; }
        temps = etat.temps;
        afficher_bandeau(T('LES QUATRE Y SONT PASSÉS'));
        if (etat.triche) return;
        const record = Records.lire(etat.perso, Records.mode(), 'chaine');
        avant = record.temps;
        battu = !avant || dixiemes() < avant;
        if (battu) { record.temps = dixiemes(); Sauvegarde.sauver(); }
    }

    // L'écran de fin (main.js : habiller_fin, remplir_bilan)
    function fin() {
        const carte = document.querySelector('#game-over-overlay .mission-card'), victoire = temps > 0;
        carte.classList.toggle('victoire', victoire);
        carte.querySelector('h2').textContent = victoire ? T('QUATRE BOSS, ZÉRO SURVIVANT') : T('LA CHAÎNE S\'ARRÊTE LÀ');
        carte.querySelector('.game-over-text').textContent = victoire
            ? T('Les quatre boss sont tombés. Il n\'y a plus personne à qui se plaindre.')
            : T('Boss vaincus : {n} / {m}', { n: vaincus, m: TOTAL });
        if (!victoire) return;
        $('btn-retry').firstChild.textContent = T('REJOUER') + ' ';
        ui.tempsFinal.textContent = duree(dixiemes());
        $('final-secondes').classList.add('hidden');
    }
    const record = () => (battu && avant ? '🏅 ' + T('Nouveau record de {nom} : {n} (avant : {m}) !', { nom: CONFIG.personnages[etat.perso].nom, n: duree(dixiemes()), m: duree(avant) }) : '');

    return {
        demarrer, maj, tue, fin, record, duree,
        decor: () => DECORS[Math.min(vaincus, TOTAL - 1)](),
        termine: () => temps > 0,                    // le dernier est tombé : on ne peut plus mourir
        chrono: () => (temps > 0 ? temps : null)     // (main.js : le temps affiché s'arrête)
    };
})();
