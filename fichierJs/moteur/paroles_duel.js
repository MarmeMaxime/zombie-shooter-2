/* =========================================================================
   CE QUE DEUX BOXEURS SE DISENT PENDANT LEUR DUEL (duel_boxe.js), en bas de l'écran :
   jamais deux à la fois, et chaque phrase une seule fois par match.
   ========================================================================= */
function paroles_duel() {
    // Pour chaque moment : le zombie, puis le Sergent. Ses grognements sont presque des mots
    const PHRASES = {
        entree: ['Hrrr… rrring.', 'Toi, je t\'ai déjà vu esquiver des balles.'],
        deuxieme: ['Dhheuuu…', 'Bon. Il apprend, lui aussi.'],
        derniere: ['Grrroisss…', 'La dernière. Après, l\'un de nous deux se recouche.'],
        lutte: ['Nnnnggghhh !', 'Pousse, le mort. Pousse.'],
        rafale: ['Gah ! Dhah ! Gah ! Dhah !', 'Plus vite !'],
        esquive: ['Hé… hé… hé.', 'Trop lent.'],
        touche: ['Hourgh.', 'Ça, je l\'ai senti.'],
        dosAuMur: ['Mmmal… pas… mmmal…', 'J\'ai connu pire. Un mardi.'],
        aTerre: ['…hhhuit… nnneuf… NNNON.', 'Pas maintenant.'],
        ilSeReleve: ['Encccorrre.', 'Évidemment.'],
        victoire: ['Chhhammm… pion.', 'Va dormir, champion. Tu l\'as mérité.'],
        defaite: ['Mmmerrr… ci.', 'Mon entraîneur t\'aurait adoré.']
    };
    const QUI = ['boxeurZombie', 'sergent'], SOUFFLE = 0.3;   // (entre une phrase et sa réponse)
    let file = [], enCours = null, derniere = '', silence = 0;   // silence : depuis que plus personne ne parle
    const dites = new Set();
    const cle = f => f.quand + f.qui, phrase = (quand, qui) => ({ quand, qui });
    // La phrase affichée est l'une des leurs, ou le Sergent dit autre chose, qu'on ne coupe pas (sergent_boxe.js)
    const a_eux = () => BoxeADeux.phrase()?.texte === derniere;
    const ailleurs = () => Boolean(BoxeADeux.phrase()) && !a_eux();

    function parler(f) {
        if (dites.has(cle(f))) return;
        dites.add(cle(f));
        if (a_eux() && BoxeADeux.phrase().t < 1.2) dites.delete(cle(enCours));   // coupée trop tôt pour être lue : il pourra la redire
        enCours = f;
        derniere = PHRASES[f.quand][f.qui];
        silence = 0;
        BoxeADeux.dire(QUI[f.qui], derniere);
        if (f.qui === 0) Son.effet('grognement');
    }
    // Un grand moment : l'un parle aussitôt, l'autre lui répond
    function echange(un, deux) {
        file = [];
        if (ailleurs()) { file = [un, deux].filter(f => f.qui === 0); return; }
        parler(un);
        file.push(deux);
    }
    // Il le dit si personne n'a parlé depuis assez longtemps ; sinon, ce sera pour une autre fois
    function glisser(quand, qui, calme) {
        const f = phrase(quand, qui);
        if (!file.length && !BoxeADeux.phrase() && silence >= calme && !dites.has(cle(f))) parler(f);
    }
    return {
        DUREE: 2.6,
        enCours: a_eux,
        glisser,
        maj(dt) {
            silence = BoxeADeux.phrase() ? 0 : silence + dt;
            if (file.length && silence >= SOUFFLE) parler(file.shift());
        },
        taire() { file = []; if (a_eux()) BoxeADeux.taire(); },
        ensemble: quand => echange(phrase(quand, 1), phrase(quand, 0)),
        // Celui qu'on croit K.-O. ; l'autre commente
        relever: qui => echange(phrase('aTerre', qui), phrase('ilSeReleve', 1 - qui)),
        finir(gagnant) { if (ailleurs()) file = []; else echange(phrase('victoire', gagnant), phrase('defaite', 1 - gagnant)); },
        // L'un ou l'autre, et l'autre la fois suivante
        au_hasard(quand) {
            const qui = Math.random() < 0.5 ? 0 : 1;
            glisser(quand, dites.has(quand + qui) ? 1 - qui : qui, SOUFFLE);
        }
    };
}
