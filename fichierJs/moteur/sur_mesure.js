/* =========================================================================
   PARTIE SUR MESURE
   Le joueur choisit le décor, le jour ou la nuit, la vitesse des monstres et
   ceux qui viennent (l'écran : ecran_sur_mesure.js). Seulement les décors et les
   monstres déjà découverts ; un boss par minute s'il en a invité.
   C'est pour s'amuser : la partie ne rapporte rien et ne compte pour rien
   (etat.triche est vrai dès le départ, et points_en_cranes rend 0 : main.js).
   Et par-dessus, si on veut, des règles bizarres (bizarreries.js).
   Les réglages restent d'une fois sur l'autre (Sauvegarde.donnees.surMesure).
   ========================================================================= */
const SurMesure = (() => {
    const S = () => Sauvegarde.donnees.surMesure;
    // Les décors, et la mission qui fait découvrir chacun (sans mission : toujours là)
    const LIEUX = [
        { id: 'desert', nom: 'Le désert', decor: () => decor_combat() },
        { id: 'ville', nom: 'La ville', decor: () => decor_ville() },
        { id: 'metro', nom: 'Le métro', decor: () => decor_metro() },
        { id: 'pont', nom: 'Le pont', mission: 'c3m1', decor: () => decor_pont() },
        { id: 'lotissement', nom: 'Le lotissement', mission: 'c3m3', decor: () => decor_lotissement() },
        { id: 'bouchon', nom: 'Le bouchon', mission: 'c3m4', decor: () => decor_bouchon() },
        { id: 'casse', nom: 'La casse', mission: 'c3m5', decor: () => decor_casse() },
        { id: 'mine', nom: 'La mine', mission: 'c4m2', decor: () => decor_mine() },
        { id: 'prefecture', nom: 'La préfecture', mission: 'c4m3', decor: () => decor_prefecture() },
        { id: 'entrepot', nom: 'L\'entrepôt', mission: 'c4m4', decor: () => decor_entrepot() }
    ];
    const VITESSES = [
        { texte: 'Vitesse des monstres : lente', facteur: 0.65 }, { texte: 'Vitesse des monstres : normale', facteur: 1 },
        { texte: 'Vitesse des monstres : rapide', facteur: 1.4 }, { texte: 'Vitesse des monstres : folle', facteur: 1.9 }
    ];
    const SPECIAUX_MAX = 5, PART_SPECIAUX = 0.3;       // à l'écran en même temps ; leur part dans les arrivées
    const ENTRE_BOSS = 60, ENTRE_BOSS_SEULS = 4;       // secondes entre deux boss (rien que des boss : inutile d'attendre)

    /* ---------- Les réglages ---------- */
    const lieu_connu = l => !l.mission || Campagne.connue(l.mission);
    const lieu = () => LIEUX.find(l => l.id === S().decor && lieu_connu(l)) || LIEUX[0];
    function lieu_suivant() {
        const connus = LIEUX.filter(lieu_connu);
        S().decor = connus[(connus.indexOf(lieu()) + 1) % connus.length].id;
        Sauvegarde.sauver();
    }
    const rang_vitesse = () => Math.min(VITESSES.length - 1, Math.round(S().vitesse));
    function vitesse_suivante() { S().vitesse = (rang_vitesse() + 1) % VITESSES.length; Sauvegarde.sauver(); }
    function changer_nuit() { S().nuit = !S().nuit; Sauvegarde.sauver(); }

    // Les boss à la fin ; ni ceux que d'autres amènent (la Larve, le Chien…)
    const PAS_INVITES = ['attache', 'larve', 'rampant', 'chien', 'tombe'];
    const MONSTRES = Object.keys(TYPES_ZOMBIE).filter(type => !PAS_INVITES.includes(type)).sort((a, b) => est_boss(a) - est_boss(b));
    const connu = type => type === 'normal' || Sauvegarde.donnees.bestiaire.includes(type);
    // On garde ceux qu'il a renvoyés : un monstre tout juste rencontré est donc invité d'office
    const pris = type => connu(type) && !S().sans.includes(type);
    const choisis = () => { const l = MONSTRES.filter(pris); return l.length ? l : ['normal']; };
    // Il en faut au moins un : on ne peut pas renvoyer le dernier
    function basculer(type) {
        if (!connu(type)) return;
        if (!pris(type)) S().sans = S().sans.filter(x => x !== type);
        else if (choisis().length > 1) S().sans.push(type);
        Sauvegarde.sauver();
    }

    /* ---------- La partie ---------- */
    let speciaux = [], lesBoss = [], normaux = true, facteur = 1, place = LIEUX[0];
    let chrono = 0, prochain = 0, rangBoss = 0;
    let premier = null;   // qui a commencé (la Roulette en change) : on rejoue avec lui
    const entre_boss = seuls => (normaux || speciaux.length ? ENTRE_BOSS : seuls);

    function demarrer() {
        const tous = choisis();
        normaux = tous.includes('normal');
        lesBoss = tous.filter(est_boss);
        speciaux = tous.filter(type => type !== 'normal' && !est_boss(type));
        facteur = VITESSES[rang_vitesse()].facteur;
        place = lieu();
        chrono = 1;
        rangBoss = 0;
        prochain = entre_boss(2);
        premier = joueur.perso;
        Nuit.regler(S().nuit, place.id === 'metro' ? NEONS_METRO : null);
        Bizarreries.demarrer();
    }

    // Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
    function maj(dt) {
        if (boss) return;   // comme en Classique : pendant un boss, seules ses invocations
        if (lesBoss.length && (prochain -= dt) <= 0) {
            faire_apparaitre_boss(MONDE.largeur, MONDE.hauteur, lesBoss[rangBoss++ % lesBoss.length]);
            boss.vitesse *= facteur;
            if (bizarre('fausse_alerte')) Bizarreries.annoncer_boss();
            prochain = entre_boss(ENTRE_BOSS_SEULS);
            return;
        }
        if (Bizarreries.maj(dt)) return;   // une alerte, et cette fois c'était vrai
        if ((chrono -= dt) > 0 || (!normaux && !speciaux.length)) return;
        const dehors = zombies.filter(z => z.type !== 'normal').length;
        const special = speciaux.length > 0 && dehors < SPECIAUX_MAX && (!normaux || Math.random() < PART_SPECIAUX);
        if (!special && !normaux) return;   // que des spéciaux, et assez pour l'instant
        const type = special ? speciaux[Math.floor(Math.random() * speciaux.length)] : 'normal';
        creer_zombie(espece_voulue(type), MONDE.largeur, MONDE.hauteur).vitesse *= facteur;
        chrono = Math.max(etat.mode === 'hardcore' ? 1.2 : 1.5, 2.5 - etat.temps * 0.005);
    }

    function fin() { document.querySelector('#game-over-overlay .game-over-text').textContent = T('C\'était pour s\'amuser : ni crânes, ni records.'); }

    return {
        ...TRAIN_PARFOIS,   // (il ne vient qu'à l'heure de pointe)
        demarrer, maj, fin, record: () => '', decor: () => place.decor(), nom_decor: () => place.id, premier: () => premier,
        toujours: Bizarreries.toujours, tue: Bizarreries.tue, fige: Bizarreries.fige, miroir: () => Bizarreries.a('miroir'),
        // Pour l'écran des réglages (ecran_sur_mesure.js)
        MONSTRES, connu, pris, basculer, lieu, lieu_suivant, changer_nuit, vitesse_suivante,
        nuit: () => S().nuit, vitesse: () => VITESSES[rang_vitesse()].texte
    };
})();
