/* =========================================================================
   SUCCÈS ET TITRES
   Chaque succès a une valeur à atteindre, rapporte des crânes et débloque
   un titre affiché dans le menu. Progression stockée dans la sauvegarde.
   ========================================================================= */
const SV = () => Sauvegarde.donnees;
const totalTues = () => Object.values(SV().stats.tues).reduce((s, n) => s + (Number(n) || 0), 0);
const meilleur = table => Math.max(0, ...Object.values(table).map(Number).filter(Number.isFinite));
// Missions de campagne d'un chapitre réussies dans l'une des difficultés données
const campagne_reussies = (chapitre, modes) => (typeof MISSIONS_CAMPAGNE === 'undefined' ? 0
    : MISSIONS_CAMPAGNE.filter(m => m.chapitre === chapitre && modes.some(mode => SV().campagne.missions[m.id] && SV().campagne.missions[m.id][mode])).length);

// (les descriptions des Vétérans et de Légende reçoivent leur nombre de missions dans missions.js)
// boxe : invisible tant que le mode Boxe est fermé ; cache : rien n'en parle, pas même le total, avant de l'avoir
const SUCCES = [
    { id: 'premier_sang', nom: 'Premier sang', desc: 'Tuer un zombie', titre: 'Bleu', recompense: 20, objectif: 1, valeur: totalTues },
    { id: 'centurion', nom: 'Centurion', desc: 'Tuer 100 zombies', titre: 'Centurion', recompense: 50, objectif: 100, valeur: totalTues },
    { id: 'exterminateur', nom: 'Exterminateur', desc: 'Tuer 1 000 zombies', titre: 'Exterminateur', recompense: 200, objectif: 1000, valeur: totalTues },
    { id: 'ouvre_boite', nom: 'Ouvre-boîte', desc: 'Tuer 25 tanks', titre: 'Ouvre-boîte', recompense: 80, objectif: 25, valeur: () => SV().stats.tues.tank || 0 },
    { id: 'chasseur_mg', nom: 'Désenchanteur', desc: 'Tuer 10 magical girls', titre: 'Chasseur de magical girls', recompense: 100, objectif: 10, valeur: () => SV().stats.tues.magicalgirl || 0 },
    { id: 'tueur_geant', nom: 'Tueur de géant', desc: 'Vaincre un boss', titre: 'Tueur de géant', recompense: 150, objectif: 1, valeur: () => SV().stats.bossTues },
    { id: 'fleau', nom: 'Fléau des boss', desc: 'Vaincre 5 boss', titre: 'Fléau des Mastodontes', recompense: 400, objectif: 5, valeur: () => SV().stats.bossTues },
    { id: 'survivant', nom: 'Survivant', desc: 'Survivre 5 minutes', titre: 'Survivant', recompense: 100, objectif: 300, unite: 's', valeur: () => meilleur(SV().stats.meilleurTemps) },
    { id: 'increvable', nom: 'Increvable', desc: 'Survivre 10 minutes en hardcore', titre: 'Increvable', recompense: 300, objectif: 600, unite: 's', valeur: () => SV().stats.meilleurTemps.hardcore || 0 },
    { id: 'machine', nom: 'Machine de guerre', desc: 'Gagner 5 000 points en une partie', titre: 'Machine de guerre', recompense: 200, objectif: 5000, valeur: () => meilleur(SV().stats.meilleurScore) },
    { id: 'polyvalent', nom: 'Polyvalent', desc: 'Jouer une partie avec chaque personnage', titre: 'Couteau suisse', recompense: 60, objectif: 4, valeur: () => SV().stats.persosJoues.length },
    { id: 'pigeon', nom: 'Pigeon', desc: 'Ouvrir 100 caisses', titre: 'Pigeon', recompense: 100, objectif: 100, valeur: () => SV().loot.ouvertes },
    { id: 'baleine', nom: 'Baleine', desc: 'Ouvrir 500 caisses', titre: 'Baleine', recompense: 500, objectif: 500, valeur: () => SV().loot.ouvertes },
    { id: 'geologue', nom: 'Géologue amateur', desc: 'Obtenir 10 cailloux', titre: 'Collectionneur de cailloux', recompense: 30, objectif: 10, valeur: () => SV().loot.dechets.caillou || 0 },
    { id: 'fashion', nom: 'Fashion victim', desc: 'Posséder 10 skins', titre: 'Fashion victim', recompense: 150, objectif: 10, valeur: () => SV().loot.possedes.length },
    { id: 'elu', nom: 'L\'Élu du RNG', desc: 'Obtenir un objet mythique', titre: 'Élu du RNG', recompense: 250, objectif: 1, valeur: () => SV().stats.mythiques },
    // Liés aux missions par personnage (missions.js)
    { id: 'veteran_soldat', nom: 'Vétéran : Soldat', desc: 'Réussir les {n} défis du Soldat', titre: 'Sergent', recompense: 500, objectif: 10, valeur: () => (typeof Missions === 'undefined' ? 0 : Missions.terminees('soldat')) },
    { id: 'veteran_brute', nom: 'Vétéran : Brutus', desc: 'Réussir les {n} défis de Brutus', titre: 'Boucher', recompense: 500, objectif: 10, valeur: () => (typeof Missions === 'undefined' ? 0 : Missions.terminees('brute')) },
    { id: 'veteran_mira', nom: 'Vétéran : Mira', desc: 'Réussir les {n} défis de Mira', titre: 'Artificière', recompense: 500, objectif: 10, valeur: () => (typeof Missions === 'undefined' ? 0 : Missions.terminees('grenadier')) },
    { id: 'veteran_lassie', nom: 'Vétéran : Lassie', desc: 'Réussir les {n} défis de Lassie', titre: 'Reine de la foudre', recompense: 500, objectif: 10, valeur: () => (typeof Missions === 'undefined' ? 0 : Missions.terminees('lassie')) },
    { id: 'legende', nom: 'Légende vivante', desc: 'Réussir les {n} défis', titre: 'Légende vivante', recompense: 1500, objectif: 40, valeur: () => (typeof Missions === 'undefined' ? 0 : Missions.terminees()) },
    // Le Joggeur
    { id: 'premier_footing', nom: 'Fin du footing', desc: 'Tuer un Joggeur', titre: 'Coach sportif', recompense: 30, objectif: 1, valeur: () => SV().stats.tues.joggeur || 0 },
    { id: 'marathon', nom: 'Marathonien', desc: 'Tuer 50 Joggeurs', titre: 'Marathonien', recompense: 150, objectif: 50, valeur: () => SV().stats.tues.joggeur || 0 },
    { id: 'carton_rouge', nom: 'Carton rouge', desc: 'Abattre un Joggeur en plein sprint', titre: 'Arbitre', recompense: 80, objectif: 1, valeur: () => SV().stats.sprintsStoppes },
    { id: 'torero', nom: 'Torero', desc: 'Esquiver 10 charges de Joggeur', titre: 'Torero', recompense: 150, objectif: 10, valeur: () => SV().stats.esquives },
    // L'Anti-émeute
    { id: 'dispersion', nom: 'Dispersion', desc: 'Tuer un Anti-émeute', titre: 'Fauteur de troubles', recompense: 30, objectif: 1, valeur: () => SV().stats.tues.emeute || 0 },
    { id: 'casseur', nom: 'Casseur', desc: 'Briser 20 boucliers', titre: 'Casseur', recompense: 120, objectif: 20, valeur: () => SV().stats.bouclierBrises || 0 },
    { id: 'maintien_ordre', nom: 'Désordre public', desc: 'Tuer 30 Anti-émeutes', titre: 'Insurgé', recompense: 150, objectif: 30, valeur: () => SV().stats.tues.emeute || 0 },
    // Pouvoirs spéciaux
    { id: 'super_pouvoir', nom: 'Super-pouvoir', desc: 'Utiliser un pouvoir spécial', titre: 'Éveillé', recompense: 30, objectif: 1, valeur: () => SV().stats.pouvoirs || 0 },
    { id: 'ultime', nom: 'Ultime', desc: 'Utiliser 50 pouvoirs spéciaux', titre: 'Surpuissant', recompense: 200, objectif: 50, valeur: () => SV().stats.pouvoirs || 0 },
    // La Pondeuse, l'Infirmier, le Boxeur
    { id: 'desinsectisation', nom: 'Désinsectisation', desc: 'Tuer 100 larves', titre: 'Exterminateur d\'asticots', recompense: 120, objectif: 100, valeur: () => SV().stats.tues.larve || 0 },
    { id: 'pas_de_soin', nom: 'Faute professionnelle', desc: 'Tuer 25 Infirmiers', titre: 'Radié de l\'ordre', recompense: 120, objectif: 25, valeur: () => SV().stats.tues.infirmier || 0 },
    { id: 'ko', nom: 'K.-O.', desc: 'Tuer 20 Boxeurs (hardcore)', titre: 'Champion poids lourd', recompense: 200, objectif: 20, valeur: () => SV().stats.tues.boxeur || 0 },
    // Le Fossoyeur
    { id: 'fossoyeur', nom: 'Enterrement de première classe', desc: 'Vaincre le Fossoyeur', titre: 'Croque-mort', recompense: 200, objectif: 1, valeur: () => SV().stats.tues.fossoyeur || 0 },
    { id: 'profanateur', nom: 'Profanateur', desc: 'Détruire 30 tombes avant qu\'elles s\'ouvrent', titre: 'Pilleur de tombes', recompense: 150, objectif: 30, valeur: () => SV().stats.tues.tombe || 0 },
    // 1.1
    { id: 'recruteur', nom: 'Recruteur', desc: 'Débloquer tous les personnages', titre: 'Chef d\'escouade', recompense: 300, objectif: 4, valeur: () => SV().persosDebloques.length },
    { id: 'naturaliste', nom: 'Naturaliste', desc: 'Découvrir les 11 monstres du bestiaire', titre: 'Naturaliste', recompense: 200, objectif: Infinity, valeur: () => SV().bestiaire.length },   // (objectif : le nombre de fiches, fixé par bestiaire.js)
    { id: 'coeur_brise', nom: 'Cœur brisé', desc: 'Vaincre Alana (le Mastodonte) 3 fois', titre: 'Briseur de cœurs', recompense: 250, objectif: 3, valeur: () => SV().stats.tues.boss || 0 },
    { id: 'perpetuite', nom: 'Concession à perpétuité', desc: 'Vaincre 5 Fossoyeurs', titre: 'Gardien du cimetière', recompense: 400, objectif: 5, valeur: () => SV().stats.tues.fossoyeur || 0 },
    { id: 'naissances', nom: 'Contrôle des naissances', desc: 'Tuer 25 Pondeuses', titre: 'Planning familial', recompense: 120, objectif: 25, valeur: () => SV().stats.tues.pondeuse || 0 },
    { id: 'securite_sociale', nom: 'Sécurité sociale', desc: 'Laisser les Infirmiers soigner 50 zombies (bravo…)', titre: 'Bien assuré', recompense: 50, objectif: 50, valeur: () => SV().stats.soins || 0 },
    { id: 'sparring', nom: 'Sparring-partner', desc: 'Faire esquiver un Boxeur 25 fois', titre: 'Punching-ball', recompense: 100, objectif: 25, valeur: () => SV().stats.esquivesBoxeur || 0 },
    { id: 'inarretable', nom: 'Inarrêtable', desc: 'Survivre 15 minutes', titre: 'Inarrêtable', recompense: 300, objectif: 900, unite: 's', valeur: () => meilleur(SV().stats.meilleurTemps) },
    { id: 'rentier', nom: 'Rentier', desc: 'Avoir 5 000 crânes en poche', titre: 'Rentier', recompense: 0, objectif: 5000, valeur: () => SV().loot.cranes },
    { id: 'pouvoir_100', nom: 'Au-delà de 9000', desc: 'Utiliser 100 pouvoirs spéciaux', titre: 'Surhumain', recompense: 300, objectif: 100, valeur: () => SV().stats.pouvoirs || 0 },
    // 1.5 : les derniers monstres et les derniers boss
    { id: 'second_service', nom: 'Second service', desc: 'Tuer 30 Rampants', titre: 'Chasseur au ras du sol', recompense: 120, objectif: 30, valeur: () => SV().stats.tues.rampant || 0 },
    { id: 'laisse', nom: 'Tenus en laisse', desc: 'Tuer 25 Chiens', titre: 'Dresseur raté', recompense: 120, objectif: 25, valeur: () => SV().stats.tues.chien || 0 },
    { id: 'fausse_note', nom: 'Fausse note', desc: 'Tuer 15 Divas (hardcore)', titre: 'Critique musical', recompense: 200, objectif: 15, valeur: () => SV().stats.tues.chanteuse || 0 },
    { id: 'fond_mine', nom: 'Le fond de la mine', desc: 'Tuer 30 Mineurs', titre: 'Contremaître', recompense: 150, objectif: 30, valeur: () => SV().stats.tues.mineur || 0 },
    { id: 'gaz', nom: 'Gaz à tous les étages', desc: 'Tuer 30 Émeutiers', titre: 'Poumons d\'acier', recompense: 150, objectif: 30, valeur: () => SV().stats.tues.emeutier || 0 },
    { id: 'controle_technique', nom: 'Contrôle technique', desc: 'Vaincre le Ferrailleur', titre: 'Garagiste', recompense: 250, objectif: 1, valeur: () => SV().stats.tues.ferrailleur || 0 },
    { id: 'resultat', nom: 'Résultat définitif', desc: 'Vaincre le Candidat', titre: 'Abstentionniste', recompense: 300, objectif: 1, valeur: () => SV().stats.tues.candidat || 0 },
    { id: 'micro', nom: 'Ingénieur du son', desc: 'Couper 10 promesses du Candidat', titre: 'Ingénieur du son', recompense: 200, objectif: 10, valeur: () => SV().stats.promessesCoupees || 0 },
    { id: 'grand_chelem', nom: 'Grand chelem', desc: 'Vaincre les quatre boss', titre: 'Grand chelem', recompense: 500, objectif: 4,
        valeur: () => ['boss', 'fossoyeur', 'ferrailleur', 'candidat'].filter(t => SV().stats.tues[t] > 0).length },
    // Campagne (leurs objectifs, le nombre de missions du chapitre, sont fixés dans campagne.js)
    { id: 'campagne_c1', nom: 'La Recrue', desc: 'Terminer le chapitre 1 de la campagne', titre: 'Recrue confirmée', recompense: 300, objectif: 5,
        valeur: () => campagne_reussies(1, ['normal', 'hardcore']) },
    { id: 'campagne_c1_hc', nom: 'Forces spéciales', desc: 'Terminer le chapitre 1 de la campagne en hardcore', titre: 'Forces spéciales', recompense: 600, objectif: 5,
        valeur: () => campagne_reussies(1, ['hardcore']) },
    { id: 'nuit_blanche', nom: 'Nuit blanche', desc: 'Réussir « Couvre-feu » sans perdre une vie', titre: 'Insomniaque', recompense: 250, objectif: 1,
        valeur: () => (SV().campagne.parfaites && SV().campagne.parfaites.c1m2 ? 1 : 0) },
    // Chapitre 2 : l'histoire de Brutus
    { id: 'campagne_c2', nom: 'Le Cogneur', desc: 'Terminer le chapitre 2 de la campagne', titre: 'Déménageur', recompense: 400, objectif: 5,
        valeur: () => campagne_reussies(2, ['normal', 'hardcore']) },
    { id: 'campagne_c2_hc', nom: 'Chef Cigare', desc: 'Terminer le chapitre 2 de la campagne en hardcore', titre: 'Vétéran des Trois Collines', recompense: 700, objectif: 5,
        valeur: () => campagne_reussies(2, ['hardcore']) },
    { id: 'gege_intouchable', nom: 'Pas une égratignure', desc: 'Battre Gégé sans être touché', titre: 'Intouchable', recompense: 300, objectif: 1,
        valeur: () => ((SV().campagne.exploits || {}).gegeIntouchable ? 1 : 0) },
    { id: 'esquives_parfaites', nom: 'Danse avec le gorille', desc: 'Réussir 5 esquives parfaites dans un même combat contre Gégé', titre: 'Danseur de ring', recompense: 200, objectif: 5,
        valeur: () => (SV().campagne.exploits || {}).esquivesParfaites || 0 },
    { id: 'terminus_sans_soin', nom: 'Hôpital fermé', desc: 'Réussir « Terminus » sans qu\'un Infirmier ne soigne personne', titre: 'Chef de service', recompense: 250, objectif: 1,
        valeur: () => ((SV().campagne.exploits || {}).terminusSansSoin ? 1 : 0) },
    // Chapitre 3 : l'histoire de Mira
    { id: 'campagne_c3', nom: 'L\'Artificière', desc: 'Terminer le chapitre 3 de la campagne', titre: 'Démineur', recompense: 500, objectif: 5,
        valeur: () => campagne_reussies(3, ['normal', 'hardcore']) },
    { id: 'campagne_c3_hc', nom: 'Très calme', desc: 'Terminer le chapitre 3 de la campagne en hardcore', titre: 'Pas un caillou de plus', recompense: 800, objectif: 5,
        valeur: () => campagne_reussies(3, ['hardcore']) },
    { id: 'entre_les_gouttes', nom: 'Entre les gouttes', desc: 'Réussir « Averse » sans perdre une vie', titre: 'Imperméable', recompense: 250, objectif: 1,
        valeur: () => (SV().campagne.parfaites && SV().campagne.parfaites.c3m2 ? 1 : 0) },
    // Chapitre 4 : l'histoire de Lassie
    { id: 'campagne_c4', nom: 'La Survoltée', desc: 'Terminer le chapitre 4 de la campagne', titre: 'Électricien', recompense: 600, objectif: 5,
        valeur: () => campagne_reussies(4, ['normal', 'hardcore']) },
    { id: 'campagne_c4_hc', nom: 'Rendez la lumière', desc: 'Terminer le chapitre 4 de la campagne en hardcore', titre: 'Porteur de lumière', recompense: 900, objectif: 5,
        valeur: () => campagne_reussies(4, ['hardcore']) },
    { id: 'service_ordre', nom: 'Service d\'ordre', desc: 'Réussir « Dispersez-vous » sans perdre une vie', titre: 'Dernier avertissement', recompense: 300, objectif: 1,
        valeur: () => (SV().campagne.parfaites && SV().campagne.parfaites.c4m3 ? 1 : 0) },
    { id: 'fragile', nom: 'Fragile', desc: 'Réussir « Retour à l\'envoyeur » sans casser une caisse', titre: 'Livreur soigneux', recompense: 250, objectif: 1,
        valeur: () => ((SV().campagne.exploits || {}).caissesIntactes ? 1 : 0) },
    // Sous café (cafe_bizarre.js) : le jeu est de plus en plus impressionné
    { id: 'campagne_c1_cafe', nom: 'Pas mal', desc: 'Terminer le chapitre 1 de la campagne sous café', titre: 'À peu près stable', recompense: 800, objectif: 5,
        valeur: () => campagne_reussies(1, ['cafe']) },
    { id: 'campagne_c2_cafe', nom: 'Ah oui, quand même', desc: 'Terminer le chapitre 2 de la campagne sous café', titre: 'Sans antidote', recompense: 1000, objectif: 5,
        valeur: () => campagne_reussies(2, ['cafe']) },
    { id: 'campagne_c3_cafe', nom: 'Mais comment ?', desc: 'Terminer le chapitre 3 de la campagne sous café', titre: 'Cas inexpliqué', recompense: 1200, objectif: 5,
        valeur: () => campagne_reussies(3, ['cafe']) },
    { id: 'campagne_c4_cafe', nom: 'Trop fort', desc: 'Terminer le chapitre 4 de la campagne sous café', titre: 'Sobre à l\'envers', recompense: 1500, objectif: 5,
        valeur: () => campagne_reussies(4, ['cafe']) },
    // Succès secret : caché dans la liste tant qu'on ne l'a pas trouvé
    { id: 'tir_ami', nom: 'Tir ami', desc: 'Trouver la fin secrète de « La Débandade »', titre: 'Gâchette facile', recompense: 150, objectif: 1, secret: true,
        valeur: () => (SV().campagne.secrets && SV().campagne.secrets.tirAmi ? 1 : 0) },
    // Mode Vagues
    { id: 'vague_10', nom: 'Brise-lames', desc: 'Terminer la vague 10', titre: 'Brise-lames', recompense: 200, objectif: 10, valeur: () => SV().stats.meilleureVague || 0 },
    { id: 'vague_25', nom: 'Raz-de-marée', desc: 'Terminer la vague 25', titre: 'Digue humaine', recompense: 500, objectif: 25, valeur: () => SV().stats.meilleureVague || 0 },
    { id: 'bestiaire', nom: 'Bestiaire complet', desc: 'Tuer au moins un monstre de chaque espèce', titre: 'Zoologiste', recompense: 250, objectif: Infinity,   // (bestiaire.js)
        valeur: () => ['normal', 'tank', 'magicalgirl', 'joggeur', 'emeute', 'pondeuse', 'larve', 'infirmier', 'boxeur', 'boss', 'fossoyeur'].filter(t => (SV().stats.tues[t] || 0) > 0).length },
    // La boxe (boxe_a_deux.js, lecon_boxe.js, championnat.js)
    { id: 'diplome_ring', nom: 'Diplômé du ring', desc: 'Finir l\'entraînement', titre: 'Gants neufs', recompense: 50, objectif: 1, boxe: true, valeur: () => SV().stats.boxeDiplome || 0 },
    { id: 'du_vent', nom: 'Du vent', desc: 'Réussir 10 esquives dans un même combat', titre: 'Courant d\'air', recompense: 150, objectif: 10, boxe: true, valeur: () => SV().stats.boxeEsquives || 0 },
    { id: 'bluffeur', nom: 'Bluffeur', desc: 'Réussir 25 feintes', titre: 'Joueur de poker', recompense: 100, objectif: 25, boxe: true, valeur: () => SV().stats.boxeFeintes || 0 },
    { id: 'service_apres_vente', nom: 'Service après-vente', desc: 'Finir 10 combats d\'un uppercut', titre: 'Ascenseur', recompense: 200, objectif: 10, boxe: true, valeur: () => SV().stats.boxeUppercuts || 0 },
    { id: 'ceinture', nom: 'La ceinture', desc: 'Gagner le championnat en hardcore', titre: 'Tenant du titre', recompense: 400, objectif: 1, boxe: true, valeur: () => (SV().boxe.ceintures.hardcore ? 1 : 0) },
    { id: 'insubordination', nom: 'Insubordination', desc: 'Battre le Sergent', titre: 'Chef du chef', recompense: 500, objectif: 1, cache: true, valeur: () => (SV().boxe.sergentBattu ? 1 : 0) },
    { id: 'bot_imparfait', nom: 'C\'était pas un bot parfait ?', desc: 'Voir le Sergent battre le zombie boxeur', titre: 'C\'était pas un bot parfait ?', recompense: 0, objectif: 1, cache: true, valeur: () => SV().stats.boxeZombieBattu || 0 },
    { id: 'zombie_boxeur', nom: 'La mort n\'affaiblit pas', desc: 'Lancer un combat avec le bot parfait, dans la peau du zombie boxeur', titre: 'La mort n\'affaiblit pas', recompense: 0, objectif: 1, cache: true, valeur: () => SV().stats.boxeZombie || 0 },
    // À deux, au Relais, face aux boss à la chaîne, et sous le train
    { id: 'coude_a_coude', nom: 'Coude à coude', desc: 'Finir un duel à moins de 50 points d\'écart', titre: 'Mauvais perdant', recompense: 0, objectif: 1, valeur: () => SV().stats.duelsSerres || 0 },
    { id: 'sous_la_mer', nom: 'Sous la mer', desc: 'Finir un duel sous zéro', titre: 'Sous-marin', recompense: 0, objectif: 1, valeur: () => SV().stats.duelsSousZero || 0 },
    { id: 'clavier_partage', nom: 'Clavier partagé', desc: 'Tenir 10 minutes en équipe', titre: 'Colocataire', recompense: 0, objectif: 600, unite: 's', valeur: () => Math.max(SV().stats.duoTenu || 0, ...Object.values(SV().duo.records).map(r => r.temps || 0)) },
    { id: 'passage_temoin', nom: 'Passage de témoin', desc: 'Atteindre le dernier perso au Relais avec une équipe de quatre', titre: 'Dernier relayeur', recompense: 150, objectif: 1, valeur: () => SV().stats.relaisDernier || 0 },
    { id: 'a_la_chaine', nom: 'À la chaîne', desc: 'Vaincre les quatre boss à la chaîne', titre: 'Chasseur de primes', recompense: 400, objectif: 1, valeur: () => (chaine_reussie() ? 1 : 0) },
    { id: 'attention_marche', nom: 'Attention à la marche', desc: 'Se faire renverser 5 fois par le train fantôme', titre: 'Usager mécontent', recompense: 100, objectif: 5, valeur: () => SV().stats.renverse || 0 }
];
// Au moins une fois, avec n'importe qui : il en reste un record
const chaine_reussie = () => typeof Records !== 'undefined' && Object.keys(CONFIG.personnages).some(p => ['normal', 'hardcore', 'cafe'].some(mode => Records.lire(p, mode, 'chaine').temps > 0));

// Un petit commentaire pour chaque succès (affiché sous sa description)
const COMMENTAIRES_SUCCES = {
    premier_sang: 'Le premier d\'une longue, très longue liste.',
    centurion: 'Cent. Tu peux arrêter de compter sur tes doigts.',
    exterminateur: 'À ce stade, ce sont eux qui devraient avoir peur.',
    ouvre_boite: 'Plus dure est la carapace, plus douce est la victoire.',
    chasseur_mg: 'Le pouvoir de l\'amitié n\'arrête pas les balles.',
    tueur_geant: 'Plus c\'est gros, plus ça fait de bruit en tombant.',
    fleau: 'Les boss se racontent ton nom pour se faire peur.',
    survivant: 'Cinq minutes. Le camp a eu le temps de faire du café.',
    increvable: 'Dix minutes en hardcore. Tu as signé un pacte avec quelqu\'un ?',
    machine: 'Les points ne font pas le bonheur. Mais presque.',
    polyvalent: 'Toute l\'équipe a eu son tour. Personne n\'a boudé.',
    pigeon: 'Monsieur Andrée t\'a envoyé une carte de vœux.',
    baleine: 'Monsieur Andrée a fait encadrer ta photo derrière le comptoir.',
    geologue: 'Ils ne valent rien. Mais ils sont à toi.',
    fashion: 'L\'apocalypse, oui. Le mauvais goût, jamais.',
    elu: 'La chance sourit aux audacieux. Et aux acharnés.',
    veteran_soldat: 'Le Sergent a hoché la tête. Venant de lui, c\'est énorme.',
    veteran_brute: 'Brutus t\'a tapé dans le dos. Ton dos s\'en souvient encore.',
    veteran_mira: 'Mira t\'a présenté Ginette. C\'est un honneur.',
    veteran_lassie: 'Lassie a remué la queue. Ne lui dis pas que tu l\'as vu.',
    legende: 'Le camp chantera ton nom. Faux, mais avec cœur.',
    premier_footing: 'Il n\'a pas battu son record personnel.',
    marathon: 'Cinquante coureurs. Aucun n\'a passé la ligne d\'arrivée.',
    carton_rouge: 'Faute grave en pleine course. Expulsé.',
    torero: 'Olé.',
    dispersion: 'Circulez, il n\'y a plus rien à voir.',
    casseur: 'Les boucliers, c\'est comme les promesses : ça se brise.',
    maintien_ordre: 'L\'ordre public n\'a jamais été aussi désordonné.',
    super_pouvoir: 'Ça fait du bien, hein ?',
    ultime: 'Cinquante fois. Tu ne sais plus t\'en passer.',
    desinsectisation: 'Cent larves. Tu peux te laver les mains, maintenant.',
    pas_de_soin: 'L\'ordre des médecins a été prévenu. Il s\'en fiche.',
    ko: 'Le gong a sonné. Pour lui, définitivement.',
    fossoyeur: 'Il a creusé sa propre tombe. Littéralement.',
    profanateur: 'Personne ne sortira de ces tombes. Promis.',
    recruteur: 'Le camp a enfin une vraie équipe.',
    naturaliste: 'Ton carnet est plein de croquis. Et de taches de sang.',
    coeur_brise: 'Alana ne t\'écrira plus. Ça vaut mieux.',
    perpetuite: 'Le cimetière affiche complet.',
    naissances: 'La maternité est fermée jusqu\'à nouvel ordre.',
    securite_sociale: 'Le trou de la Sécu, c\'est toi.',
    sparring: 'Il te dit merci pour l\'entraînement.',
    inarretable: 'Quinze minutes. Les zombies commencent à douter.',
    rentier: 'Monsieur Andrée te fait les yeux doux.',
    pouvoir_100: 'Le détecteur vient d\'exploser.',
    second_service: 'Ils rampent, tu vises bas. Tout le monde y gagne.',
    laisse: 'Personne ne viendra les chercher à la fourrière.',
    fausse_note: 'Le public est debout. Pour partir.',
    fond_mine: 'Trente Mineurs. Le syndicat va en entendre parler.',
    gaz: 'Tu as les yeux qui piquent. C\'est l\'émotion.',
    controle_technique: 'Recalé. Définitivement.',
    resultat: 'Il avait promis de revenir. Il a menti.',
    micro: 'Silence dans la salle.',
    grand_chelem: 'Quatre boss, quatre trophées. Il va falloir une étagère.',
    campagne_c1: 'Bienvenue au camp. Pour de vrai, cette fois.',
    campagne_c1_hc: 'Le Sergent a presque souri.',
    nuit_blanche: 'Pas une égratignure, pas une minute de sommeil.',
    campagne_c2: 'Brutus a retrouvé un ami. Et le camp, un déménageur.',
    campagne_c2_hc: 'Même le cigare du Sergent est impressionné.',
    gege_intouchable: 'Gégé n\'a toujours pas compris ce qui s\'est passé.',
    esquives_parfaites: 'Un vrai ballet. Le gorille a moins aimé.',
    terminus_sans_soin: 'Tous les Infirmiers sont en grève. Illimitée.',
    campagne_c3: 'Mira a dit « pas mal ». C\'est son plus beau compliment.',
    campagne_c3_hc: 'Ginette voudrait un autographe.',
    entre_les_gouttes: 'Pas une goutte, pas une vie perdue.',
    campagne_c4: 'La lumière revient. Lassie aussi.',
    campagne_c4_hc: 'Même le Candidat n\'aurait pas promis mieux.',
    campagne_c1_cafe: 'Pour quelqu\'un qui voit les rails onduler.',
    campagne_c2_cafe: 'On pensait que tu irais chercher l\'antidote.',
    campagne_c3_cafe: 'On a vérifié. Tu n\'as pas triché.',
    campagne_c4_cafe: 'Tu bois pour compenser à l\'envers ?',
    service_ordre: 'La foule s\'est dispersée. Pas toi.',
    fragile: 'Le transporteur te recommande à tous ses clients.',
    tir_ami: 'Oups.',
    vague_10: 'La mer est calme. Pour l\'instant.',
    vague_25: 'Vingt-cinq vagues. Tu as encore pied ?',
    bestiaire: 'Tu les as tous vus. Et tous tués.',
    diplome_ring: 'Tu sais tout. En théorie.',
    du_vent: 'Il a surtout boxé la météo.',
    bluffeur: 'Le coup le plus fort est celui qui n\'arrive pas.',
    service_apres_vente: 'Dernier étage. Tout le monde descend.',
    ceinture: 'Elle est un peu grande. Tu vas grandir.',
    insubordination: 'Il dit qu\'il a glissé.',
    coude_a_coude: 'Vous allez en reparler toute la soirée.',
    sous_la_mer: 'Il fallait quand même le faire.',
    clavier_partage: 'Et vous êtes encore amis.',
    passage_temoin: 'Pas de pression. Mais il ne reste que toi.',
    a_la_chaine: 'Suivant. Suivant. Suivant. Fini.',
    attention_marche: 'Il klaxonne, pourtant.'
};
for (const s of SUCCES) s.commentaire = COMMENTAIRES_SUCCES[s.id] || '';

// Noms, descriptions, commentaires et titres dans la langue du joueur (l'original reste dans _fr)
Langue.traduire_objets(SUCCES, ['nom', 'desc', 'titre', 'commentaire']);

/* Ordre d'affichage : progression d'un joueur, du premier zombie aux défis
   de fin (le code au-dessus reste rangé par thème). Un succès absent de la
   liste s'affiche à la fin. */
const ORDRE_SUCCES = [
    'premier_sang', 'super_pouvoir', 'premier_footing', 'dispersion', 'centurion', 'geologue', 'survivant',
    'ouvre_boite', 'campagne_c1', 'campagne_c2', 'campagne_c3', 'campagne_c4', 'carton_rouge', 'tueur_geant', 'fossoyeur', 'controle_technique', 'resultat', 'polyvalent', 'securite_sociale', 'desinsectisation',
    'casseur', 'naissances', 'pas_de_soin', 'laisse', 'second_service', 'gaz', 'fond_mine', 'fashion', 'torero', 'recruteur', 'machine', 'chasseur_mg',
    'maintien_ordre', 'ultime', 'profanateur', 'pigeon', 'increvable', 'coeur_brise', 'marathon', 'fleau',
    'sparring', 'ko', 'fausse_note', 'micro', 'grand_chelem', 'exterminateur', 'elu', 'rentier', 'inarretable', 'naturaliste', 'bestiaire', 'perpetuite',
    'pouvoir_100', 'nuit_blanche', 'entre_les_gouttes', 'fragile', 'service_ordre', 'esquives_parfaites', 'terminus_sans_soin', 'vague_10', 'baleine', 'vague_25', 'gege_intouchable', 'campagne_c1_hc', 'campagne_c2_hc', 'campagne_c3_hc', 'campagne_c4_hc', 'campagne_c1_cafe', 'campagne_c2_cafe', 'campagne_c3_cafe', 'campagne_c4_cafe', 'veteran_soldat', 'veteran_brute', 'veteran_mira', 'veteran_lassie', 'legende', 'tir_ami',
    'diplome_ring', 'du_vent', 'bluffeur', 'service_apres_vente', 'ceinture', 'coude_a_coude', 'sous_la_mer', 'clavier_partage', 'passage_temoin', 'a_la_chaine', 'attention_marche',
    'insubordination', 'zombie_boxeur', 'bot_imparfait'   // (ceux dont rien ne parle avant de les avoir : toujours les derniers)
];
SUCCES.sort((a, b) => {
    const rang = s => { const i = ORDRE_SUCCES.indexOf(s.id); return i < 0 ? ORDRE_SUCCES.length : i; };
    return rang(a) - rang(b);
});

const Succes = (() => {
    let secondes = 0;

    // Bandeau « Succès débloqué » en haut de l'écran
    const toast = document.createElement('div');
    toast.id = 'toast-succes';
    toast.className = 'hidden';
    document.getElementById('game-container').appendChild(toast);
    let fileToasts = [], toastActif = false, minuteur = null;

    // Bandeau partagé par les succès et les missions (missions.js)
    // vite : tout de suite, devant les autres
    function notifier(texte, vite = false) {
        if (vite) { clearTimeout(minuteur); toastActif = false; fileToasts.unshift(texte); } else fileToasts.push(texte);
        afficher_toast();
    }

    function afficher_toast() {
        if (toastActif || !fileToasts.length) return;
        toastActif = true;
        toast.textContent = fileToasts.shift();
        toast.classList.remove('hidden');
        Son.effet('succes');
        minuteur = setTimeout(() => { toast.classList.add('hidden'); toastActif = false; minuteur = setTimeout(afficher_toast, 300); }, 3200);
    }

    // Ceux qu'on montre et qu'on compte
    const visibles = () => SUCCES.filter(s => (!s.cache || SV().succes.includes(s.id) || s.valeur() >= s.objectif)
        && (!s.boxe || (typeof BoxeADeux !== 'undefined' && BoxeADeux.possible())));
    // [débloqués, sur combien]
    const avancee = () => { const l = visibles(); return [l.filter(s => SV().succes.includes(s.id)).length, l.length]; };
    // Ce qu'il rapporte ; rien s'il ne rapporte pas de crânes
    const gain = s => (s.recompense ? ` · +${s.recompense} 💀` : '');

    function verifier() {
        let nouveau = false;
        for (const s of visibles()) {
            if (SV().succes.includes(s.id) || s.valeur() < s.objectif) continue;
            SV().succes.push(s.id);
            SV().loot.cranes += s.recompense;
            fileToasts.push(T(s.recompense ? '🏆 Succès débloqué : {nom} · +{n} 💀 · titre « {titre} »' : '🏆 Succès débloqué : {nom} · titre « {titre} »', { nom: s.nom, n: s.recompense, titre: s.titre }));
            if (typeof etat !== 'undefined' && etat.succes) etat.succes.push(s.nom);   // bilan de fin de partie
            nouveau = true;
        }
        if (nouveau) {
            Sauvegarde.sauver();
            afficher_toast();
            if (typeof LootUI !== 'undefined') LootUI.maj_soldes();
        }
    }

    // (une partie trichée ne compte pas : etat.triche, triche.js)
    function zombie_tue(type, tir) {
        if (etat.triche) return;
        const t = SV().stats.tues;
        t[type] = (Number(t[type]) || 0) + 1;
        if (est_boss(type)) SV().stats.bossTues++;
        if (typeof Missions !== 'undefined') Missions.zombie_tue(type, tir);
        verifier();
    }

    // Appelé une fois par seconde pendant la partie
    function seconde() {
        if (etat.triche) return;
        const st = SV().stats;
        if (!collectif()) {   // (comme pour les défis : missions.js)
            st.meilleurTemps[etat.mode] = Math.max(Number(st.meilleurTemps[etat.mode]) || 0, Math.floor(etat.temps));
            st.meilleurScore[etat.mode] = Math.max(Number(st.meilleurScore[etat.mode]) || 0, etat.gagnes);
        }
        if (etat.variante === 'duo') st.duoTenu = Math.max(Number(st.duoTenu) || 0, Math.floor(etat.temps));
        if (typeof Missions !== 'undefined') Missions.seconde();
        verifier();
        if (++secondes % 10 === 0) Sauvegarde.sauver();   // les compteurs ne sont pas perdus en cas de fermeture
    }

    function fin_partie() {
        if (etat.triche) return;
        const st = SV().stats;
        st.parties++;
        for (const perso of ont_joue()) if (!st.persosJoues.includes(perso)) st.persosJoues.push(perso);
        if (typeof Missions !== 'undefined') Missions.fin_partie();
        seconde();
        Sauvegarde.sauver();
    }

    // Compteur générique de la sauvegarde (esquives, sprints stoppés…)
    function compter(stat, combien = 1) {
        if (etat.triche) return;
        SV().stats[stat] = (Number(SV().stats[stat]) || 0) + combien;
        verifier();
    }

    // Après la roulette : les succès des caisses (les compteurs, eux, sont déjà à jour : Loot.ouvrir)
    function apres_caisse() {
        verifier();
    }

    /* ---------- Titre ---------- */
    // Le titre porté est gardé par identifiant de succès (il ne dépend pas de la langue).
    // Ancienne sauvegarde : le titre était gardé en texte français, on retrouve son succès.
    {
        const ancien = SUCCES.find(x => x.id !== SV().titre && x._fr && x._fr.titre === SV().titre);
        if (SV().titre && !SUCCES.some(x => x.id === SV().titre)) SV().titre = ancien ? ancien.id : '';
    }
    function titre_actuel() {
        const s = SUCCES.find(x => x.id === SV().titre && SV().succes.includes(x.id));
        return s ? s.titre : '';
    }

    function maj_titre() {
        const t = titre_actuel();
        $('titre-joueur').textContent = t ? T('« {titre} »', { titre: t }) : '';
    }

    /* ---------- Écran des succès ---------- */
    function remplir() {
        const debloques = SV().succes, [a, b] = avancee();
        $('succes-compte').textContent = T('{a} / {b} succès · clique sur un succès débloqué pour porter son titre', { a, b });
        $('succes-liste').replaceChildren(...visibles().map(s => {
            const ok = debloques.includes(s.id);
            const ligne = document.createElement('button');
            ligne.className = 'succes-ligne' + (ok ? ' ok' : '') + (ok && SV().titre === s.id ? ' porte' : '');
            ligne.disabled = !ok;

            const icone = document.createElement('span');
            icone.className = 'succes-icone';
            icone.textContent = ok ? '🏆' : '🔒';

            const texte = document.createElement('span');
            texte.className = 'succes-texte';
            const nom = document.createElement('strong');
            nom.textContent = s.nom;
            const desc = document.createElement('small');
            const v = Math.min(s.valeur(), s.objectif);
            desc.textContent = `${s.desc} · ${ok ? T('fait') : `${v}${s.unite || ''} / ${s.objectif}${s.unite || ''}`}${gain(s)} · ${T('titre « {titre} »', { titre: s.titre })}`;
            // Succès secret pas encore trouvé : on ne dévoile rien
            if (s.secret && !ok) { nom.textContent = '???'; desc.textContent = T('Succès secret. Certains disent qu\'on le trouve en désobéissant.'); }
            const commentaire = document.createElement('em');
            commentaire.className = 'succes-commentaire';
            commentaire.textContent = s.secret && !ok ? '' : s.commentaire;
            texte.append(nom, desc);
            if (commentaire.textContent) texte.append(commentaire);

            ligne.append(icone, texte);
            ligne.addEventListener('click', () => {
                SV().titre = SV().titre === s.id ? '' : s.id;   // re-cliquer retire le titre
                Sauvegarde.sauver();
                maj_titre();
                remplir();
            });
            return ligne;
        }));
    }

    $('btn-succes').addEventListener('click', () => { remplir(); $('succes-overlay').classList.remove('hidden'); });
    $('btn-close-succes').addEventListener('click', () => $('succes-overlay').classList.add('hidden'));

    maj_titre();
    verifier();   // succès déjà mérités avec une ancienne sauvegarde (caisses, skins…)

    return { zombie_tue, seconde, fin_partie, apres_caisse, notifier, verifier, compter, avancee };
})();
