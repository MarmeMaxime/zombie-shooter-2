/* =========================================================================
   OPTIONS : son, touches du clavier, langue (bouton ⚙️)
   - Touches : chaque action a une liste de touches (codes physiques du
     clavier, KeyboardEvent.code, ou boutons de la souris : 'Souris0' à gauche,
     1 pour la molette, 2 à droite). Le joueur peut en choisir une autre ; la
     touche est alors retirée des autres actions. « Par défaut » remet tout.
     Réglages gardés dans Sauvegarde.donnees.options.touches.
   - Dans les modes en solo, une action garde à la fois ses touches et son clic :
     changer l'un ne touche pas à l'autre.
   - Le mode à deux et la boxe ont leurs propres touches, sans rien changer aux
     autres (TOUCHES.duo, .boxe, .boxe2) : là, le clic remplace la touche.
   - Les noms affichés suivent la disposition du clavier quand le navigateur
     la connaît (AZERTY : la touche « KeyW » s'affiche Z).
   ========================================================================= */
const TOUCHES_DEFAUT = {
    haut: ['ArrowUp', 'KeyW', 'KeyZ'],
    bas: ['ArrowDown', 'KeyS'],
    avancer: ['ArrowRight', 'KeyD'],   // seulement dans les missions où l'on avance (chapitre 4 : la centrale)
    tir: ['Space', 'Souris0'],
    pouvoir: ['KeyE', 'ShiftLeft', 'ShiftRight', 'Souris2'],
    vie: ['KeyV', 'Souris1'],
    pause: ['Escape', 'KeyP']
};
const ACTIONS_TOUCHES = [['haut', 'Monter'], ['bas', 'Descendre'], ['avancer', 'Avancer'], ['tir', 'Tirer'], ['pouvoir', 'Pouvoir spécial'], ['vie', 'Acheter une vie'], ['pause', 'Pause']];
// Celles du mode à deux et de la boxe finissent par le numéro du joueur : 'tir2', celle du second
const ACTIONS_DUO = [['haut', 'Monter'], ['bas', 'Descendre'], ['tir', 'Tirer'], ['pouvoir', 'Pouvoir spécial'], ['vie', 'Acheter une vie']];
const ACTIONS_BOXE = [['rapide', 'Coup rapide'], ['lourd', 'Coup lourd'], ['esquive', 'Esquiver'], ['garde', 'Se garder'], ['uppercut', 'Uppercut']];
const BOXE_J1 = { rapide1: ['Space'], lourd1: ['KeyD'], esquive1: ['KeyW', 'KeyZ'], garde1: ['KeyS'], uppercut1: ['KeyE'] };

const est_clic = code => code.startsWith('Souris');
// Un jeu de touches : une touche n'y fait jamais deux choses.
// lesDeux : chaque action garde ses touches et son clic, une touche remplace une touche et un clic un clic
function jeu_de_touches(defauts, choix, noms, lesDeux = false) {
    // choix : action -> codes choisis (absent = par défaut)

    // Touches choisies explicitement pour les autres actions que « action »
    const prises = action => Object.keys(choix).filter(b => b !== action && Array.isArray(choix[b])).flatMap(b => choix[b]);
    // Sans choix (ou une liste vide d'une ancienne sauvegarde) : les touches par défaut,
    // moins celles qu'une autre action a prises (une touche ne fait jamais deux choses)
    const libres = action => defauts[action].filter(c => !prises(action).includes(c));
    function liste(action) {
        const choisies = choix[action];
        if (!Array.isArray(choisies) || !choisies.length) return libres(action);
        // (choisies avant que la souris ne serve : elles gardent leur clic, si personne ne l'a pris)
        return lesDeux && !choisies.some(est_clic) ? [...choisies, ...libres(action).filter(est_clic)] : choisies;
    }
    function action(code) {
        for (const a in defauts) if (liste(a).includes(code)) return a;
        return null;
    }
    // Libellé court d'une action (sa première touche), ou toutes ses touches
    const libelle = (a, toutes = false) => (liste(a).length ? (toutes ? [...new Set(liste(a).map(Touches.nom))].join(' / ') : Touches.nom(liste(a)[0])) : '—');   // Maj gauche et droite : un seul « Maj »

    function changer(a, code) {
        const pareille = c => !lesDeux || est_clic(c) === est_clic(code);
        const ranger = codes => codes.sort((c, d) => est_clic(c) - est_clic(d));   // le clavier d'abord : c'est la première touche qu'on montre partout
        const avant = Object.fromEntries(Object.keys(defauts).map(b => [b, liste(b)]));
        const anciennes = avant[a].filter(c => c !== code && pareille(c));
        choix[a] = ranger([...avant[a].filter(c => !pareille(c)), code]);   // d'abord : une touche libérée en route irait à une autre action
        for (const b in defauts) {
            if (b === a || !avant[b].includes(code)) continue;   // seule l'action qui avait cette touche change
            const reste = avant[b].filter(c => c !== code);   // la touche quitte les autres actions
            // … mais aucune action ne reste sans touche : elle prend alors l'ancienne touche de « a » (échange)
            const echange = reste.some(pareille) ? [] : anciennes.length ? anciennes.slice(0, 1) : libres(b).filter(c => c !== code && pareille(c));
            choix[b] = ranger([...reste, ...echange]);
        }
        Sauvegarde.sauver();
        Touches.maj_affichages();
    }
    function par_defaut() {
        for (const a in choix) delete choix[a];
        Sauvegarde.sauver();
        Touches.maj_affichages();
    }
    return { action, libelle, liste, changer, par_defaut, noms };
}

// Le bouton de souris d'un évènement : 'Souris0' (gauche), 'Souris1' (molette), 'Souris2' (droit).
// Sur Mac, Ctrl + clic est un clic droit, jusqu'à ce qu'on relâche le bouton
const SUR_MAC = /Mac/.test(navigator.platform || '');
let ctrlClic = false;
function code_souris(e) {
    if (e.type === 'mousedown') ctrlClic = SUR_MAC && e.button === 0 && e.ctrlKey;
    return 'Souris' + (ctrlClic && e.button === 0 ? 2 : e.button);
}

const Touches = (() => {
    const AZERTY = { KeyQ: 'A', KeyW: 'Z', KeyA: 'Q', KeyZ: 'W', Semicolon: 'M', KeyM: ',' };
    const jeu = jeu_de_touches(TOUCHES_DEFAUT, Sauvegarde.donnees.options.touches, ACTIONS_TOUCHES, true), { libelle, liste } = jeu;
    let disposition = null;                             // code -> caractère du clavier réel

    function nom(code) {
        const speciaux = {
            Souris0: T('Clic gauche'), Souris1: T('Clic molette'), Souris2: T('Clic droit'),
            Space: T('Espace'), Escape: T('Échap'), ShiftLeft: T('Maj'), ShiftRight: T('Maj'), Enter: T('Entrée'),
            Backspace: T('Retour arrière'), Delete: T('Suppr'), Tab: 'Tab', ControlLeft: 'Ctrl', ControlRight: 'Ctrl',
            AltLeft: 'Alt', AltRight: 'Alt Gr', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→'
        };
        if (speciaux[code]) return speciaux[code];
        if (disposition && disposition.get(code)) return disposition.get(code).toUpperCase();
        // (Firefox ne dit pas quel clavier c'est : en français, un AZERTY)
        if (!disposition && AZERTY[code] && /^fr(-FR|-BE)?$/i.test(navigator.language || '')) return AZERTY[code];
        if (/^Key[A-Z]$/.test(code)) return code.slice(3);
        if (/^Digit\d$/.test(code)) return code.slice(5);
        if (/^Numpad/.test(code)) return 'Num ' + code.slice(6);
        if (/^Souris/.test(code)) return T('Souris {n}', { n: Number(code.slice(6)) + 1 });
        return code;
    }

    // Partout où une touche est écrite : HUD, tutoriel, bouton du pouvoir
    function maj_affichages() {
        for (const el of document.querySelectorAll('[data-touche]')) el.textContent = libelle(el.dataset.touche);
        for (const el of document.querySelectorAll('[data-touches]')) {
            el.replaceChildren(...el.dataset.touches.split(',').flatMap(a => [...liste(a).filter(c => !est_clic(c)).slice(0, 2), ...liste(a).filter(est_clic)]).map(code => {
                const k = document.createElement('div');
                k.className = 'key' + (code === 'Space' ? ' key-space' : '');
                k.textContent = nom(code);
                return k;
            }));
        }
        if (typeof maj_hud_pouvoir === 'function') chacun(maj_hud_pouvoir);
        if (typeof Options !== 'undefined') Options.remplir_touches();
        if (typeof maj_ecrans_a_deux === 'function') maj_ecrans_a_deux();
    }

    // Disposition réelle du clavier (Chrome, Edge) : AZERTY, QWERTZ…
    if (typeof navigator !== 'undefined' && navigator.keyboard && navigator.keyboard.getLayoutMap) {
        navigator.keyboard.getLayoutMap().then(carte => { disposition = carte; maj_affichages(); }).catch(() => {});
    }

    return { ...jeu, nom, maj_affichages };
})();

const TOUCHES = (() => {
    const o = Sauvegarde.donnees.options, chacun = (noms, n) => noms.map(([a, nom]) => [a + n, nom, n]);
    return {
        jeu: Touches,
        duo: jeu_de_touches({
            haut1: ['KeyW', 'KeyZ'], bas1: ['KeyS'], tir1: ['Space'], pouvoir1: ['KeyE'], vie1: ['KeyQ'],
            haut2: ['ArrowUp'], bas2: ['ArrowDown'], tir2: ['Souris0'], pouvoir2: ['Souris2'], vie2: ['Souris1']
        }, o.touchesDuo, [...chacun(ACTIONS_DUO, 1), ...chacun(ACTIONS_DUO, 2)]),
        boxe: jeu_de_touches(BOXE_J1, o.touchesBoxe, ACTIONS_BOXE.map(([a, nom]) => [a + 1, nom])),
        boxe2: jeu_de_touches({ ...BOXE_J1, rapide2: ['Souris0'], lourd2: ['Souris2'], esquive2: ['ArrowUp'], garde2: ['ArrowDown'], uppercut2: ['Souris1'] },
            o.touchesBoxe2, [...chacun(ACTIONS_BOXE, 1), ...chacun(ACTIONS_BOXE, 2)])
    };
})();

/* ---------- Secousses et flashs ----------
   Réduits, l'écran bouge et s'illumine cinq fois moins. Ça ne change que l'image, jamais les règles. */
const effets_reduits = () => Sauvegarde.donnees.options.effetsReduits;
const doux = force => (effets_reduits() ? force * 0.2 : force);   // une secousse, ou l'opacité d'un flash

/* ---------- Écran des options ---------- */
const Options = (() => {
    const ecran = $('options-overlay');
    const curseurs = { musique: $('vol-musique'), effets: $('vol-effets') };
    let attente = null;   // ce dont on attend la nouvelle touche : { famille, action }

    function maj_son() {
        const muet = !Son.estActif() || (Son.volume('musique') === 0 && Son.volume('effets') === 0);
        $('btn-options').classList.toggle('muet', muet);
        $('btn-son-actif').textContent = Son.estActif() ? T('Son : activé') : T('Son : coupé');
        $('btn-vibrations').textContent = Son.vibrations() ? T('Vibrations : activées') : T('Vibrations : coupées');
        $('btn-conseils').textContent = Sauvegarde.donnees.options.conseils ? T('Conseils du sergent : activés') : T('Conseils du sergent : coupés');
        $('btn-secousses').textContent = effets_reduits() ? T('Secousses et flashs : réduits') : T('Secousses et flashs : normaux');
        document.documentElement.style.setProperty('--doux', doux(1));   // (les tremblements et la lumière des caisses : styles.css)
        for (const quoi in curseurs) curseurs[quoi].value = Math.round(Son.volume(quoi) * 100);
    }

    function remplir_touches() {
        for (const [famille, touches] of Object.entries(TOUCHES)) $('touches-' + famille).replaceChildren(...touches.noms.map(([action, nom, joueur]) => {
            const attendue = attente && attente.famille === famille && attente.action === action;
            const ligne = el('button', 'ligne-touche' + (attendue ? ' attente' : ''),
                el('span', '', (joueur ? T('Joueur {n}', { n: joueur }) + ' : ' : '') + T(nom)),
                el('span', 'key', attendue ? T('Appuie ou clique… (Échap pour annuler)') : touches.libelle(action, true)));
            ligne.addEventListener('click', () => { attente = { famille, action }; remplir_touches(); });
            return ligne;
        }));
    }

    const en_partie = () => !$('game-view').classList.contains('hidden');
    function remplir_langues() {
        const choisie = Langue.en_attente() ? Sauvegarde.donnees.options.langue : Langue.code;
        $('langue-attente').classList.toggle('hidden', !Langue.en_attente());
        // (une langue pas encore apprise n'apparaît pas du tout : c'est une surprise)
        $('liste-langues').replaceChildren(...Object.entries(LANGUES).filter(([code]) => Langue.connue(code)).map(([code, l]) => {
            const b = document.createElement('button');
            b.className = 'bouton-langue' + (code === choisie ? ' active' : '');
            b.textContent = l.nom;
            b.addEventListener('click', () => {
                Son.bouton();
                Langue.choisir(code);
                // Changer de langue recharge la page : pas en pleine partie, elle serait perdue
                if (en_partie() || !Langue.appliquer('btn-options')) remplir_langues();
            });
            return b;
        }));
    }

    // famille : la liste de touches à montrer tout de suite (les écrans du mode à deux et de la boxe)
    function ouvrir(famille) {
        if (typeof annuler_reprise === 'function') annuler_reprise();   // (pendant le 3, 2, 1 : retour à la pause)
        if (typeof etat !== 'undefined' && etat.enCours && !etat.pause) mettre_en_pause(true);   // on ne joue pas pendant les réglages
        attente = null;
        maj_son();
        remplir_touches();
        remplir_langues();
        // La boxe s'ouvre dans la campagne : avant, ses touches n'apparaissent pas
        const boxe = BoxeADeux.possible();
        for (const e of ecran.querySelectorAll('.touches-boxe')) e.classList.toggle('hidden', !boxe);
        ecran.classList.remove('hidden');
        ecran.firstElementChild.scrollTop = 0;
        if (famille) $('touches-' + famille).previousElementSibling.previousElementSibling.scrollIntoView({ block: 'start' });
    }
    function fermer() { attente = null; ecran.classList.add('hidden'); }

    // Capture de la nouvelle touche, avant tous les autres raccourcis (pause, tir…)
    window.addEventListener('keydown', e => {
        if (!attente) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        choisir(e.code === 'Escape' ? null : e.code);
    }, true);
    function choisir(code) {
        const { famille, action } = attente;
        attente = null;
        if (code) TOUCHES[famille].changer(action, code);
        remplir_touches();
    }
    // Un bouton de la souris : ce clic-là ne presse rien d'autre
    let avaler = false;
    window.addEventListener('mousedown', e => {
        avaler = Boolean(attente);
        if (!avaler) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        choisir(code_souris(e));
    }, true);
    for (const quoi of ['mouseup', 'click', 'auxclick', 'contextmenu']) window.addEventListener(quoi, e => { if (avaler && (quoi !== 'click' || e.detail)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

    $('btn-options').addEventListener('click', () => ouvrir());
    $('btn-close-options').addEventListener('click', fermer);
    for (const famille in TOUCHES) $('defaut-' + famille).addEventListener('click', () => { attente = null; TOUCHES[famille].par_defaut(); });
    $('btn-son-actif').addEventListener('click', () => { Son.setActif(!Son.estActif()); maj_son(); });
    $('btn-conseils').addEventListener('click', () => {
        const o = Sauvegarde.donnees.options;
        o.conseils = !o.conseils;
        Sauvegarde.sauver();
        maj_son();
    });
    $('btn-secousses').addEventListener('click', () => {
        const o = Sauvegarde.donnees.options;
        o.effetsReduits = !o.effetsReduits;
        Sauvegarde.sauver();
        maj_son();
    });
    $('btn-vibrations').addEventListener('click', () => { Son.setVibrations(!Son.vibrations()); maj_son(); Son.vibrer(0.5, 120); });
    for (const [quoi, curseur] of Object.entries(curseurs)) {
        curseur.addEventListener('input', () => { Son.setVolume(quoi, curseur.value / 100); maj_son(); });
        // Un petit son pour entendre le nouveau volume des effets ; puis on rend le clavier au jeu
        curseur.addEventListener('change', () => { if (quoi === 'effets') Son.bouton(); curseur.blur(); });
    }

    maj_son();
    return { ouvrir, remplir_touches };
})();
