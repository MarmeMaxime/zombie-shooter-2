/* =========================================================================
   SAUVEGARDE
   - Une seule sauvegarde, versionnée, dans le stockage du navigateur.
   - Un historique de points de restauration (automatiques).
   - Export / import en fichier .json.

   Résistance aux mises à jour :
   - Chaque sauvegarde porte un numéro de version. Une mise à jour qui change
     le format ajoute une MIGRATION (voir plus bas) : les anciennes
     sauvegardes sont converties, jamais effacées.
   - Les champs manquants reprennent leur valeur par défaut, les champs de
     mauvais type aussi : une sauvegarde incomplète reste utilisable.
   - Les champs inconnus (venant d'une version plus récente) sont conservés.
   - Une sauvegarde illisible est mise de côté, pas supprimée.
   ========================================================================= */
const Sauvegarde = (() => {
    const FORMAT = 'zombie-shooter-2';
    const VERSION = 1;
    const CLE = 'zs2-sauvegarde';
    const CLE_HISTORIQUE = 'zs2-historique';
    const CLE_CORROMPUE = 'zs2-sauvegarde-illisible';
    const CLE_AVANT_TRICHES = 'zs2-avant-triches';
    const TAILLE_HISTORIQUE = 15;

    const defauts = () => ({
        perso: 'soldat',
        difficulte: 'normal',
        sousCafe: false,   // le café bizarre de Monsieur Andrée (cafe_bizarre.js)
        loot: { cranes: 0, grains: 0, possedes: [], dechets: {}, equipes: {}, ouvertes: 0 },
        // Ajoutés après coup : les anciennes sauvegardes les reçoivent vides, sans migration
        stats: { tues: {}, parties: 0, bossTues: 0, persosJoues: [], meilleurTemps: {}, meilleurScore: {}, mythiques: 0, persos: {}, esquives: 0, sprintsStoppes: 0, bouclierBrises: 0, pouvoirs: 0, soins: 0, esquivesBoxeur: 0, meilleureVague: 0 },
        succes: [],
        missions: [],
        persosDebloques: ['soldat'],
        son: { actif: true, musique: 0.8, effets: 0.8, vibrations: true },   // réglages du son (activé de base)
        options: { langue: 'fr', touches: {}, touchesDuo: {}, touchesBoxe: {}, touchesBoxe2: {}, conseils: true, effetsReduits: false, tutoPropose: false, conseilsVus: [] },                               // langue, touches choisies (options.js)
        bestiaire: [],
        nouveautes: [],   // tenues et monstres pas encore regardés (nouveautes.js)
        campagne: { introVue: false, intros: {}, missions: {}, meilleurs: {}, parfaites: {}, chapitres: {}, secrets: {}, exploits: {} },   // campagne.js : intros vues, missions réussies (normal, hardcore, cafe), records
        surMesure: { decor: 'desert', nuit: false, vitesse: 1, sans: [], regles: [] },   // la partie sur mesure (sur_mesure.js) ; sans : les monstres renvoyés ; regles : les bizarres (bizarreries.js)
        relais: { ordre: [], records: {} },   // l'ordre de l'équipe, et ses meilleurs temps (relais.js : « 3-hardcore » : secondes)
        duo: { mode: 'equipe', persos: [], manette: 2, records: {} },   // à deux (duo.js) : le perso de chacun, qui tient la manette (0 : personne), les records de l'équipe (« hardcore » : temps et score)
        boxe: { solo: [], deux: [], bots: [], ceintures: {}, sergentVu: false, sergentBattu: false },   // les boxeurs choisis (boxe_a_deux.js), les ceintures gagnées par difficulté (championnat.js)
        titre: ''
    });

    /* ---------- Migrations ----------
       MIGRATIONS[n] transforme des données de version n-1 en version n.
       Exemple pour une future v2 qui renommerait « cranes » en « monnaie » :
         2: d => { d.loot.monnaie = d.loot.cranes; delete d.loot.cranes; return d; }
       puis passer VERSION à 2. Rien d'autre à faire. */
    const MIGRATIONS = {
        // v0 = avant ce système : progression éparpillée dans plusieurs clés
        1: d => d
    };

    /* ---------- Outils ---------- */
    const lire = cle => { try { return localStorage.getItem(cle); } catch { return null; } };
    const ecrire = (cle, valeur) => { try { localStorage.setItem(cle, valeur); return true; } catch { return false; } };
    const copie = o => JSON.parse(JSON.stringify(o));
    const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
    const numVersion = v => (Number.isInteger(v) && v >= 0 ? v : 0);

    // Clés qui touchent au fonctionnement interne des objets JavaScript : jamais
    // reprises d'un fichier (un fichier retouché pourrait s'en servir pour tout casser)
    const CLES_INTERDITES = new Set(['__proto__', 'constructor', 'prototype']);
    function nettoyer(v) {
        if (Array.isArray(v)) return v.map(nettoyer);
        if (!estObjet(v)) return v;
        const res = {};
        for (const cle of Object.keys(v)) if (!CLES_INTERDITES.has(cle)) res[cle] = nettoyer(v[cle]);
        return res;
    }

    // Prend les valeurs de « source » quand leur type correspond à celui du défaut.
    // Les clés absentes des défauts sont gardées telles quelles (futures versions).
    function fusionner(defaut, source) {
        if (!estObjet(source)) return copie(defaut);
        const res = { ...source };
        for (const cle of Object.keys(defaut)) {
            const d = defaut[cle], s = source[cle];
            if (estObjet(d)) res[cle] = estObjet(s) ? (Object.keys(d).length ? fusionner(d, s) : { ...s }) : copie(d);
            // Toutes les listes de la sauvegarde sont des listes d'identifiants (texte)
            else if (Array.isArray(d)) res[cle] = Array.isArray(s) ? s.filter(x => typeof x === 'string') : copie(d);
            else if (typeof d === 'number') res[cle] = (typeof s === 'number' && Number.isFinite(s) && s >= 0) ? s : d;
            else res[cle] = typeof s === typeof d ? s : d;
        }
        return res;
    }

    // Contrôles qui dépassent le simple type : bornes et contenu des dictionnaires
    function valider(d) {
        d.son.musique = Math.min(1, d.son.musique);
        d.son.effets = Math.min(1, d.son.effets);
        const garder = (obj, test) => { for (const cle of Object.keys(obj)) if (!test(obj[cle])) delete obj[cle]; };
        garder(d.stats.persos, estObjet);
        for (const p of Object.values(d.stats.persos)) {
            if (p.records !== undefined && !estObjet(p.records)) delete p.records;
            if (p.records) garder(p.records, r => estObjet(r) && Object.values(r).every(Number.isFinite));
            if (p.meilleurTemps !== undefined && !estObjet(p.meilleurTemps)) p.meilleurTemps = {};
            if (p.meilleurTemps) garder(p.meilleurTemps, Number.isFinite);
            for (const [cle, v] of Object.entries(p)) if (typeof v === 'number' && !Number.isFinite(v)) delete p[cle];
        }
        garder(d.relais.records, v => Number.isFinite(v) && v >= 0);
        garder(d.loot.equipes, v => typeof v === 'string');
        garder(d.loot.dechets, v => Number.isFinite(v) && v >= 0);
        garder(d.duo.records, r => estObjet(r) && Object.values(r).every(v => Number.isFinite(v) && v >= 0));
        for (const quoi of ['touches', 'touchesDuo', 'touchesBoxe', 'touchesBoxe2']) garder(d.options[quoi], v => Array.isArray(v) && v.every(c => typeof c === 'string'));
        return d;
    }

    function migrer(version, donnees) {
        let v = numVersion(version);
        let d = nettoyer(donnees);
        while (v < VERSION) {
            v++;
            if (MIGRATIONS[v]) d = MIGRATIONS[v](d);
        }
        return valider(fusionner(defauts(), d));
    }

    // Empreinte FNV-1a : détecte un fichier abîmé ou retouché à la main
    function empreinte(texte) {
        let h = 0x811c9dc5;
        for (let i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
        return h.toString(16).padStart(8, '0');
    }

    /* ---------- Chargement ---------- */
    function charger() {
        const brut = lire(CLE);
        if (brut) {
            try {
                const obj = JSON.parse(brut);
                if (obj && obj.format === FORMAT && estObjet(obj.donnees)) {
                    // Sauvegarde d'une version plus récente du jeu : on lit ce qu'on comprend,
                    // et les champs inconnus restent intacts grâce à fusionner().
                    return { version: Math.max(numVersion(obj.version), VERSION), donnees: migrer(Math.min(numVersion(obj.version), VERSION), obj.donnees) };
                }
            } catch { /* illisible : traité juste en dessous */ }
            ecrire(CLE_CORROMPUE, brut);   // on garde une copie, au cas où

            // Sauvegarde illisible : on repart du point de restauration le plus récent
            try {
                const h = JSON.parse(lire(CLE_HISTORIQUE));
                if (Array.isArray(h) && h[0] && estObjet(h[0].donnees)) {
                    return { version: VERSION, donnees: migrer(Math.min(numVersion(h[0].version) || 1, VERSION), h[0].donnees) };
                }
            } catch { /* pas d'historique exploitable */ }
        }

        // Pas de sauvegarde au nouveau format : on récupère l'ancienne progression (v0)
        const ancien = defauts();
        try { const l = JSON.parse(lire('zs2-loot')); if (estObjet(l)) ancien.loot = l; } catch { /* rien */ }
        const p = lire('perso'); if (p) ancien.perso = p;
        return { version: VERSION, donnees: migrer(0, ancien) };
    }

    const lu = charger();
    let versionFichier = lu.version;
    const donnees = lu.donnees;

    function serialiser() {
        return JSON.stringify({ format: FORMAT, version: versionFichier, modifie: new Date().toISOString(), donnees });
    }

    // Navigation privée, stockage plein ou bloqué : on prévient une fois, au lieu de perdre la progression en silence
    let averti = false;
    function sauver() {
        if (ecrire(CLE, serialiser())) return;
        // Le stockage est peut-être plein de points de restauration : on garde les plus récents et on réessaie
        const h = historique();
        while (h.length) {
            h.splice(Math.max(1, Math.floor(h.length / 2)));
            if (h.length === 1) h.length = 0;
            ecrire(CLE_HISTORIQUE, JSON.stringify(h));
            if (ecrire(CLE, serialiser())) return;
        }
        if (averti || typeof Succes === 'undefined') return;
        averti = true;
        Succes.notifier(T('⚠ Impossible d\'enregistrer : ta progression sera perdue en fermant le jeu. Télécharge ta sauvegarde (💾).'));
    }

    sauver();   // écrit tout de suite au nouveau format (migration faite une fois pour toutes)

    /* ---------- Historique ---------- */
    function historique() {
        try { const h = JSON.parse(lire(CLE_HISTORIQUE)); return Array.isArray(h) ? h : []; } catch { return []; }
    }

    // raison : le texte en français (traduit à l'affichage, menu.js), params : ses valeurs
    function point_de_restauration(raison, params) {
        const h = historique();
        const dernier = h[0];
        const instantane = JSON.stringify(donnees);
        if (dernier && JSON.stringify(dernier.donnees) === instantane) return;   // rien n'a changé
        h.unshift({ date: new Date().toISOString(), raison, ...(params ? { params } : {}), version: versionFichier, donnees: JSON.parse(instantane) });
        // Stockage plein : on garde moins de points (les plus récents), plutôt que de n'en garder aucun de nouveau
        for (let n = TAILLE_HISTORIQUE; n >= 1; n = Math.floor(n / 2)) if (ecrire(CLE_HISTORIQUE, JSON.stringify(h.slice(0, n)))) return;
    }

    function remplacer(nouvelles) {
        for (const cle of Object.keys(donnees)) delete donnees[cle];
        Object.assign(donnees, nouvelles);
        sauver();
    }

    function restaurer(index) {
        const entree = historique()[index];
        if (!entree) return false;
        point_de_restauration('Avant restauration');
        remplacer(migrer(Math.min(numVersion(entree.version) || 1, VERSION), entree.donnees));
        return true;
    }

    /* ---------- Triches (triche.js) ----------
       La vraie progression est mise de côté à la première triche, hors de l'historique (qui finirait
       par l'effacer). donnees.triche dit que la sauvegarde en cours a déjà triché. */
    function garder_avant_triches() {
        if (donnees.triche) return true;
        if (!ecrire(CLE_AVANT_TRICHES, serialiser())) return false;
        donnees.triche = true;
        return true;
    }
    function annuler_triches() {
        if (!donnees.triche) return false;
        try {
            const obj = JSON.parse(lire(CLE_AVANT_TRICHES));
            const avant = migrer(Math.min(numVersion(obj.version), VERSION), obj.donnees);
            point_de_restauration('Avant d\'annuler les triches');
            remplacer(avant);
            return true;
        } catch { return false; }   // (pas de copie : une sauvegarde trichée, importée d'un autre ordinateur)
    }

    /* ---------- Fichier ---------- */
    function telecharger() {
        const contenu = { format: FORMAT, version: versionFichier, exporteLe: new Date().toISOString(), donnees };
        contenu.empreinte = empreinte(JSON.stringify(donnees));
        const blob = new Blob([JSON.stringify(contenu, null, 2)], { type: 'application/json' });
        const lien = document.createElement('a');
        lien.href = URL.createObjectURL(blob);
        lien.download = `zombie-shooter-2-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(lien);
        lien.click();
        lien.remove();
        setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
    }

    // Renvoie { ok, message, retouche } ; n'applique rien si le fichier est invalide
    function analyser(texte) {
        let obj;
        try { obj = JSON.parse(texte); } catch { return { ok: false, message: T('Ce fichier n\'est pas une sauvegarde lisible.') }; }
        if (!obj || obj.format !== FORMAT || !estObjet(obj.donnees)) {
            return { ok: false, message: T('Ce fichier n\'est pas une sauvegarde de Zombie Shooter 2.') };
        }
        const retouche = obj.empreinte !== empreinte(JSON.stringify(obj.donnees));
        return { ok: true, obj, retouche };
    }

    function importer(obj) {
        point_de_restauration('Avant import');
        versionFichier = Math.max(numVersion(obj.version), VERSION);
        remplacer(migrer(Math.min(numVersion(obj.version), VERSION), obj.donnees));
    }

    return {
        donnees,          // objet vivant : les autres modules lisent et modifient dedans, puis appellent sauver()
        sauver,
        point_de_restauration,
        historique,
        restaurer,
        garder_avant_triches,
        annuler_triches,
        telecharger,
        analyser,
        importer
    };
})();
