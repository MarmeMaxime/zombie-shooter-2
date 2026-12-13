/* =========================================================================
   LANGUES : français (langue d'origine du jeu), anglais, espagnol, zombie et renard.
   - T('texte français', { variables }) renvoie le texte dans la langue choisie
     (dictionnaire : traductions.js) ; {x} est remplacé par la variable x.
   - Les langues zombie et renard sont générées : chaque mot devient un cri, toujours
     le même pour le même mot ; nombres, emojis et ponctuation restent lisibles.
   - Le renard s'apprend en débloquant Lassie (champ « perso »).
   - Le texte écrit directement dans la page (index.html) est traduit au
     chargement ; changer de langue recharge la page, sous un voile noir, et on revient
     où on en était (EcranTitre.reprendre). En pleine partie, on attend le retour au menu.
   - Ce qui est marqué data-langue-fixe n'est jamais traduit (titre du jeu,
     noms des langues, pour pouvoir toujours revenir en arrière).
   ========================================================================= */
const LANGUES = {
    fr: { nom: 'Français', locale: 'fr-FR' },
    en: { nom: 'English', locale: 'en-GB' },
    es: { nom: 'Español', locale: 'es-ES' },
    zombie: {
        nom: 'Zombie 🧟', locale: 'fr-FR',
        cris: ['grr', 'arrgh', 'brains', 'uuh', 'rhaa', 'mmh', 'gnn', 'hrr', 'blarg', 'aah', 'grou', 'urgh', 'braa', 'heuu'],
        etirer: (cri, n) => cri.padEnd(n, cri[cri.length - 1]).slice(0, n)      // un long râle : « grrrrr »
    },
    renard: {
        nom: 'Renard 🦊', locale: 'fr-FR', perso: 'lassie',
        cris: ['yip', 'yap', 'kon', 'wif', 'kyu', 'glap', 'ouap', 'nyip', 'kekk', 'snif', 'kyah', 'raow', 'awou', 'miw'],
        etirer: (cri, n) => {                                                   // un jappement : « yiiip », et deux pour un mot long : « yip-yiiip »
            const debut = n > 6 ? cri + '-' : '';
            return debut + cri.replace(/[aeiou]/, v => v.repeat(Math.max(1, n - debut.length - cri.length + 1)));
        }
    }
};

const Langue = (() => {
    const options = Sauvegarde.donnees.options;
    // Une langue liée à un perso ne se parle qu'une fois ce perso débloqué
    const connue = c => Object.hasOwn(LANGUES, c) && (!LANGUES[c].perso || Sauvegarde.donnees.persosDebloques.includes(LANGUES[c].perso));
    const code = connue(options.langue) ? options.langue : 'fr';
    const colonne = { en: 0, es: 1 }[code];

    // Langues générées : un cri par mot, étiré à la longueur du mot d'origine
    const { cris, etirer } = LANGUES[code];
    function crier(texte) {
        return texte.replace(/\{[^}]+\}|[A-Za-zÀ-ÿŒœ]+(?:['’-][A-Za-zÀ-ÿŒœ]+)*/g, mot => {
            if (mot.startsWith('{') || mot.length < 2) return mot;
            let h = 0;
            for (const c of mot.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
            const z = etirer(cris[h % cris.length], Math.min(Math.max(mot.length, 3), 10));
            if (mot.length > 1 && mot === mot.toUpperCase()) return z.toUpperCase();
            if (mot[0] === mot[0].toUpperCase()) return z[0].toUpperCase() + z.slice(1);
            return z;
        });
    }

    function traduire(texte) {
        if (code === 'fr' || !texte) return texte;
        if (cris) return crier(texte);
        const t = TRADUCTIONS[texte];
        return t ? t[colonne] : texte;
    }

    function T(texte, variables) {
        let res = traduire(texte);
        if (variables) for (const [k, v] of Object.entries(variables)) res = res.split(`{${k}}`).join(v);
        return res;
    }

    // Traduit les champs texte d'objets de données (noms, descriptions…) ; garde l'original dans _fr
    function traduire_objets(objets, champs) {
        for (const o of objets) {
            for (const c of champs) {
                if (typeof o[c] !== 'string') continue;
                (o._fr || (o._fr = {}))[c] = o[c];
                o[c] = T(o[c]);
            }
        }
    }

    // Texte de la page : nœuds texte et attributs title / aria-label
    function traduire_page(racine = document.body) {
        if (code === 'fr') return;
        const fixe = n => n.parentElement && n.parentElement.closest('[data-langue-fixe], script, style');
        const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
        const noeuds = [];
        while (marcheur.nextNode()) noeuds.push(marcheur.currentNode);
        for (const n of noeuds) {
            const brut = n.nodeValue, propre = brut.replace(/\s+/g, ' ').trim();
            if (!propre || !/[A-Za-zÀ-ÿ]{2}/.test(propre) || fixe(n)) continue;
            const debut = brut.match(/^\s*/)[0], fin = brut.match(/\s*$/)[0];
            n.nodeValue = debut + traduire(propre) + fin;
        }
        for (const el of racine.querySelectorAll('[title], [aria-label]')) {
            if (el.closest('[data-langue-fixe]')) continue;
            for (const a of ['title', 'aria-label']) if (el.hasAttribute(a)) el.setAttribute(a, traduire(el.getAttribute(a)));
        }
    }

    function choisir(nouveau) {
        if (!connue(nouveau)) return;
        options.langue = nouveau;
        Sauvegarde.sauver();
    }
    // La langue choisie n'est pas encore celle de l'écran (on était en partie)
    const en_attente = () => connue(options.langue) && options.langue !== code;
    // Passe à la langue choisie : la page se recharge (tout le texte est recalculé), puis on appuie
    // sur ce bouton du menu pour retrouver son écran. Rend false s'il n'y a rien à changer.
    function appliquer(bouton = '') {
        if (!en_attente()) return false;
        try { sessionStorage.setItem('zs2-reprise', bouton); } catch { /* stockage refusé : on repassera par l'écran titre */ }
        document.documentElement.classList.add('change-langue');
        setTimeout(() => location.reload(), 250);   // le temps que le voile tombe
        return true;
    }

    return { code, connue, T, traduire_objets, traduire_page, choisir, en_attente, appliquer, locale: LANGUES[code].locale };
})();
const T = Langue.T;

// Données de la config affichées au joueur
Langue.traduire_objets(Object.values(CONFIG.personnages), ['nom', 'description']);
Langue.traduire_objets(Object.values(CONFIG.armes), ['nom']);
Langue.traduire_objets(Object.values(CONFIG.pouvoirs), ['nom', 'description']);
Langue.traduire_objets([CONFIG.boss, CONFIG.fossoyeur, CONFIG.ferrailleur, CONFIG.candidat], ['nom']);
if (typeof document !== 'undefined' && document.documentElement) document.documentElement.lang = LANGUES[Langue.code].cris ? 'fr' : Langue.code;
