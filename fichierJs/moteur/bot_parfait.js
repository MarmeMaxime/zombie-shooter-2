/* =========================================================================
   UN BOXEUR SANS DÉFAUT, qui tient les gants à la place du joueur
   Il voit tout sur l'instant, mais suit les règles de tout le monde (combat_boxe.js). Il attend
   qu'on l'attaque, esquive au dernier moment, puis place le plus gros coup qui a le temps d'arriver.
   BotParfait.actif et .peau restent allumés jusqu'à la fermeture du jeu.
   ========================================================================= */
function bot_parfait() {
    const R = REGLES_BOXE, MARGE = 0.02, PATIENCE = 0.45;
    let attente = 0;
    const donner = (combat, i, ordre) => { attente = 0; combat.ordonner(i, ordre); };
    // Le plus gros coup qui arrive entre ces deux instants
    function placer(combat, i, de, a) {
        for (const ordre of ['uppercut', 'lourd', 'rapide']) {
            const { impact } = COUPS_BOXE[ordre];
            if ((ordre === 'uppercut' && combat.b[i].jauge < R.jauge) || impact < de + MARGE || impact > a - MARGE) continue;
            donner(combat, i, ordre);
            return;
        }
    }
    return {
        oublier() { attente = 0; },
        jouer(combat, i, dt) {
            const moi = combat.b[i], lui = combat.b[1 - i], reste = lui.duree - lui.age;
            const contact = lui.etat === 'frappe' ? COUPS_BOXE[lui.coup].impact - lui.age : 0, arrive = contact > 0;
            // Mal parti : tant qu'un lourd s'annule, il lève sa garde
            moi.garde = moi.etat === 'frappe' && moi.coup === 'lourd' && moi.age <= R.feinte - MARGE
                && (lui.etat === 'esquive' || (arrive && contact < COUPS_BOXE.lourd.impact - moi.age));
            if (!combat.libre(moi)) return;
            attente += dt;
            if (arrive) { if (contact <= R.esquive / 2) combat.ordonner(i, 'esquive'); return; }
            if (['ouvert', 'decouvert', 'sonne', 'frappe'].includes(lui.etat)) placer(combat, i, 0, reste);
            else if (lui.etat === 'esquive') { if (!lui.reussie) placer(combat, i, reste, reste + R.decouvert); }
            else if ((lui.etat === 'repos' || lui.etat === 'garde') && attente > PATIENCE) donner(combat, i, lui.etat === 'garde' ? 'lourd' : 'rapide');
        }
    };
}

const BotParfait = (() => {
    const CODE = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a', 'enter'];
    const ENVERS = [...CODE.slice(0, -1).reverse(), 'enter'], [ENDROIT, INVERSE] = [CODE, ENVERS].map(l => l.join());
    let tapees = [];
    const etats = { actif: false, peau: false };
    const temoin = el('div', 'hidden', T('🥊 BOT PARFAIT'));   // on doit toujours savoir s'il est allumé
    temoin.id = 'temoin-bot';
    $('game-container').append(temoin);
    // À l'endroit, le bot ; à l'envers, la peau. (Avant tous les autres raccourcis : ce fichier est chargé avant a_deux.js)
    window.addEventListener('keydown', e => {
        if (e.repeat || !e.key || !BoxeADeux.possible()) return;
        tapees = [...tapees, e.key.toLowerCase()].slice(-CODE.length);
        const suite = tapees.join();
        if (suite !== ENDROIT && suite !== INVERSE) return;
        tapees = [];
        e.preventDefault();
        e.stopImmediatePropagation();
        if (suite === INVERSE) {
            etats.peau = !etats.peau;
            Succes.notifier(T(etats.peau ? '🧟 Peau du zombie boxeur : enfilée' : '🧟 Peau du zombie boxeur : retirée'), true);
            return;
        }
        etats.actif = !etats.actif;
        temoin.classList.toggle('hidden', !etats.actif);
        Succes.notifier(T(etats.actif ? '🥊 Bot parfait : il boxe à ta place' : '🥊 Bot parfait : à toi de jouer'), true);
    }, true);
    return etats;
})();
