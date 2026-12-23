/* =========================================================================
   RÉGLAGES DU JEU
   Toutes les vitesses sont en pixels PAR SECONDE et les durées en SECONDES :
   le jeu tourne donc à la même vitesse sur un écran 60 Hz, 144 Hz ou 240 Hz.
   ========================================================================= */
const CONFIG = {
    lecture: 1000,        // ms avant de pouvoir passer une réplique ou la boutique des Vagues : on tirait encore
    viesDepart: 3,
    prixVieDepart: 100,
    multiplicateurPrixVie: 1.5,
    // Plafond du prix : les vies restent achetables même après des heures de jeu
    prixVieMax: 400,

    // Zone jouable verticale (même zone pour le joueur et l'apparition des zombies)
    margeHaut: 20,
    margeBas: 80,

    joueur: {
        x: 50,
        taille: 64,
        // En dessous de 120 en hardcore, les zombies rapides deviennent impossibles à suivre
        vitesse: { normal: 120, hardcore: 120 },
        dureeAnimTir: 0.3,        // durée d'affichage du sprite de tir
        dureeImageMarche: 0.135
    },

    // Position du canon par rapport au coin haut-gauche du joueur
    canon: { x: 50, y: 28 },

    /* ---------- Personnages jouables ----------
       Pour en ajouter un : une entrée ici (sprites = son dossier d'images,
       assets/persos/<sprites>/ : arret.png, tir.png, marche1..4.png ; ses
       tenues vont dans assets/skins/<sprites>/<tenue>/) + une arme ci-dessous. */
    /* Pouvoirs spéciaux (pouvoirs.js) : la jauge se remplit en tuant des zombies
       (« kills » éliminations pour la remplir), puis touche E. */
    pouvoirs: {
        rafale: { nom: 'Rafale', kills: 28, duree: 3, cadence: 0.1,
            description: 'Tir automatique très rapide pendant 3 s : balayez les lignes.' },
        // L'onde file vers la droite sur toute la hauteur ; chaque zombie qu'elle traverse perd un PV
        onde: { nom: 'Onde de choc', kills: 30, vitesse: 900, degats: 1,
            description: 'Frappe le sol : la terre se fend sur tout l\'écran ; chaque zombie perd un PV.' },
        artillerie: { nom: 'Tapis de bombes', kills: 30, obus: 6, delai: 0.7, intervalle: 0.12,
            description: '6 obus tombent sur les zombies les plus proches.' },
        orage: { nom: 'Orage', kills: 26, degats: 1, degatsBoss: 3,
            description: 'La foudre frappe chaque zombie à l\'écran une fois.' }
    },

    /* La nuit à la lampe hors campagne (nuit.js), en secondes.
       Classique : premier soir entre 2 et 3 min, puis une nuit toutes les 2 min 30 à 4 min.
       Vagues : à partir de la vague « premiere », une vague sans thème sur « chance » se joue de nuit. */
    nuit: {
        duree: 40,                 // Classique : durée d'une nuit
        transition: 3,             // la nuit tombe (et le jour se lève) en douceur
        premiere: [120, 180],
        entre: [150, 240],
        vagues: { premiere: 3, chance: 0.25 },
        bonusPoints: 1.5           // une victime de nuit rapporte 50 % de points en plus
    },

    /* Mode Vagues (vagues.js) : composition et rythme des vagues, thèmes, améliorations.
       speciaux : espèce -> [première vague, nombre en plus par vague, maximum]. */
    vagues: {
        // Les surprises (surprises.js) : à partir de quelle vague, avec quelle chance, et combien de secondes après son début
        surprises: {
            premiere: 3, chance: 0.4, quand: [5, 11],
            train: { alerte: 2.6, vitesse: 950, degatsBoss: 4 },   // secondes d'alerte, vitesse, PV perdus par un boss
            caisse: { chute: 150, duree: 18 },                     // vitesse de descente, secondes avant qu'elle disparaisse
            brouillard: 20                                         // secondes
        },
        pause: 1.5,                // secondes avant le premier monstre (bandeau « VAGUE n »)
        viesDepart: 5,             // pas d'achat de vie en pleine vague : plus de vies au départ
        bossToutesLes: 5,
        decors: ['desert', 'ville', 'metro'],   // le décor change après chaque boss (toutes les 5 vagues)
        normaux: { base: 8, parVague: 3, max: 40 },   // au-delà, ce sont les monstres qui changent, pas la longueur
        speciaux: {
            tank: [2, 0.5, 6], joggeur: [3, 0.4, 5], emeute: [4, 0.35, 4], pondeuse: [5, 0.35, 4],
            infirmier: [6, 0.25, 3], magicalgirl: [3, 0.4, 5], boxeur: [7, 0.3, 4],
            pourri: [2, 0.4, 5], promeneur: [4, 0.3, 3], chanteuse: [6, 0.25, 2], mineur: [5, 0.3, 3], emeutier: [4, 0.35, 4]
        },
        // Le rythme : les monstres arrivent par groupes serrés, avec un répit entre deux (écourté dès
        // que l'écran est vide), et la vague finit par un assaut
        groupe: { base: 4, parVague: 0.34, max: 10 },              // monstres par groupe
        intervalle: { depart: 1.2, min: 0.5, parVague: 0.04 },     // secondes entre deux monstres d'un groupe
        lenteur: { normal: 1, hardcore: 1.1 },                     // en hardcore, ils courent : l'intervalle est plus long
        repit: { depart: 1.8, min: 1, parVague: 0.05, vide: 0.3 },   // vide : répit restant quand il n'y a plus personne
        assaut: { part: 0.3, rythme: 0.8 },                        // part de la vague, et intervalle multiplié
        // Après cette vague, ça continue de monter : monstres un peu plus rapides, plus de spéciaux, deux thèmes à la fois
        sansFin: { vague: 15, vitesse: 0.025, vitesseMax: 2, speciaux: 0.06 },
        /* Les vagues à thème (la 2e et la 4e de chaque série de 5). parts : la part de chaque espèce, le
           reste en zombies normaux ; nombre et rythme : multiplient le nombre de monstres et l'intervalle. */
        rangsThemes: [2, 4],
        themes: {
            horde:     { nom: 'LA HORDE', premiere: 2, nombre: 1.5, rythme: 0.7, parts: {} },
            footing:   { nom: 'LE FOOTING', premiere: 4, nombre: 0.9, parts: { joggeur: 0.4 } },
            emeute:    { nom: 'L\'ÉMEUTE', premiere: 4, nombre: 0.8, parts: { emeute: 0.15, emeutier: 0.3 } },
            revenants: { nom: 'LES REVENANTS', premiere: 4, nombre: 0.85, nuit: true, parts: { pourri: 0.5 } },
            chantier:  { nom: 'LE CHANTIER', premiere: 7, nombre: 0.8, parts: { mineur: 0.25, tank: 0.15 } },
            couvee:    { nom: 'LA COUVÉE', premiere: 7, nombre: 0.75, parts: { pondeuse: 0.25, infirmier: 0.1 } },
            chenil:    { nom: 'LE CHENIL', premiere: 7, nombre: 0.75, parts: { promeneur: 0.3 } },
            gala:      { nom: 'LE GALA', modes: ['hardcore'], premiere: 9, nombre: 0.8, parts: { magicalgirl: 0.25, boxeur: 0.15, chanteuse: 0.06 } }
        },
        /* Les améliorations : deux proposées après chaque vague, on en achète une avec ses points (ou aucune).
           prix : premier niveau, multiplié par hausse à chaque niveau ; max : niveau maximum.
           Le Butin est gratuit : c'est le lot de consolation quand on n'a pas de quoi payer. */
        ameliorations: {
            cadence:   { prix: 80, hausse: 1.7, max: 5, effet: 0.9 },
            vitesse:   { prix: 60, hausse: 1.6, max: 4, effet: 1.08 },
            pouvoir:   { prix: 70, hausse: 1.7, max: 4, effet: 0.85 },
            critique:  { prix: 75, hausse: 1.7, max: 4, effet: 0.1 },    // chance en plus qu'un projectile fasse un dégât de plus
            elan:      { prix: 60, hausse: 1.6, max: 3, effet: 0.2 },    // part de la jauge ★ offerte au début de chaque vague
            barbeles:  { prix: 70, hausse: 1.7, max: 3, effet: 0.94 },   // vitesse des monstres qui arrivent
            butin:     { prix: 0, hausse: 1, effet: 150 }
        },
        /* Les objets : à acheter entre deux vagues, un seul de chaque à la fois, ils servent une fois.
           prix : le premier achat, multiplié par hausse à chaque achat (le prix repart de zéro à chaque partie).
           barricade : pv (en secondes de coups : chaque monstre collé contre elle lui en retire 1 par seconde),
           hauteur (de la bande qu'elle couvre, centrée sur la ligne du joueur au début de la vague), x (fraction de la largeur) */
        objets: {
            gilet:       { prix: 100, hausse: 1.5 },
            trousse:     { prix: 200, hausse: 1.5 },
            incendiaire: { prix: 120, hausse: 1.5 },
            barricade:   { prix: 130, hausse: 1.5, pv: 25, hauteur: 120, x: 0.3 }
        }
    },

    /* Déblocage des personnages : le premier est disponible d'emblée (c'est lui qui commence la
       campagne) ; les autres ne se débloquent que par la campagne, quand on arrive à la première
       mission qui se joue avec eux (missions.js : Deblocage). */
    deblocage: { ordre: ['soldat', 'brute', 'grenadier', 'lassie'] },

    personnages: {
        soldat: {
            nom: 'Soldat',
            sprites: 'soldat',
            arme: 'fusil',
            pouvoir: 'rafale',
            vitesse: 1.3,       // plus rapide que les autres : compense son arme à une seule cible
            description: 'Le plus rapide. Balle à longue portée, une seule cible : il faut bien viser.'
        },
        brute: {
            nom: 'Brutus',
            arme: 'pompe',
            pouvoir: 'onde',
            sprites: 'brutus',
            vitesse: 1.12,      // le plus lent avec Mira, mais assez pour couvrir les lignes en hardcore (simulation)
            description: '5 plombs en éventail : pas besoin de viser juste, mais portée limitée.'
        },
        grenadier: {
            nom: 'Mira',
            arme: 'grenade',
            pouvoir: 'artillerie',
            sprites: 'mira',
            description: 'Explose au contact et blesse tout autour. Idéal contre les groupes.'
        },
        // Sprites dérivés de ceux de Mira (outils/generer_lassie.ps1)
        lassie: {
            nom: 'Lassie',
            arme: 'foudre',
            pouvoir: 'orage',
            sprites: 'lassie',
            vitesse: 1.25,   // équilibrée par simulation avec une cadence de 0,6 s
            description: 'Foxgirl électrique : la foudre saute d\'un zombie à l\'autre, jusqu\'à 3. Agile, mais tire moins vite que le fusil.'
        }
    },

    armes: {
        fusil: { nom: 'Fusil', delai: 0.47, vitesse: 1200, degats: 1 },
        // (éventail de Brutus et souffle de Mira resserrés : ils étaient trop forts)
        pompe: { nom: 'Fusil à pompe', delai: 1, vitesse: 900, degats: 1, plombs: 5, ecartDegres: 5, portee: 420 },
        grenade: { nom: 'Lance-grenades', delai: 0.7, vitesse: 750, degats: 2, rayon: 75, portee: 650 },
        // L'éclair touche un zombie, puis saute vers le plus proche dans le rayon (2 sauts = 3 zombies)
        foudre: { nom: 'Fusil électrique', delai: 0.6, vitesse: 1600, degats: 1, sauts: 2, rayonSaut: 110 }
    },

    // Densité : un ennemi spécial (tout sauf le zombie normal) prend la place
    // d'une partie d'un zombie normal (« remplacement » : 1 = un zombie entier),
    // et leur nombre à l'écran est plafonné (les suivants attendent).
    apparitions: {
        remplacement: 0.25,        // réglé par simulation pour retrouver la difficulté de la 1.0
        maxSpeciaux: { normal: 3, hardcore: 4 }
    },

    zombie: {
        taille: 64,
        points: 10,
        vitesseMin: { normal: 120, hardcore: 180 },
        vitesseAleatoire: 60,
        dureeImage: 0.27,
        // Apparition : l'intervalle diminue avec le temps jusqu'à un plancher.
        // Le plancher est choisi pour qu'une partie reste tenable indéfiniment
        // (vérifié par simulation avec un joueur bot).
        intervalleDepart: 2.5,
        intervalleMin: { normal: 1.5, hardcore: 1.8 },
        accelerationParSeconde: 0.005
    },

    tank: {
        taille: 64,
        points: 50,
        pv: 3,
        vitesseMin: 30,
        vitesseAleatoire: 30,
        dureeImage: 0.2,
        intervalle: 13
    },

    // Mode hardcore uniquement : elle se téléporte sur une autre ligne.
    // Un cercle magique annonce la destination juste avant.
    magicalgirl: {
        modes: ['hardcore'],
        taille: 64,
        points: 40,
        pv: 2,
        vitesseMin: 70,
        vitesseAleatoire: 30,
        dureeImage: 0.15,
        intervalle: 10,
        premiereApparition: 20,   // laisse le temps de s'échauffer
        delaiTeleport: 2.0,
        dureeAnnonce: 0.6,
        distanceTeleportMin: 80,
        xMinTeleport: 300         // ne se téléporte plus quand elle est trop proche du joueur
    },

    // Le Joggeur (normal et hardcore) : quand il se retrouve sur la ligne du joueur,
    // il crie, sprinte, puis s'arrête essoufflé (c'est le moment de l'abattre).
    joggeur: {
        taille: 64,
        points: 30,
        pv: 1,
        vitesseMin: { normal: 75, hardcore: 95 },
        vitesseAleatoire: 20,
        vitesseSprint: { normal: 380, hardcore: 500 },
        dureeImage: 0.08,          // 12 images par pas (assets/monstres/joggeur/)
        intervalle: 12,
        premiereApparition: 25,
        alignement: 16,            // écart vertical max avec le joueur pour déclencher la charge
        distanceMin: 140,          // ne charge pas s'il est déjà collé au joueur
        dureeCri: 0.5,             // le « ! » au-dessus de sa tête : le temps de réagir
        // Longueur du sprint, en part du terrain : la moitié en normal ; en hardcore, il ne s'arrête plus
        distanceSprint: { normal: 0.5, hardcore: Infinity },
        dureeEssoufflement: 1.6,
        recharge: 2.5              // délai avant de pouvoir recharger
    },

    // L'Anti-émeute (normal et hardcore) : 3 PV, mais il ne perd qu'un PV par tir
    // quelle que soit l'arme (salve de pompe, grenade…) et la foudre s'arrête sur lui.
    // 1er tir : bouclier fendu ; 2e : bouclier brisé, il fonce ; 3e : mort.
    emeute: {
        taille: 64,
        points: 35,
        pv: 3,
        vitesseMin: { normal: 42, hardcore: 46 },
        vitesseAleatoire: 10,
        vitesseSansBouclier: { normal: 95, hardcore: 115 },
        dureeImage: 0.1,           // 12 images par pas (assets/monstres/emeute/)
        intervalle: { normal: 18, hardcore: 40 },   // en hardcore il bouche une ligne : plus rare
        premiereApparition: { normal: 40, hardcore: 180 }
    },

    // La Pondeuse (normal et hardcore) : très lente, éclate au premier tir en
    // larves rapides. Mieux vaut la tuer loin du joueur (pondeuse.js).
    pondeuse: {
        taille: 64,
        points: 30,
        pv: 1,
        vitesseMin: { normal: 26, hardcore: 32 },   // très lente : on a le temps de la tuer de loin
        vitesseAleatoire: 6,
        dureeImage: 0.14,          // 12 images par pas (assets/monstres/pondeuse/)
        intervalle: { normal: 17, hardcore: 25 },
        premiereApparition: { normal: 60, hardcore: 90 },
        larves: 3,
        ecartLarves: 30            // écart vertical entre les larves
    },
    // Ses larves : jamais d'apparition seules (« invoque »), petites et rapides
    larve: {
        invoque: true,
        taille: 40,
        points: 5,
        pv: 1,
        vitesseMin: { normal: 55, hardcore: 65 },   // le Soldat (un tir = une larve) doit pouvoir suivre
        vitesseAleatoire: 15,
        dureeImage: 0.06           // 8 images
    },

    // L'Infirmier (normal et hardcore) : à intervalles réguliers, il soigne
    // les zombies blessés autour de lui. Cible prioritaire (infirmier.js).
    infirmier: {
        taille: 64,
        points: 40,
        pv: 2,
        vitesseMin: { normal: 32, hardcore: 38 },
        vitesseAleatoire: 6,
        dureeImage: 0.12,          // 12 images par pas (assets/monstres/infirmier/)
        intervalle: { normal: 24, hardcore: 30 },
        premiereApparition: { normal: 90, hardcore: 120 },
        delaiSoin: 2,              // secondes entre deux soins
        rayonSoin: 220,            // portée du soin
        soin: 1,                   // PV rendus à chaque zombie blessé (sans dépasser son max)
        dureeAnimSoin: 0.6
    },

    // Le Boxeur (hardcore seulement) : quand un tir arrive sur lui, il fait un
    // pas de côté. Il ne peut esquiver qu'une fois, puis il reprend son souffle (boxeur.js).
    boxeur: {
        modes: ['hardcore'],
        taille: 64,
        points: 45,
        pv: 1,
        vitesseMin: 70,
        vitesseAleatoire: 15,
        dureeImage: 0.07,          // 12 images par pas (assets/monstres/boxeur/)
        intervalle: 28,
        premiereApparition: 150,
        alerte: 190,               // distance à laquelle il voit arriver un tir
        ecartEsquive: 56,          // longueur du pas de côté
        dureeEsquive: 0.22,
        rechargeEsquive: 4         // après une esquive, il est essoufflé : 4 s pour le toucher
    },

    // Le Pourri (normal et hardcore) : il tombe au premier tir… et son buste continue
    // en rampant (pourri.js). Les deux ne comptent que pour une victime.
    pourri: {
        taille: 64,
        points: 10,
        pv: 1,
        vitesseMin: { normal: 70, hardcore: 85 },
        vitesseAleatoire: 15,
        dureeImage: 0.24,          // 6 images par pas (assets/monstres/pourri/, tirées du Zombie)
        intervalle: { normal: 14, hardcore: 16 },
        premiereApparition: { normal: 30, hardcore: 45 },
        remplacement: 1,           // deux cibles en une : il remplace un zombie normal entier
        devient: 'rampant'
    },
    // Le Rampant : jamais d'apparition seul ; lent, mais au ras du sol, petit à viser
    rampant: {
        invoque: true,
        taille: 48,
        points: 15,
        pv: 1,
        vitesseMin: { normal: 36, hardcore: 44 },
        vitesseAleatoire: 8,
        dureeImage: 0.12           // 8 images (assets/monstres/rampant/)
    },

    // L'Émeutier (normal et hardcore) : en tombant, il lâche des cartouches qui crachent une fumée
    // épaisse : elle cache les zombies derrière, sans les protéger (emeutier.js)
    emeutier: {
        taille: 64,
        points: 25,
        pv: 2,
        vitesseMin: { normal: 100, hardcore: 140 },
        vitesseAleatoire: 30,
        dureeImage: 0.24,          // 6 images par pas (assets/monstres/emeutier/, tirées du Zombie)
        intervalle: { normal: 20, hardcore: 22 },
        premiereApparition: { normal: 80, hardcore: 100 },
        fumigenes: { normal: 2, hardcore: 3 },   // cartouches lâchées en tombant
        duree: 8,                  // secondes pendant lesquelles chaque cartouche fume
        cadence: 0.06,             // une bouffée toutes les 0,06 s
        rayon: 40,                 // taille d'une bouffée gonflée (rayon, px du monde)
        vieBouffee: 3.6,           // secondes avant qu'une bouffée se dissipe
        opacite: 0.95
    },

    // Le Mineur (normal et hardcore) : il creuse sous le sol, hors d'atteinte, et ressort à une distance
    // au hasard dans la moitié de l'écran d'où arrivent les zombies (sortie : fractions de la largeur,
    // depuis le bord côté camp), puis avance lentement (mineur.js)
    mineur: {
        taille: 64,
        points: 30,
        pv: 2,
        vitesseMin: { normal: 30, hardcore: 36 },   // une fois sorti : tranquille
        vitesseAleatoire: 6,
        vitesseSousTerre: { normal: 120, hardcore: 140 },
        sortie: [0.5, 0.92],
        dureeSortie: 1.1,          // secondes pour sortir de terre, 6 images (il est déjà touchable)
        son: 1.6,                  // un coup de pelle sous terre toutes les 1,6 s
        dureeImage: 0.3,           // 6 images par pas (assets/monstres/mineur/, tirées du Zombie)
        intervalle: { normal: 24, hardcore: 26 },
        premiereApparition: { normal: 100, hardcore: 130 }
    },

    // Le Promeneur (normal et hardcore) et son chien en laisse, qui zigzague devant lui.
    // Maître tué d'abord : le chien est lâché, plus rapide, et zigzague sur tout l'écran (promeneur.js).
    promeneur: {
        taille: 64,
        points: 30,
        pv: 2,
        vitesseMin: { normal: 36, hardcore: 42 },
        vitesseAleatoire: 6,
        dureeImage: 0.34,          // 6 images par pas (assets/monstres/promeneur/, tirées du Zombie)
        intervalle: { normal: 22, hardcore: 26 },
        premiereApparition: { normal: 70, hardcore: 100 },
        remplacement: 1,           // il vient avec son chien : il remplace un zombie normal entier
        laisse: 72,                // distance entre le maître et le chien
        amplitude: 50,             // en laisse, le chien s'écarte jusqu'à 50 px de la ligne du maître
        periode: 1.6               // secondes pour un aller-retour
    },
    chien: {
        invoque: true,
        taille: 48,
        points: 20,
        pv: 1,
        vitesseMin: { normal: 150, hardcore: 175 },   // lâché (en laisse, il va au pas du maître)
        vitesseAleatoire: 10,
        dureeImage: 0.06,          // 8 images de galop (assets/monstres/chien/)
        zigzag: 150                // lâché : vitesse verticale de ses zigzags
    },

    // Le Danseur (seulement avec le disco : le café bizarre, ou la console) : il glisse à reculons,
    // tourne et prend la pose ; les zombies autour dansent alors sur place (danseur.js)
    danseur: {
        invoque: true,             // les apparitions ordinaires l'ignorent : il a son propre rythme
        taille: 64,
        points: 40,
        pv: 2,
        vitesseMin: 80,
        vitesseAleatoire: 15,
        dureeImage: 0.16,          // 6 images par pas (assets/monstres/danseur/, tirées du Zombie)
        glisse: 3.2, tour: 0.8, pose: 2,   // secondes de chaque moment
        rayon: 230,                // jusqu'où la pose fait danser les autres (px du monde)
        premier: 15, attente: 35,  // secondes avant le premier, puis entre deux (environ)
        chapeau: 12                // secondes pendant lesquelles son chapeau reste par terre
    },

    // La Diva (hardcore seulement) : elle s'arrête et chante ; si elle va au bout de son
    // air, une horde accourt (chanteuse.js).
    chanteuse: {
        modes: ['hardcore'],
        taille: 64,
        points: 45,
        pv: 2,
        vitesseMin: 40,
        vitesseAleatoire: 8,
        dureeImage: 0.18,          // 12 images (assets/monstres/chanteuse/, tirées du Tank)
        intervalle: 30,
        premiereApparition: 120,
        remplacement: 0.5,
        xChant: 0.55,              // elle s'arrête ici pour chanter (fraction de la largeur) : à portée du fusil à pompe
        xMin: 0.35,                // trop près du joueur, elle ne chante plus
        dureeChant: 4.5,
        horde: 5,
        recharge: 9                // après une horde, elle reprend sa marche puis rechante
    },

    // Boss « Le Fossoyeur » : alterne avec le Mastodonte (fossoyeur.js). Il reste
    // à distance, jette des pelletées là où est le joueur et creuse des tombes.
    fossoyeur: {
        invoque: true,
        nom: 'LE FOSSOYEUR',
        taille: 128,
        points: 500,
        pvBase: 30,
        pvParBoss: 5,
        pvMax: 46,
        vitesseMin: 26,
        vitesseAleatoire: 0,
        dureeImage: 0.16,          // 8 images par pas (assets/monstres/fossoyeur/)
        xArret: 0.55,              // il s'arrête ici (fraction de la largeur) : à portée du fusil à pompe
        suivi: 30,                 // vitesse à laquelle il suit la ligne du joueur
        delaiPelletee: 2.5,
        double: { seuil: 0.5, ecart: 0.5 },   // sous la moitié de sa vie : une 2e pelletée, 0,5 s après, là où est alors le joueur
        annoncePelletee: 1.0,      // temps entre le lancer et l'impact (cercle au sol)
        rayonPelletee: 38,
        delaiTombes: 7,
        tombes: 3,
        dureeTombe: 3.2,           // temps avant qu'un zombie sorte de la tombe
        colere: 45,                // au bout de 45 s, il avance sur le joueur
        vitesseColere: 28
    },
    tombe: {
        invoque: true,
        taille: 32,
        points: 5,
        pv: 2,
        vitesseMin: 0,
        vitesseAleatoire: 0,
        dureeImage: 1
    },

    // Boss « Le Ferrailleur » (ferrailleur.js) : une armure de ferraille dont chaque tir arrache
    // une pièce. Armé, il ne perd pas de PV et fait rouler de la ferraille sur la ligne du joueur.
    // Nu, il s'agenouille et creuse pour s'en refaire une : c'est là qu'il faut taper.
    ferrailleur: {
        invoque: true,
        nom: 'LE FERRAILLEUR',
        taille: 128,
        points: 600,
        pvBase: 20,
        pvParBoss: 4,
        pvMax: 32,
        vitesseMin: 24,
        vitesseAleatoire: 0,
        dureeImage: 0.18,          // 8 images par pas (assets/monstres/ferrailleur/)
        xArret: 0.55,              // à portée du fusil à pompe, comme le Fossoyeur
        suivi: { normal: 40, hardcore: 50 },   // vitesse à laquelle il suit la ligne du joueur
        plaques: 6,                // pièces d'armure
        // Armé : une salve de ferraille qui roule, sur la ligne du joueur et sur la (les) voisine(s)
        delaiFerraille: { normal: 2.1, hardcore: 1.65 },
        salve: { normal: 2, hardcore: 3 },
        ecartSalve: 48,            // écart entre deux lignes de la salve
        vitesseFerraille: { normal: 270, hardcore: 310 },
        dureeCreuse: { normal: 5.5, hardcore: 4.5 },
        colere: 75,                // au bout de 75 s, il avance sur le joueur
        vitesseColere: 26
    },

    // Boss « Le Candidat » (candidat.js). Dans sa mission (chapitre 4, « Second tour »), ses PV sont ceux de la mission
    candidat: {
        invoque: true,
        nom: 'LE CANDIDAT',
        taille: 128,
        points: 700,
        pvBase: 26,
        pvParBoss: 4,
        pvMax: 42,
        vitesseMin: 34,
        vitesseAleatoire: 0,
        dureeImage: 0.16,          // 8 images par pas (assets/monstres/candidat/)
        xArret: 0.55,              // à portée du fusil à pompe, comme le Fossoyeur
        xArretGala: 0.62,          // dans sa mission : plus au fond, derrière les boîtiers
        suivi: { normal: 34, hardcore: 44 },   // vitesse à laquelle il suit la ligne du joueur
        repos: { normal: 5.2, hardcore: 4.2 }, // entre deux grands numéros (promesse, bain de foule, panne)
        bouchon: { delai: { normal: 2.6, hardcore: 2 }, annonce: { normal: 0.95, hardcore: 0.8 }, vitesse: { normal: 330, hardcore: 380 } },
        // couper : les dégâts à lui faire pendant qu'il parle ; acclame : la durée des applaudissements, elan : la vitesse qu'ils donnent
        promesse: { duree: 3, couper: { normal: 2, hardcore: 3 }, sansVoix: 2.6, acclame: 4, elan: 1.5, invites: { normal: 1, hardcore: 2 } },
        foule: { fumigenes: 3, entree: 0.9, absence: 1.5, emeutiers: { normal: 1, hardcore: 2 } },
        panne: { geste: 1.1 },
        enfume: { seuil: 0.2, delai: 8, cadence: 0.15 },   // sous 20 % de vie : il noie le terrain de fumée, et recommence toutes les 8 s
        // Hors de sa mission, la salle serait vide (pas d'apparitions pendant un boss) : il amène son public.
        // delai : entre deux arrivées ; groupe : combien à la fois ; max : au-delà, ils attendent dehors ;
        // promesse, foule : ceux qui viennent en plus quand il finit sa promesse, ou ressort de sa fumée
        public: {
            delai: { normal: 3.4, hardcore: 3.4 }, groupe: { normal: 2, hardcore: 2 }, max: { normal: 9, hardcore: 10 },
            promesse: { normal: 3, hardcore: 3 }, foule: { normal: 1, hardcore: 1 },
            especes: ['normal', 'normal', 'normal', 'normal', 'pourri', 'joggeur', 'tank', 'emeutier']
        },
        colere: 90,                // au bout de 90 s, il descend vers le joueur
        vitesseColere: 22
    },

    // Boss « Le Mastodonte » : arrive toutes les 3 minutes, plus résistant à chaque fois.
    // Pendant le combat, les apparitions normales sont suspendues (il invoque ses propres zombies).
    boss: {
        nom: 'LE MASTODONTE',
        intervalle: 180,
        taille: 128,
        // Plafonné : même le Soldat (2 dégâts/s) doit pouvoir le tuer pendant sa traversée
        pvBase: 32,
        pvParBoss: 5,
        pvMax: 36,
        vitesse: 20,
        dureeImage: 0.15,         // 8 images par pas (assets/monstres/mastodonte/)
        points: 500,
        // Équilibré par simulation : les 3 persos battent tous les boss sur 45 min
        delaiCrachat: 2.7,        // crache de l'acide sur la ligne du joueur
        annonceCrachat: 0.6,      // il gonfle et rougit avant de cracher
        double: { seuil: 0.5, ecart: 0.5 },   // sous la moitié de sa vie : un 2e crachat, 0,5 s après, là où est alors le joueur
        vitesseCrachat: 290,
        delaiInvocation: 6.5,
        degatsSiPasse: 3          // vies perdues s'il traverse l'écran
    },

    // Les sprites ont des bords transparents : on réduit la hitbox pour
    // que les collisions correspondent à ce que le joueur voit.
    reductionHitbox: 12,

    // Évite un "saut" énorme après un changement d'onglet ou un lag
    dtMax: 0.05
};
