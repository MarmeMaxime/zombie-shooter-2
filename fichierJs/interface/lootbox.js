/* =========================================================================
   LOOTBOX : « Caisse de ravitaillement douteuse »
   Parodie assumée. Uniquement des cosmétiques, uniquement de la monnaie
   gagnée en jouant (les crânes). Aucun argent réel, jamais.
   Les crânes s'échangent contre des grains de café, qui ouvrent la « Réserve
   du torréfacteur » : que du légendaire ou mieux (ses dessins : cafe.js).
   ========================================================================= */
const LOOT = {
    prix: 100,                  // crânes par caisse
    lots: [5, 10],              // on peut aussi en ouvrir 5 ou 10 d'un coup
    pointsParCrane: 10,         // 1 crâne gagné tous les 10 points de score
    compensationDoublon: 10,    // crânes rendus pour un skin déjà possédé

    // La caisse au café : elle donne toujours un skin qu'on n'a pas encore (tant qu'il en reste)
    cafe: {
        mission: 'c1m3',        // la réserve ouvre une fois cette mission réussie : le camion livre le café du Sergent
        cranesParGrain: 1000,
        prix: 50,               // grains par ouverture
        poids: { legendaire: 65, mythique: 30, unique: 5 },
        compensation: 25        // grains rendus quand on possède déjà tout
    },

    raretes: [
        { id: 'commun', nom: 'Commun', couleur: '#9a9a9a', poids: 61.999 },
        { id: 'rare', nom: 'Rare', couleur: '#3a8dff', poids: 25 },
        { id: 'epique', nom: 'Épique', couleur: '#b04aff', poids: 9 },
        { id: 'legendaire', nom: 'Légendaire', couleur: '#ff9a1a', poids: 3.5 },
        { id: 'mythique', nom: 'Mythique', couleur: '#ff2e4d', poids: 0.5 },
        // Unique : un seul skin par perso, qu'on n'obtient qu'une fois. Tant qu'il n'y en a
        // aucun à gagner (pas encore créé, ou déjà tous obtenus), ce rang ne tombe pas : sa
        // part revient aux objets communs (voir poids_effectifs)
        { id: 'unique', nom: 'Unique', couleur: '#3cf0ff', poids: 0.001 }   // 0,001 %
    ],

    /* Skins (« texte » : sa description, à relire dans le vestiaire)
       - Tenues dédiées à un perso (« perso ») : de vrais sprites redessinés,
         dans assets/skins/<dossier du perso>/<tenue>/ (l'id « mira_cyber » donne
         assets/skins/mira/cyber/) : arret.png, tir.png, marche1..4.png
       - Skins universels (sans « perso ») : un filtre de couleur sur n'importe quel perso
       - Rang « unique » : un par perso (avec « perso »), jamais en double ; par exemple
         soldat_xxx: { nom: '…', rarete: 'unique', perso: 'soldat' } */
    skins: {
        soldat_urbain: { nom: 'Gris urbain', rarete: 'commun', perso: 'soldat',
            texte: 'Gris béton, gris trottoir, gris lundi matin. En ville, personne ne le remarque.' },
        soldat_neige: { nom: 'Commando des neiges', rarete: 'rare', perso: 'soldat',
            texte: 'Invisible dans la neige. Il n\'a pas encore neigé.' },
        soldat_jungle: { nom: 'Jungle', rarete: 'rare', perso: 'soldat',
            texte: 'Parfait pour se fondre dans la jungle. La plus proche est à un océan d\'ici.' },
        soldat_apparat: { nom: 'Tenue d\'apparat', rarete: 'epique', perso: 'soldat',
            texte: 'Pour les cérémonies et les médailles. Les taches de zombie partent à l\'eau froide.' },
        soldat_cyber: { nom: 'Cyber-soldat', rarete: 'legendaire', perso: 'soldat',
            texte: 'Elle affiche la date, l\'heure et le nombre de zombies. Le dernier chiffre clignote en rouge.' },
        soldat_prototype: { nom: 'Prototype du labo', rarete: 'unique', perso: 'soldat', unique: 'prototype', aura: '#3cf0ff',
            texte: 'Sortie du labo sans autorisation. Elle brille, et personne là-bas ne sait dire pourquoi.' },

        brute_marcel: { nom: 'Marcel blanc', rarete: 'commun', perso: 'brute',
            texte: 'Blanc le matin. Le reste de la journée, on évite le sujet.' },
        brute_fonce: { nom: 'Brutus Black Edition', rarete: 'rare', perso: 'brute',
            texte: 'Édition limitée à un seul exemplaire. Brutus trouve que c\'est déjà beaucoup.' },
        brute_hawai: { nom: 'Vacances à Hawaï', rarete: 'epique', perso: 'brute',
            texte: 'Le voyage a été annulé. La chemise, elle, n\'était pas remboursable.' },
        brute_noel: { nom: 'Père Noël en colère', rarete: 'epique', perso: 'brute',
            texte: 'Il a une liste. Les zombies sont tous dessus, et pas du bon côté.' },
        brute_catch: { nom: 'Légende du catch', rarete: 'legendaire', perso: 'brute',
            texte: 'Invaincu depuis qu\'il a mis le masque. Il l\'a mis ce matin.' },
        brute_veteran: { nom: 'Vétéran des Trois Collines', rarete: 'unique', perso: 'brute', unique: 'veteran',
            texte: 'Son ancienne tenue de la guerre des Trois Collines. Elle lui va encore, en retenant sa respiration.' },

        mira_rousse: { nom: 'Rousse incendiaire', rarete: 'commun', perso: 'grenadier',
            texte: 'Incendiaire, c\'est la couleur. Pour le reste aussi, d\'ailleurs.' },
        mira_treillis: { nom: 'Treillis', rarete: 'rare', perso: 'grenadier',
            texte: 'La tenue réglementaire, coupée à sa façon. Le règlement, lui, a brûlé.' },
        mira_gothique: { nom: 'Gothique', rarete: 'epique', perso: 'grenadier',
            texte: 'Noir comme la nuit, noir comme la poudre. Les explosions ajoutent la couleur.' },
        mira_plage: { nom: 'Tenue de plage', rarete: 'epique', perso: 'grenadier',
            texte: 'Crème solaire, serviette, grenades. Elle n\'a rien oublié.' },
        mira_cyber: { nom: 'Néon Runner', rarete: 'legendaire', perso: 'grenadier',
            texte: 'Se voit à deux kilomètres. La discrétion n\'a jamais été son domaine.' },
        mira_teto: { nom: 'Kasane Teto', rarete: 'unique', perso: 'grenadier', unique: 'teto',
            texte: 'Deux couettes en vrille et une voix qui porte. Baguette non fournie.' },

        lassie_arctique: { nom: 'Renarde arctique', rarete: 'commun', perso: 'lassie',
            texte: 'Un pelage d\'hiver, porté en toute saison. Elle dit qu\'elle n\'a pas chaud. Elle a chaud.' },
        lassie_kitsune: { nom: 'Kitsune', rarete: 'rare', perso: 'lassie',
            texte: 'L\'esprit renard des légendes. Il paraît qu\'il joue des tours. Les zombies confirment.' },
        lassie_tempete: { nom: 'Œil de la tempête', rarete: 'rare', perso: 'lassie',
            texte: 'Au centre de l\'orage, tout est calme. C\'est autour que ça se gâte.' },
        lassie_pinup: { nom: 'Pin-up', rarete: 'epique', perso: 'lassie',
            texte: 'Des pois, un ruban et quelques milliers de volts.' },
        lassie_kyubi: { nom: 'Kyūbi aux neuf queues', rarete: 'legendaire', perso: 'lassie',
            texte: 'Neuf queues. Passer une porte demande de l\'organisation.' },
        lassie_celeste: { nom: 'Renarde céleste', rarete: 'unique', perso: 'lassie', unique: 'celeste', etoiles: ['2A3272', '1A1E4A', '3A44A0', '202662', '6A7AD8'],
            texte: 'Un morceau de ciel nocturne cousu dans la fourrure. Les étoiles bougent vraiment.' },

        or: { nom: 'Or massif', rarete: 'legendaire', filtre: 'sepia(1) saturate(5) brightness(1.1)',
            texte: 'Vingt-quatre carats, zéro discrétion. Les zombies ne savent même pas ce que ça vaut.' },
        fantome: { nom: 'Fantôme', rarete: 'legendaire', filtre: 'grayscale(1) brightness(1.8) opacity(0.55)',
            texte: 'On voit à travers. Les zombies aussi, et ça ne les arrête pas.' },
        arcenciel: { nom: 'Arc-en-ciel RGB', rarete: 'mythique', anime: true,
            texte: 'Toutes les couleurs, une par une, sans jamais choisir. Performances inchangées.' }
    },

    // Les objets « déchets » des caisses communes. Ils ne servent à rien. C'est le principe.
    dechets: {
        rien: { nom: 'Rien', emoji: '∅', texte: 'Merci de votre soutien.' },
        caillou: { nom: 'Un caillou', emoji: '🪨', texte: 'Il ne fait rien. Il est juste là.' },
        chaussette: { nom: 'Chaussette orpheline', emoji: '🧦', texte: 'Sa jumelle est dans une autre caisse. Peut-être.' },
        ticket: { nom: 'Ticket « Retentez votre chance »', emoji: '🎟️', texte: 'Valable sur une autre caisse. Que vous devez payer.' },
        pigeon: { nom: 'Le pigeon', emoji: '🐦', texte: 'C\'est vous.' }
    }
};

// Noms et descriptions dans la langue du joueur
Langue.traduire_objets(LOOT.raretes, ['nom']);
Langue.traduire_objets(Object.values(LOOT.skins), ['nom', 'texte']);
Langue.traduire_objets(Object.values(LOOT.dechets), ['nom', 'texte']);

const Loot = (() => {
    // La progression vit dans la sauvegarde (sauvegarde.js). On la relit à chaque
    // accès : après une restauration ou un import, c'est toujours la bonne.
    const L = () => Sauvegarde.donnees.loot;
    const sauver = () => Sauvegarde.sauver();
    // Une sauvegarde d'avant les compteurs de mythiques et d'uniques : on compte ceux déjà possédés
    {
        const st = Sauvegarde.donnees.stats, possedes = rang => L().possedes.filter(id => LOOT.skins[id] && LOOT.skins[id].rarete === rang).length;
        if (!(Number(st.mythiques) > 0) && possedes('mythique')) st.mythiques = possedes('mythique');
        if (!(Number(st.uniques) > 0) && possedes('unique')) st.uniques = possedes('unique');
    }
    // Un skin retiré par une future mise à jour reste dans la sauvegarde, mais n'est pas proposé
    const connu = skin => Object.prototype.hasOwnProperty.call(LOOT.skins, skin);

    const hasard = tableau => tableau[Math.floor(Math.random() * tableau.length)];
    const rarete = id => LOOT.raretes.find(r => r.id === id);

    // Les skins uniques encore à gagner (un par perso, qu'on n'a pas déjà)
    const uniques_restants = () => Object.keys(LOOT.skins).filter(id => LOOT.skins[id].rarete === 'unique' && !L().possedes.includes(`${LOOT.skins[id].perso}:${id}`));
    // Les raretés qui peuvent tomber, avec leur poids : la part d'une rareté vide revient aux communs
    function poids_effectifs() {
        const vide = r => r.id === 'unique' && !uniques_restants().length;
        const perdu = LOOT.raretes.filter(vide).reduce((s, r) => s + r.poids, 0);
        return LOOT.raretes.filter(r => !vide(r)).map(r => (r.id === 'commun' ? { ...r, poids: Math.round((r.poids + perdu) * 1000) / 1000 } : r));
    }
    // Les « presque gagnés » de la roulette : un légendaire ou un mythique (jamais un unique)
    const PRESQUE = ['legendaire', 'mythique'];

    function tirer_rarete(presque) {
        const toutes = poids_effectifs();
        const pool = presque ? toutes.filter(r => PRESQUE.includes(r.id)) : toutes;
        let t = Math.random() * pool.reduce((s, r) => s + r.poids, 0);
        for (const r of pool) { if ((t -= r.poids) < 0) return r; }
        return pool[pool.length - 1];
    }

    // Tire un objet (sans rien modifier) : sert aussi à remplir la roulette
    function tirer_objet(presque = false, rang = null) {
        const r = rang ? rarete(rang) : tirer_rarete(presque);
        if (r.id === 'commun' && Math.random() < 0.5) {
            const id = hasard(Object.keys(LOOT.dechets));
            return { ...LOOT.dechets[id], type: 'dechet', id, rarete: r };
        }
        // (un unique : seulement ceux qu'on n'a pas encore)
        const skinId = hasard(r.id === 'unique' ? uniques_restants() : Object.keys(LOOT.skins).filter(id => LOOT.skins[id].rarete === r.id));
        // Tenue dédiée : son perso ; skin universel : un perso au hasard
        const perso = LOOT.skins[skinId].perso || hasard(Object.keys(CONFIG.personnages));
        // Le spread d'abord : sa propriété « rarete » (texte) ne doit pas écraser l'objet rareté
        return { ...LOOT.skins[skinId], type: 'skin', id: `${perso}:${skinId}`, perso, skin: skinId, rarete: r };
    }

    // Les compteurs des succès « L'Élu du RNG » et suivants : tout de suite, pas à la fin de la roulette
    // (fermer le jeu pendant qu'elle tourne garde l'objet, et doit garder le compte aussi)
    function noter_rang(objet) {
        const st = Sauvegarde.donnees.stats;
        if (objet.rarete.id === 'mythique') st.mythiques = (Number(st.mythiques) || 0) + 1;
        if (objet.rarete.id === 'unique') st.uniques = (Number(st.uniques) || 0) + 1;
    }

    function ouvrir() {
        if (L().cranes < LOOT.prix) return null;
        L().cranes -= LOOT.prix;
        L().ouvertes++;

        const objet = tirer_objet(false, TRICHES.rarete);   // (un rang imposé : la console de triche)

        let doublon = false;
        if (objet.type === 'skin') {
            doublon = L().possedes.includes(objet.id);
            if (doublon) L().cranes += LOOT.compensationDoublon;
            else { L().possedes.push(objet.id); Nouveautes.noter(objet.id); }
        } else {
            L().dechets[objet.id] = (L().dechets[objet.id] || 0) + 1;
        }
        noter_rang(objet);
        sauver();
        return { objet, doublon };
    }

    /* ---------- Le café ---------- */
    const cafe_ouvert = () => {
        const r = Sauvegarde.donnees.campagne.missions[LOOT.cafe.mission];
        return Boolean(r && (r.normal || r.hardcore));
    };
    function acheter_grains(n) {
        const prix = n * LOOT.cafe.cranesParGrain;
        if (!(n >= 1) || L().cranes < prix) return false;
        L().cranes -= prix;
        L().grains += n;
        sauver();
        return true;
    }
    // Tous les skins d'une rareté, perso par perso (« perso:skin »)
    const skins_du_rang = rang => Object.keys(LOOT.skins).filter(id => LOOT.skins[id].rarete === rang)
        .flatMap(id => (LOOT.skins[id].perso ? [LOOT.skins[id].perso] : Object.keys(CONFIG.personnages)).map(p => `${p}:${id}`));
    // Les rangs où il reste du nouveau, avec leurs chances en % (la part d'un rang complet va aux autres).
    // Tout est déjà gagné : un doublon, mais jamais d'un unique.
    function chances_cafe() {
        const rangs = Object.keys(LOOT.cafe.poids);
        let choix = rangs.map(id => [id, skins_du_rang(id).filter(s => !L().possedes.includes(s))]).filter(([, s]) => s.length);
        if (!choix.length) choix = rangs.filter(id => id !== 'unique').map(id => [id, skins_du_rang(id)]);
        const total = choix.reduce((s, [id]) => s + LOOT.cafe.poids[id], 0);
        return choix.map(([id, skins]) => ({ rarete: rarete(id), skins, chance: LOOT.cafe.poids[id] / total * 100 }));
    }
    function ouvrir_cafe() {
        if (L().grains < LOOT.cafe.prix) return null;
        const choix = chances_cafe();
        L().grains -= LOOT.cafe.prix;
        L().ouvertes++;
        let t = Math.random() * 100;
        const rang = choix.find(c => (t -= c.chance) < 0) || choix[choix.length - 1];
        const id = hasard(rang.skins), [perso, skin] = id.split(':');
        const objet = { ...LOOT.skins[skin], type: 'skin', id, perso, skin, rarete: rang.rarete };
        const doublon = L().possedes.includes(id);
        if (doublon) L().grains += LOOT.cafe.compensation;
        else { L().possedes.push(id); Nouveautes.noter(id); }
        noter_rang(objet);
        sauver();
        return { objet, doublon };
    }

    function gagner(score) {
        const gain = Math.floor(score / LOOT.pointsParCrane);
        L().cranes += gain;
        sauver();
        return gain;
    }

    function equiper(perso, skin) {
        if (skin && !L().possedes.includes(`${perso}:${skin}`)) return;
        if (skin) L().equipes[perso] = skin;
        else delete L().equipes[perso];
        sauver();
    }

    // Filtre d'une tenue (t en secondes, pour l'arc-en-ciel animé)
    function filtre_skin(skin, t = 0) {
        if (!skin || skin.perso) return '';
        if (skin.anime) return `hue-rotate(${Math.round((t * 120) % 360 / 6) * 6}deg) saturate(1.8)`;   // (par pas de 6° : 60 images en cache)
        return skin.filtre || '';
    }
    const filtre = (perso, t = 0) => filtre_skin(LOOT.skins[L().equipes[perso]], t);   // celle que le perso porte

    /* Un sprite avec les effets d'une tenue (skin : sa définition), en (x, y), taille l × h (par défaut sa taille réelle).
       Le filtre n'est jamais appliqué en dessinant (trop cher) : le sprite filtré est préparé une
       fois (images.js : image_filtree), puis recopié. Les tenues uniques ont leur propre dessin (tenues_uniques.js). */
    function dessiner_skin(ctx, skin, img, x, y, l = null, h = null, t = 0) {
        l = l ?? (img.naturalWidth || img.width || 64); h = h ?? (img.naturalHeight || img.height || 64);
        if (skin && skin.unique && TenuesUniques.dessiner(ctx, skin, img, x, y, l, h, t)) return;
        ctx.drawImage(image_filtree(img, filtre_skin(skin, t)), x, y, l, h);
    }
    const dessiner = (ctx, perso, ...suite) => dessiner_skin(ctx, LOOT.skins[L().equipes[perso]], ...suite);   // la tenue que le perso porte
    /* Un perso debout, buste et jambes séparés (buste : de combien de pixels il descend).
       etat : ce que fait le joueur, pour sa tenue unique ; etat.filtre (il est touché) passe avant celui de la tenue */
    function dessiner_debout(ctx, skin, img, x, y, taille, buste, t, etat = {}) {
        if (skin && skin.unique && TenuesUniques.dessiner(ctx, skin, img, x, y, taille, taille, t, buste, etat)) return;
        dessiner_corps(ctx, image_filtree(img, etat.filtre || filtre_skin(skin, t)), x, y, taille, buste);
    }

    // Sprites d'une tenue dédiée (chargés à la première demande), sinon ceux du perso
    const cacheSprites = {};
    function sprites_skin(perso, skinId) {
        const skin = LOOT.skins[skinId];
        if (!skin || !skin.perso) return SPRITES_PERSO[perso];
        const tenue = skinId.slice(skinId.indexOf('_') + 1);
        return cacheSprites[skinId] || (cacheSprites[skinId] = charger_sprites(`skins/${CONFIG.personnages[skin.perso].sprites}/${tenue}`));
    }
    const sprites = perso => sprites_skin(perso, connu(L().equipes[perso]) ? L().equipes[perso] : null);

    return {
        ouvrir, cafe_ouvert, ouvrir_cafe, acheter_grains, chances_cafe, gagner, equiper, filtre, filtre_skin, dessiner, dessiner_skin, dessiner_debout, tirer_objet, rarete, sprites, sprites_skin, poids_effectifs,
        solde: () => L().cranes,
        grains: () => L().grains,
        equipe: perso => (connu(L().equipes[perso]) ? L().equipes[perso] : null),
        // La définition du skin équipé (pour ses effets : aura, paillettes, étoiles), ou null
        skin_equipe: perso => (connu(L().equipes[perso]) ? LOOT.skins[L().equipes[perso]] : null),
        skinsDe: perso => L().possedes.filter(id => typeof id === 'string' && id.startsWith(perso + ':'))
            .map(id => id.split(':')[1]).filter(connu),
        dechets: () => Object.fromEntries(Object.entries(L().dechets).filter(([id]) => LOOT.dechets[id])),
        stats: () => ({ ouvertes: L().ouvertes })
    };
})();

/* ---------- Monsieur Andrée, qui tient le magasin (dessiné dans cafe.js) ----------
   Il sert un café irréprochable au milieu de l'apocalypse, et ne s'en étonne pas.
   caisse, cafe : à l'ouverture de l'onglet (la première phrase de la liste d'abord), puis à chaque
   clic sur lui. attente… : pendant une ouverture. echange, sacPlein : après un échange de crânes.
   Les phrases sortent dans le désordre, sans se répéter avant la fin de la liste. */
const REPLIQUES = {
    caisse: [
        'Cent crânes la caisse. Je décline toute responsabilité quant au contenu.',
        'D\'où viennent ces caisses ? Un gentleman ne pose pas la question.',
        'Le caillou est authentique. Je l\'ai choisi moi-même.',
        'La fin du monde n\'est pas une raison pour sortir sans nœud papillon.',
        'Un zombie m\'a mordu le chapeau. Nous ne nous parlons plus.',
        'Les retours sont acceptés le trente février.',
        'Certains y ont trouvé de l\'or. D\'autres, une chaussette. Seule la chaussette tient chaud.',
        'Je secoue chaque caisse avant la vente. Si rien ne grogne, elle est conforme.',
        'Vous avez l\'œil. Gardez-le : ces temps-ci, on en perd vite.',
        'J\'ai vendu des chapeaux, des pianos, puis des caisses. On appelle cela une carrière.'
    ],
    cafe: [
        'Que du légendaire ou mieux, et jamais deux fois le même. J\'ai des principes.',
        'Quarante ans de métier. Un client m\'a demandé un décaféiné, une fois. Une seule.',
        'Ce moulin me vient de mon grand-père. Il grince. Mon grand-père aussi.',
        'On me paie en crânes. J\'ai cessé de demander à qui ils étaient.',
        'Les murs tremblent, mais ma tasse, jamais.',
        'Le Sergent prend son café noir, sans sucre et sans un mot. Un client parfait.',
        'Le Sergent éteint son cigare avant d\'entrer. Je n\'ai jamais eu à le lui demander.',
        'Le Sergent est venu un soir en pyjama. Je lui ai servi un café et aucun commentaire.',
        'Le Sergent dit que mon café le réveille. Cet homme ne dort pas. J\'accepte le compliment.',
        'J\'ai proposé une verveine au Sergent. Il a posé la main sur son arme.',
        'Le Sergent a voulu payer en bons de l\'armée. Je les ai encadrés. Ils ne valent rien d\'autre.',
        'Le Sergent jure qu\'il ne s\'attache à personne. Il demande pourtant toujours deux tasses.',
        'Je vouvoie le Sergent, il me tutoie. C\'est notre façon d\'être amis.',
        'Du sucre ? Je vais faire comme si je n\'avais rien entendu.',
        'Un zombie est entré, hier. Il n\'a rien commandé. Je l\'ai raccompagné.',
        'Mon monocle ne corrige rien. Il intimide.',
        'Je n\'ai plus de lait. J\'ai vu la vache. N\'insistez pas.',
        'Le Soldat ne dit jamais rien. Le Sergent non plus. Leurs conversations sont passionnantes.',
        'Le Soldat boit son café sans ôter son masque. J\'ai renoncé à comprendre comment.',
        'Le dossier du Soldat est raturé au marqueur noir. Son ardoise, elle, est très lisible.',
        'J\'ai demandé son nom au Soldat. Le silence qui a suivi était d\'une grande politesse.',
        'Le Soldat dort en armure. Moi, en gilet. Chacun sa tenue de nuit.',
        'Le Soldat range toujours sa chaise. Les forces spéciales, cela se voit à ces choses-là.',
        'Le Soldat me rend toujours sa tasse propre. C\'est tout ce que je sais de sa vie privée.'
    ],
    // Le client a bu le café bizarre (cafe_bizarre.js)
    sousCafe: [
        'L\'antidote est derrière moi. Il suffit de demander.',
        'Non, je n\'ai qu\'un seul nez. Vous devriez vous asseoir.',
        'Le monsieur au chapeau ? Je ne vois personne. Buvez de l\'eau.',
        'Le sol ne bouge pas. J\'ai vérifié ce matin.',
        'Vous saluez mon moulin. Il apprécie.'
    ],
    attenteCaisse: [
        'Je détourne le regard. Par politesse.',
        'Croisez les doigts, s\'il vous en reste.',
        'J\'ai déjà vu pire. Pas souvent.',
        'Ne me regardez pas ainsi. Je n\'ai fait que la porter.',
        'Respirez. La chance sent la peur.',
        'Si cela bouge, refermez.'
    ],
    attenteCafe: [
        'Un instant, je vous prie. On ne bouscule pas un bon café.',
        'Écoutez ce grain. Il chante.',
        'Reculez d\'un pas. Mon gilet sort du pressing.',
        'Le Sergent, lui, attend debout. Presque au garde-à-vous.',
        'Fermez les yeux et humez. C\'est compris dans le prix.',
        'Ce moulin tourne tout seul. Je préfère ne pas y penser.'
    ],
    echange: [
        'Marché conclu. Les crânes ne sont ni repris ni échangés.',
        'Un plaisir. Vos crânes seront bien traités.',
        'Le compte est bon. Ils souriaient tous.',
        'Encore un effort. Le sac a belle allure, mais il a faim.'
    ],
    sacPlein: [
        'Le sac est plein. Le moulin n\'attend que vous.',
        'Voilà un sac qui se tient droit. J\'aime cela.',
        'Le compte y est. Nous pouvons passer aux choses sérieuses.'
    ],
    // Au café aussi, mais seulement une fois ce perso débloqué
    persos: {
        brute: [
            'Brutus a pris ma tasse entre deux doigts. J\'ai prié pour elle.',
            'Brutus était déménageur. Moi, je vendais des pianos. Nous évitons le sujet.',
            'Brutus dort les pieds hors de sa tente. Je les enjambe chaque matin. Je les salue.',
            'Brutus a proposé de déplacer mon comptoir. Le temps que je refuse, il l\'avait en main.',
            'Brutus appelle le Sergent « Chef Cigare ». J\'ai beaucoup ri. Intérieurement.'
        ],
        grenadier: [
            'Mira donne un prénom à ses grenades. Ginette a eu droit à sa propre soucoupe.',
            'J\'ai prié Mira de laisser ses chéries à l\'entrée. Elles ont pris la table du fond.',
            'Mira trouve que mon café manque de détonateur. Je choisis d\'y voir un compliment.',
            'Mira dit qu\'elle est très calme. Ma vaisselle n\'en croit pas un mot.',
            'Mira a regardé mon moulin un peu trop longtemps. Depuis, je dors à côté.'
        ],
        lassie: [
            'Lassie réchauffe son café du bout des doigts. Je détourne les yeux. Il y a des limites.',
            'Depuis que Lassie vient ici, mes lampes brillent davantage. Son café est offert.',
            'Lassie a des oreilles de renard et d\'excellentes manières. Je ne remarque que les manières.',
            'Quand Lassie entre, ma moustache se dresse. C\'est l\'électricité statique.',
            'J\'ai appris trois mots de renard pour Lassie. Il paraît que j\'ai l\'accent d\'une poule.'
        ]
    },
    // Ses protips, dans les deux onglets : de vrais conseils, à relire si les réglages du jeu changent (config.js).
    // Ceux d'un perso attendent qu'il soit débloqué, ceux d'un monstre, qu'on l'ait croisé (bestiaire)
    protips: {
        jeu: [
            'Une seconde chance, cela s\'achète, mais de son vivant. Après, la maison ne fait plus crédit.',
            'Chaque seconde chance coûte plus cher que la précédente. Même la mort connaît l\'inflation.',
            'Ce que vous dépensez pour survivre ne finit pas en crânes sur mon comptoir. Survivez quand même.',
            'Un zombie abattu la nuit vaut moitié plus. Les heures supplémentaires, sans doute.',
            'Quand vous sentez venir votre grand coup, n\'attendez pas. Les économies, c\'est pour les vivants.',
            'Ne laissez personne passer derrière vous. Ignorer un zombie n\'a jamais suffi. J\'ai essayé.',
            'Les gros passent toutes les trois minutes. J\'y règle ma cuisson. Gardez-leur votre meilleur coup.',
            'Un zombie qui passe, c\'est une blessure. Un gros qui passe, c\'en est trois. Triez vos invités.',
            'Quand ils viennent par vagues, faites vos achats entre deux. On sert mal un client qu\'on mord.',
            'Au camp, les exploits se paient en crânes, et chacun a les siens à accomplir. Relayez-vous.'
        ],
        persos: {
            soldat: 'Le Soldat court vite, mais chacune de ses balles n\'a qu\'un seul client. Bien viser, puis tirer.',
            brute: 'Le fusil de Brutus ne porte pas loin. Il faut les laisser approcher. C\'est désagréable, mais efficace.',
            grenadier: 'Les chéries de Mira blessent tout autour d\'elles. Au milieu du groupe, toujours. Ginette aime la foule.',
            lassie: 'La foudre de Lassie saute de l\'un à l\'autre, jusqu\'à trois. Attendez qu\'ils se serrent.'
        },
        monstres: {
            tank: 'Le Tank encaisse trois balles. Commencez tôt. Elle est lente, mais elle finit toujours par arriver.',
            magicalgirl: 'Un cercle rose annonce où la Magical Girl va réapparaître. Soyez-y avant elle. C\'est la moindre des politesses.',
            joggeur: 'Le Joggeur charge quand il vous trouve en face de lui. S\'il crie, tirez ou écartez-vous. Ne trottinez pas.',
            emeute: 'L\'Anti-émeute ne tombe qu\'au troisième tir. Au deuxième, son bouclier casse, et il le prend mal.',
            pondeuse: 'Abattez la Pondeuse de loin. Ses trois larves auront plus de chemin à faire, et vous, plus de temps.',
            infirmier: 'L\'Infirmier soigne les blessés autour de lui. Commencez par lui, ou vous paierez l\'addition deux fois.',
            boxeur: 'Le Boxeur esquive une fois, puis il doit souffler. Le premier tir est une invitation.',
            pourri: 'Le Pourri tombe au premier tir, puis continue en rampant. Baissez votre visée, et gardez votre déjeuner.',
            promeneur: 'Le chien avant le Promeneur. Lâché, il galope en zigzag, et il ne rapporte pas la balle.',
            mineur: 'Vos tirs n\'atteignent pas le Mineur sous terre. Attendez qu\'il sorte. Il finit toujours par vouloir de l\'air.',
            emeutier: 'La fumée de l\'Émeutier cache les zombies, elle ne les protège pas. Tirez dedans, sans faire de manières.',
            chanteuse: 'Abattez la Diva avant la fin de son air. Au rappel, une horde accourt. Et elle chante faux.',
            boss: 'Le Mastodonte crache droit sur vous. Blessée, elle crache deux fois. Bougez, puis bougez encore.',
            fossoyeur: 'Les tombes du Fossoyeur ne restent pas fermées longtemps. Deux tirs, et elles le restent pour de bon.',
            ferrailleur: 'Chaque tir arrache une pièce au Ferrailleur. C\'est quand il est nu qu\'il faut taper. Détournez les yeux, pas l\'arme.',
            candidat: 'Touchez le Candidat pendant sa promesse. Sans voix, il souffre deux fois plus. Enfin un débat utile.'
        },
        // Quand le mode Boxe est ouvert
        boxe: [
            'En boxe, ne servez jamais deux fois le même plat. Ils retiennent la recette, et ils vous la rendent.',
            'Brutus frappe sans arrêt et oublie de se couvrir. Esquivez, puis servez-vous. Il ne tient pas les comptes.',
            'Mira attend votre erreur, bien au chaud derrière ses gants. Un coup lourd passe à travers. Sonner est inutile.',
            'La moitié des coups lourds de Lassie n\'arrivent jamais. Esquivez au tout dernier moment. Je connais ce genre de publicité.',
            'Le Soldat ne feinte jamais. S\'il arme un coup, il viendra. Feintez-le, vous : il n\'a pas l\'habitude qu\'on lui mente.'
        ],
        sergent: 'Le Sergent apprend vos coups à mesure qu\'il les reçoit. Gagnez la première manche. La suivante sera plus chère.',
        methode: 'L\'entraîneur du Sergent récitait sa méthode à mon comptoir. À l\'envers aussi, mais il entrait toujours en dernier. Un soir, un mort s\'est mis en garde.'
    }
};

/* =========================================================================
   SONS DE LOOTBOX : les MP3 de assets/son/bruitages/caisses/ et assets/son/musiques/ (audio.js),
   sinon synthétisés (Web Audio)
   ========================================================================= */
const SonLoot = (() => {
    // Même contexte audio et même générateur de notes que le reste du jeu (audio.js)
    let ac = null;
    const contexte = () => (ac = Son.contexte());
    const note = (f1, debut, duree, options = {}) => Son.ton(f1, debut, duree, { type: 'square', vol: 0.08, attaque: 0.01, ...options });

    const arpege = (freqs, pas, duree, opts) => freqs.forEach((f, i) => note(f, i * pas, duree, opts));

    // Une syllabe de Monsieur Andrée : basse, ronde et posée
    const voix = () => { const f = 118 + Math.random() * 34; note(f, 0, 0.09, { type: 'triangle', vol: 0.1, f2: f * 0.86 }); note(f * 2, 0, 0.06, { type: 'sine', vol: 0.03 }); };

    const REVELATIONS = {
        // Trombone triste
        commun: () => { note(330, 0, 0.25, { type: 'triangle', vol: 0.12 }); note(262, 0.25, 0.5, { type: 'triangle', vol: 0.12, f2: 220 }); },
        rare: () => arpege([660, 880, 1320], 0.09, 0.3, { type: 'sine', vol: 0.12 }),
        epique: () => { arpege([523, 659, 784, 1047], 0.07, 0.25, { vol: 0.07 }); note(1047, 0.3, 0.6, { type: 'sine', vol: 0.1 }); },
        legendaire: () => {
            arpege([523, 659, 784], 0.12, 0.2, { vol: 0.08 });
            [1047, 1319, 1568].forEach(f => note(f, 0.4, 1.2, { vol: 0.05 }));
            arpege([2093, 2637, 3136, 2637, 3136, 4186], 0.08, 0.15, { type: 'sine', vol: 0.04 });
        },
        mythique: () => {
            note(120, 0, 0.9, { type: 'sawtooth', vol: 0.08, f2: 1800 });
            [523, 659, 784, 1047].forEach(f => note(f, 0.9, 1.6, { type: 'sawtooth', vol: 0.035 }));
            for (let r = 0; r < 3; r++) arpege([1047, 1319, 1568, 2093], 0.06, 0.12, { type: 'sine', vol: 0.05 });
            note(55, 0.9, 1.4, { type: 'sine', vol: 0.25 });
        },
        // Unique : une montée, un accord tenu comme un chœur, et des cloches qui tombent en cascade
        unique: () => {
            note(90, 0, 1.2, { type: 'sawtooth', vol: 0.08, f2: 2400 });
            [262, 330, 392, 523, 659, 784].forEach((f, i) => note(f, 1.2, 2.4, { type: i % 2 ? 'triangle' : 'sawtooth', vol: 0.03, attaque: 0.25 }));
            for (let r = 0; r < 4; r++) arpege([3136, 2637, 2093, 1568, 1319, 1047], 0.05, 0.25, { type: 'sine', vol: 0.045 });
            [1047, 1568, 2093].forEach((f, i) => note(f, 1.2 + i * 0.5, 1.5, { type: 'sine', vol: 0.06 }));
            note(55, 1.2, 2, { type: 'sine', vol: 0.28 });
        }
    };

    /* ---------- Musiques ----------
       Chaque musique passe par son propre volume (GainNode) : pour l'arrêter,
       on baisse ce volume et on le débranche, même les notes déjà programmées. */
    let bus = null, minuterie = null;

    function couper(fondu = 0.3) {
        Son.arreterMusiqueCaisse(fondu);
        clearInterval(minuterie);
        minuterie = null;
        if (bus && ac) {
            const b = bus;
            b.gain.setTargetAtTime(0.0001, ac.currentTime, fondu / 4);
            setTimeout(() => b.disconnect(), fondu * 1000 + 100);
        }
        bus = null;
    }

    function nouveau_bus(volume) {
        const c = contexte();
        if (!c) return null;
        couper(0.15);
        bus = c.createGain();
        bus.gain.value = volume;
        bus.connect(Son.sortieMusique());   // suit le réglage du volume de la musique
        return bus;
    }

    // Une musique en boucle, programmée un peu en avance : preparer(sortie) branche les instruments et
    // rend de quoi jouer un pas, (numéro, heure) ; duree : celle d'un pas, en secondes
    function generer(duree, preparer) {
        const sortie = nouveau_bus(1);
        if (!sortie) return;
        const jouer = preparer(sortie);
        let prochain = ac.currentTime + 0.1, pas = 0;
        const programmer = () => {
            for (; prochain < ac.currentTime + 0.6; prochain += duree) jouer(pas++, prochain);
        };
        programmer();
        minuterie = setInterval(programmer, 150);
    }

    // La boutique : petite boucle C - Am - F - G, basse + arpège + clochette
    const ACCORDS = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]], CROCHE = 0.27;
    const musique_boutique = sortie => (pas, t) => {
        const accord = ACCORDS[Math.floor(pas / 8) % 4], temps = pas % 8;
        if (temps === 0 || temps === 4) note(accord[0] / 2, t, CROCHE * 3.5, { type: 'triangle', vol: 0.07, sortie, absolu: true });
        note(accord[[0, 1, 2, 1, 0, 1, 2, 1][temps]] * 2, t, CROCHE * 0.9, { type: 'sine', vol: 0.03, sortie, absolu: true });
        if (pas % 32 === 0) note(2093, t, 0.6, { type: 'sine', vol: 0.025, sortie, absolu: true });
    };

    /* Le café de Monsieur Andrée : une valse lente et douillette, en fa majeur. Un piano feutré chante le
       thème, le vibraphone lui répond tout bas, puis ils le reprennent ensemble ; derrière, une
       contrebasse ronde, des balais, un accordéon qui tient les accords, et un vieux disque qui crépite.
       Un pas = une mesure à trois temps.
       Les accords : la basse, puis la main du piano (numéros de touches MIDI).
       Les mélodies : une mesure entre chaque barre ; « *2 » tient deux temps, « - » se tait. */
    const GRILLE_CAFE = 'F Dm7 Gm7 C7 F6 Dm7 Bb C7 Am7 Dm7 Gm7 C7 Bb Bbm6 F6 C7';
    const CAFE = {
        temps: 60 / 92,
        accords: {
            F: [41, 52, 57, 60, 67], F6: [41, 53, 57, 60, 62], Dm7: [38, 53, 57, 60, 64], D7: [38, 54, 60, 64], Gm7: [43, 53, 58, 62, 65],
            C7: [36, 52, 58, 62], Bb: [46, 50, 57, 62, 65], Bbm6: [46, 53, 55, 58, 61], Am7: [45, 55, 60, 64, 67]
        },
        theme: {
            grille: GRILLE_CAFE,
            chant: 'C5*2 A4 | D5*3 | D5 F5 D5 | C5*3 | A4 C5 F5 | E5*2 D5 | D5*2 F5 | E5*3 | G5*2 E5 | F5*2 D5 | D5 C5 Bb4 | E5*3 | D5 F5 A5 | G5*2 F5 | F5*3 | -*3'
        },
        reponse: {
            grille: 'F Dm7 Gm7 C7 F D7 Gm7 C7 Am7 D7 Gm7 Bbm6 F Dm7 Gm7 C7',
            chant: 'C5 E5 G5 | A5*2 F5 | Bb5 A5 G5 | E5*3 | C5 E5 A5 | F#5*2 A5 | Bb5 G5 D5 | E5*3 | G5*2 E5 | F#5 A5*2 | Bb5*2 G5 | F5*2 C#5 | C5*2 E5 | F5*2 D5 | D5 F5 A5 | G5*2 E5'
        },
        // La reprise : le même thème, brodé de quelques croches qui balancent (0,67 + 0,33)
        reprise: {
            grille: GRILLE_CAFE,
            chant: 'C5*1.67 Bb4*0.33 A4 | D5*3 | D5*0.67 E5*0.33 F5 D5 | C5*3 | A4*0.67 Bb4*0.33 C5 F5 | E5*2 D5 | D5*1.67 E5*0.33 F5 | E5*3 | G5*2 E5 | F5*1.67 E5*0.33 D5 | D5 C5 Bb4 | E5*3 | D5 F5 A5 | G5*2 F5 | F5*3 | -*3'
        }
    };
    const hz = midi => 440 * 2 ** ((midi - 69) / 12);
    const GAMME = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    // « C#5*2 » : sa touche (null : un silence) et sa durée en temps
    function lire_note(mot) {
        const [nom, temps = 1] = mot.split('*'), m = /^([A-G])([#b]?)(\d)$/.exec(nom);
        return { temps: Number(temps), midi: m && 12 * (Number(m[3]) + 1) + GAMME[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) };
    }
    const mesures = partie => {
        const chant = partie.chant.split(' | ');
        return partie.grille.split(' ').map((accord, k) => ({ accord: CAFE.accords[accord], chant: chant[k].split(' ').map(lire_note) }));
    };

    function musique_cafe(sortie) {
        const battue = CAFE.temps, boucle = ['theme', 'reponse', 'reprise'].flatMap(p => mesures(CAFE[p]).map(m => ({ ...m, partie: p })));
        // La salle : l'écho d'une petite pièce en bois, derrière tout le monde
        const salle = ac.createConvolver(), retour = ac.createGain(), n = Math.round(ac.sampleRate * 1.6), murs = ac.createBuffer(2, n, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = murs.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
        salle.buffer = murs;
        retour.gain.value = 0.22;
        salle.connect(retour).connect(sortie);
        // Un instrument : sa place de gauche à droite, un filtre qui l'adoucit, et sa part d'écho
        function instrument(place, douceur, echo) {
            const f = ac.createBiquadFilter(), p = ac.createStereoPanner(), e = ac.createGain();
            f.type = 'lowpass'; f.frequency.value = douceur;
            p.pan.value = place; e.gain.value = echo;
            f.connect(p).connect(sortie);
            p.connect(e).connect(salle);
            return f;
        }
        const basse = instrument(0, 650, 0.1), piano = instrument(-0.25, 1300, 0.5), feutre = instrument(0.08, 1900, 0.8), vibra = instrument(0.3, 2600, 0.9),
            accordeon = instrument(0.15, 800, 0.6), balais = instrument(-0.15, 6000, 0.3), disque = instrument(0, 5000, 0), tasse = instrument(0.6, 7000, 1);
        const frapper = (f, t, duree, vol, vers, type = 'sine', attaque = 0.005) => note(f, t, duree, { type, vol, attaque, sortie: vers, absolu: true });

        const contrebasse = (midi, t, vol) => { frapper(hz(midi), t, 1.5, vol, basse, 'triangle', 0.025); frapper(hz(midi + 12), t, 0.5, vol * 0.3, basse, 'triangle', 0.02); };
        const accord = (touches, t, duree, vol) => touches.forEach((m, k) => {
            const u = t + k * 0.018;   // (la main se pose, les doigts pas tout à fait ensemble)
            frapper(hz(m), u, duree, vol, piano, 'sine', 0.02);
            frapper(hz(m + 12), u, duree * 0.5, vol * 0.18, piano, 'sine', 0.02);
        });
        // La note de l'accord juste sous celle du chant (une tierce plus bas, ou un peu plus)
        const dessous = (midi, main) => { let n = midi - 3; while (!main.some(m => (m - n) % 12 === 0)) n--; return n; };
        // Le piano du chant, un feutre posé sur les cordes : il s'éteint doucement, sans attaque
        const chanter = (midi, t, duree, vol) => { frapper(hz(midi), t, duree + 1.4, vol, feutre, 'triangle', 0.018); frapper(hz(midi) * 1.002, t, duree + 0.9, vol * 0.6, feutre, 'sine', 0.03); };
        const lame = (midi, t, duree, vol) => { frapper(hz(midi), t, duree + 1.6, vol, vibra, 'sine', 0.015); frapper(hz(midi) * 4, t, 0.2, vol * 0.1, vibra, 'sine', 0.01); };
        const frotter = (t, duree, vol) => Son.bruit(t, duree, { vol, filtre: 2500, type: 'highpass', sortie: balais, absolu: true });
        const crepiter = t => Son.bruit(t, 0.008 + Math.random() * 0.012, { vol: 0.004 + Math.random() ** 3 * 0.016, filtre: 1500, type: 'highpass', sortie: disque, absolu: true });
        // L'accordéon, au fond de la salle : deux lames à peine désaccordées, qui gonflent et retombent
        function souffler(midi, t, duree, vol) {
            const g = ac.createGain(), fin = t + duree;
            g.gain.value = 0;
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(vol, t + duree * 0.45);
            g.gain.linearRampToValueAtTime(0, fin + 0.4);
            g.connect(accordeon);
            for (const ecart of [-5, 5]) {
                const o = ac.createOscillator();
                o.type = 'sawtooth';
                o.frequency.value = hz(midi);
                o.detune.value = ecart;
                o.connect(g);
                o.start(t); o.stop(fin + 0.45);
            }
        }

        return (pas, t) => {
            const k = pas % boucle.length, { accord: [fond, ...main], chant, partie } = boucle[k], suivant = boucle[(k + 1) % boucle.length].accord[0];
            const douce = partie === 'reponse';
            // La basse : le premier temps, et une mesure sur quatre une note qui mène à l'accord d'après
            contrebasse(fond, t, 0.12);
            if (k % 4 === 3) contrebasse(suivant + (suivant > fond ? -2 : 2), t + 2 * battue, 0.06);
            // Le piano : « poum, tchac-tchac », ou un seul accord qui traîne
            if (k % 2) accord(main, t + battue, battue * 2.4, 0.021);
            else { accord(main, t + battue, battue * 1.3, 0.02); accord(main, t + 2 * battue, battue * 1.3, 0.013); }
            // L'accordéon tient l'accord, les balais caressent la peau, le disque crépite
            main.slice(1).forEach(m => souffler(m, t, battue * 3, 0.0045));
            frotter(t, battue * 0.9, 0.0035);
            frotter(t + battue, 0.22, 0.006);
            frotter(t + 2 * battue, 0.22, 0.005);
            for (let i = 0; i < 7; i++) crepiter(t + Math.random() * battue * 3);
            // Le chant, un rien en retard : personne n'est pressé
            let u = t + 0.03;
            for (const { midi, temps } of chant) {
                if (midi && douce) lame(midi, u, temps * battue, 0.036);
                else if (midi) chanter(midi, u, temps * battue, 0.044);
                if (midi && partie === 'reprise' && temps >= 2) lame(dessous(midi, main), u + battue * 0.5, 0.6, 0.016);   // le vibraphone l'accompagne
                u += temps * battue;
            }
            // La fin d'une partie : le vibraphone égrène l'accord, et une cuillère tinte contre une tasse
            if (k % 16 === 15 && !douce) main.forEach((m, i) => lame(m + 12, t + battue * (0.67 + i * 0.5), 0.4, 0.02));
            if (k % 16 === 0) [0, 0.16].forEach((d, i) => { frapper(3180 + i * 90, t + battue * 2 + d, 0.5, 0.008, tasse); frapper(5210, t + battue * 2 + d, 0.25, 0.004, tasse); });
        };
    }

    // La musique d'un onglet de la boutique (caisse, cafe) : son MP3 (audio.js), sinon générée.
    // reprendre : là où elle s'était arrêtée, au lieu du début
    const MUSIQUES = { caisse: ['boutique', CROCHE, musique_boutique], cafe: ['cafe', CAFE.temps * 3, musique_cafe] };
    function musique(onglet, reprendre = false) {
        const [nom, duree, preparer] = MUSIQUES[onglet];
        couper(0.15);
        if (!Son.musiqueCaisse(nom, reprendre)) generer(duree, preparer);
    }

    // Suspense de l'ouverture : roulement qui accélère + basse qui monte, calé sur la roulette
    function musique_suspense(duree) {
        couper(0.15);
        if (Son.musiqueCaisse('suspense')) return;   // son MP3, enregistré pour 4,2 s (l'ouverture d'une caisse)
        const sortie = nouveau_bus(1);
        if (!sortie) return;
        const t0 = ac.currentTime;
        note(55, t0, duree, { type: 'sawtooth', vol: 0.035, f2: 220, sortie, absolu: true });
        note(880, t0 + duree * 0.5, duree * 0.5, { type: 'sine', vol: 0.015, f2: 1760, sortie, absolu: true });
        for (let t = 0; t < duree - 0.05;) {
            note(150, t0 + t, 0.05, { type: 'square', vol: 0.045, f2: 70, sortie, absolu: true });
            t += 0.18 - 0.14 * (t / duree);
        }
    }

    return {
        musique,
        suspense: musique_suspense,
        voix,
        couper,
        // Clic de la roulette, un peu plus aigu quand ça ralentit (suspense)
        // (chacun : son MP3 s'il est là, sinon sa version synthétisée)
        tick: (progression) => { if (!Son.fichier('tick', 1 + progression * 0.6)) note(1400 + progression * 900 + Math.random() * 80, 0, 0.03, { vol: 0.05 }); },
        ouverture: () => {
            if (Son.fichier('ouverture')) return;
            note(90, 0, 0.25, { type: 'sawtooth', vol: 0.1, f2: 45 });
            note(400, 0.05, 0.15, { type: 'square', vol: 0.04, f2: 1200 });
        },
        revelation: rarete => {
            const r = REVELATIONS[rarete] ? rarete : 'commun';
            if (!Son.fichier(r)) REVELATIONS[r]();
        }
    };
})();

/* =========================================================================
   EFFETS VISUELS : lumière, tremblement de l'écran, confettis
   ========================================================================= */
const EffetsLoot = (() => {
    const conteneur = () => document.getElementById('game-container');
    const INTENSITE = { commun: 0, rare: 1, epique: 2, legendaire: 3, mythique: 4, unique: 5 };

    function trembler(niveau) {
        if (!niveau) return;
        const c = conteneur();
        c.classList.remove('tremble-1', 'tremble-2', 'tremble-3', 'tremble-4');
        relancer(c, `tremble-${niveau}`);
        Son.vibrer(Math.min(1, niveau / 4), 60 + niveau * 50);   // le tremblement se sent aussi dans les mains
        setTimeout(() => c.classList.remove(`tremble-${niveau}`), 900);
    }

    function lumiere(couleur, niveau) {
        const flash = document.getElementById('loot-flash');
        flash.style.setProperty('--couleur-loot', couleur);
        flash.className = `niveau-${niveau}`;
        relancer(flash, 'actif');
    }

    function confettis(couleurs, nombre) {
        const c = conteneur();
        for (let i = 0; i < nombre; i++) {
            const p = document.createElement('div');
            p.className = 'confetti';
            p.style.left = `${Math.random() * 100}%`;
            p.style.background = couleurs[i % couleurs.length];
            p.style.animationDuration = `${1.2 + Math.random() * 1.3}s`;
            p.style.animationDelay = `${Math.random() * 0.4}s`;
            p.style.setProperty('--derive', `${(Math.random() - 0.5) * 160}px`);
            c.appendChild(p);
            setTimeout(() => p.remove(), 3000);
        }
    }

    function revelation(rarete) {
        const niveau = INTENSITE[rarete.id] || 0;
        const fort = Math.min(4, niveau);   // (la lumière et le tremblement vont jusqu'au niveau 4)
        lumiere(rarete.couleur, fort);
        trembler(fort);
        if (niveau >= 3) confettis([rarete.couleur, '#ffe14d', '#ffffff', '#ff6ec7', '#3cf0ff'], niveau >= 5 ? 140 : niveau === 4 ? 90 : 50);
        if (niveau >= 4) setTimeout(() => { trembler(3); lumiere(rarete.couleur, 4); }, 700);
        if (niveau >= 5) setTimeout(() => { trembler(4); lumiere('#ffffff', 4); confettis(['#ff2e4d', '#ff9a1a', '#ffe14d', '#4ad060', '#3a8dff', '#b04aff', '#3cf0ff'], 80); }, 1400);
    }

    return { revelation, trembler };
})();

/* =========================================================================
   INTERFACE : écran des caisses (roulette et café) ; le vestiaire est dans vestiaire.js
   Au repos, on voit tout le comptoir de Monsieur Andrée (comptoir.js). On achète : il
   secoue la caisse, la roulette descend devant, et bien après le résultat elle remonte :
   ce qu'on a gagné est posé sur la caisse.
   ========================================================================= */
const LootUI = (() => {
    const LARGEUR_CASE = 72;      // largeur d'une case + marge, en px
    const INDEX_GAGNANT = 34;
    const DUREE = 4.2, RETOUR = 8;   // la roulette tourne, puis le comptoir revient (en s, après le résultat)
    let enCours = false;
    let ouvertures = 0;   // écran des caisses ouvert combien de fois (la musique qui revient après la fanfare)

    // Aperçu d'un objet : sprite filtré pour un skin, emoji pour un déchet
    function apercu(objet) {
        if (objet.type === 'dechet') {
            const span = document.createElement('span');
            span.className = 'loot-emoji';
            span.textContent = objet.emoji;
            return span;
        }
        const img = document.createElement('img');
        img.src = Loot.sprites_skin(objet.perso, objet.skin).arret.src;
        img.alt = '';
        if (objet.anime) img.classList.add('arcenciel');
        else if (objet.filtre) img.style.filter = objet.filtre;
        return img;
    }

    function case_roulette(objet, balise = 'div') {
        const div = document.createElement(balise);
        div.className = 'loot-case';
        div.style.color = div.style.borderColor = objet.rarete.couleur;
        div.style.background = `linear-gradient(to top, ${objet.rarete.couleur}55, #151515 70%)`;
        div.appendChild(apercu(objet));
        return div;
    }

    function maj_soldes() {
        maj_cafe();
        if (!enCours) Nouveautes.afficher();   // (pas pendant que la roulette tourne : la pastille vendrait la mèche)
        const s = Loot.solde();
        $('solde-menu').textContent = s;
        $('solde-loot').textContent = nombre(s);
        const st = Loot.stats();
        $('loot-stats').textContent = T('Caisses ouvertes : {n}', { n: st.ouvertes });
        // Taux affichés en tout petit, par souci de « transparence » : seulement ce qui peut tomber
        $('loot-taux').textContent = T('Taux : ') + Loot.poids_effectifs().map(r => `${r.nom} ${String(r.poids).replace('.', ',')} %`).join(' · ')
            + T(' · Les objets Communs ont 50 % de chances d\'être un déchet.');
        $('btn-ouvrir').disabled = enCours || s < LOOT.prix;
        for (const n of LOOT.lots) $('btn-ouvrir-' + n).disabled = enCours || s < LOOT.prix * n;
    }

    /* ---------- La réserve du torréfacteur ---------- */
    const grains_achetables = () => Math.floor(Loot.solde() / LOOT.cafe.cranesParGrain);
    function maj_cafe() {
        const { sousCafe } = Sauvegarde.donnees, ouvert = Loot.cafe_ouvert() || sousCafe;   // (l'antidote reste toujours à portée)
        $('btn-bizarre').textContent = T(sousCafe ? '🧪 L\'antidote, vite' : '☕ Et ce café bizarre ?');
        $('btn-bizarre').disabled = enCours;
        for (const id of ['onglet-cafe', 'bloc-grains']) $(id).classList.toggle('hidden', !ouvert);
        const g = Loot.grains(), max = grains_achetables();
        $('solde-grains').textContent = nombre(g);
        $('btn-moudre').disabled = enCours || g < LOOT.cafe.prix;
        $('moudre-compte').textContent = `${nombre(g)} / ${LOOT.cafe.prix}`;
        $('moudre-jauge').style.width = `${Math.min(100, g / LOOT.cafe.prix * 100)}%`;
        $('btn-grain').disabled = enCours || max < 1;
        $('btn-grains-max').disabled = enCours || max < 2;
        $('btn-grains-max').textContent = max < 2 ? T('Tout échanger') : T('Tout échanger ({n} grains)', { n: nombre(max) });
        for (const b of document.querySelectorAll('.loot-onglet')) b.disabled = enCours;
        // Les vraies chances du moment : un rang complet disparaît de la liste
        $('cafe-chances').replaceChildren(...Loot.chances_cafe().map(c => {
            const s = document.createElement('span');
            s.style.color = s.style.borderColor = c.rarete.couleur;
            s.textContent = `${c.rarete.nom} ${Math.round(c.chance)} %`;
            return s;
        }));
    }

    let onglet = 'caisse';
    /* ---------- Monsieur Andrée ---------- */
    // Ce qui lui reste à dire, liste par liste. L'accueil d'abord, la première fois ; jamais deux fois la même de suite.
    const paquets = {};
    let derniere = '';
    // Ce qu'il peut dire en ce moment : certaines phrases attendent un perso débloqué ou un monstre croisé
    function repertoire(liste) {
        const { persos, protips } = REPLIQUES, connus = (o, test) => Object.keys(o).filter(test).flatMap(k => o[k]);
        if (liste === 'cafe' && Sauvegarde.donnees.sousCafe) return REPLIQUES.sousCafe;
        if (liste === 'cafe') return [...REPLIQUES.cafe, ...connus(persos, Deblocage.est_debloque)];
        if (liste === 'protips') return [...protips.jeu, ...connus(protips.persos, Deblocage.est_debloque), ...connus(protips.monstres, m => Sauvegarde.donnees.bestiaire.includes(m)),
            ...(BoxeADeux.possible() ? protips.boxe : []), ...(CombatSergent.rencontre() ? [protips.sergent] : []), ...(Affiche.permise() ? [protips.methode] : [])];
        return REPLIQUES[liste];
    }
    const tailles = {};       // le répertoire a grandi : on rebat les cartes, il a de nouvelles choses à dire
    function piocher(liste) {
        const phrases = repertoire(liste);
        if (paquets[liste] && tailles[liste] !== phrases.length) paquets[liste] = [];
        tailles[liste] = phrases.length;
        if (!paquets[liste]?.length) {
            const debut = !paquets[liste] && (liste === 'caisse' || liste === 'cafe') ? 1 : 0;
            paquets[liste] = phrases.slice(debut).sort(() => Math.random() - 0.5);
            if (debut) paquets[liste].unshift(phrases[0]);
            else if (paquets[liste][0] === derniere) paquets[liste].push(paquets[liste].shift());
        }
        return derniere = paquets[liste].shift();
    }
    let syllabes = null;      // le rythme de sa voix
    // Son portrait et une phrase dans la zone z (clic : ce qui arrive si on clique dessus)
    function dire(z, phrase, { protip = false, clic = null } = {}) {
        const bloc = document.createElement('div'), texte = document.createElement('p'), nom = document.createElement('b');
        bloc.className = 'replique';
        nom.textContent = T('Monsieur Andrée') + (protip ? ' · 💡 ' + T('Protip') : '');
        texte.append(nom, phrase);
        Andree.humeur('calme');
        bloc.append(Andree.portrait(), texte);
        if (clic) bloc.addEventListener('click', clic);
        z.style.color = '';
        z.replaceChildren(bloc);
        // Une syllabe, un mouvement de bouche ; il se tait si sa phrase n'est plus à l'écran
        let reste = Math.min(14, Math.ceil(texte.lastChild.length / 5));
        Andree.parler(reste * 0.15);
        clearInterval(syllabes);
        syllabes = setInterval(() => {
            if (--reste < 0 || !bloc.offsetParent) { clearInterval(syllabes); Andree.taire(); } else SonLoot.voix();
        }, 150);
    }
    const parler = liste => dire($('loot-resultat'), T(piocher(liste)), { protip: liste === 'protips', clic: bavarder });
    const dit = phrase => dire($('loot-resultat'), phrase, { clic: bavarder });   // une phrase précise (cafe_bizarre.js)
    // On clique sur lui : il bavarde, et une fois sur trois il donne un protip
    let bavardages = 0;
    function bavarder() {
        if (enCours) return;
        Cafe.ranger();
        comptoir('repos');
        parler(++bavardages % 3 ? onglet : 'protips');
    }

    /* ---------- Les deux scènes ---------- */
    // Où en est la roulette : 'repos' (on voit tout le comptoir), 'range' (elle attend au-dessus), 'devant',
    // 'remonte', puis 'pose' (ce qu'on a gagné est sur la caisse, surtout pas avant). styles.css fait le reste.
    let retour = null;
    function comptoir(etape) {
        clearTimeout(retour);
        $('loot-overlay').dataset.comptoir = etape;
        if (etape === 'repos' || etape === 'range') $('loot-fenetre').classList.remove('loot-revele');
        if (etape === 'remonte') retour = setTimeout(comptoir, 400, 'pose');
    }
    // Les objets de la scène se touchent à la souris ; Monsieur Andrée, lui, se met à parler
    function animer_scene(toile, scene) {
        const sous = e => { const b = toile.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; return [enCours ? null : scene.viser(x, (e.clientY - b.top) / b.height), x]; };
        toile.addEventListener('mousemove', e => { toile.style.cursor = sous(e)[0] ? 'pointer' : ''; });
        toile.addEventListener('click', e => {
            const [chose, x] = sous(e);
            if (chose) chose[0] ? scene.toucher(chose, x) : bavarder();
        });
        // (rien ne bouge ni ne grogne derrière une autre fenêtre : la boutique premium, le vestiaire…)
        return () => animer_toile(toile, dt => { if ([...document.querySelectorAll('.modale:not(.hidden)')].at(-1) === $('loot-overlay')) scene.image(toile, dt); });
    }
    const SCENES = { caisse: animer_scene($('caisse-scene'), Comptoir), cafe: animer_scene($('cafe-scene'), Cafe) };

    function choisir_onglet(nom) {
        if (enCours) return;
        if (nom !== onglet) SonLoot.musique(nom, true);   // chaque onglet a la sienne
        onglet = nom;
        const cafe = nom === 'cafe';
        $('loot-overlay').classList.toggle('au-cafe', cafe);
        $('onglet-caisse').classList.toggle('actif', !cafe);
        $('onglet-cafe').classList.toggle('actif', cafe);
        $('loot-titre').textContent = T(cafe ? 'RÉSERVE DU TORRÉFACTEUR' : 'CAISSE DE RAVITAILLEMENT DOUTEUSE');
        Cafe.ranger();
        comptoir('repos');
        SCENES[nom]();
        parler(nom);
    }

    function echanger(n) {
        if (enCours || !Loot.acheter_grains(n)) return;
        Cafe.ranger();
        SonLoot.ouverture();
        parler(Loot.grains() >= LOOT.cafe.prix ? 'sacPlein' : 'echange');
        maj_soldes();
    }

    function moudre() {
        const res = enCours ? null : Loot.ouvrir_cafe();
        if (!res) return;
        const o = res.objet;
        enCours = true;
        maj_soldes();
        parler('attenteCafe');
        Andree.humeur('attente');
        SonLoot.ouverture();
        SonLoot.suspense(DUREE);
        Cafe.moudre({ image: Loot.sprites_skin(o.perso, o.skin).arret, filtre: o.filtre, anime: o.anime, couleur: o.rarete.couleur });
        fin_ouverture(() => {
            ecrire_resultat({ ...o, nom: `${o.nom} · ${CONFIG.personnages[o.perso].nom}` }, res.doublon
                ? T('Vous aviez déjà tout. Beau joueur, Monsieur Andrée rend {n} grains.', { n: LOOT.cafe.compensation }) : o.texte, !res.doublon);
            SonLoot.revelation(o.rarete.id);
            EffetsLoot.revelation(o.rarete);
            Succes.apres_caisse(o);
        });
    }

    // Une nouvelle tenue : on peut la mettre tout de suite, sans passer par le vestiaire
    function mettre(o) {
        Son.bouton();
        Loot.equiper(o.perso, o.skin);
        Nouveautes.voir(o.id);
        rafraichir_cartes_persos();
    }
    function bouton_equiper(o) {
        const b = document.createElement('button');
        b.className = 'loot-equiper';
        b.textContent = T('ÉQUIPER');
        b.addEventListener('click', () => {
            mettre(o);
            b.textContent = T('✓ ÉQUIPÉ');
            b.disabled = true;
        });
        return b;
    }

    // Le résultat d'une caisse, à droite de son portrait qui réagit
    function a_cote_de_lui(...elements) {
        const bloc = document.createElement('div'), texte = document.createElement('div'), visage = Andree.portrait();
        bloc.className = 'resultat';
        visage.addEventListener('click', bavarder);
        texte.append(...elements);
        bloc.append(visage, texte);
        $('loot-resultat').replaceChildren(bloc);
    }

    // Le titre à la couleur de la rareté, puis une phrase
    function ecrire_resultat(o, texte, nouveau) {
        const zone = $('loot-resultat'), titre = document.createElement('strong');
        zone.style.color = o.rarete.couleur;
        titre.textContent = `${o.rarete.nom.toUpperCase()} : ${o.nom}`;
        if (nouveau) titre.append(bouton_equiper(o));
        const detail = document.createElement('span');
        detail.textContent = texte;
        if (onglet === 'cafe') zone.replaceChildren(titre, detail); else a_cote_de_lui(titre, detail);
    }

    function afficher_resultat(res) {
        const o = res.objet;
        let detail = o.texte;   // (la phrase d'un objet inutile)
        if (o.type === 'skin') {
            const nomPerso = CONFIG.personnages[o.perso].nom;
            detail = res.doublon
                ? T('Skin pour {perso}… que vous aviez déjà. Compensation : {n} 💀. Quelle générosité.', { perso: nomPerso, n: LOOT.compensationDoublon })
                : T('Nouveau skin pour {perso} !', { perso: nomPerso });
        }
        ecrire_resultat(o, detail, o.type === 'skin' && !res.doublon);
        reveler(o);
        Succes.apres_caisse(o);
    }

    // Le cadre prend la couleur de la rareté, la case gagnante s'illumine, le son et les effets suivent ;
    // la roulette remonte un moment après
    function reveler(o) {
        tirage.fin = performance.now();
        $('loot-gain').replaceChildren(case_roulette(o));
        retour = setTimeout(comptoir, RETOUR * 1000, 'remonte');
        const fenetre = $('loot-fenetre');
        fenetre.style.setProperty('--couleur-loot', o.rarete.couleur);
        relancer(fenetre, 'loot-revele');
        const gagnante = $('loot-bande').children[INDEX_GAGNANT];
        if (gagnante) gagnante.classList.add('loot-gagnante');
        SonLoot.revelation(o.rarete.id);
        EffetsLoot.revelation(o.rarete);
    }

    // Plusieurs caisses d'un coup : un résumé par rareté, puis tout le butin en petites cases
    const ORDRE_RARETES = ['unique', 'mythique', 'legendaire', 'epique', 'rare', 'commun'];
    function afficher_lot(lot, meilleur) {
        $('loot-resultat').style.color = meilleur.objet.rarete.couleur;
        const titre = document.createElement('strong');
        const parRarete = ORDRE_RARETES.map(id => [Loot.rarete(id), lot.filter(r => r.objet.rarete.id === id).length]).filter(([, n]) => n);
        titre.textContent = parRarete.map(([r, n]) => `${r.nom} ×${n}`).join(' · ');
        const rang = r => ORDRE_RARETES.indexOf(r.objet.rarete.id);
        const nouveaux = lot.filter(r => r.objet.type === 'skin' && !r.doublon).length;
        const doublons = lot.filter(r => r.doublon).length;
        const detail = document.createElement('span');
        detail.textContent = T(nouveaux ? '{n} nouveau(x) : clique pour équiper · {d} doublon(s) : +{c} 💀' : '{n} nouveau(x) skin(s) · {d} doublon(s), remboursé(s) {c} 💀',
            { n: nouveaux, d: doublons, c: doublons * LOOT.compensationDoublon });
        const grille = document.createElement('div');
        grille.className = 'loot-lot';
        for (const r of [...lot].sort((a, b) => rang(a) - rang(b))) {
            const o = r.objet, nouvelle = o.type === 'skin' && !r.doublon, c = case_roulette(o, nouvelle ? 'button' : 'div');
            c.title = `${r.objet.rarete.nom} : ${r.objet.nom}${r.doublon ? ' (' + T('doublon') + ')' : ''}`;
            if (r.doublon) c.classList.add('loot-doublon');
            // Une nouvelle tenue : on la met d'un clic (une seule à la fois par perso)
            if (nouvelle) {
                c.dataset.perso = o.perso;
                c.addEventListener('click', () => {
                    mettre(o);
                    for (const x of grille.querySelectorAll(`[data-perso="${o.perso}"]`)) x.classList.toggle('portee', x === c);
                });
            }
            grille.appendChild(c);
        }
        a_cote_de_lui(titre, detail, grille);
        reveler(meilleur.objet);
        for (const r of lot) Succes.apres_caisse(r.objet);
    }

    // Le tirage en cours : { objets: ceux de la bande, res: le gagnant, debut, fin: l'heure du résultat }
    let tirage = null;
    const niveau = o => ORDRE_RARETES.length - 1 - ORDRE_RARETES.indexOf(o.rarete.id);   // de 0 (commun) à 5 (unique)
    // Ce qu'il en pense : son monocle saute, un sourcil se lève, il range discrètement le doublon…
    // et si un bien plus bel objet est passé à une case près, il a d'abord mal pour nous
    function reagir(rate, age) {
        const { objet, doublon } = tirage.res;
        Andree.humeur(niveau(objet) >= 3 ? 'monocle' : rate && age < 1.6 ? 'presque' : objet.type === 'dechet' ? 'sourcil' : doublon ? 'doublon' : 'calme');
    }
    // Pendant que la roulette tourne, puis tant qu'elle reste devant : un cliquetis à chaque case qui passe
    // sous le curseur, ce qui vaut cher luit en s'approchant, et celui qu'on a raté d'une case bat encore un moment
    function suivre_roulette(largeurFenetre) {
        const t = tirage, cases = [...$('loot-bande').children], centre = largeurFenetre / 2, gagnant = niveau(t.res.objet);
        const chers = t.objets.flatMap((o, i) => (niveau(o) >= 3 ? [i] : []));
        const rates = chers.filter(i => Math.abs(i - INDEX_GAGNANT) === 1 && niveau(t.objets[i]) > gagnant);
        const borner = v => Math.max(0, Math.min(1, v));
        let derniere = -1;
        requestAnimationFrame(function image() {
            if (t !== tirage || $('loot-overlay').dataset.comptoir !== 'devant') return;
            const age = (performance.now() - (t.fin || t.debut)) / 1000;
            if (t.fin) {
                for (const i of chers) cases[i].style.setProperty('--luit', rates.includes(i) ? borner((RETOUR - age) / 1.5) * (0.55 + 0.45 * Math.cos(age * 7)) : 0);
                reagir(rates.length > 0, age);
            } else {
                const x = new DOMMatrixReadOnly(getComputedStyle($('loot-bande')).transform).m41, index = Math.floor((centre - x - 4) / LARGEUR_CASE);
                if (index !== derniere && index >= 0) {
                    derniere = index;
                    SonLoot.tick(Math.min(1, age / DUREE));
                }
                for (const i of chers) cases[i].style.setProperty('--luit', borner((age - 1.8) / 1.2) * borner(1 - Math.abs(x + i * LARGEUR_CASE + 36 - centre) / 150));
                Andree.tendre(borner((age - 1.6) / 2));
            }
            requestAnimationFrame(image);
        });
    }

    function ouvrir_caisse(nombre = 1) {
        if (enCours || Loot.solde() < LOOT.prix * nombre) return;
        const lot = [];
        for (let k = 0; k < nombre; k++) { const r = Loot.ouvrir(); if (r) lot.push(r); }
        if (!lot.length) return;
        // La roulette s'arrête sur le plus bel objet du lot
        const res = lot.reduce((a, b) => (ORDRE_RARETES.indexOf(b.objet.rarete.id) < ORDRE_RARETES.indexOf(a.objet.rarete.id) ? b : a));
        enCours = true;
        maj_soldes();
        parler('attenteCaisse');
        Andree.tendre(0);
        Andree.humeur('attente');
        Comptoir.secouer();
        SonLoot.ouverture();
        SonLoot.suspense(DUREE);
        EffetsLoot.trembler(1);

        // Bande de faux objets, avec le vrai à l'index gagnant
        const bande = $('loot-bande');
        bande.style.transition = 'none';
        bande.style.transform = 'translateX(0)';
        tirage = { objets: [], res, debut: performance.now(), fin: 0 };
        for (let i = 0; i < INDEX_GAGNANT + 6; i++) {
            // Quelques légendaires « presque gagnés » juste à côté, comme dans les vrais jeux
            const faux = (i === INDEX_GAGNANT + 1 || i === INDEX_GAGNANT - 1) && Math.random() < 0.6
                ? Loot.tirer_objet(true) : Loot.tirer_objet();
            tirage.objets.push(i === INDEX_GAGNANT ? res.objet : faux);
        }
        bande.replaceChildren(...tirage.objets.map(o => case_roulette(o)));
        comptoir('range');
        void bande.offsetWidth;
        comptoir('devant');   // elle descend une fois qu'on a vu la caisse trembler (styles.css)

        const decalage = Math.random() * (LARGEUR_CASE - 20) - (LARGEUR_CASE - 20) / 2;

        requestAnimationFrame(() => requestAnimationFrame(() => {
            // Mesuré ici, une fois l'écran affiché et mis en page
            const largeurFenetre = $('loot-fenetre').clientWidth || 600;
            const cible = INDEX_GAGNANT * LARGEUR_CASE - largeurFenetre / 2 + LARGEUR_CASE / 2 + 4 + decalage;
            bande.style.transition = `transform ${DUREE}s cubic-bezier(0.08, 0.6, 0.12, 1)`;
            bande.style.transform = `translateX(${-cible}px)`;
            tirage.debut = performance.now();
            suivre_roulette(largeurFenetre);
        }));

        fin_ouverture(() => { if (lot.length > 1) afficher_lot(lot, res); else afficher_resultat(res); });
    }

    // La roulette ou le moulin s'arrête : on montre l'objet, puis on rend la main
    function fin_ouverture(montrer) {
        setTimeout(() => {
            try {
                montrer();
                // La musique de l'onglet revient une fois la fanfare passée (sauf si l'écran a été rouvert : elle joue déjà)
                const ouverture = ouvertures;
                setTimeout(() => {
                    if (!enCours && ouverture === ouvertures && !$('loot-overlay').classList.contains('hidden')) SonLoot.musique(onglet, true);
                }, 2600);
                if (typeof rafraichir_cartes_persos === 'function') rafraichir_cartes_persos();
            } finally {
                enCours = false;   // quoi qu'il arrive, on ne bloque pas le bouton
                maj_soldes();
            }
        }, Cafe.OUVERTURE * 1000);
    }

    /* ---------- Branchements ---------- */
    $('btn-caisses').addEventListener('click', () => {
        ouvertures++;
        maj_soldes();
        Son.suspendreMusique();   // la musique du jeu laisse la place à celle de la boutique
        SonLoot.musique(onglet);
        $('loot-overlay').classList.remove('hidden');
        choisir_onglet(onglet);   // (une fois l'écran visible : la scène du café ne s'anime que si on la voit)
    });
    $('onglet-caisse').addEventListener('click', () => choisir_onglet('caisse'));
    $('onglet-cafe').addEventListener('click', () => choisir_onglet('cafe'));
    $('btn-grain').addEventListener('click', () => echanger(1));
    $('btn-grains-max').addEventListener('click', () => echanger(grains_achetables()));
    $('btn-moudre').addEventListener('click', moudre);
    for (const i of document.querySelectorAll('[data-dessin]')) i.src = Cafe.IMAGES[i.dataset.dessin];
    $('btn-close-loot').addEventListener('click', () => {
        if (enCours) return;
        $('loot-overlay').classList.add('hidden');
        SonLoot.couper();
        Son.reprendreMusique();
        Sauvegarde.point_de_restauration('Après la boutique');
    });
    $('btn-ouvrir').addEventListener('click', () => ouvrir_caisse(1));
    for (const n of LOOT.lots) $('btn-ouvrir-' + n).addEventListener('click', () => ouvrir_caisse(n));

    maj_soldes();
    return { maj_soldes, dire, dit, occupe: () => enCours };   // (dire et occupe : la boutique premium, premium.js)
})();
