/* =========================================================================
   MISSIONS PAR PERSONNAGE
   20 missions par perso, chacune avec un objectif chiffré et une récompense
   en crânes. Elles se valident toutes seules pendant les parties jouées avec
   ce personnage. Terminer toutes celles d'un perso débloque un succès.
   Statistiques par perso : Sauvegarde.donnees.stats.persos[perso].
   ========================================================================= */
const statsPerso = perso => {
    const tous = Sauvegarde.donnees.stats.persos;
    const p = tous[perso] || (tous[perso] = {});
    // Champs complétés au besoin : une ancienne sauvegarde reste compatible
    p.tues ??= {}; p.total ??= 0; p.boss ??= 0; p.parties ??= 0;
    p.meilleurTemps ??= {}; p.meilleurScore ??= 0; p.sansDegat ??= 0; p.coupMax ??= 0; p.pouvoirs ??= 0;
    return p;
};

/* Records de chaque perso, par difficulté et par mode :
   stats.persos[perso].records['normal-classique'] = { temps, score },
   stats.persos[perso].records['hardcore-vagues'] = { vague, score },
   stats.persos[perso].records['normal-chaine'] = { temps } (en dixièmes de seconde), etc. (et 'cafe-…' : cafe_bizarre.js)
   Une ancienne sauvegarde reprend le meilleur temps déjà connu du perso. */
const Records = {
    // Le nom sous lequel ranger un record : sous café, ils sont à part
    mode: (mode = etat.mode, cafe = etat.sousCafe) => (cafe ? 'cafe' : mode),
    // Sauvegarde d'avant les records : son meilleur temps était celui du Classique (une seule fois).
    // Appelé aussi au lancement d'une mission : ensuite, le meilleur temps compte la campagne
    migrer(perso) {
        const p = statsPerso(perso);
        if (p.records) return p;
        p.records = {};
        for (const m of ['normal', 'hardcore']) if (Number(p.meilleurTemps[m]) > 0) p.records[m + '-classique'] = { temps: Number(p.meilleurTemps[m]), score: 0 };
        return p;
    },
    lire(perso, mode, variante) {
        if (variante === 'mesure' || variante === 'relais') return { temps: 0, score: 0 };   // (sur mesure, rien n'est gardé ; au relais, le record est à l'équipe)
        const p = Records.migrer(perso);
        const cle = mode + '-' + variante;
        // (un nouveau record part de zéro : le meilleur temps du perso mélange tous les modes, campagne comprise)
        p.records[cle] ??= variante === 'vagues' ? { vague: 0, score: 0 } : variante === 'chaine' ? { temps: 0 } : { temps: 0, score: 0 };
        return p.records[cle];
    },
    // Garde le meilleur de chaque valeur pour la partie en cours (pas pendant l'entraînement)
    maj(valeurs) {
        // (Boss à la chaîne : son record est le temps le plus court, chaine_boss.js s'en occupe)
        if (etat.tuto || etat.triche || ['campagne', 'chaine', 'relais'].includes(etat.variante)) return;
        const r = Records.lire(etat.perso, Records.mode(), etat.variante);
        for (const [cle, v] of Object.entries(valeurs)) r[cle] = Math.max(r[cle] || 0, v);
    }
};

// Fabriques de missions courantes
const M = {
    tues: (n, nom, recompense) => ({ nom: T(nom), desc: T('Tuer {n} zombies', { n }), objectif: n, recompense, valeur: p => p.total }),
    type: (type, n, nom, desc, recompense) => ({ nom: T(nom), desc: T(desc), objectif: n, recompense, valeur: p => p.tues[type] || 0 }),
    survie: (sec, nom, recompense) => ({ nom: T(nom), desc: T('Survivre {n} min en une partie', { n: sec / 60 }), objectif: sec, unite: 's', recompense, valeur: p => Math.max(0, ...Object.values(p.meilleurTemps)) }),
    hardcore: (sec, nom, recompense) => ({ nom: T(nom), desc: T('Survivre {n} min en hardcore', { n: sec / 60 }), objectif: sec, unite: 's', recompense, valeur: p => p.meilleurTemps.hardcore || 0 }),
    intouchable: (sec, nom, recompense) => ({ nom: T(nom), desc: T('Tenir {n} s sans perdre de vie', { n: sec }), objectif: sec, unite: 's', recompense, valeur: p => p.sansDegat }),
    score: (n, nom, recompense) => ({ nom: T(nom), desc: T('Gagner {n} points en une partie', { n }), objectif: n, recompense, valeur: p => p.meilleurScore }),
    boss: (n, nom, recompense) => ({ nom: T(nom), desc: T('Vaincre {n} boss', { n }), objectif: n, recompense, valeur: p => p.boss }),
    coup: (n, nom, recompense) => ({ nom: T(nom), desc: T('Tuer {n} zombies d\'un seul coup', { n }), objectif: n, recompense, valeur: p => p.coupMax }),
    vague: (n, nom, recompense) => ({ nom: T(nom), desc: T('Terminer la vague {n}', { n }), objectif: n, recompense, valeur: p => Math.max(0, ...Object.values(p.records || {}).map(r => r.vague || 0)) }),
    pouvoir: (pouvoir, n, nom, recompense) => ({ nom: T(nom), desc: T('Utiliser {n} fois {pouvoir}', { n, pouvoir: CONFIG.pouvoirs[pouvoir].nom }), objectif: n, recompense, valeur: p => p.pouvoirs })
};

const MISSIONS = {
    soldat: [
        M.tues(50, 'Recrue', 40),
        M.tues(300, 'Tireur', 100),
        M.tues(1000, 'Tireur d\'élite', 300),
        M.type('tank', 15, 'Perce-blindage', 'Tuer 15 tanks', 100),
        M.type('magicalgirl', 10, 'Anti-magie', 'Tuer 10 magical girls', 120),
        M.survie(300, 'Tenir la ligne', 100),
        M.intouchable(90, 'Intouchable', 150),
        M.score(3000, 'Feu nourri', 150),
        M.boss(2, 'Chasseur de géants', 200),
        M.hardcore(480, 'Dernier rempart', 300),
        // 1.1 : pouvoirs, nouveaux ennemis, Fossoyeur
        M.pouvoir('rafale', 10, 'Pluie de plomb', 120),
        M.type('infirmier', 10, 'Pas de quartier', 'Tuer 10 Infirmiers', 120),
        M.type('larve', 40, 'Chasse aux asticots', 'Tuer 40 larves', 120),
        M.type('fossoyeur', 1, 'Mise en terre', 'Vaincre le Fossoyeur', 250),
        M.survie(600, 'Sentinelle', 300),
        // 1.5 : Mineur, Émeutier, les nouveaux boss, les Vagues
        M.type('mineur', 15, 'Coup de grisou', 'Tuer 15 Mineurs', 120),
        M.type('emeutier', 20, 'Rideau de fumée', 'Tuer 20 Émeutiers', 120),
        M.type('ferrailleur', 1, 'Tir à la casse', 'Vaincre le Ferrailleur', 250),
        M.type('candidat', 1, 'Vote sanction', 'Vaincre le Candidat', 300),
        M.vague(15, 'Sacs de sable', 250)
    ],
    brute: [
        M.tues(50, 'Bagarreur', 40),
        M.tues(300, 'Cogneur', 100),
        M.tues(1000, 'Broyeur', 300),
        M.coup(2, 'Doublé', 80),
        M.score(3000, 'Carnage', 150),
        M.type('tank', 25, 'Démolisseur', 'Tuer 25 tanks', 150),
        M.intouchable(90, 'Peau de cuir', 150),
        M.survie(300, 'Vieux de la vieille', 100),
        M.boss(2, 'Poids lourd', 200),
        M.hardcore(480, 'Increvable', 300),
        M.pouvoir('onde', 15, 'Tremblement de terre', 120),
        M.type('pondeuse', 15, 'Crève-ventre', 'Tuer 15 Pondeuses', 120),
        M.type('emeute', 15, 'Briseur de lignes', 'Tuer 15 Anti-émeutes', 150),
        M.type('larve', 40, 'Écrase-larves', 'Tuer 40 larves', 120),
        M.type('fossoyeur', 1, 'Fossoyé', 'Vaincre le Fossoyeur', 250),
        M.type('chien', 20, 'Fourrière', 'Tuer 20 Chiens', 120),
        M.type('mineur', 20, 'Fermeture de la mine', 'Tuer 20 Mineurs', 150),
        M.type('ferrailleur', 1, 'Mise en pièces', 'Vaincre le Ferrailleur', 250),
        M.type('candidat', 1, 'Coup de poing sur la table', 'Vaincre le Candidat', 300),
        M.vague(15, 'Mur porteur', 250)
    ],
    grenadier: [
        M.tues(50, 'Apprentie', 40),
        M.tues(300, 'Artificière', 100),
        M.tues(1000, 'Pluie de feu', 300),
        M.coup(2, 'Explosion groupée', 80),
        M.coup(3, 'Feu d\'artifice', 200),
        M.type('magicalgirl', 10, 'Duel de magiciennes', 'Tuer 10 magical girls', 120),
        M.survie(300, 'Sang-froid', 100),
        M.intouchable(120, 'Insaisissable', 180),
        M.boss(2, 'Démolition', 200),
        M.hardcore(480, 'Reine du chaos', 300),
        M.pouvoir('artillerie', 10, 'Bombardement', 120),
        M.type('larve', 60, 'Nid d\'asticots', 'Tuer 60 larves', 120),
        M.type('tombe', 15, 'Pelleteuse', 'Détruire 15 tombes', 150),
        M.coup(4, 'Bouquet final', 250),
        M.type('fossoyeur', 1, 'Mise à feu', 'Vaincre le Fossoyeur', 250),
        M.type('rampant', 30, 'Au ras du sol', 'Tuer 30 Rampants', 120),
        M.type('emeutier', 25, 'Pas de fumée sans feu', 'Tuer 25 Émeutiers', 150),
        M.type('ferrailleur', 1, 'Pièces détachées', 'Vaincre le Ferrailleur', 250),
        M.type('candidat', 1, 'Explosion des sondages', 'Vaincre le Candidat', 300),
        M.vague(15, 'Onde de souffle', 250)
    ],
    lassie: [
        M.tues(50, 'Étincelle', 40),
        M.tues(300, 'Survoltée', 100),
        M.tues(1000, 'Orage', 300),
        M.coup(2, 'Court-circuit', 80),
        M.coup(3, 'Réaction en chaîne', 200),
        M.type('magicalgirl', 10, 'Paratonnerre', 'Tuer 10 magical girls', 120),
        M.type('joggeur', 15, 'Coupe-circuit', 'Tuer 15 Joggeurs', 120),
        M.intouchable(90, 'Mise à la terre', 150),
        M.boss(2, 'Haute tension', 200),
        M.hardcore(480, 'Tempête', 300),
        M.pouvoir('orage', 10, 'Avis de tempête', 120),
        M.coup(5, 'Orage parfait', 250),
        M.type('infirmier', 10, 'Électrochoc', 'Tuer 10 Infirmiers', 120),
        M.type('boxeur', 10, 'Ne bouge plus', 'Tuer 10 Boxeurs (hardcore)', 200),
        M.type('fossoyeur', 1, 'Foudroyé', 'Vaincre le Fossoyeur', 250),
        M.type('chanteuse', 10, 'Micro coupé', 'Tuer 10 Divas (hardcore)', 200),
        M.type('mineur', 20, 'Lampe grillée', 'Tuer 20 Mineurs', 150),
        M.type('ferrailleur', 1, 'Bon conducteur', 'Vaincre le Ferrailleur', 250),
        M.type('candidat', 1, 'Coupure générale', 'Vaincre le Candidat', 300),
        M.vague(15, 'Courant marin', 250)
    ]
};
// Identifiant unique de chaque mission : <perso>_<numéro>
// (on ajoute toujours à la fin d'une liste : les missions déjà terminées gardent leur identifiant)
for (const [perso, liste] of Object.entries(MISSIONS)) liste.forEach((m, i) => { m.id = `${perso}_${i + 1}`; m.perso = perso; });

/* Ordre d'affichage : de la première partie aux défis de fin (ennemis dans
   l'ordre où on les croise, puis difficulté). Les numéros sont ceux des
   identifiants (<perso>_<numéro>) : ils ne changent pas, la sauvegarde reste valable. */
const ORDRE_MISSIONS = {
    soldat:    [1, 4, 6, 2, 11, 13, 7, 12, 17, 16, 8, 14, 9, 18, 19, 15, 5, 20, 3, 10],
    brute:     [1, 4, 8, 2, 11, 6, 14, 12, 16, 13, 17, 7, 5, 15, 9, 18, 19, 20, 3, 10],
    grenadier: [1, 4, 7, 2, 5, 11, 12, 16, 17, 8, 15, 13, 9, 18, 19, 14, 6, 20, 3, 10],
    lassie:    [1, 4, 7, 2, 5, 11, 8, 13, 17, 15, 12, 9, 18, 19, 6, 16, 14, 20, 3, 10]
};
for (const [perso, ordre] of Object.entries(ORDRE_MISSIONS)) {
    const rang = m => { const i = ordre.indexOf(Number(m.id.split('_').pop())); return i < 0 ? ordre.length : i; };
    MISSIONS[perso].sort((a, b) => rang(a) - rang(b));
}

// Les succès « Vétéran » et « Légende » suivent le nombre de missions
{
    const textes = { soldat: 'Réussir les {n} défis du Soldat', brute: 'Réussir les {n} défis de Brutus', grenadier: 'Réussir les {n} défis de Mira', lassie: 'Réussir les {n} défis de Lassie' };
    for (const [perso, liste] of Object.entries(MISSIONS)) {
        const s = SUCCES.find(x => x.id === `veteran_${perso === 'grenadier' ? 'mira' : perso}`);
        if (s) { s.objectif = liste.length; s.desc = T(textes[perso], { n: liste.length }); }
    }
    const total = Object.values(MISSIONS).flat().length;
    const legende = SUCCES.find(x => x.id === 'legende');
    legende.objectif = total;
    legende.desc = T('Réussir les {n} défis', { n: total });
}

const Missions = (() => {
    const faites = () => Sauvegarde.donnees.missions;
    let debutSansDegat = 0;
    const parTir = new Map();   // victimes de chaque tir : { n, t } (défi « d'un seul coup »)
    let groupeEnCours;          // pendant un pouvoir qui frappe plusieurs fois : la clé commune
    // Tout ce qui meurt pendant fn compte comme un seul coup (cle : l'Orage lancé, l'Onde de choc)
    function groupe(cle, fn) { groupeEnCours = cle; try { fn(); } finally { groupeEnCours = undefined; } }

    function verifier(perso = etat.perso) {
        const p = statsPerso(perso);
        let nouvelle = false;
        for (const m of MISSIONS[perso] || []) {
            if (faites().includes(m.id) || m.valeur(p) < m.objectif) continue;
            faites().push(m.id);
            Sauvegarde.donnees.loot.cranes += m.recompense;
            Succes.notifier(T('🎯 Défi réussi ({perso}) : {nom} · +{n} 💀', { perso: CONFIG.personnages[m.perso].nom, nom: m.nom, n: m.recompense }));
            if (etat.missions) etat.missions.push(m.nom);   // bilan de fin de partie
            nouvelle = true;
        }
        if (nouvelle) {
            Sauvegarde.sauver();
            LootUI.maj_soldes();
            Succes.verifier();     // les succès « Vétéran » dépendent des missions
        }
    }

    // Appelé à chaque zombie tué pendant une partie
    function zombie_tue(type, tir) {
        const perso = auteur_du_tir(tir).perso, p = statsPerso(perso);   // (au relais, celui qui a tiré est peut-être déjà tombé)
        p.tues[type] = (p.tues[type] || 0) + 1;
        p.total++;
        if (est_boss(type)) p.boss++;
        // Les victimes d'un même tir (les plombs d'une salve, une explosion) : elles peuvent tomber sur
        // plusieurs images (les plombs volent), on les compte donc par tir, pendant quelques secondes
        const cle = groupeEnCours ?? tir;   // un pouvoir (Orage, Onde de choc) compte pour un seul coup
        if (cle !== undefined) {
            const c = parTir.get(cle) || { n: 0, t: etat.temps, perso };
            c.n++;
            parTir.set(cle, c);
        }
        verifier(perso);
    }

    // Fin de chaque image : le plus de zombies morts « d'un seul coup » (même tir, même explosion)
    function fin_image() {
        for (const [tir, c] of parTir) {
            if (c.n > 1) {
                const p = statsPerso(c.perso);
                if (c.n > p.coupMax) { p.coupMax = c.n; verifier(c.perso); }
            }
            if (etat.temps - c.t > 3) parTir.delete(tir);   // (le Tapis et l'onde s'étalent sur quelques secondes)
        }
    }

    function degat() { debutSansDegat = etat.temps; }
    function debut_partie() { debutSansDegat = 0; parTir.clear(); }

    function seconde() {
        const p = statsPerso(etat.perso);
        if (etat.variante !== 'relais') {   // (tenir longtemps à quatre n'est l'exploit de personne en particulier)
            p.meilleurTemps[etat.mode] = Math.max(p.meilleurTemps[etat.mode] || 0, Math.floor(etat.temps));
            p.meilleurScore = Math.max(p.meilleurScore, etat.gagnes);
            p.sansDegat = Math.max(p.sansDegat, Math.floor(etat.temps - debutSansDegat));
        }
        Records.maj(etat.variante === 'vagues' ? { score: etat.gagnes } : { temps: Math.floor(etat.temps), score: etat.gagnes });
        verifier();
    }

    function fin_partie() {
        for (const perso of ont_joue()) statsPerso(perso).parties++;
        seconde();
    }

    const terminees = perso => faites().filter(id => perso ? id.startsWith(perso + '_') : true)
        .filter(id => Object.values(MISSIONS).flat().some(m => m.id === id)).length;

    /* ---------- Écran des missions ---------- */
    let onglet = 'soldat';

    function remplir() {
        $('missions-onglets').replaceChildren(...Object.keys(MISSIONS).map(perso => {
            const b = document.createElement('button');
            b.className = 'missions-onglet' + (perso === onglet ? ' active' : '');
            b.textContent = `${CONFIG.personnages[perso].nom} · ${terminees(perso)}/${MISSIONS[perso].length}`;
            b.addEventListener('click', () => { onglet = perso; remplir(); });
            return b;
        }));
        const p = statsPerso(onglet);
        $('missions-liste').replaceChildren(...MISSIONS[onglet].map(m => {
            const ok = faites().includes(m.id);
            const v = Math.min(m.valeur(p), m.objectif);
            const ligne = document.createElement('div');
            ligne.className = 'mission-ligne' + (ok ? ' ok' : '');

            const icone = document.createElement('span');
            icone.className = 'succes-icone';
            icone.textContent = ok ? '✅' : '📋';

            const texte = document.createElement('span');
            texte.className = 'succes-texte';
            const nom = document.createElement('strong');
            nom.textContent = m.nom;
            const desc = document.createElement('small');
            desc.textContent = `${m.desc} · ${ok ? T('fait') : `${v}${m.unite || ''} / ${m.objectif}${m.unite || ''}`} · +${m.recompense} 💀`;
            const barre = document.createElement('span');
            barre.className = 'mission-barre';
            const plein = document.createElement('span');
            plein.style.width = `${(100 * v) / m.objectif}%`;
            barre.appendChild(plein);
            texte.append(nom, desc, barre);

            ligne.append(icone, texte);
            return ligne;
        }));
    }

    $('btn-missions').addEventListener('click', () => {
        onglet = typeof perso_choisi !== 'undefined' ? perso_choisi : 'soldat';
        remplir();
        $('missions-overlay').classList.remove('hidden');
    });
    $('btn-close-missions').addEventListener('click', () => $('missions-overlay').classList.add('hidden'));

    return { zombie_tue, fin_image, groupe, degat, debut_partie, seconde, fin_partie, terminees };
})();

/* =========================================================================
   DÉBLOCAGE DES PERSONNAGES
   Le Soldat est là dès le départ ; les autres ne se débloquent que par la campagne : quand on
   arrive à la première mission qui se joue avec eux seuls (Brutus : après « La Débandade »,
   Mira : après « La Longue Marche », Lassie : après « Le Courant »). Les persos débloqués sont
   gardés dans la sauvegarde (persosDebloques) : ceux d'avant cette règle ne sont pas repris.
   ========================================================================= */
const Deblocage = (() => {
    const ordre = CONFIG.deblocage.ordre;
    const liste = () => Sauvegarde.donnees.persosDebloques;
    const est_debloque = id => !ordre.includes(id) || liste().includes(id);

    // La mission à réussir pour débloquer ce perso : celle d'avant sa première mission à lui
    // (null pour le premier perso, ou tant que la campagne n'est pas chargée)
    function condition(id) {
        if (id === ordre[0] || typeof MISSIONS_CAMPAGNE === 'undefined') return null;
        const i = MISSIONS_CAMPAGNE.findIndex(mi => mi.perso === id && !mi.persos);
        return i > 0 ? MISSIONS_CAMPAGNE[i - 1] : null;
    }

    // Débloque tout ce qui peut l'être ; true si au moins un nouveau perso
    function verifier(annoncer = true) {
        let nouveau = false;
        for (const id of ordre) {
            if (est_debloque(id)) continue;
            const mi = condition(id), r = mi && Sauvegarde.donnees.campagne.missions[mi.id];
            if (!r || !(r.normal || r.hardcore)) continue;
            liste().push(id);
            nouveau = true;
            if (!annoncer) continue;
            Succes.notifier(T('🔓 Nouveau personnage débloqué : {nom} !', { nom: CONFIG.personnages[id].nom }));
            // Certains persos apprennent leur langue (i18n.js)
            for (const l of Object.values(LANGUES)) if (l.perso === id) Succes.notifier(T('💬 Nouvelle langue dans les options : {nom}', { nom: l.nom }));
        }
        if (nouveau) {
            Sauvegarde.sauver();
            Succes.verifier();   // « Recruteur »
            if (typeof rafraichir_cartes_persos === 'function') rafraichir_cartes_persos();
        }
        return nouveau;
    }

    // Le premier perso est toujours là. Une sauvegarde d'avant le déblocage garde les persos déjà joués
    // ou qui ont des défis réussis (une seule fois : jouer un perso en campagne ne le débloque pas ensuite).
    const st = Sauvegarde.donnees.stats;
    if (!liste().includes(ordre[0])) liste().push(ordre[0]);
    if (!Sauvegarde.donnees.deblocageMigre) {
        for (const id of ordre) {
            if (!liste().includes(id) && (st.persosJoues.includes(id) || Missions.terminees(id) > 0)) liste().push(id);
        }
        Sauvegarde.donnees.deblocageMigre = true;
        Sauvegarde.sauver();
    }

    return { est_debloque, condition, verifier };
})();
