/* =========================================================================
   MANETTE (Gamepad API, PC)
   En partie : stick gauche ou croix pour monter/descendre (analogique), A ou gâchette droite pour tirer (maintenu = tir
   automatique), X / LB / RB pour le pouvoir spécial, Y pour acheter une vie,
   Start pour la pause. Dans les écrans : A pour valider (jouer, rejouer,
   reprendre), B pour revenir (fermer un écran, retour au menu) ; en pause, X pour recommencer ;
   pendant une discussion, B pour la réplique précédente, Start pour la pause et Y pour tout passer ;
   au menu, Y pour continuer la campagne.
   Vibrations de la manette : Son.vibrer (audio.js).
   ========================================================================= */
(() => {
    const ZONE_MORTE = 0.3;
    // Boutons « standard » (Xbox / PlayStation) : numéros de la Gamepad API
    const BOUTONS = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, rt: 7, start: 9, haut: 12, bas: 13, gauche: 14, droite: 15 };
    const visible = id => { const e = document.getElementById(id); return e && !e.classList.contains('hidden'); };
    const cliquer = id => document.getElementById(id).click();

    /* Dans un écran à choix (boutique des Vagues, caisses, vestiaire) : la croix ou le stick passe
       d'un bouton à l'autre, A appuie sur celui qui a le focus. Renvoie true si l'appui a servi. */
    function naviguer(id, b, appui) {
        const ecran = document.getElementById(id);
        const boutons = [...ecran.querySelectorAll('button')].filter(x => !x.disabled && x.offsetParent !== null);
        if (!boutons.length) return false;
        const i = boutons.indexOf(document.activeElement);
        // (le stick : un cran quand on le pousse ; la croix : un cran par appui, même tenue)
        const sens = appui('bas') || appui('droite') || (b.axeBas && !avant.axeBas) ? 1
            : appui('haut') || appui('gauche') || (b.axeHaut && !avant.axeHaut) ? -1 : 0;
        if (sens) { boutons[i < 0 ? 0 : (i + sens + boutons.length) % boutons.length].focus(); return true; }
        if (appui('a') && i >= 0) { boutons[i].click(); return true; }
        return false;
    }

    let avant = {};          // boutons enfoncés à l'image précédente (pour détecter les appuis)
    let axeManette = false;  // c'est la manette qui a réglé commandes.axe
    let tirManette = false;
    let avanceManette = false;
    let boucleLancee = false;

    function lire(gp) {
        const b = {};
        for (const [nom, i] of Object.entries(BOUTONS)) b[nom] = Boolean(gp.buttons[i] && gp.buttons[i].pressed);
        b.axe = Math.abs(gp.axes[1] || 0) > ZONE_MORTE ? gp.axes[1] : (b.bas ? 1 : 0) - (b.haut ? 1 : 0);
        b.axeHaut = (gp.axes[1] || 0) < -0.5; b.axeBas = (gp.axes[1] || 0) > 0.5;
        b.avance = b.droite || (gp.axes[0] || 0) > 0.5;   // avancer (chapitre 4 : la route de la centrale)
        return b;
    }

    function en_partie(b, appui) {
        if (appui('start')) mettre_en_pause(true);
        else if (!du_mode('manette', b, appui, commander)) commander(b, appui);   // (à deux, c'est le mode qui sait qui la tient)
    }
    function commander(b, appui) {
        // Déplacement : la manette ne reprend la main que quand on la touche
        if (b.axe !== 0) { commandes.axe = b.axe; axeManette = true; } else if (axeManette) { commandes.axe = 0; axeManette = false; }
        // Tir : maintenu = tir automatique
        if (b.a || b.rt) { commandes.tir = commandes.tirAuto = true; tirManette = true; } else if (tirManette) { commandes.tir = commandes.tirAuto = false; tirManette = false; }
        if (b.avance) { commandes.avancer = true; avanceManette = true; } else if (avanceManette) { commandes.avancer = false; avanceManette = false; }
        if (appui('x') || appui('lb') || appui('rb')) activer_pouvoir();
        if (appui('y')) acheter_vie();
    }

    function dans_les_ecrans(b, appui) {
        if (tirManette || axeManette || avanceManette) { relacher_commandes(); tirManette = axeManette = avanceManette = false; }
        if (visible('triche-overlay')) { if (appui('b')) cliquer('btn-close-triche'); return; }
        // L'écran PAUSE (aussi par-dessus une discussion ; les réglages, eux, passent devant)
        if (visible('pause-overlay') && !visible('options-overlay')) {
            if (appui('start') || appui('a')) fermer_pause();
            else if (appui('x')) cliquer('btn-recommencer');
            else if (appui('b')) cliquer('btn-pause-menu');
            return;
        }
        if (reprise !== null) { if (appui('start')) ouvrir_pause(); return; }   // le 3, 2, 1 de la reprise
        // Quelqu'un parle, ou une scène de la campagne se joue : A pour la suite
        if (en_discussion() && !visible('options-overlay')) {
            if (appui('a')) Instructeur.valider();
            else if (appui('b') || appui('gauche')) Instructeur.revenir();
            else if (appui('y')) passer_discussion();
            else if (appui('start')) ouvrir_pause();
            return;
        }
        if (visible('ecran-titre') && !document.getElementById('ecran-titre').classList.contains('sortie')) {
            // « Appuie sur une touche » : n'importe quel bouton de la manette
            if (Object.keys(BOUTONS).some(appui)) document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' }));
            return;
        }
        if (visible('boutique-overlay')) {   // boutique des vagues (la partie y est en pause, donc avant la pause)
            if (!Vagues.boutique_prete()) return;   // le temps de lâcher A
            // La croix passe d'une carte à l'autre et A la prend ; une fois l'amélioration choisie,
            // Start (ou A) lance la vague suivante
            if (naviguer('boutique-overlay', b, appui)) return;
            if (appui('a') || appui('start')) Vagues.vague_suivante();
            return;
        }
        // Les réglages, ouverts en pleine partie : B les ferme (la partie reste en pause dessous)
        if (visible('options-overlay')) {
            if (appui('b')) cliquer('btn-close-options');
            return;
        }
        if (visible('game-over-overlay')) {
            if (typeof ouvertureFin !== 'undefined' && performance.now() - ouvertureFin < 600) return;
            if (appui('a') || appui('start')) cliquer(visible('btn-mission-suivante') ? 'btn-mission-suivante' : 'btn-retry');
            else if (appui('x') && visible('btn-retour-campagne')) cliquer('btn-retour-campagne');
            else if (appui('b')) cliquer('btn-return-menu');
            return;
        }
        if (visible('choix-variante') && naviguer('choix-variante', b, appui)) return;   // (la croix va jusqu'aux petites cartes)
        // Ces deux écrans sont aussi dans ECRANS_FERMABLES (B pour revenir) : leurs autres boutons passent avant
        const choix = visible('choix-variante') && (appui('a') ? 'btn-classique' : appui('x') ? 'btn-vagues' : appui('y') ? 'btn-campagne' : null);
        if (choix) { cliquer(choix); return; }
        if (visible('choix-perso-mission')) {
            if (naviguer('choix-perso-mission', b, appui)) return;
            if (appui('b')) cliquer('btn-close-choix-perso');
            return;
        }
        if (visible('campagne-overlay') && appui('a')) { const d = document.getElementById('campagne-liste').dataset.derniere; if (d) Campagne.lancer(d); return; }
        // Les caisses, le vestiaire et les statistiques : la croix choisit (ouvrir, une tenue, un onglet…), A appuie
        for (const id of ['premium-overlay', 'vestiaire-overlay', 'loot-overlay', 'stats-overlay', 'regles-overlay', 'mesure-overlay', 'relais-overlay', 'deux-overlay']) if (visible(id) && naviguer(id, b, appui)) return;
        const ouvert = ecran_ouvert();   // (les écrans à refermer avec B : menu.js)
        if (ouvert) { if (appui('b')) cliquer(ouvert[1]); return; }
        if (visible('main-menu') && appui('y') && visible('btn-continuer')) { cliquer('btn-continuer'); return; }
        if (visible('main-menu') && (appui('a') || appui('start'))) cliquer('btn-start');
    }

    function boucle() {
        const gp = [...navigator.getGamepads()].find(g => g && g.connected);
        if (gp) {
            const b = lire(gp);
            const appui = nom => b[nom] && !avant[nom];
            if (partie_en_cours()) en_partie(b, appui); else dans_les_ecrans(b, appui);
            avant = b;
        }
        requestAnimationFrame(boucle);
    }

    window.addEventListener('gamepadconnected', () => {
        Succes.notifier(T('🎮 Manette connectée : A tirer · X pouvoir · Y acheter une vie · Start pause'));
        Son.vibrer(0.4, 150);
        maj_ecrans_a_deux();
        avant = {};
        if (!boucleLancee) { boucleLancee = true; requestAnimationFrame(boucle); }
    });
    window.addEventListener('gamepaddisconnected', () => { relacher_commandes(); axeManette = tirManette = false; maj_ecrans_a_deux(); });
})();
