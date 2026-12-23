/* =========================================================================
   LES STATISTIQUES
   Un onglet pour toutes les parties, puis un par perso : les grands chiffres, les records de
   chaque mode, et le tableau de chasse. Rien n'est compté ici : tout vient de la sauvegarde
   (stats, remplies par succes.js et missions.js).
   ========================================================================= */
(() => {
    const PERSOS = Object.keys(CONFIG.personnages);
    let onglet = null;   // null : tous les persos

    const duree = s => T('{m} min {s}', { m: Math.floor(s / 60), s: String(s % 60).padStart(2, '0') });
    const sur = (a, b) => `${a} / ${b}`;

    /* L'explication de chaque chiffre, en bas de la page : au survol, au clic, ou quand
       la manette ou le clavier arrive dessus. */
    const AIDE = {
        zombies: 'Tous tes zombies tués, boss compris, dans tous les modes. Même ceux des parties abandonnées.',
        parties: 'Les parties jouées jusqu\'à l\'écran de fin. L\'entraînement ne compte pas.',
        boss: 'Tous les boss battus, même plusieurs fois le même.',
        defis: 'Les défis réussis. Chaque perso a les siens.',
        tenues: 'Les tenues trouvées. « Or massif » compte une fois par perso.',
        coup: 'Le plus de zombies tués par un seul tir, une seule explosion ou un seul pouvoir.',
        pouvoirs: 'Le nombre de fois où ce perso a lancé son pouvoir spécial.',
        sansDegat: 'Le plus long moment sans perdre une vie, dans une seule partie.',
        caisses: 'Les caisses douteuses ouvertes, plus les cafés moulus chez Monsieur Andrée.',
        caissesSeules: 'Les caisses douteuses ouvertes.',   // (tant que le café est fermé)
        monstres: 'Les monstres vus au moins une fois. Pas besoin de les tuer.',
        succes: 'Les succès débloqués, tous persos confondus.',
        classique: 'Ta plus longue survie, et ton meilleur score. Ils peuvent venir de deux parties différentes.',
        vagues: 'La plus haute vague terminée, et ton meilleur score. Mourir pendant la vague 12 donne donc « Vague 11 ».'
    };
    const aide = texte => { $('stats-aide').textContent = T(texte || 'Choisis un chiffre pour savoir ce qu\'il compte.'); };
    function avec_aide(e, cle) {
        for (const quand of ['pointerenter', 'focus', 'click']) e.addEventListener(quand, () => aide(AIDE[cle]));
        return e;
    }

    const tenues = p => Object.values(LOOT.skins).filter(s => !s.perso || s.perso === p).length;
    const somme = (liste, fn) => liste.reduce((s, x) => s + fn(x), 0);
    function chiffres() {
        const st = Sauvegarde.donnees.stats, persos = onglet ? [onglet] : PERSOS, p = onglet && statsPerso(onglet);
        const communs = [
            ['🎯', 'defis', T('Défis'), sur(somme(persos, x => Missions.terminees(x)), somme(persos, x => MISSIONS[x].length))],
            ['👕', 'tenues', T('Tenues'), sur(somme(persos, x => Loot.skinsDe(x).length), somme(persos, tenues))]
        ];
        return p ? [
            ['🧟', 'zombies', T('Zombies tués'), nombre(p.total)], ['🎮', 'parties', T('Parties'), nombre(p.parties)], ['👹', 'boss', T('Boss vaincus'), nombre(p.boss)],
            ['💥', 'coup', T('D\'un seul coup'), nombre(p.coupMax)], ['★', 'pouvoirs', T('Pouvoirs lancés'), nombre(p.pouvoirs)], ['🛡️', 'sansDegat', T('Sans une égratignure'), duree(p.sansDegat)], ...communs
        ] : [
            ['🧟', 'zombies', T('Zombies tués'), nombre(totalTues())], ['🎮', 'parties', T('Parties'), nombre(st.parties)], ['👹', 'boss', T('Boss vaincus'), nombre(st.bossTues)],
            ['📦', Loot.cafe_ouvert() ? 'caisses' : 'caissesSeules', T('Caisses ouvertes'), nombre(Loot.stats().ouvertes)], ['📖', 'monstres', T('Monstres croisés'), sur(FICHES.filter(f => Sauvegarde.donnees.bestiaire.includes(f.type)).length, FICHES.length)],
            ['🏆', 'succes', T('Succès'), sur(SUCCES.filter(s => Sauvegarde.donnees.succes.includes(s.id)).length, SUCCES.length)], ...communs
        ];
    }

    // La ligne « Sous café » : seulement pour qui en a déjà bu
    const connait_cafe = () => Sauvegarde.donnees.sousCafe || PERSOS.some(p => ['classique', 'vagues'].some(v => { const r = Records.lire(p, 'cafe', v); return r.temps || r.vague; }));

    // Le record d'un mode : celui du perso, ou le meilleur de tous (avec le nom de son auteur)
    function record(mode, variante) {
        const cle = variante === 'vagues' ? 'vague' : 'temps';
        const [perso, r] = (onglet ? [onglet] : PERSOS).map(p => [p, Records.lire(p, mode, variante)])
            .reduce((a, b) => (b[1][cle] > a[1][cle] || (b[1][cle] === a[1][cle] && b[1].score > a[1].score) ? b : a));
        if (!r[cle]) return el('td', 'stats-vide', '—');
        const td = el('td', '', el('strong', '', cle === 'vague' ? T('Vague {n}', { n: r.vague }) : duree(r.temps)));
        const detail = [r.score > 0 && T('{n} pts', { n: nombre(r.score) }), !onglet && CONFIG.personnages[perso].nom].filter(Boolean).join(' · ');
        if (detail) td.append(el('small', '', detail));
        return td;
    }

    // Un tableau de records d'équipe, une ligne par difficulté : seulement une fois qu'on y a joué, avec tous les persos
    function remplir_equipe(id, titres, valeurs) {
        const lignes = [['normal', 'Normal'], ['hardcore', 'Hardcore'], ['cafe', '☕ Sous café']].filter(([mode]) => mode !== 'cafe' || connait_cafe())
            .map(([mode, nom]) => [nom, ...valeurs(mode)]);
        const vide = onglet || !lignes.some(([, ...v]) => v.some(Boolean));
        for (const e of [id + '-titre', id]) $(e).classList.toggle('hidden', Boolean(vide));
        $(id).replaceChildren(
            el('tr', '', el('th'), ...titres.map(t => el('th', '', t))),
            ...lignes.map(([nom, ...v]) => el('tr', '', el('th', '', T(nom)), ...v.map(x => (x ? el('td', '', el('strong', '', x)) : el('td', 'stats-vide', '—'))))));
    }
    // Le Relais, par nombre de persos ; à deux, le meilleur temps et le meilleur score
    function remplir_equipes() {
        remplir_equipe('stats-relais', [2, 3, 4].map(n => T('À {n}', { n })), mode => [2, 3, 4].map(n => Relais.meilleur(n, mode)).map(s => s && duree(s)));
        remplir_equipe('stats-duo', [T('Temps'), T('Score')], mode => {
            const { temps, score } = Duo.meilleur(mode);
            return [temps && duree(temps), score && T('{n} pts', { n: nombre(score) })];
        });
    }

    function chasse() {
        const tues = onglet ? statsPerso(onglet).tues : Sauvegarde.donnees.stats.tues;
        // (le Pourri est compté à la mort de son Rampant : f.compte)
        const n = f => tues[f.compte || f.type] || 0, victimes = FICHES.filter(n).sort((a, b) => n(b) - n(a));
        if (!victimes.length) return [el('p', 'stats-vide', T('Aucune victime pour l\'instant. Les zombies apprécient.'))];
        return victimes.map(f =>
            el('div', 'stats-victime', Bestiaire.vignette(f.type, true), el('strong', '', nombre(n(f))), el('small', '', f.nom)));
    }

    function remplir() {
        $('stats-persos').replaceChildren(...[null, ...PERSOS].map(p => {
            const b = el('button', 'missions-onglet' + (p === onglet ? ' active' : ''), p ? CONFIG.personnages[p].nom : T('Tous'));
            b.addEventListener('click', () => { Son.bouton(); onglet = p; remplir(); $('stats-persos').querySelector('.active').focus(); });
            return b;
        }));
        $('stats-chiffres').replaceChildren(...chiffres().map(([icone, cle, nom, valeur]) => avec_aide(el('button', 'stats-chiffre', el('strong', '', `${icone} ${valeur}`), el('small', '', nom)), cle)));
        aide();
        $('stats-records').replaceChildren(
            el('tr', '', el('th'), avec_aide(el('th', '', T('♾ CLASSIQUE')), 'classique'), avec_aide(el('th', '', T('🌊 VAGUES')), 'vagues')),
            ...[['normal', 'Normal'], ['hardcore', 'Hardcore'], ...(connait_cafe() ? [['cafe', 'Sous café']] : [])].map(([mode, nom]) => el('tr', '', el('th', '', T(nom)), avec_aide(record(mode, 'classique'), 'classique'), avec_aide(record(mode, 'vagues'), 'vagues'))));
        remplir_equipes();
        $('stats-chasse').replaceChildren(...chasse());
    }

    $('btn-stats').addEventListener('click', () => { onglet = null; remplir(); $('stats-overlay').classList.remove('hidden'); });
    $('btn-close-stats').addEventListener('click', () => $('stats-overlay').classList.add('hidden'));
})();
