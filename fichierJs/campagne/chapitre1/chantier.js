/* =========================================================================
   LE CHANTIER (chapitre 1, la réparation du mur) : tenir pendant que les
   réparateurs travaillent. Le mur avance tant qu'aucun zombie n'est près de
   lui ; sinon ils se mettent à l'abri et tout s'arrête. Mur fini : gagné.
   Réglages de la mission (m.chantier), chacun { normal, hardcore } : seuil (à quelle
   distance un zombie les fait fuir, en x du monde de référence), duree (secondes de travail).
   Une règle de mission : le moteur (campagne.js) l'appelle quand la mission
   a un champ « chantier » (REGLES_MISSION, histoire.js).
   ========================================================================= */
REGLES_MISSION.chantier = (() => {
    let M = null, m = null, chantier = null;

    function demarrer(contexte) {
        M = contexte;
        m = M.m;
        chantier = { avance: 0, arret: false };
    }

    /* Le chantier avance tant qu'aucun zombie n'est près du mur ; sinon les
       réparateurs se mettent à l'abri et tout s'arrête. */
    function maj_chantier(dt) {
        const seuil = m.chantier.seuil[etat.mode] * MONDE.echelleX;
        const arret = zombies.some(z => z.x < seuil);
        if (arret !== chantier.arret) { chantier.arret = arret; M.hud(); }
        if (arret) return;
        const avant = Math.floor(100 * chantier.avance);
        chantier.avance = Math.min(1, chantier.avance + dt / m.chantier.duree[etat.mode]);
        if (Math.floor(100 * chantier.avance) !== avant) M.hud();
        if (chantier.avance >= 1) M.terminer(true);
    }

    function hud() {
        return T('🔨 Mur : {n} %', { n: Math.floor(100 * chantier.avance) }) + (chantier.arret ? ' ' + T('⏸ à l\'abri !') : '');
    }

    return {
        demarrer, hud,
        arreter: () => { chantier = null; },
        maj: maj_chantier,
        tue: () => true,   // l'objectif, c'est le mur : les zombies abattus ne comptent pas
        resume: () => T('Couvrir la réparation du mur')
    };
})();
