/* =========================================================================
   L'HISTOIRE DE LA CAMPAGNE (les données ; le moteur est dans campagne.js)
   Rangée par chapitre : campagne/chapitreN/, avec
   - chapitre.js : le titre du chapitre et son épilogue ;
   - cNmK.js : une mission (son but, ses apparitions, ce qui s'y dit) et la
     scène de son intro ; dans l'ordre de l'histoire (index.html) ;
   - les règles propres à une sorte de mission (camion.js, boxe.js, orage.js,
     centrale.js…) : chacune s'inscrit dans REGLES_MISSION, sous le nom du champ
     de la mission qui la demande (m.camion → REGLES_MISSION.camion) ; le moteur
     (campagne.js) l'appelle pendant la partie (ce qu'elle peut faire : campagne.js) ;
   - scenes.js : les scènes qui ne se passent pas au camp (LIEUX_SCENE[lieu]).
   - CHAPITRES : les chapitres et leur titre.
   - MISSIONS_CAMPAGNE : chaque mission, dans l'ordre (une mission se débloque
     avec la précédente).
   - SCENES_CAMPAGNE : l'intro de chaque mission (décor de la scène et
     répliques). Les personnages ne parlent que de l'histoire, jamais du jeu.
   - EPILOGUES : la fin d'un chapitre, après le débriefing de sa dernière mission.
   Chaque avancée de l'histoire a une raison (pourquoi ils se battent, pourquoi
   ils se retrouvent là) : pas de coïncidence gratuite.
   Pour ajouter une mission : son fichier dans le dossier de son chapitre
   (déclaré dans index.html, après celles d'avant), et ses textes dans
   traductions.js.
   ========================================================================= */
const CHAPITRES = [];
const MISSIONS_CAMPAGNE = [];
const SCENES_CAMPAGNE = {};
const EPILOGUES = {};
const REGLES_MISSION = {};
const LIEUX_SCENE = {};

/* Les champs d'une mission :
   - perso : qui on joue (persos : au choix) ; objectif / boss : le but (campagne.js) ; camion, chantier,
     boxe, charges, centrale… : une sorte de mission, avec sa règle (REGLES_MISSION) ;
     boss.type : le boss imposé (sinon le Mastodonte), boss.bandeau : ce qui s'affiche à son arrivée.
   - apparition : intervalle entre deux zombies (de « depart » à « min » secondes,
     il raccourcit de « acceleration » par seconde), « groupe » : chance qu'un
     second arrive en même temps, « max » : zombies à l'écran au plus ; la part de
     chaque espèce (« tank », « joggeur », « infirmier », « pondeuse », « emeute », « pourri »),
     « panique » : ils courent plus vite.
   - nuit (+ neons) : dans le noir, à la lampe ; miroir : à l'ouest, l'écran inversé ;
     decor : 'ville', 'metro', 'arene', 'pont', 'lotissement', 'bouchon', 'casse', 'mine', 'prefecture', 'entrepot' ou 'gala' (sinon le désert).
   - monteCharge : tenir jusqu'à ce que le monte-charge soit rechargé, collé à la réserve (monte_charge.js).
   - disjoncteurs : réarmer les armoires du poste électrique, étape par étape, la nuit (disjoncteurs.js).
   - tapis : récupérer les caisses marquées qui arrivent par les tapis roulants de l'entrepôt (tapis.js).
   - orage : l'averse et les éclaircies se relaient (orage.js), les explosions rapetissent sous la pluie.
   - murets : les murets de pierre du lotissement (murets.js), qui arrêtent les explosions.
   - voitures : les voitures abandonnées de la nationale (voitures.js), dont l'alarme attire les monstres.
   - debut : ce qui est dit au début, pendant : à une part de l'objectif,
     debrief / echec : à la fin (debriefQui : qui parle, sinon le Sergent),
     echecBouton, texteFin : le texte de l'écran de fin (hors du camp ; texteFin.panne : un échec
     d'une autre sorte, que la règle annonce avec M.terminer(false, 'panne')).
   - sortie : les répliques de la scène de fin, dans le décor de l'intro (ou decorOutro) ;
     retour : celles du retour au camp, joué ensuite (sa scène : SCENES_CAMPAGNE[id + 'retour']).
   - brutus, tirAmi : l'arrivée de Brutus et la fin secrète (« La Débandade »). */
/* Intros des missions : le décor de la scène et les répliques.
   qui : un orateur de tutoriel.js (ORATEURS) ; action : un effet dans la scène (coup, sirene, tonnerre,
   pluie, lassie, etincelle, boum, fissure, chute, branche, regard, reveil, lumieres, ramasse, ondes, mur, registre, appel : la scène note quand il a eu lieu dans scene[action]).
   Au camp : sergent, soldat, brutus, mira, lassie (depuis : elle arrive à pied), chercheur, jeep, nuit, lanterne…
   lieu : une scène loin du camp (LIEUX_SCENE), decorOutro : le décor de la sortie. */
/* Épilogues : joués après le débriefing de la dernière mission d'un chapitre,
   la première fois qu'on le termine. Ils annoncent la suite sans rien en dire. */
