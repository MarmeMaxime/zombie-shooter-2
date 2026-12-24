# Les fonctions du jeu

> Fichier écrit par `node outils/lister_fonctions.js` : ne pas le modifier à la main, relancer le script.
> Pour chaque fichier (dans l'ordre où la page les charge), ce qu'il rend visible aux autres scripts.
> L'explication est le commentaire écrit au-dessus de la fonction dans le code.

## moteur

### [commun.js](fichierJs/moteur/commun.js)

- **$** ([l. 6](fichierJs/moteur/commun.js#L6)) : Un élément de la page par son id
- **el** ([l. 9](fichierJs/moteur/commun.js#L9)) : Un nouvel élément : el('div', 'classe', 'du texte', unAutreElement…) ;
- **relancer** ([l. 17](fichierJs/moteur/commun.js#L17)) : Rejoue une animation CSS déjà jouée : on retire sa classe, le navigateur s'en aperçoit, on la remet
- **nombre** ([l. 24](fichierJs/moteur/commun.js#L24)) : Un nombre écrit à la façon de la langue choisie (1 000 en français, 1,000 en anglais)

## donnees

### [config.js](fichierJs/donnees/config.js)

- **CONFIG** ([l. 6](fichierJs/donnees/config.js#L6)) : RÉGLAGES DU JEU Toutes les vitesses sont en pixels PAR SECONDE et les durées en SECONDES :

### [sauvegarde.js](fichierJs/donnees/sauvegarde.js)

- **Sauvegarde** ([l. 17](fichierJs/donnees/sauvegarde.js#L17)) — module : SAUVEGARDE - Trois emplacements, une partie chacun, dans le stockage du navigateur ;
  - **Sauvegarde.donnees** ([l. 167](fichierJs/donnees/sauvegarde.js#L167))
  - **Sauvegarde.sauver** ([l. 188](fichierJs/donnees/sauvegarde.js#L188))
  - **Sauvegarde.point_de_restauration** ([l. 211](fichierJs/donnees/sauvegarde.js#L211)) : raison : le texte en français (traduit à l'affichage, menu.js), params :
  - **Sauvegarde.historique** ([l. 199](fichierJs/donnees/sauvegarde.js#L199))
  - **Sauvegarde.restaurer** ([l. 258](fichierJs/donnees/sauvegarde.js#L258))
  - **Sauvegarde.EMPLACEMENTS** ([l. 21](fichierJs/donnees/sauvegarde.js#L21)) : La première partie garde les clés de toujours
  - **Sauvegarde.emplacement** ([l. 163](fichierJs/donnees/sauvegarde.js#L163)) : Le même jusqu'à ce que la page se recharge
  - **Sauvegarde.contenu** ([l. 219](fichierJs/donnees/sauvegarde.js#L219)) : Ce que contient celui-ci : ses données, {} si elles sont illisibles, ou null s'il est libre
  - **Sauvegarde.aller** ([l. 234](fichierJs/donnees/sauvegarde.js#L234)) : Passe à une autre partie, neuve si l'emplacement est libre :
  - **Sauvegarde.vider** ([l. 245](fichierJs/donnees/sauvegarde.js#L245)) : Libère un emplacement où l'on n'est pas ;
  - **Sauvegarde.garder_avant_triches** ([l. 269](fichierJs/donnees/sauvegarde.js#L269)) : La vraie progression est mise de côté à la première triche, hors de l'historique (qui finirait par l'effacer).
  - **Sauvegarde.annuler_triches** ([l. 275](fichierJs/donnees/sauvegarde.js#L275))
  - **Sauvegarde.telecharger** ([l. 287](fichierJs/donnees/sauvegarde.js#L287))
  - **Sauvegarde.analyser** ([l. 301](fichierJs/donnees/sauvegarde.js#L301)) : Renvoie { ok, message, retouche } ; n'applique rien si le fichier est invalide
  - **Sauvegarde.importer** ([l. 311](fichierJs/donnees/sauvegarde.js#L311))

### [traductions.js](fichierJs/donnees/traductions.js)

- **TRADUCTIONS** ([l. 7](fichierJs/donnees/traductions.js#L7)) : TRADUCTIONS : texte français -> [anglais, espagnol] La clé est le texte français tel qu'il apparaît dans le jeu ;

### [i18n.js](fichierJs/donnees/i18n.js)

- **LANGUES** ([l. 14](fichierJs/donnees/i18n.js#L14)) : LANGUES : français (langue d'origine du jeu), anglais, espagnol, zombie et renard.
- **Langue** ([l. 33](fichierJs/donnees/i18n.js#L33)) — module
  - **Langue.code** ([l. 37](fichierJs/donnees/i18n.js#L37))
  - **Langue.connue** ([l. 36](fichierJs/donnees/i18n.js#L36)) : Une langue liée à un perso ne se parle qu'une fois ce perso débloqué
  - **Langue.T** ([l. 61](fichierJs/donnees/i18n.js#L61))
  - **Langue.traduire_objets** ([l. 68](fichierJs/donnees/i18n.js#L68)) : Traduit les champs texte d'objets de données (noms, descriptions…) ;
  - **Langue.traduire_page** ([l. 79](fichierJs/donnees/i18n.js#L79)) : Texte de la page : nœuds texte et attributs title / aria-label
  - **Langue.choisir** ([l. 97](fichierJs/donnees/i18n.js#L97))
  - **Langue.en_attente** ([l. 103](fichierJs/donnees/i18n.js#L103)) : La langue choisie n'est pas encore celle de l'écran (on était en partie)
  - **Langue.appliquer** ([l. 106](fichierJs/donnees/i18n.js#L106)) : Passe à la langue choisie : la page se recharge (tout le texte est recalculé), puis on appuie sur ce bouton du menu pour retrouver son écran.
  - **Langue.locale**
- **T** ([l. 116](fichierJs/donnees/i18n.js#L116))

## moteur

### [audio.js](fichierJs/moteur/audio.js)

- **Son** ([l. 11](fichierJs/moteur/audio.js#L11)) — module : GESTION DU SON Un seul lecteur MP3 (la playlist hardcore) ;
  - **Son.jouerAmbiance** ([l. 181](fichierJs/moteur/audio.js#L181))
  - **Son.ambiance** ([l. 41](fichierJs/moteur/audio.js#L41)) : 'menu' | 'normal' | 'entrainement' | 'hardcore' | null
  - **Son.setVolume** ([l. 753](fichierJs/moteur/audio.js#L753)) : Réglage d'un volume ('musique' ou 'effets', de 0 à 1), gardé dans la sauvegarde
  - **Son.vibrer** ([l. 1879](fichierJs/moteur/audio.js#L1879)) : Vibrations de la manette. force de 0 à 1, duree en millisecondes.
  - **Son.setVibrations** ([l. 1888](fichierJs/moteur/audio.js#L1888))
  - **Son.vibrations** ([l. 1968](fichierJs/moteur/audio.js#L1968))
  - **Son.volume** ([l. 1969](fichierJs/moteur/audio.js#L1969))
  - **Son.sortieMusique** ([l. 1970](fichierJs/moteur/audio.js#L1970))
  - **Son.effet** ([l. 1972](fichierJs/moteur/audio.js#L1972)) : le MP3, sinon le son synthétisé (vitesse :
  - **Son.extrait**
  - **Son.jingle**
  - **Son.fichier** ([l. 324](fichierJs/moteur/audio.js#L324)) : Joue le MP3 d'un bruitage ; false s'il n'est pas là (on joue alors sa version synthétisée)
  - **Son.couper_effet**
  - **Son.retenir** ([l. 158](fichierJs/moteur/audio.js#L158)) : À redemander tant que le silence doit durer
  - **Son.reprendre_a** ([l. 159](fichierJs/moteur/audio.js#L159))
  - **Son.FICHIERS** ([l. 277](fichierJs/moteur/audio.js#L277)) : Le nom de l'effet (Son.effet('pompe')) → son fichier.
  - **Son.chanter** ([l. 1896](fichierJs/moteur/audio.js#L1896))
  - **Son.arreterMusique** ([l. 204](fichierJs/moteur/audio.js#L204))
  - **Son.setActif** ([l. 217](fichierJs/moteur/audio.js#L217))
  - **Son.suspendreMusique** ([l. 230](fichierJs/moteur/audio.js#L230))
  - **Son.reprendreMusique** ([l. 231](fichierJs/moteur/audio.js#L231))
  - **Son.longueurMusique** ([l. 1988](fichierJs/moteur/audio.js#L1988))
  - **Son.musiqueCaisse** ([l. 98](fichierJs/moteur/audio.js#L98)) : Les musiques des caisses (lootbox.js) en MP3 :
  - **Son.arreterMusiqueCaisse** ([l. 1990](fichierJs/moteur/audio.js#L1990))
  - **Son.estActif** ([l. 1991](fichierJs/moteur/audio.js#L1991))
  - **Son.contexte** ([l. 374](fichierJs/moteur/audio.js#L374))
  - **Son.ton** ([l. 419](fichierJs/moteur/audio.js#L419)) : Une note : fréquence f1 (ou glissando de f1 à f2), départ et durée en secondes.
  - **Son.bruit** ([l. 399](fichierJs/moteur/audio.js#L399)) : Souffle filtré : coup de feu, explosion, pas lourd…
  - **Son.moteur** ([l. 659](fichierJs/moteur/audio.js#L659)) : Moteur (camion, jeep) : un ronronnement en fond, bien sous la musique.
  - **Son.pluie** ([l. 701](fichierJs/moteur/audio.js#L701)) : Pluie (« Averse ») : du bruit blanc en boucle, filtré comme un crépitement.
  - **Son.pauseBoucles** ([l. 373](fichierJs/moteur/audio.js#L373))
  - **Son.alarme** ([l. 726](fichierJs/moteur/audio.js#L726)) : Alarme de voiture (« Bouchon ») : la sirène à deux tons qui monte et descend, en boucle, jusqu'à ce qu'on l'arrête.
  - **Son.bouton** ([l. 1999](fichierJs/moteur/audio.js#L1999))

## interface

### [options.js](fichierJs/interface/options.js)

- **TOUCHES_DEFAUT** ([l. 15](fichierJs/interface/options.js#L15)) : OPTIONS : son, touches du clavier, langue (bouton ⚙️) - Touches :
- **ACTIONS_TOUCHES** ([l. 24](fichierJs/interface/options.js#L24))
- **ACTIONS_DUO** ([l. 26](fichierJs/interface/options.js#L26)) : Celles du mode à deux et de la boxe finissent par le numéro du joueur :
- **ACTIONS_BOXE** ([l. 27](fichierJs/interface/options.js#L27))
- **BOXE_J1** ([l. 28](fichierJs/interface/options.js#L28))
- **est_clic** ([l. 30](fichierJs/interface/options.js#L30))
- **jeu_de_touches** ([l. 33](fichierJs/interface/options.js#L33)) : Un jeu de touches : une touche n'y fait jamais deux choses.
- **SUR_MAC** ([l. 80](fichierJs/interface/options.js#L80)) : Le bouton de souris d'un évènement : 'Souris0' (gauche), 'Souris1' (molette), 'Souris2' (droit).
- **ctrlClic** ([l. 81](fichierJs/interface/options.js#L81))
- **code_souris** ([l. 82](fichierJs/interface/options.js#L82))
- **Touches** ([l. 87](fichierJs/interface/options.js#L87)) — module
  - **Touches.jeu** ([l. 89](fichierJs/interface/options.js#L89))
  - **Touches.nom** ([l. 92](fichierJs/interface/options.js#L92))
  - **Touches.maj_affichages** ([l. 111](fichierJs/interface/options.js#L111)) : Partout où une touche est écrite : HUD, tutoriel, bouton du pouvoir
- **TOUCHES** ([l. 134](fichierJs/interface/options.js#L134)) — module
  - **TOUCHES.jeu** ([l. 137](fichierJs/interface/options.js#L137))
  - **TOUCHES.duo** ([l. 138](fichierJs/interface/options.js#L138))
  - **TOUCHES.boxe** ([l. 209](fichierJs/interface/options.js#L209)) : La boxe s'ouvre dans la campagne : avant, ses touches n'apparaissent pas
  - **TOUCHES.boxe2** ([l. 143](fichierJs/interface/options.js#L143))
- **effets_reduits** ([l. 150](fichierJs/interface/options.js#L150)) : Réduits, l'écran bouge et s'illumine cinq fois moins.
- **doux** ([l. 151](fichierJs/interface/options.js#L151)) : une secousse, ou l'opacité d'un flash
- **Options** ([l. 154](fichierJs/interface/options.js#L154)) — module
  - **Options.ouvrir** ([l. 201](fichierJs/interface/options.js#L201)) : famille : la liste de touches à montrer tout de suite (les écrans du mode à deux et de la boxe)
  - **Options.remplir_touches** ([l. 170](fichierJs/interface/options.js#L170))

## sprites

### [images_lisibles.js](fichierJs/sprites/images_lisibles.js)

- **IMAGES_LISIBLES** ([l. 7](fichierJs/sprites/images_lisibles.js#L7)) : IMAGES LISIBLES (écrit par outils/images_lisibles.js, ne pas modifier à la main) Les images dont le jeu lit les pixels (le Prototype du labo, la Renarde céleste, le brassard de l'Infirmier), en base64 :

### [images.js](fichierJs/sprites/images.js)

- **src_lisible** ([l. 11](fichierJs/sprites/images.js#L11)) : Quelques images dont on lit les pixels sont écrites dans un script (images_lisibles.js)
- **image** ([l. 16](fichierJs/sprites/images.js#L16))
- **images** ([l. 22](fichierJs/sprites/images.js#L22))
- **image_prete** ([l. 24](fichierJs/sprites/images.js#L24))
- **PIXELS** ([l. 28](fichierJs/sprites/images.js#L28)) : Les pixels d'une image, lus une seule fois :
- **pixels_image** ([l. 29](fichierJs/sprites/images.js#L29))
- **DERIVEES** ([l. 50](fichierJs/sprites/images.js#L50)) : Une image tirée d'une autre pixel par pixel, préparée une fois par étape :
- **image_derivee** ([l. 51](fichierJs/sprites/images.js#L51))
- **CACHE_FILTRES** ([l. 78](fichierJs/sprites/images.js#L78)) : Une image passée par un filtre (ctx.filter :
- **image_filtree** ([l. 79](fichierJs/sprites/images.js#L79))

### [creatures_sprites.js](fichierJs/sprites/creatures_sprites.js)

- **SPRITES_BOSS** ([l. 13](fichierJs/sprites/creatures_sprites.js#L13)) : SPRITES DES CRÉATURES (PNG dans assets/monstres/, générateurs dans outils/sprites/).
- **SPRITES_JOGGEUR** ([l. 14](fichierJs/sprites/creatures_sprites.js#L14))
- **SPRITES_EMEUTE** ([l. 19](fichierJs/sprites/creatures_sprites.js#L19))
- **SPRITES_PONDEUSE** ([l. 20](fichierJs/sprites/creatures_sprites.js#L20))
- **SPRITES_INFIRMIER** ([l. 21](fichierJs/sprites/creatures_sprites.js#L21))
- **SPRITES_BOXEUR** ([l. 22](fichierJs/sprites/creatures_sprites.js#L22))
- **SPRITES_FOSSOYEUR** ([l. 23](fichierJs/sprites/creatures_sprites.js#L23))
- **SPRITES_POURRI** ([l. 29](fichierJs/sprites/creatures_sprites.js#L29)) : Tirés des sprites du Zombie et du Tank d'origine (outils/sprites/zombies_derives.js)
- **SPRITES_PROMENEUR** ([l. 31](fichierJs/sprites/creatures_sprites.js#L31)) : main / collier : où accrocher la laisse, image par image (pixels du sprite ;
- **SPRITES_MINEUR** ([l. 38](fichierJs/sprites/creatures_sprites.js#L38)) : lampe : sa lampe frontale, oeil : son œil, image par image (pixels du sprite ;
- **SPRITES_DANSEUR** ([l. 45](fichierJs/sprites/creatures_sprites.js#L45)) : Le Danseur (tiré du Zombie : zombies_derives.js), tourné vers la droite ;
- **SPRITES_EMEUTIER** ([l. 50](fichierJs/sprites/creatures_sprites.js#L50)) : L'Émeutier (tiré du Zombie : zombies_derives.js)
- **SPRITES_CHANTEUSE** ([l. 52](fichierJs/sprites/creatures_sprites.js#L52)) : bouche : où naissent les notes de musique, pour chaque image du chant (pixels du sprite)
- **SPRITES_FERRAILLEUR** ([l. 56](fichierJs/sprites/creatures_sprites.js#L56)) : Le Ferrailleur : corps nu (marche, creuse) ;
- **SPRITES_CANDIDAT** ([l. 64](fichierJs/sprites/creatures_sprites.js#L64)) : Le Candidat (outils/sprites/candidat_sprite.js)
- **SPRITES_ATTACHE** ([l. 71](fichierJs/sprites/creatures_sprites.js#L71))

## decors

### [outils_decor.js](fichierJs/decors/outils_decor.js)

- **hasard** ([l. 9](fichierJs/decors/outils_decor.js#L9)) : OUTILS DES DÉCORS : ce que partagent tous les décors dessinés en code.
- **toile_decor** ([l. 14](fichierJs/decors/outils_decor.js#L14))
- **decor_en_cache** ([l. 32](fichierJs/decors/outils_decor.js#L32)) : Par défaut, la taille du monde ; on garde les dernières tailles demandées

### [entrainement_decor.js](fichierJs/decors/entrainement_decor.js)

- **decor_entrainement** ([l. 9](fichierJs/decors/entrainement_decor.js#L9)) — module : DÉCOR DU CAMP D'ENTRAÎNEMENT (remplace la photo du désert pendant le tutoriel) Pixel art dessiné à l'échelle du monde (1 pixel du décor = 1 unité, comme les sprites), vu de dessus comme la photo :

### [combat_decor.js](fichierJs/decors/combat_decor.js)

- **decor_combat** ([l. 13](fichierJs/decors/combat_decor.js#L13)) — module : DÉCOR DE LA ZONE DE COMBAT (désert et voies ferrées, en pixel art) Dessiné à l'échelle du monde (1 pixel du décor = 1 unité, comme les sprites), vu de dessus :

## sprites

### [campagne_sprites.js](fichierJs/sprites/campagne_sprites.js)

- **paire** ([l. 17](fichierJs/sprites/campagne_sprites.js#L17)) : SPRITES DE LA CAMPAGNE (PNG dans assets/campagne/, générateurs dans outils/sprites/).
- **SPRITES_SERGENT** ([l. 19](fichierJs/sprites/campagne_sprites.js#L19))
- **SPRITES_INSTRUCTEUR** ([l. 20](fichierJs/sprites/campagne_sprites.js#L20))
- **PORTE_LABO** ([l. 21](fichierJs/sprites/campagne_sprites.js#L21))
- **SPRITES_RADIO** ([l. 26](fichierJs/sprites/campagne_sprites.js#L26))
- **SPRITES_ALBERT** ([l. 27](fichierJs/sprites/campagne_sprites.js#L27))
- **MIRA_BOMBE** ([l. 29](fichierJs/sprites/campagne_sprites.js#L29)) : Mira assise : une série par tenue dédiée (générée depuis son sprite debout, outils/sprites/mira_assise_sprite.js)
- **sprites_mira_assise** ([l. 30](fichierJs/sprites/campagne_sprites.js#L30)) — module
- **SPRITES_COMMANDANT** ([l. 39](fichierJs/sprites/campagne_sprites.js#L39))
- **SPRITES_ODETTE** ([l. 40](fichierJs/sprites/campagne_sprites.js#L40))
- **OBJETS_CAMP** ([l. 41](fichierJs/sprites/campagne_sprites.js#L41))

## decors

### [camp_decor.js](fichierJs/decors/camp_decor.js)

- **CAMP** ([l. 12](fichierJs/decors/camp_decor.js#L12)) : LE CAMP (derrière le soldat, à gauche de l'écran) Dessiné par-dessus le désert de combat_decor.js, dans le même pixel art :
- **AMPOULES_CAMP** ([l. 25](fichierJs/decors/camp_decor.js#L25)) : Les ampoules des guirlandes (aussi des lumières dans les scènes de nuit :
- **ampoules_camp** ([l. 29](fichierJs/decors/camp_decor.js#L29))
- **decor_camp** ([l. 31](fichierJs/decors/camp_decor.js#L31)) — module
- **dessiner_feu** ([l. 174](fichierJs/decors/camp_decor.js#L174)) : Flammes du feu de camp (t en secondes) : quelques langues de feu qui dansent, et des braises
- **nuit** ([l. 196](fichierJs/decors/camp_decor.js#L196)) — module : La nuit : un voile sombre sur le monde, percé par des lumières.
- **dessiner_sergent** ([l. 233](fichierJs/decors/camp_decor.js#L233)) : Le Sergent au camp (menu et intros de la campagne) :

### [ville_decor.js](fichierJs/decors/ville_decor.js)

- **decor_ville** ([l. 12](fichierJs/decors/ville_decor.js#L12)) — module : DÉCOR DE LA VILLE (chapitre 2, l'histoire de Brutus), vu de dessus comme la zone de combat :

### [metro_decor.js](fichierJs/decors/metro_decor.js)

- **decor_metro** ([l. 11](fichierJs/decors/metro_decor.js#L11)) — module : DÉCOR DU MÉTRO (chapitre 2, « Terminus » :

### [arene_decor.js](fichierJs/decors/arene_decor.js)

- **decor_arene** ([l. 10](fichierJs/decors/arene_decor.js#L10)) — module : DÉCOR DE L'ARÈNE (chapitre 2, « Le Ring ») :

### [pont_decor.js](fichierJs/decors/pont_decor.js)

- **PONT** ([l. 14](fichierJs/decors/pont_decor.js#L14)) : DÉCOR DU PONT (chapitre 3, « Mèche courte »), vu de dessus comme la zone de combat.
- **decor_pont** ([l. 22](fichierJs/decors/pont_decor.js#L22)) — module

### [lotissement_decor.js](fichierJs/decors/lotissement_decor.js)

- **LOTISSEMENT** ([l. 13](fichierJs/decors/lotissement_decor.js#L13)) : DÉCOR DU LOTISSEMENT (chapitre 3, mission 3), vu de dessus comme la zone de combat, au coucher du soleil (il se couche à l'ouest, à gauche :
- **decor_lotissement** ([l. 19](fichierJs/decors/lotissement_decor.js#L19)) — module

### [bouchon_decor.js](fichierJs/decors/bouchon_decor.js)

- **decor_bouchon** ([l. 13](fichierJs/decors/bouchon_decor.js#L13)) — module : DÉCOR DE LA NATIONALE (chapitre 3, mission 4 :

### [casse_decor.js](fichierJs/decors/casse_decor.js)

- **decor_casse** ([l. 10](fichierJs/decors/casse_decor.js#L10)) — module : DÉCOR DE LA CASSE (chapitre 3, mission 5), vu de dessus comme la zone de combat :

### [caserne_decor.js](fichierJs/decors/caserne_decor.js)

- **CASERNE** ([l. 13](fichierJs/decors/caserne_decor.js#L13)) : LA CASERNE DU GÉNIE (chapitre 3 : l'intro de Mira), vue comme le camp dans les scènes :
- **decor_caserne** ([l. 19](fichierJs/decors/caserne_decor.js#L19)) — module
- **dessiner_bureau** ([l. 122](fichierJs/decors/caserne_decor.js#L122)) : Le bureau du Commandant (devant lui) : plateau en bois verni, dossiers, tasse, lampe, et la radio de campagne
- **dessiner_bombe** ([l. 151](fichierJs/decors/caserne_decor.js#L151)) : La bombe de Mira, Ginette : ronde, noire et lustrée, mèche, et un ruban rose (c'est sa préférée)

### [centrale_decor.js](fichierJs/decors/centrale_decor.js)

- **ROUTE_LIGNE** ([l. 16](fichierJs/decors/centrale_decor.js#L16)) : DÉCORS DE LA CENTRALE (chapitre 4, mission 1), vus de dessus comme la zone de combat, en fin d'après-midi.
- **CENTRALE** ([l. 17](fichierJs/decors/centrale_decor.js#L17))
- **decor_ligne** ([l. 24](fichierJs/decors/centrale_decor.js#L24)) — module
- **decor_centrale** ([l. 109](fichierJs/decors/centrale_decor.js#L109)) — module
- **animer_centrale** ([l. 192](fichierJs/decors/centrale_decor.js#L192)) : Les fumées des tours et les lampes du portail (animées), sur l'entrée de la centrale posée en x

### [mine_decor.js](fichierJs/decors/mine_decor.js)

- **MINE** ([l. 21](fichierJs/decors/mine_decor.js#L21)) : DÉCOR DE LA MINE (chapitre 4, mission 2 :
- **decor_mine** ([l. 28](fichierJs/decors/mine_decor.js#L28)) — module

### [prefecture_decor.js](fichierJs/decors/prefecture_decor.js)

- **PREFECTURE** ([l. 18](fichierJs/decors/prefecture_decor.js#L18)) : DÉCOR DE LA PLACE DE LA PRÉFECTURE (chapitre 4, mission 3 :
- **decor_prefecture** ([l. 26](fichierJs/decors/prefecture_decor.js#L26)) — module
- **allumer_reverbere** ([l. 246](fichierJs/decors/prefecture_decor.js#L246)) : Un réverbère rallumé : ses deux globes brillants, et un peu de jaune sur les pavés (le jeu et les scènes)
- **ondes_megaphone** ([l. 257](fichierJs/decors/prefecture_decor.js#L257)) : Les ondes qui sortent du mégaphone (le jeu et la scène de fin)
- **SPRITES_MEGAPHONE** ([l. 269](fichierJs/decors/prefecture_decor.js#L269)) : Le portrait du mégaphone (la boîte de dialogue :

### [entrepot_decor.js](fichierJs/decors/entrepot_decor.js)

- **ENTREPOT** ([l. 17](fichierJs/decors/entrepot_decor.js#L17)) : DÉCOR DE L'ENTREPÔT (chapitre 4, mission 4 :
- **LETTRES_PIXELS** ([l. 25](fichierJs/decors/entrepot_decor.js#L25)) : Une petite écriture en pixels (3 × 5) pour les panneaux (et pour le slogan du Candidat :
- **ecrire_pixels** ([l. 31](fichierJs/decors/entrepot_decor.js#L31)) : « p » : la taille d'un pixel ; rect(x, y, largeur, hauteur, couleur) le pose
- **decor_entrepot** ([l. 38](fichierJs/decors/entrepot_decor.js#L38)) — module
- **SPRITE_CAISSE** ([l. 227](fichierJs/decors/entrepot_decor.js#L227)) — module : Une caisse marquée : bois clair, coins en métal, le signe au pochoir, l'étiquette « fragile »
- **dessiner_tapis** ([l. 244](fichierJs/decors/entrepot_decor.js#L244)) : La bande d'un tapis, qui défile (defile :
- **dessiner_brutus_coince** ([l. 270](fichierJs/decors/entrepot_decor.js#L270)) : Brutus, coincé dans la porte du personnel :
- **dessiner_mur_brutus** ([l. 281](fichierJs/decors/entrepot_decor.js#L281)) : Le pan de mur où Brutus cogne : des fissures, puis un trou (ouverture :
- **dessiner_pile** ([l. 307](fichierJs/decors/entrepot_decor.js#L307)) : Les caisses récupérées, empilées contre le bureau
- **dessiner_serrure** ([l. 312](fichierJs/decors/entrepot_decor.js#L312)) : La serrure du bureau : un voyant rouge, puis une colonne de voyants verts qui monte (part :

### [gala_decor.js](fichierJs/decors/gala_decor.js)

- **GALA** ([l. 16](fichierJs/decors/gala_decor.js#L16)) : DÉCOR DE LA SALLE DES FÊTES (chapitre 4, mission 5 :
- **affiche_candidat** ([l. 25](fichierJs/decors/gala_decor.js#L25)) : Son affiche de campagne : la mèche, la mâchoire, le sourire (16 × 22, agrandie « p » fois)
- **decor_gala** ([l. 35](fichierJs/decors/gala_decor.js#L35)) — module
- **dessiner_neon_gala** ([l. 230](fichierJs/decors/gala_decor.js#L230)) : Le slogan allumé : deux tons et un halo ;

## sprites

### [boxe_sprites.js](fichierJs/sprites/boxe_sprites.js)

- **BOXE_TOILE** ([l. 16](fichierJs/sprites/boxe_sprites.js#L16)) : SPRITES DU COMBAT DE BOXE (« Le Ring ») :
- **GORILLE_TOILE** ([l. 17](fichierJs/sprites/boxe_sprites.js#L17))
- **SPRITES_BOXE** ([l. 19](fichierJs/sprites/boxe_sprites.js#L19)) — module
  - **SPRITES_BOXE.boxeur** ([l. 42](fichierJs/sprites/boxe_sprites.js#L42))
  - **SPRITES_BOXE.toile** ([l. 39](fichierJs/sprites/boxe_sprites.js#L39))
  - **SPRITES_BOXE.gorille** ([l. 51](fichierJs/sprites/boxe_sprites.js#L51))
  - **SPRITES_BOXE.foule** ([l. 57](fichierJs/sprites/boxe_sprites.js#L57))

## moteur

### [deplacement_joueur.js](fichierJs/moteur/deplacement_joueur.js)

- **chargerImage** ([l. 4](fichierJs/moteur/deplacement_joueur.js#L4)) : JOUEUR : sprites, état, déplacement et animation
- **charger_sprites** ([l. 11](fichierJs/moteur/deplacement_joueur.js#L11)) : Images d'un perso ou d'une tenue : un dossier avec arret.png, tir.png, marche1..8.png
- **SPRITES_PERSO** ([l. 19](fichierJs/moteur/deplacement_joueur.js#L19))
- **nouveau_joueur** ([l. 22](fichierJs/moteur/deplacement_joueur.js#L22))
- **joueur** ([l. 58](fichierJs/moteur/deplacement_joueur.js#L58)) : Ceux qui jouent : un seul, sauf à deux (duo.js).
- **joueurs** ([l. 59](fichierJs/moteur/deplacement_joueur.js#L59))
- **incarner** ([l. 60](fichierJs/moteur/deplacement_joueur.js#L60))
- **avec_joueur** ([l. 61](fichierJs/moteur/deplacement_joueur.js#L61))
- **chacun** ([l. 67](fichierJs/moteur/deplacement_joueur.js#L67))
- **zone_joueur** ([l. 68](fichierJs/moteur/deplacement_joueur.js#L68))
- **viser** ([l. 70](fichierJs/moteur/deplacement_joueur.js#L70)) : Celui que vise un monstre : le plus proche de cette hauteur
- **reset_joueur** ([l. 72](fichierJs/moteur/deplacement_joueur.js#L72))
- **remplacer_joueur** ([l. 88](fichierJs/moteur/deplacement_joueur.js#L88)) : Un autre prend sa place en pleine partie (relais.js, triche.js) :
- **oublier_gestes** ([l. 100](fichierJs/moteur/deplacement_joueur.js#L100)) : Rien ne reste des gestes d'avant : ceux de la dernière partie (dont le flash rouge du coup qui a tué), ou, au relais, ceux du perso qui vient de tomber
- **relacher_commandes** ([l. 104](fichierJs/moteur/deplacement_joueur.js#L104))
- **update_joueur** ([l. 111](fichierJs/moteur/deplacement_joueur.js#L111))
- **animer_tenue** ([l. 147](fichierJs/moteur/deplacement_joueur.js#L147)) : Ce que retiennent les tenues uniques, d'une image à l'autre
- **tenue_unique** ([l. 157](fichierJs/moteur/deplacement_joueur.js#L157)) : Celle que porte le joueur : 'prototype', 'veteran', 'teto', 'celeste', ou undefined
- **joueur_touche** ([l. 160](fichierJs/moteur/deplacement_joueur.js#L160)) : Appelée quand le joueur perd une vie : il clignote en rouge et recule un peu
- **HANCHE_JOUEUR** ([l. 170](fichierJs/moteur/deplacement_joueur.js#L170)) : En plus des images (arrêt, tir, 8 de marche), le corps est animé en deux parties, buste et jambes, coupées à la hanche :
- **FILTRE_TOUCHE** ([l. 171](fichierJs/moteur/deplacement_joueur.js#L171))
- **dessiner_corps** ([l. 174](fichierJs/moteur/deplacement_joueur.js#L174)) : Les jambes (fixes), puis le buste décalé verticalement
- **dessiner_joueurs** ([l. 181](fichierJs/moteur/deplacement_joueur.js#L181)) : Ceux qui répondent à lesquels(j), du plus loin au plus proche :
- **dessiner_bulle_joueur** ([l. 185](fichierJs/moteur/deplacement_joueur.js#L185)) : La bulle de celui que rien ne peut toucher :
- **draw_joueur** ([l. 198](fichierJs/moteur/deplacement_joueur.js#L198))
- **gerer_touche** ([l. 225](fichierJs/moteur/deplacement_joueur.js#L225)) : Les touches sont réglables (options.js) :
- **commander** ([l. 232](fichierJs/moteur/deplacement_joueur.js#L232)) : Ce que fait une action, au clavier comme à la souris

### [tir_joueur.js](fichierJs/moteur/tir_joueur.js)

- **img_balle** ([l. 6](fichierJs/moteur/tir_joueur.js#L6)) : ARMES ET PROJECTILES Chaque arme a sa fonction de tir.
- **PAILLETTES** ([l. 8](fichierJs/moteur/tir_joueur.js#L8)) : le feu d'artifice de Kasane Teto
- **projectiles** ([l. 10](fichierJs/moteur/tir_joueur.js#L10))
- **explosions** ([l. 11](fichierJs/moteur/tir_joueur.js#L11))
- **arcs** ([l. 12](fichierJs/moteur/tir_joueur.js#L12)) : arcs électriques de la foudre en chaîne
- **auteurs** ([l. 15](fichierJs/moteur/tir_joueur.js#L15)) : Au relais (relais.js) et à deux (duo.js), qui a tiré quoi :
- **auteur** ([l. 16](fichierJs/moteur/tir_joueur.js#L16))
- **noter_auteur** ([l. 17](fichierJs/moteur/tir_joueur.js#L17))
- **auteur_du_tir** ([l. 18](fichierJs/moteur/tir_joueur.js#L18))
- **nouveau_tir** ([l. 20](fichierJs/moteur/tir_joueur.js#L20)) : Le numéro du tir qui part maintenant
- **reset_balles** ([l. 28](fichierJs/moteur/tir_joueur.js#L28))
- **compteurTirs** ([l. 35](fichierJs/moteur/tir_joueur.js#L35))
- **creer_projectile** ([l. 36](fichierJs/moteur/tir_joueur.js#L36))
- **TIRS** ([l. 53](fichierJs/moteur/tir_joueur.js#L53))
- **foudroyer** ([l. 90](fichierJs/moteur/tir_joueur.js#L90)) : Le zombie touché est foudroyé, puis la foudre saute vers le zombie le plus proche de LUI (dans le rayon), puis depuis celui-là, etc.
- **tirer** ([l. 115](fichierJs/moteur/tir_joueur.js#L115))
- **exploser** ([l. 126](fichierJs/moteur/tir_joueur.js#L126))
- **REBONDS** ([l. 167](fichierJs/moteur/tir_joueur.js#L167)) : Ricochet (bizarreries.js) : il repart un peu de travers, revenir sur sa propre ligne n'aurait aucun intérêt
- **rebondir** ([l. 168](fichierJs/moteur/tir_joueur.js#L168))
- **update_balles** ([l. 179](fichierJs/moteur/tir_joueur.js#L179))
- **DUREE_ARC** ([l. 240](fichierJs/moteur/tir_joueur.js#L240))
- **zigzag** ([l. 243](fichierJs/moteur/tir_joueur.js#L243)) : Ligne brisée entre deux points, redessinée à chaque image pour qu'elle grésille
- **draw_arcs** ([l. 253](fichierJs/moteur/tir_joueur.js#L253))
- **draw_balles** ([l. 280](fichierJs/moteur/tir_joueur.js#L280))
- **draw_paillettes** ([l. 350](fichierJs/moteur/tir_joueur.js#L350)) : Une explosion en paillettes : un éclair rose qui s'efface, puis des étoiles qui volent, retombent et scintillent

### [zombie.js](fichierJs/moteur/zombie.js)

- **imagesNumerotees** ([l. 28](fichierJs/moteur/zombie.js#L28)) : Images de marche d'un monstre : assets/monstres/<dossier>/marche1..n.png
- **TYPES_ZOMBIE** ([l. 31](fichierJs/moteur/zombie.js#L31))
- **EXTENSIONS** ([l. 50](fichierJs/moteur/zombie.js#L50)) : Effets propres à certains ennemis (soins, éclaboussures…), ajoutés par leur fichier
- **SANS_COMPORTEMENT** ([l. 51](fichierJs/moteur/zombie.js#L51)) : (un seul objet vide : rien à créer à chaque appel)
- **comportement** ([l. 52](fichierJs/moteur/zombie.js#L52))
- **images_zombie** ([l. 54](fichierJs/moteur/zombie.js#L54)) : Images de l'animation en cours (certains ennemis en ont plusieurs séries)
- **zombies** ([l. 56](fichierJs/moteur/zombie.js#L56))
- **effets** ([l. 57](fichierJs/moteur/zombie.js#L57)) : étincelles de téléportation
- **difficulte** ([l. 58](fichierJs/moteur/zombie.js#L58))
- **chronos** ([l. 59](fichierJs/moteur/zombie.js#L59)) : temps écoulé depuis la dernière apparition, par type
- **reset_zombies** ([l. 61](fichierJs/moteur/zombie.js#L61))
- **collision** ([l. 73](fichierJs/moteur/zombie.js#L73))
- **hitbox** ([l. 78](fichierJs/moteur/zombie.js#L78))
- **sous_terre** ([l. 85](fichierJs/moteur/zombie.js#L85)) : Un monstre de forme particulière (le Rampant, au ras du sol) peut avoir sa propre hitbox ;
- **HORS_ATTEINTE** ([l. 86](fichierJs/moteur/zombie.js#L86))
- **hitbox_corps** ([l. 88](fichierJs/moteur/zombie.js#L88)) : Le corps : ce qui touche le joueur, et ce que souffle une explosion
- **SILHOUETTES** ([l. 92](fichierJs/moteur/zombie.js#L92)) : Pour les tirs, la hitbox va du haut du crâne jusqu'aux pieds, mesurés sur les sprites (fractions de leur hauteur).
- **DEBOUT** ([l. 97](fichierJs/moteur/zombie.js#L97))
- **hitbox_zombie** ([l. 98](fichierJs/moteur/zombie.js#L98))
- **trouver_cible** ([l. 106](fichierJs/moteur/zombie.js#L106)) : Zombie touché le plus proche du joueur (le plus à gauche ;
- **parMode** ([l. 115](fichierJs/moteur/zombie.js#L115))
- **y_aleatoire** ([l. 117](fichierJs/moteur/zombie.js#L117))
- **espece_voulue** ([l. 124](fichierJs/moteur/zombie.js#L124)) : Le type d'un monstre qui arrive de lui-même :
- **creer_zombie** ([l. 126](fichierJs/moteur/zombie.js#L126))
- **facteur_taille** ([l. 148](fichierJs/moteur/zombie.js#L148)) : De combien les monstres sont plus grands ou plus petits que d'habitude :
- **changer_taille** ([l. 155](fichierJs/moteur/zombie.js#L155)) : Les pieds sur la même ligne
- **intervalle_apparition** ([l. 161](fichierJs/moteur/zombie.js#L161))
- **est_special** ([l. 172](fichierJs/moteur/zombie.js#L172)) : Les tombes comptent tant que le Fossoyeur est là ;
- **gerer_apparitions** ([l. 178](fichierJs/moteur/zombie.js#L178))
- **gerer_teleport** ([l. 204](fichierJs/moteur/zombie.js#L204))
- **ajouter_effet** ([l. 231](fichierJs/moteur/zombie.js#L231))
- **toucher_zombie** ([l. 236](fichierJs/moteur/zombie.js#L236))
- **chronoGrognement** ([l. 278](fichierJs/moteur/zombie.js#L278)) : Grognements : un de temps en temps, plus souvent quand ils sont nombreux (jamais plus d'un toutes les 1,5 s :
- **grogner** ([l. 279](fichierJs/moteur/zombie.js#L279))
- **piloter_apparitions** ([l. 288](fichierJs/moteur/zombie.js#L288)) : Qui fait venir les monstres : le mode Vagues, la mission de campagne, ou les apparitions classiques
- **maj_zombie** ([l. 297](fichierJs/moteur/zombie.js#L297)) : Un monstre avance d'une image. Renvoie false s'il doit disparaître (tombe ouverte…).
- **zombie_passe** ([l. 323](fichierJs/moteur/zombie.js#L323)) : Un monstre a atteint quelqu'un (touches :
- **update_effets** ([l. 338](fichierJs/moteur/zombie.js#L338))
- **update_zombies** ([l. 343](fichierJs/moteur/zombie.js#L343))
- **dessiner_etoile** ([l. 376](fichierJs/moteur/zombie.js#L376))
- **dessiner_annonce** ([l. 391](fichierJs/moteur/zombie.js#L391)) : Cercle magique à l'endroit où la magical girl va apparaître
- **dessiner_effets** ([l. 414](fichierJs/moteur/zombie.js#L414))
- **decaler_monde** ([l. 432](fichierJs/moteur/zombie.js#L432)) : Le monde recule de dx (la route de la centrale, quand on avance) :
- **a_l_envers** ([l. 444](fichierJs/moteur/zombie.js#L444)) : Dessiné retourné : le moonwalk de la console, ou un zombie que le Danseur fait danser (il se tourne en rythme).
- **retourner** ([l. 446](fichierJs/moteur/zombie.js#L446)) : Où tombe un point x de son dessin, s'il est retourné
- **draw_zombie** ([l. 448](fichierJs/moteur/zombie.js#L448))
- **draw_zombies** ([l. 468](fichierJs/moteur/zombie.js#L468))

## ennemis

### [boss.js](fichierJs/ennemis/boss.js)

- **frappe_double** ([l. 37](fichierJs/ennemis/boss.js#L37)) : Sous la moitié de leur vie, le Mastodonte et le Fossoyeur frappent deux fois de suite
- **est_boss** ([l. 38](fichierJs/ennemis/boss.js#L38))
- **TOUR_DES_BOSS** ([l. 41](fichierJs/ennemis/boss.js#L41)) : L'ordre d'arrivée en Classique et en Vagues (puis on recommence)
- **boss** ([l. 43](fichierJs/ennemis/boss.js#L43))
- **prochainBoss** ([l. 44](fichierJs/ennemis/boss.js#L44))
- **bossApparus** ([l. 45](fichierJs/ennemis/boss.js#L45))
- **dernierBoss** ([l. 46](fichierJs/ennemis/boss.js#L46)) : quand le dernier est arrivé
- **boss_arrive** ([l. 48](fichierJs/ennemis/boss.js#L48)) : Un boss vient d'arriver, ou va le faire :
- **crachats** ([l. 49](fichierJs/ennemis/boss.js#L49))
- **ui_boss** ([l. 50](fichierJs/ennemis/boss.js#L50))
- **reset_boss** ([l. 52](fichierJs/ennemis/boss.js#L52))
- **faire_apparaitre_boss** ([l. 61](fichierJs/ennemis/boss.js#L61))
- **placer_barre_boss** ([l. 85](fichierJs/ennemis/boss.js#L85)) : La barre du boss se place juste sous la barre d'infos, qui peut passer sur deux lignes (écran étroit, mission en cours…) :
- **fin_boss** ([l. 97](fichierJs/ennemis/boss.js#L97))
- **secouer_ecran** ([l. 109](fichierJs/ennemis/boss.js#L109)) : Même tremblement que celui des lootbox (lootbox.js)
- **cracher** ([l. 112](fichierJs/ennemis/boss.js#L112)) : Un crachat d'acide sur la ligne où se trouve le joueur
- **gerer_boss** ([l. 118](fichierJs/ennemis/boss.js#L118))
- **update_crachats** ([l. 154](fichierJs/ennemis/boss.js#L154))
- **draw_crachats** ([l. 162](fichierJs/ennemis/boss.js#L162))

### [joggeur.js](fichierJs/ennemis/joggeur.js)

- **gerer_joggeur** ([l. 25](fichierJs/ennemis/joggeur.js#L25)) : marche -> (aligné avec le joueur) cri -> course -> essoufflé -> marche
- **compter_esquive** ([l. 61](fichierJs/ennemis/joggeur.js#L61)) : Une charge ne compte qu'une fois
- **vitesse_joggeur** ([l. 66](fichierJs/ennemis/joggeur.js#L66))
- **dessiner_joggeur** ([l. 74](fichierJs/ennemis/joggeur.js#L74))

### [emeute.js](fichierJs/ennemis/emeute.js)

- **eclats** ([l. 9](fichierJs/ennemis/emeute.js#L9)) : L'ANTI-ÉMEUTE 3 PV, mais un seul PV perdu par tir, quelle que soit l'arme (une salve de plombs ou une grenade = un tir ;
- **nouvel_emeute** ([l. 11](fichierJs/ennemis/emeute.js#L11))
- **vitesse_emeute** ([l. 12](fichierJs/ennemis/emeute.js#L12))
- **images_emeute** ([l. 13](fichierJs/ennemis/emeute.js#L13))
- **emeute_blesse** ([l. 16](fichierJs/ennemis/emeute.js#L16)) : Touché sans être tué : étincelles sur le bouclier, qui se brise au 2e tir
- **update_eclats** ([l. 34](fichierJs/ennemis/emeute.js#L34))
- **dessiner_emeute** ([l. 45](fichierJs/ennemis/emeute.js#L45))
- **draw_eclats** ([l. 61](fichierJs/ennemis/emeute.js#L61))

## moteur

### [morts.js](fichierJs/moteur/morts.js)

- **MORTS** ([l. 20](fichierJs/moteur/morts.js#L20)) : Le corps est ARTICULÉ : on dessine séparément le haut du corps (tête, buste, bras) et les jambes, reliés à la hanche.
- **cadavres** ([l. 29](fichierJs/moteur/morts.js#L29))
- **entre** ([l. 31](fichierJs/moteur/morts.js#L31)) : progression 0 -> 1 entre a et b
- **lisse** ([l. 32](fichierJs/moteur/morts.js#L32)) : départ et arrivée en douceur
- **ajouter_cadavre** ([l. 34](fichierJs/moteur/morts.js#L34))
- **update_cadavres** ([l. 59](fichierJs/moteur/morts.js#L59))
- **pose_articulee** ([l. 88](fichierJs/moteur/morts.js#L88)) : Pose du corps articulé à l'instant c.age :
- **position_hanche** ([l. 133](fichierJs/moteur/morts.js#L133)) : Position de la hanche : les pieds restent au sol, la hanche suit les jambes qui basculent, sans descendre sous l'épaisseur du corps allongé
- **dessiner_corps_articule** ([l. 144](fichierJs/moteur/morts.js#L144)) : Haut du corps et jambes dessinés séparément autour de la hanche
- **envoler** ([l. 166](fichierJs/moteur/morts.js#L166)) : Ballons : il gonfle, ses pieds quittent le sol, et il s'en va en se balançant
- **draw_cadavres** ([l. 182](fichierJs/moteur/morts.js#L182))

## ennemis

### [pondeuse.js](fichierJs/ennemis/pondeuse.js)

- **eclaboussures** ([l. 8](fichierJs/ennemis/pondeuse.js#L8)) : LA PONDEUSE ET SES LARVES Très lente, 1 PV.

### [infirmier.js](fichierJs/ennemis/infirmier.js)

- **soins** ([l. 9](fichierJs/ennemis/infirmier.js#L9)) : L'INFIRMIER Il avance lentement en boitant.

### [fossoyeur.js](fichierJs/ennemis/fossoyeur.js)

- **pelletees** ([l. 12](fichierJs/ennemis/fossoyeur.js#L12)) : BOSS « LE FOSSOYEUR » (alterne avec le Mastodonte, voir boss.js) - Il s'arrête vers la droite de l'écran et suit la ligne du joueur.
- **pieds_de** ([l. 15](fichierJs/ennemis/fossoyeur.js#L15)) : Ses pieds, dans son image (le fusil en prend la moitié droite)
- **jeter_pelletee** ([l. 17](fichierJs/ennemis/fossoyeur.js#L17)) : Une pelletée sur la position actuelle du joueur

### [pourri.js](fichierJs/ennemis/pourri.js)

- **jambesPourries** ([l. 9](fichierJs/ennemis/pourri.js#L9)) : LE POURRI ET SON RAMPANT Si décomposé que ses jambes tiennent à peine :
- **y_max_rampant** ([l. 36](fichierJs/ennemis/pourri.js#L36)) : Le Rampant est plus bas que les autres : tout en bas de l'écran, il passerait sous la ligne de tir la plus basse et plus personne ne pourrait le toucher.

### [promeneur.js](fichierJs/ennemis/promeneur.js)

- **triangle** ([l. 10](fichierJs/ennemis/promeneur.js#L10)) : Va-et-vient de -1 à 1 (dent de scie repliée) :

### [mineur.js](fichierJs/ennemis/mineur.js)

- **TERRE** ([l. 10](fichierJs/ennemis/mineur.js#L10)) : LE MINEUR Il passe par en dessous : on ne voit que la terre qui bouge au ras du sol, et aucun tir ne l'atteint (seule l'onde de choc de Brutus le secoue jusque sous terre).
- **motte** ([l. 13](fichierJs/ennemis/mineur.js#L13)) : Une motte qui saute (les éclats tombent tout seuls :
- **sous_terre_mineur** ([l. 20](fichierJs/ennemis/mineur.js#L20))
- **dessiner_monticule** ([l. 81](fichierJs/ennemis/mineur.js#L81)) : La terre qui bouge : un petit monticule qui tremble, au ras du sol, au-dessus de lui
- **dessiner_trou** ([l. 102](fichierJs/ennemis/mineur.js#L102)) : Le trou d'où il est sorti, qui s'efface peu à peu

### [emeutier.js](fichierJs/ennemis/emeutier.js)

- **fumigenes** ([l. 13](fichierJs/ennemis/emeutier.js#L13)) : L'ÉMEUTIER Capuche, bandana, sacoche en bandoulière.
- **fumees** ([l. 15](fichierJs/ennemis/emeutier.js#L15)) : et parfois cadence (sinon celle de CONFIG)
- **lacher_fumigenes** ([l. 19](fichierJs/ennemis/emeutier.js#L19)) : Des cartouches lâchées d'un endroit (x, y), qui retombent à la hauteur « sol » :
- **BOUFFEE** ([l. 45](fichierJs/ennemis/emeutier.js#L45)) — module : La bouffée de fumée, dessinée une seule fois (en pixel art :
- **dans_la_fumee** ([l. 61](fichierJs/ennemis/emeutier.js#L61)) : Une fumée épaisse à cet endroit : même les yeux qui brillent la nuit ne s'y voient plus (nuit.js)
- **dessiner_fumee** ([l. 63](fichierJs/ennemis/emeutier.js#L63))
- **joueur_enfume** ([l. 77](fichierJs/ennemis/emeutier.js#L77)) : De la fumée arrive sur le joueur : il est alors dessiné avant elle (ci-dessous), et non par-dessus tout le reste (main.js) :

### [chanteuse.js](fichierJs/ennemis/chanteuse.js)

- **notesDiva** ([l. 9](fichierJs/ennemis/chanteuse.js#L9)) : LA DIVA (hardcore seulement) Une chanteuse d'opéra zombie.
- **voixDiva** ([l. 75](fichierJs/ennemis/chanteuse.js#L75)) : Les voix en cours : une Diva retirée sans mourir (partie quittée, écran vidé à la fin d'une mission) ne doit pas continuer à chanter
- **couper_voix_diva** ([l. 77](fichierJs/ennemis/chanteuse.js#L77)) : Toutes les voix se taisent (partie quittée, mission finie :
- **suspendre_voix_diva** ([l. 80](fichierJs/ennemis/chanteuse.js#L80)) : Une pause : les voix se taisent (l'horloge du son, elle, ne s'arrête pas) ;
- **reprendre_voix_diva** ([l. 81](fichierJs/ennemis/chanteuse.js#L81))

### [ferrailleur.js](fichierJs/ennemis/ferrailleur.js)

- **ferrailles** ([l. 14](fichierJs/ennemis/ferrailleur.js#L14)) : BOSS « LE FERRAILLEUR » (à tour de rôle avec les autres boss, boss.js) Un mutant colossal couvert d'une armure de ferraille.
- **piecesArrachees** ([l. 15](fichierJs/ennemis/ferrailleur.js#L15)) : pièces d'armure arrachées, qui tournoient et tombent
- **RAYON_FERRAILLE** ([l. 17](fichierJs/ennemis/ferrailleur.js#L17))
- **maj_nom_ferrailleur** ([l. 119](fichierJs/ennemis/ferrailleur.js#L119)) : Le nom dans la barre du boss dit où en est son armure (réécrit seulement s'il change)
- **arracher_piece** ([l. 127](fichierJs/ennemis/ferrailleur.js#L127)) : Une pièce saute (la dernière posée part la première), et s'il n'en a plus, il s'agenouille pour creuser
- **dessiner_ferraille_qui_vient** ([l. 143](fichierJs/ennemis/ferrailleur.js#L143)) : La dernière seconde de creuse : la ferraille sort du sol tout autour de lui et vole se coller sur son corps (on ne sait pas d'où elle vient, mais on reconnaît des bouts de voiture).
- **dessiner_ferraille** ([l. 163](fichierJs/ennemis/ferrailleur.js#L163)) : Un morceau de ferraille qui roule : un pneu, un enjoliveur, ou un bidon

### [candidat.js](fichierJs/ennemis/candidat.js)

- **bouchons** ([l. 23](fichierJs/ennemis/candidat.js#L23)) : BOSS « LE CANDIDAT » (chapitre 4, mission 5 :
- **BOUTEILLE** ([l. 25](fichierJs/ennemis/candidat.js#L25)) : le goulot, quand il vise (pixels du sprite de 128)
- **salle_gala** ([l. 28](fichierJs/ennemis/candidat.js#L28)) : Ce que la mission en fait (la sono, la panne) ;
- **dire_gala** ([l. 29](fichierJs/ennemis/candidat.js#L29))
- **ACTES_CANDIDAT** ([l. 31](fichierJs/ennemis/candidat.js#L31))
- **arret_candidat** ([l. 34](fichierJs/ennemis/candidat.js#L34)) : Où il s'installe : au fond de la salle dans sa mission ;
- **maj_nom_candidat** ([l. 133](fichierJs/ennemis/candidat.js#L133)) : Le nom dans la barre du boss : quand il est sans voix, c'est là qu'il faut taper
- **faire_venir_public** ([l. 140](fichierJs/ennemis/candidat.js#L140)) : Son public (hors de sa mission) : des zombies de toutes sortes, par le bord de l'écran
- **enfumer_terrain** ([l. 148](fichierJs/ennemis/candidat.js#L148)) : Ses dernières réserves : des cartouches tombent d'en haut, sur toute la hauteur où marche le joueur, puis un peu partout devant lui (en quinconce)
- **commencer_acte** ([l. 162](fichierJs/ennemis/candidat.js#L162))
- **finir_acte** ([l. 177](fichierJs/ennemis/candidat.js#L177))

### [danseur.js](fichierJs/ennemis/danseur.js)

- **chapeaux** ([l. 10](fichierJs/ennemis/danseur.js#L10)) : LE DANSEUR (seulement quand le disco tourne :

## moteur

### [pouvoirs.js](fichierJs/moteur/pouvoirs.js)

- **nouveau_pouvoir** ([l. 11](fichierJs/moteur/pouvoirs.js#L11)) : POUVOIRS SPÉCIAUX Chaque personnage a un pouvoir lié à son arme (CONFIG.pouvoirs) :
- **pouvoir** ([l. 20](fichierJs/moteur/pouvoirs.js#L20)) : celui du joueur dont on s'occupe (deplacement_joueur.js)
- **cfg_pouvoir** ([l. 22](fichierJs/moteur/pouvoirs.js#L22))
- **pouvoir_mission** ([l. 24](fichierJs/moteur/pouvoirs.js#L24)) : Une mission de la campagne peut remplacer le spécial (« Mèche courte » :
- **kills_requis** ([l. 26](fichierJs/moteur/pouvoirs.js#L26)) : Victimes nécessaires pour remplir la jauge (moins avec les améliorations des Vagues)
- **pouvoir_pret** ([l. 27](fichierJs/moteur/pouvoirs.js#L27))
- **reset_pouvoir** ([l. 29](fichierJs/moteur/pouvoirs.js#L29))
- **pouvoir_zombie_tue** ([l. 36](fichierJs/moteur/pouvoirs.js#L36)) : Appelée par toucher_zombie à chaque zombie tué (y compris par un pouvoir)
- **activer_pouvoir** ([l. 46](fichierJs/moteur/pouvoirs.js#L46))
- **centre_zombie** ([l. 60](fichierJs/moteur/pouvoirs.js#L60))
- **zombies_visibles** ([l. 62](fichierJs/moteur/pouvoirs.js#L62)) : (pas ceux qui sont sous terre : seule l'onde de choc les atteint, elle passe par le sol)
- **POUVOIRS** ([l. 64](fichierJs/moteur/pouvoirs.js#L64))
- **update_pouvoir** ([l. 109](fichierJs/moteur/pouvoirs.js#L109))
- **draw_pouvoir** ([l. 152](fichierJs/moteur/pouvoirs.js#L152))
- **draw_flash_pouvoir** ([l. 221](fichierJs/moteur/pouvoirs.js#L221)) : Flash blanc de l'orage, par-dessus tout le reste
- **plaques_pouvoir** ([l. 232](fichierJs/moteur/pouvoirs.js#L232)) : (à deux, chacun a la sienne)
- **maj_hud_pouvoir** ([l. 234](fichierJs/moteur/pouvoirs.js#L234))

### [nuit.js](fichierJs/moteur/nuit.js)

- **NEONS_METRO** ([l. 16](fichierJs/moteur/nuit.js#L16)) : Les néons du quai du métro (fraction de la largeur, hauteur) :
- **OEIL_ZOMBIE** ([l. 19](fichierJs/moteur/nuit.js#L19)) : L'œil des monstres dont la tête bouge en marchant, image par image (pixels du sprite)
- **OEIL_TANK** ([l. 20](fichierJs/moteur/nuit.js#L20)) : et la magical girl
- **a_hauteur** ([l. 21](fichierJs/moteur/nuit.js#L21))
- **OEIL_BOXEUR** ([l. 22](fichierJs/moteur/nuit.js#L22))
- **OEIL_JOGGEUR** ([l. 23](fichierJs/moteur/nuit.js#L23))
- **OEIL_EMEUTE** ([l. 24](fichierJs/moteur/nuit.js#L24))
- **OEIL_PONDEUSE** ([l. 25](fichierJs/moteur/nuit.js#L25))
- **OEIL_INFIRMIER** ([l. 26](fichierJs/moteur/nuit.js#L26))
- **OEIL_RAMPANT** ([l. 27](fichierJs/moteur/nuit.js#L27))
- **BRASSARD** ([l. 29](fichierJs/moteur/nuit.js#L29)) : Le brassard de l'Infirmier seul (ses rouges et sa croix), tel qu'il est sur l'image du moment
- **brassard** ([l. 30](fichierJs/moteur/nuit.js#L30))
- **yeux** ([l. 36](fichierJs/moteur/nuit.js#L36)) : Où briller dans le noir : l'œil de chaque sprite (en pixels du sprite, coin haut gauche).
- **dessiner_lampe** ([l. 68](fichierJs/moteur/nuit.js#L68)) : intensite : de 0 (plein jour) à 1 (nuit noire), pour que la nuit tombe en douceur
- **Nuit** ([l. 119](fichierJs/moteur/nuit.js#L119)) — module
  - **Nuit.demarrer** ([l. 135](fichierJs/moteur/nuit.js#L135))
  - **Nuit.maj** ([l. 157](fichierJs/moteur/nuit.js#L157))
  - **Nuit.regler** ([l. 174](fichierJs/moteur/nuit.js#L174)) : Vagues : la vague qui commence se joue de jour ou de nuit, dans ce décor (sur mesure :
  - **Nuit.actif** ([l. 127](fichierJs/moteur/nuit.js#L127)) : (la campagne a ses propres nuits)
  - **Nuit.basculer** ([l. 181](fichierJs/moteur/nuit.js#L181)) : La nuit tombe, ou le jour se lève (la console de triche) ;
  - **Nuit.dessiner** ([l. 188](fichierJs/moteur/nuit.js#L188))
  - **Nuit.bonus** ([l. 190](fichierJs/moteur/nuit.js#L190)) : Bonus de points des victimes faites de nuit (une fois la nuit vraiment tombée)

### [ivresse.js](fichierJs/moteur/ivresse.js)

- **Ivresse** ([l. 10](fichierJs/moteur/ivresse.js#L10)) — module : L'IVRESSE (la commande « ivre » de la console, et le café bizarre), à trois niveaux :
  - **Ivresse.regler** ([l. 24](fichierJs/moteur/ivresse.js#L24))
  - **Ivresse.direction** ([l. 37](fichierJs/moteur/ivresse.js#L37)) : Où va vraiment le perso (de -1, en haut, à 1, en bas) quand on lui demande d'aller vers « voulue »
  - **Ivresse.dessiner** ([l. 54](fichierJs/moteur/ivresse.js#L54)) : Refait l'image de la partie, une fois tout dessiné (main.js)
  - **Ivresse.niveau** ([l. 21](fichierJs/moteur/ivresse.js#L21)) : celui de la console ; sous café, c'est toujours le plus fort
  - **Ivresse.max** ([l. 20](fichierJs/moteur/ivresse.js#L20))

### [disco.js](fichierJs/moteur/disco.js)

- **Disco** ([l. 7](fichierJs/moteur/disco.js#L7)) — module : LE DISCO (la commande « disco » de la console, et le café bizarre), à trois niveaux :
  - **Disco.regler**
  - **Disco.niveau** ([l. 17](fichierJs/moteur/disco.js#L17)) : celui de la console ; sous café, c'est toujours le plus fort
  - **Disco.force** ([l. 19](fichierJs/moteur/disco.js#L19))
  - **Disco.max** ([l. 16](fichierJs/moteur/disco.js#L16))
  - **Disco.dessiner** ([l. 22](fichierJs/moteur/disco.js#L22)) : Par-dessus une image de L × H, au niveau en cours (ou à celui demandé :

### [main.js](fichierJs/moteur/main.js)

- **canvas** ([l. 4](fichierJs/moteur/main.js#L4)) : BOUCLE DE JEU, SCORE, VIES ET FIN DE PARTIE
- **MODES** ([l. 12](fichierJs/moteur/main.js#L12)) : Chacun a son module : Classique (surprises.js), Vagues (vagues.js), Campagne (campagne.js), Boss à la chaîne (chaine_boss.js), Partie sur mesure (sur_mesure.js), Relais (relais.js), À deux (duo.js) et Boxe (boxe_a_deux.j…
- **comme_classique** ([l. 14](fichierJs/moteur/main.js#L14)) : Les monstres, les boss et la nuit y viennent tout seuls (le Relais et le mode à deux ne changent que ceux qui jouent)
- **collectif** ([l. 16](fichierJs/moteur/main.js#L16)) : Tenir longtemps à plusieurs n'est l'exploit de personne en particulier :
- **du_mode** ([l. 17](fichierJs/moteur/main.js#L17))
- **sans_recompense** ([l. 22](fichierJs/moteur/main.js#L22)) : Rien que pour s'amuser : ni crânes, ni succès, ni défis, ni records
- **ring_en_cours** ([l. 24](fichierJs/moteur/main.js#L24)) : Le combat de boxe en cours (il remplace alors tout le reste) :
- **ctx** ([l. 25](fichierJs/moteur/main.js#L25)) : opaque (le décor couvre tout) : moins de travail pour l'affichage
- **REFERENCE** ([l. 36](fichierJs/moteur/main.js#L36)) : Le canvas couvre toute la page et est dessiné à la résolution réelle de l'écran (net, pas d'image étirée).
- **MONDE** ([l. 37](fichierJs/moteur/main.js#L37))
- **redimensionner** ([l. 39](fichierJs/moteur/main.js#L39))
- **maj_echelle_ui** ([l. 53](fichierJs/moteur/main.js#L53)) : Échelle de l'interface (menus, HUD, boutons) :
- **dessiner** ([l. 60](fichierJs/moteur/main.js#L60))
- **dessiner_effets_ecran** ([l. 100](fichierJs/moteur/main.js#L100)) : Le café bizarre (ou la console) : par-dessus tout le reste
- **ui** ([l. 105](fichierJs/moteur/main.js#L105))
- **etat** ([l. 118](fichierJs/moteur/main.js#L118))
- **TRICHES** ([l. 130](fichierJs/moteur/main.js#L130)) : Les triches qui durent (la console cachée :
- **triches_actives** ([l. 145](fichierJs/moteur/main.js#L145))
- **idAnimation** ([l. 147](fichierJs/moteur/main.js#L147))
- **dernierInstant** ([l. 148](fichierJs/moteur/main.js#L148))
- **partie_en_cours** ([l. 150](fichierJs/moteur/main.js#L150))
- **ecran_pause** ([l. 153](fichierJs/moteur/main.js#L153))
- **mettre_en_pause** ([l. 156](fichierJs/moteur/main.js#L156)) : ecran = false : pause sans l'écran « PAUSE » (quand le sergent parle)
- **scene_en_cours** ([l. 180](fichierJs/moteur/main.js#L180)) : Une discussion : quelqu'un parle pendant la partie (elle est déjà figée), ou une scène de la campagne se joue, avant ou après une mission.
- **en_discussion** ([l. 181](fichierJs/moteur/main.js#L181))
- **pauseDiscussion** ([l. 182](fichierJs/moteur/main.js#L182))
- **mettre_discussion_en_pause** ([l. 184](fichierJs/moteur/main.js#L184))
- **ouvrir_pause** ([l. 194](fichierJs/moteur/main.js#L194))
- **fermer_pause** ([l. 195](fichierJs/moteur/main.js#L195))
- **DECOMPTE** ([l. 199](fichierJs/moteur/main.js#L199)) : On sort de l'écran PAUSE : 3, 2, 1, le temps de reprendre ses repères.
- **reprise** ([l. 200](fichierJs/moteur/main.js#L200)) : le minuteur du décompte
- **reprendre_partie** ([l. 201](fichierJs/moteur/main.js#L201))
- **arreter_decompte** ([l. 215](fichierJs/moteur/main.js#L215))
- **annuler_reprise** ([l. 223](fichierJs/moteur/main.js#L223)) : Rend true si un décompte était en cours (l'écran PAUSE est alors de retour)
- **passer_discussion** ([l. 230](fichierJs/moteur/main.js#L230)) : Toute la discussion d'un coup (Tab, Y à la manette)
- **basculer_pause** ([l. 243](fichierJs/moteur/main.js#L243)) : La touche (ou le clic) de pause
- **clicTir** ([l. 258](fichierJs/moteur/main.js#L258)) : En plus du clavier : clic gauche pour tirer, droit pour le pouvoir, molette pour une vie (options.js).
- **sansEcranMuet** ([l. 291](fichierJs/moteur/main.js#L291)) : … et reprennent au retour dans l'onglet (l'écran PAUSE, lui, attend qu'on le ferme)
- **mission_finie** ([l. 301](fichierJs/moteur/main.js#L301)) : Mission déjà finie (on écoutait le débriefing ou sa scène de fin) :
- **confirmations** ([l. 304](fichierJs/moteur/main.js#L304)) : RECOMMENCER et ABANDONNER sont juste sous REPRENDRE :
- **oublier_confirmations** ([l. 305](fichierJs/moteur/main.js#L305))
- **avec_confirmation** ([l. 306](fichierJs/moteur/main.js#L306))
- **afficher_bandeau** ([l. 347](fichierJs/moteur/main.js#L347)) : Bandeau animé au centre de l'écran (vagues, nuit, objets ;
- **bandeau_recent** ([l. 358](fichierJs/moteur/main.js#L358)) : Une annonce est encore à l'écran : la suivante attend
- **minutes_secondes** ([l. 361](fichierJs/moteur/main.js#L361)) : 84 secondes : « 1:24 »
- **maj_temps** ([l. 364](fichierJs/moteur/main.js#L364)) : (Boss à la chaîne : le chrono s'arrête au dernier boss)
- **maj_hud** ([l. 366](fichierJs/moteur/main.js#L366))
- **ont_joue** ([l. 381](fichierJs/moteur/main.js#L381)) : Tous ceux qui ont joué dans cette partie (au relais, il peut y en avoir quatre)
- **ajuster_milieu** ([l. 384](fichierJs/moteur/main.js#L384)) : Le milieu de la barre ne touche jamais les côtés :
- **ajouter_score** ([l. 401](fichierJs/moteur/main.js#L401))
- **payer_vie** ([l. 408](fichierJs/moteur/main.js#L408)) : Une vie payée, et la suivante plus chère (jusqu'au plafond)
- **achat_permis** ([l. 415](fichierJs/moteur/main.js#L415)) : Mode Vagues : les vies s'achètent uniquement entre deux vagues (vagues.js) ;
- **acheter_vie** ([l. 416](fichierJs/moteur/main.js#L416))
- **frapper** ([l. 424](fichierJs/moteur/main.js#L424)) : Une attaque part : dessous(j) dit si ce joueur est dedans.
- **perdre_vie** ([l. 430](fichierJs/moteur/main.js#L430)) : touches : ceux qui prennent le coup (tous, si un monstre est passé)
- **boucle** ([l. 452](fichierJs/moteur/main.js#L452))
- **avancer_partie** ([l. 473](fichierJs/moteur/main.js#L473)) : Un pas de la partie : le temps, puis tout ce qui bouge
- **arreter_boucle** ([l. 497](fichierJs/moteur/main.js#L497))
- **init_game** ([l. 508](fichierJs/moteur/main.js#L508)) : tuto = true : entraînement (tutoriel.js), connu dès le départ pour que la toute première image montre déjà le camp et que la marche démarre directement variante :
- **quitter_partie** ([l. 575](fichierJs/moteur/main.js#L575))
- **points_en_cranes** ([l. 594](fichierJs/moteur/main.js#L594)) : Les points qui deviennent des crânes : ce qui reste, sans les points offerts (on dépense ceux-là d'abord)
- **game_over** ([l. 596](fichierJs/moteur/main.js#L596))
- **FIN_ORIGINE** ([l. 616](fichierJs/moteur/main.js#L616)) : Titre et texte de l'écran de fin : ceux d'origine (gardés au premier affichage, donc déjà traduits), ou ceux d'une mission de campagne
- **habiller_fin** ([l. 617](fichierJs/moteur/main.js#L617))
- **remplir_bilan** ([l. 633](fichierJs/moteur/main.js#L633))
- **rejouer** ([l. 668](fichierJs/moteur/main.js#L668)) : La même partie, depuis le début (écran de fin, ou RECOMMENCER dans la pause)
- **ouvertureFin** ([l. 676](fichierJs/moteur/main.js#L676)) : Raccourcis de l'écran de fin : Entrée pour réessayer, Échap pour le menu.

### [a_deux.js](fichierJs/moteur/a_deux.js)

- **COULEURS_JOUEURS** ([l. 9](fichierJs/moteur/a_deux.js#L9)) : DEUX SUR LE MÊME ÉCRAN : ce qu'ont en commun le mode à deux (duo.js) et la boxe (boxe_a_deux.js) :
- **ORATEURS_PERSOS** ([l. 10](fichierJs/moteur/a_deux.js#L10)) : (tutoriel.js : sa tête, son nom)
- **numero_joueur** ([l. 12](fichierJs/moteur/a_deux.js#L12)) : Son numéro, sur un carré à sa couleur
- **manette_branchee** ([l. 18](fichierJs/moteur/a_deux.js#L18))
- **ADeux** ([l. 20](fichierJs/moteur/a_deux.js#L20)) — module
  - **ADeux.installer** ([l. 99](fichierJs/moteur/a_deux.js#L99)) : Au début et à la fin d'une partie (main.js)
  - **ADeux.ranger** ([l. 106](fichierJs/moteur/a_deux.js#L106))
  - **ADeux.reprendre** ([l. 54](fichierJs/moteur/a_deux.js#L54)) : La partie repart : celui qui tenait une flèche continue de bouger
  - **ADeux.rendre_souris** ([l. 81](fichierJs/moteur/a_deux.js#L81))
  - **ADeux.vient_de_sortir** ([l. 88](fichierJs/moteur/a_deux.js#L88)) : Certains navigateurs envoient aussi la touche Échap :
  - **ADeux.attendre** ([l. 92](fichierJs/moteur/a_deux.js#L92))
  - **ADeux.fin** ([l. 116](fichierJs/moteur/a_deux.js#L116))
  - **ADeux.tete** ([l. 131](fichierJs/moteur/a_deux.js#L131)) : La tête d'un perso ; skin : la tenue qu'il porte ici, si ce n'est pas celle du vestiaire

## interface

### [andree.js](fichierJs/interface/andree.js)

- **scene_andree** ([l. 9](fichierJs/interface/andree.js#L9)) : MONSIEUR ANDRÉE, DESSINÉ (la boutique, lootbox.js) - scene_andree :
- **animer_toile** ([l. 134](fichierJs/interface/andree.js#L134)) : Redessine une toile tant qu'on la voit : dessiner(secondes écoulées)
- **Andree** ([l. 147](fichierJs/interface/andree.js#L147)) — module
  - **Andree.portrait**
  - **Andree.humeur** ([l. 150](fichierJs/interface/andree.js#L150))
  - **Andree.tendre**
  - **Andree.parler**
  - **Andree.taire**
  - **Andree.parle** ([l. 152](fichierJs/interface/andree.js#L152))

### [comptoir.js](fichierJs/interface/comptoir.js)

- **Comptoir** ([l. 8](fichierJs/interface/comptoir.js#L8)) — module : LE COMPTOIR DE LA CAISSE DOUTEUSE (la boutique, lootbox.js) L'arrière-boutique de Monsieur Andrée en petits pixels :
  - **Comptoir.image** ([l. 103](fichierJs/interface/comptoir.js#L103)) : Une image de l'animation, dans la toile
  - **Comptoir.viser** ([l. 338](fichierJs/interface/comptoir.js#L338))
  - **Comptoir.toucher**
  - **Comptoir.secouer**

### [cafe.js](fichierJs/interface/cafe.js)

- **Cafe** ([l. 9](fichierJs/interface/cafe.js#L9)) — module : LA RÉSERVE DU TORRÉFACTEUR (les dessins de la caisse au café, lootbox.js) Un comptoir en pixel art :
  - **Cafe.IMAGES** ([l. 23](fichierJs/interface/cafe.js#L23))
  - **Cafe.OUVERTURE** ([l. 11](fichierJs/interface/cafe.js#L11)) : secondes entre le départ du moulin et l'objet (calé sur le suspense)
  - **Cafe.image** ([l. 16](fichierJs/interface/cafe.js#L16))
  - **Cafe.viser** ([l. 365](fichierJs/interface/cafe.js#L365))
  - **Cafe.toucher**
  - **Cafe.moudre**
  - **Cafe.ranger**

### [nouveautes.js](fichierJs/interface/nouveautes.js)

- **Nouveautes** ([l. 6](fichierJs/interface/nouveautes.js#L6)) — module : LES NOUVEAUTÉS : une pastille sur les boutons du menu et du vestiaire, tant qu'on n'a pas regardé la nouvelle tenue ou le nouveau monstre.
  - **Nouveautes.noter** ([l. 18](fichierJs/interface/nouveautes.js#L18)) : (celui qui note une nouveauté sauvegarde déjà la partie, et choisit quand montrer la pastille)
  - **Nouveautes.voir** ([l. 19](fichierJs/interface/nouveautes.js#L19))
  - **Nouveautes.a_voir** ([l. 12](fichierJs/interface/nouveautes.js#L12))
  - **Nouveautes.combien** ([l. 13](fichierJs/interface/nouveautes.js#L13))
  - **Nouveautes.afficher** ([l. 14](fichierJs/interface/nouveautes.js#L14))

### [lootbox.js](fichierJs/interface/lootbox.js)

- **LOOT** ([l. 8](fichierJs/interface/lootbox.js#L8)) : LOOTBOX : « Caisse de ravitaillement douteuse » Parodie assumée.
- **Loot** ([l. 118](fichierJs/interface/lootbox.js#L118)) — module
  - **Loot.ouvrir** ([l. 177](fichierJs/interface/lootbox.js#L177))
  - **Loot.cafe_ouvert** ([l. 198](fichierJs/interface/lootbox.js#L198))
  - **Loot.ouvrir_cafe** ([l. 222](fichierJs/interface/lootbox.js#L222))
  - **Loot.acheter_grains** ([l. 202](fichierJs/interface/lootbox.js#L202))
  - **Loot.chances_cafe** ([l. 215](fichierJs/interface/lootbox.js#L215)) : Les rangs où il reste du nouveau, avec leurs chances en % (la part d'un rang complet va aux autres).
  - **Loot.gagner** ([l. 239](fichierJs/interface/lootbox.js#L239))
  - **Loot.equiper** ([l. 246](fichierJs/interface/lootbox.js#L246))
  - **Loot.filtre** ([l. 259](fichierJs/interface/lootbox.js#L259)) : celle que le perso porte
  - **Loot.filtre_skin** ([l. 254](fichierJs/interface/lootbox.js#L254)) : Filtre d'une tenue (t en secondes, pour l'arc-en-ciel animé)
  - **Loot.dessiner** ([l. 269](fichierJs/interface/lootbox.js#L269)) : la tenue que le perso porte
  - **Loot.dessiner_skin** ([l. 264](fichierJs/interface/lootbox.js#L264)) : Un sprite avec les effets d'une tenue (skin :
  - **Loot.dessiner_debout** ([l. 272](fichierJs/interface/lootbox.js#L272)) : Un perso debout, buste et jambes séparés (buste :
  - **Loot.tirer_objet** ([l. 155](fichierJs/interface/lootbox.js#L155)) : Tire un objet (sans rien modifier) : sert aussi à remplir la roulette
  - **Loot.rarete** ([l. 133](fichierJs/interface/lootbox.js#L133))
  - **Loot.sprites** ([l. 285](fichierJs/interface/lootbox.js#L285))
  - **Loot.sprites_skin** ([l. 279](fichierJs/interface/lootbox.js#L279))
  - **Loot.poids_effectifs** ([l. 138](fichierJs/interface/lootbox.js#L138)) : Les raretés qui peuvent tomber, avec leur poids :
  - **Loot.solde** ([l. 289](fichierJs/interface/lootbox.js#L289))
  - **Loot.grains** ([l. 290](fichierJs/interface/lootbox.js#L290))
  - **Loot.equipe** ([l. 291](fichierJs/interface/lootbox.js#L291))
  - **Loot.skin_equipe** ([l. 293](fichierJs/interface/lootbox.js#L293)) : La définition du skin équipé (pour ses effets :
  - **Loot.skinsDe** ([l. 294](fichierJs/interface/lootbox.js#L294))
  - **Loot.dechets** ([l. 296](fichierJs/interface/lootbox.js#L296))
  - **Loot.stats** ([l. 297](fichierJs/interface/lootbox.js#L297))
- **REPLIQUES** ([l. 306](fichierJs/interface/lootbox.js#L306)) : Il sert un café irréprochable au milieu de l'apocalypse, et ne s'en étonne pas.
- **SonLoot** ([l. 460](fichierJs/interface/lootbox.js#L460)) — module : SONS DE LOOTBOX : les MP3 de assets/son/bruitages/caisses/ et assets/son/musiques/ (audio.js), sinon synthétisés (Web Audio)
  - **SonLoot.musique** ([l. 670](fichierJs/interface/lootbox.js#L670))
  - **SonLoot.suspense** ([l. 693](fichierJs/interface/lootbox.js#L693))
  - **SonLoot.voix** ([l. 469](fichierJs/interface/lootbox.js#L469)) : Une syllabe de Monsieur Andrée : basse, ronde et posée
  - **SonLoot.couper** ([l. 502](fichierJs/interface/lootbox.js#L502))
  - **SonLoot.tick** ([l. 698](fichierJs/interface/lootbox.js#L698)) : Clic de la roulette, un peu plus aigu quand ça ralentit (suspense) (chacun :
  - **SonLoot.ouverture** ([l. 1157](fichierJs/interface/lootbox.js#L1157)) : La musique de l'onglet revient une fois la fanfare passée (sauf si l'écran a été rouvert :
  - **SonLoot.revelation** ([l. 749](fichierJs/interface/lootbox.js#L749))
- **EffetsLoot** ([l. 714](fichierJs/interface/lootbox.js#L714)) — module : EFFETS VISUELS : lumière, tremblement de l'écran, confettis
  - **EffetsLoot.revelation** ([l. 749](fichierJs/interface/lootbox.js#L749))
  - **EffetsLoot.trembler** ([l. 718](fichierJs/interface/lootbox.js#L718))
- **LootUI** ([l. 768](fichierJs/interface/lootbox.js#L768)) — module : INTERFACE : écran des caisses (roulette et café) ;
  - **LootUI.maj_soldes** ([l. 800](fichierJs/interface/lootbox.js#L800))
  - **LootUI.dire** ([l. 869](fichierJs/interface/lootbox.js#L869)) : Son portrait et une phrase dans la zone z (clic :
  - **LootUI.dit** ([l. 888](fichierJs/interface/lootbox.js#L888)) : une phrase précise (cafe_bizarre.js)
  - **LootUI.occupe**

### [tenues_uniques.js](fichierJs/interface/tenues_uniques.js)

- **TenuesUniques** ([l. 14](fichierJs/interface/tenues_uniques.js#L14)) — module : LES TENUES UNIQUES Chaque perso en a une, et elle bouge toute seule (LOOT.skins :
  - **TenuesUniques.dessiner** ([l. 416](fichierJs/interface/tenues_uniques.js#L416)) : Un perso dans sa tenue unique, en (x, y), taille l × h ;
  - **TenuesUniques.boxeur** ([l. 427](fichierJs/interface/tenues_uniques.js#L427)) : Sur le ring (boxe_a_deux.js) : son sprite de boxe, sur sa toile de 80 sur 80, en (0, 0), taille l
  - **TenuesUniques.aura_rafale** ([l. 113](fichierJs/interface/tenues_uniques.js#L113)) : Autour de lui pendant la Rafale : une aura qui bat, et une onde quand elle se déclenche (age :
  - **TenuesUniques.teto_repos** ([l. 231](fichierJs/interface/tenues_uniques.js#L231)) : À l'arrêt : elle respire, ses anglaises se balancent, et elle cligne des yeux
  - **TenuesUniques.teto_foreuse** ([l. 237](fichierJs/interface/tenues_uniques.js#L237))
  - **TenuesUniques.teto_etincelles** ([l. 250](fichierJs/interface/tenues_uniques.js#L250)) : Des étincelles giclent des deux pointes
  - **TenuesUniques.tomber** ([l. 344](fichierJs/interface/tenues_uniques.js#L344))
  - **TenuesUniques.maj_pluie** ([l. 348](fichierJs/interface/tenues_uniques.js#L348))
  - **TenuesUniques.dessiner_pluie** ([l. 386](fichierJs/interface/tenues_uniques.js#L386))
  - **TenuesUniques.BELE** ([l. 131](fichierJs/interface/tenues_uniques.js#L131)) : après l'onde de choc, la chèvre retombe et proteste
  - **TenuesUniques.reset** ([l. 446](fichierJs/interface/tenues_uniques.js#L446))

### [premium.js](fichierJs/interface/premium.js)

- **PREMIUM** ([l. 8](fichierJs/interface/premium.js#L8)) : LA BOUTIQUE PREMIUM : une fausse boutique On n'y paie jamais rien :

### [garderobe.js](fichierJs/interface/garderobe.js)

- **Garderobe** ([l. 6](fichierJs/interface/garderobe.js#L6)) — module : LA GARDEROBE DU RING : chaque coin a sa tenue, même quand c'est deux fois le même perso.
  - **Garderobe.choix** ([l. 9](fichierJs/interface/garderobe.js#L9)) : Celles qu'il peut mettre : la sienne d'abord (null), puis celles qu'on a trouvées
  - **Garderobe.tenue** ([l. 14](fichierJs/interface/garderobe.js#L14)) : ring : 'solo', 'deux' ou 'bots', où ce choix est gardé ;
  - **Garderobe.changer** ([l. 20](fichierJs/interface/garderobe.js#L20))

### [succes.js](fichierJs/interface/succes.js)

- **SV** ([l. 6](fichierJs/interface/succes.js#L6)) : SUCCÈS ET TITRES Chaque succès a une valeur à atteindre, rapporte des crânes et débloque un titre affiché dans le menu.
- **totalTues** ([l. 7](fichierJs/interface/succes.js#L7))
- **meilleur** ([l. 8](fichierJs/interface/succes.js#L8))
- **campagne_reussies** ([l. 10](fichierJs/interface/succes.js#L10)) : Missions de campagne d'un chapitre réussies dans l'une des difficultés données
- **SUCCES** ([l. 15](fichierJs/interface/succes.js#L15)) : (les descriptions des Vétérans et de Légende reçoivent leur nombre de missions dans missions.js) boxe :
- **chaine_reussie** ([l. 148](fichierJs/interface/succes.js#L148)) : Au moins une fois, avec n'importe qui : il en reste un record
- **COMMENTAIRES_SUCCES** ([l. 151](fichierJs/interface/succes.js#L151)) : Un petit commentaire pour chaque succès (affiché sous sa description)
- **ORDRE_SUCCES** ([l. 250](fichierJs/interface/succes.js#L250)) : Ordre d'affichage : progression d'un joueur, du premier zombie aux défis de fin (le code au-dessus reste rangé par thème).
- **Succes** ([l. 265](fichierJs/interface/succes.js#L265)) — module
  - **Succes.zombie_tue** ([l. 317](fichierJs/interface/succes.js#L317)) : (une partie trichée ne compte pas : etat.triche, triche.js)
  - **Succes.seconde** ([l. 327](fichierJs/interface/succes.js#L327)) : Appelé une fois par seconde pendant la partie
  - **Succes.fin_partie** ([l. 340](fichierJs/interface/succes.js#L340))
  - **Succes.apres_caisse** ([l. 358](fichierJs/interface/succes.js#L358)) : Après la roulette : les succès des caisses (les compteurs, eux, sont déjà à jour :
  - **Succes.notifier** ([l. 277](fichierJs/interface/succes.js#L277)) : Bandeau partagé par les succès et les missions (missions.js) vite :
  - **Succes.verifier** ([l. 299](fichierJs/interface/succes.js#L299))
  - **Succes.compter** ([l. 351](fichierJs/interface/succes.js#L351)) : Compteur générique de la sauvegarde (esquives, sprints stoppés…)
  - **Succes.avancee** ([l. 295](fichierJs/interface/succes.js#L295)) : [débloqués, sur combien]

### [missions.js](fichierJs/interface/missions.js)

- **statsPerso** ([l. 8](fichierJs/interface/missions.js#L8)) : MISSIONS PAR PERSONNAGE 20 missions par perso, chacune avec un objectif chiffré et une récompense en crânes.
- **Records** ([l. 22](fichierJs/interface/missions.js#L22)) : Records de chaque perso, par difficulté et par mode :
- **M** ([l. 52](fichierJs/interface/missions.js#L52)) : Fabriques de missions courantes
- **MISSIONS** ([l. 65](fichierJs/interface/missions.js#L65))
- **ORDRE_MISSIONS** ([l. 164](fichierJs/interface/missions.js#L164)) : Ordre d'affichage : de la première partie aux défis de fin (ennemis dans l'ordre où on les croise, puis difficulté).
- **Missions** ([l. 188](fichierJs/interface/missions.js#L188)) — module
  - **Missions.zombie_tue** ([l. 215](fichierJs/interface/missions.js#L215)) : Appelé à chaque zombie tué pendant une partie
  - **Missions.fin_image** ([l. 232](fichierJs/interface/missions.js#L232)) : Fin de chaque image : le plus de zombies morts « d'un seul coup » (même tir, même explosion)
  - **Missions.groupe** ([l. 194](fichierJs/interface/missions.js#L194)) : Tout ce qui meurt pendant fn compte comme un seul coup (cle :
  - **Missions.degat** ([l. 242](fichierJs/interface/missions.js#L242))
  - **Missions.debut_partie** ([l. 243](fichierJs/interface/missions.js#L243))
  - **Missions.seconde** ([l. 245](fichierJs/interface/missions.js#L245))
  - **Missions.fin_partie** ([l. 256](fichierJs/interface/missions.js#L256))
  - **Missions.terminees** ([l. 261](fichierJs/interface/missions.js#L261))
- **Deblocage** ([l. 321](fichierJs/interface/missions.js#L321)) — module : DÉBLOCAGE DES PERSONNAGES Le Soldat est là dès le départ ;
  - **Deblocage.est_debloque** ([l. 324](fichierJs/interface/missions.js#L324))
  - **Deblocage.condition** ([l. 328](fichierJs/interface/missions.js#L328)) : La mission à réussir pour débloquer ce perso :
  - **Deblocage.verifier** ([l. 335](fichierJs/interface/missions.js#L335)) : Débloque tout ce qui peut l'être ; true si au moins un nouveau perso

### [bestiaire.js](fichierJs/interface/bestiaire.js)

- **FICHES** ([l. 9](fichierJs/interface/bestiaire.js#L9)) : (les succès « Naturaliste » et « Bestiaire complet » comptent ces fiches :
- **Bestiaire** ([l. 116](fichierJs/interface/bestiaire.js#L116)) — module
  - **Bestiaire.rencontre** ([l. 126](fichierJs/interface/bestiaire.js#L126)) : Appelée à la première apparition d'un monstre dans une partie (zombie.js)
  - **Bestiaire.vignette** ([l. 138](fichierJs/interface/bestiaire.js#L138)) : Sprite (image ou canvas) recadré dans une petite vignette

### [menu.js](fichierJs/interface/menu.js)

- **ecrans** ([l. 5](fichierJs/interface/menu.js#L5))
- **btn_normal** ([l. 13](fichierJs/interface/menu.js#L13))
- **btn_hardcore** ([l. 14](fichierJs/interface/menu.js#L14))
- **difficulte_choisie** ([l. 16](fichierJs/interface/menu.js#L16))
- **perso_choisi** ([l. 17](fichierJs/interface/menu.js#L17))
- **afficher** ([l. 19](fichierJs/interface/menu.js#L19))
- **liste_persos** ([l. 24](fichierJs/interface/menu.js#L24)) : Les cartes sont générées depuis CONFIG.personnages :
- **choisir_perso** ([l. 26](fichierJs/interface/menu.js#L26))
- **rafraichir_cartes_persos** ([l. 53](fichierJs/interface/menu.js#L53)) : Les cartes montrent le skin équipé (l'arc-en-ciel animé passe par une classe CSS)
- **choisir_difficulte** ([l. 84](fichierJs/interface/menu.js#L84))
- **maj_difficulte** ([l. 89](fichierJs/interface/menu.js#L89)) : Sous café (cafe_bizarre.js), il n'y a plus le choix :
- **raison_traduite** ([l. 103](fichierJs/interface/menu.js#L103)) : Le nom d'un point de restauration, dans la langue choisie (les anciens, déjà traduits, restent tels quels)
- **ECRANS_FERMABLES** ([l. 110](fichierJs/interface/menu.js#L110)) : Les écrans qu'on referme avec Échap, ou B à la manette (celui du dessus d'abord), et leur bouton « fermer »
- **ecran_ouvert** ([l. 117](fichierJs/interface/menu.js#L117))
- **afficher_records_variantes** ([l. 138](fichierJs/interface/menu.js#L138)) : Record du perso choisi (pour la difficulté choisie) sous chaque mode
- **lancer_combat** ([l. 158](fichierJs/interface/menu.js#L158))
- **retour_menu_principal** ([l. 169](fichierJs/interface/menu.js#L169))
- **ecran_save** ([l. 179](fichierJs/interface/menu.js#L179))
- **message_save** ([l. 180](fichierJs/interface/menu.js#L180))
- **CLE_ARRIVEE** ([l. 181](fichierJs/interface/menu.js#L181)) : ce qu'on dit en arrivant dans une autre partie (sessionStorage)
- **resume** ([l. 183](fichierJs/interface/menu.js#L183))
- **dire_save** ([l. 189](fichierJs/interface/menu.js#L189))
- **carte_partie** ([l. 194](fichierJs/interface/menu.js#L194)) : Une des trois parties : ce qu'elle contient, y passer, la supprimer
- **remplir_ecran_save** ([l. 221](fichierJs/interface/menu.js#L221))

### [habitants.js](fichierJs/interface/habitants.js)

- **Habitants** ([l. 8](fichierJs/interface/habitants.js#L8)) — module : LES HABITANTS DU CAMP (derrière le menu :
  - **Habitants.maj** ([l. 78](fichierJs/interface/habitants.js#L78))
  - **Habitants.dessiner** ([l. 116](fichierJs/interface/habitants.js#L116)) : Dans le repère du camp (camp_decor.js)
  - **Habitants.trouver** ([l. 103](fichierJs/interface/habitants.js#L103))
  - **Habitants.parler** ([l. 105](fichierJs/interface/habitants.js#L105))
  - **Habitants.nom** ([l. 64](fichierJs/interface/habitants.js#L64))
  - **Habitants.couleur** ([l. 136](fichierJs/interface/habitants.js#L136))
  - **Habitants.bulle** ([l. 137](fichierJs/interface/habitants.js#L137))

### [ecran_titre.js](fichierJs/interface/ecran_titre.js)

- **EcranTitre** ([l. 178](fichierJs/interface/ecran_titre.js#L178)) — module
  - **EcranTitre.reprendre** ([l. 195](fichierJs/interface/ecran_titre.js#L195)) : Après un changement de langue : pas d'écran titre, on rouvre l'écran où on était et le voile se lève

## campagne

### [tutoriel.js](fichierJs/campagne/tutoriel.js)

- **raccourci_passer** ([l. 15](fichierJs/campagne/tutoriel.js#L15)) : Le raccourci, en petit dans un bouton qui passe une discussion :
- **Instructeur** ([l. 23](fichierJs/campagne/tutoriel.js#L23)) — module
  - **Instructeur.visage** ([l. 58](fichierJs/campagne/tutoriel.js#L58)) : Visage dessiné dans un canvas (bouche ouverte ou fermée)
  - **Instructeur.parler** ([l. 73](fichierJs/campagne/tutoriel.js#L73))
  - **Instructeur.valider** ([l. 123](fichierJs/campagne/tutoriel.js#L123))
  - **Instructeur.revenir** ([l. 134](fichierJs/campagne/tutoriel.js#L134)) : La réplique précédente : comme si on acceptait celle-ci, mais dans l'autre sens
  - **Instructeur.passer** ([l. 143](fichierJs/campagne/tutoriel.js#L143)) : Toute la discussion d'un coup : chaque réplique est acceptée sans attendre, avec ce qu'elle déclenche.
  - **Instructeur.figer** ([l. 149](fichierJs/campagne/tutoriel.js#L149))
  - **Instructeur.cacher** ([l. 158](fichierJs/campagne/tutoriel.js#L158))
  - **Instructeur.ouvert** ([l. 110](fichierJs/campagne/tutoriel.js#L110))
  - **Instructeur.parleEncore**
  - **Instructeur.nom**
- **commande** ([l. 181](fichierJs/campagne/tutoriel.js#L181)) : Nom d'une commande pour les consignes : la touche choisie
- **poteaux** ([l. 187](fichierJs/campagne/tutoriel.js#L187)) : Il se débat au poteau ; abattu, son corps tombe et le poteau reste debout.
- **Tutoriel** ([l. 203](fichierJs/campagne/tutoriel.js#L203)) — module
  - **Tutoriel.demarrer** ([l. 280](fichierJs/campagne/tutoriel.js#L280))
  - **Tutoriel.maj** ([l. 291](fichierJs/campagne/tutoriel.js#L291)) : Appelée à chaque image de la partie (main.js)
  - **Tutoriel.arreter** ([l. 306](fichierJs/campagne/tutoriel.js#L306))
- **Conseils** ([l. 317](fichierJs/campagne/tutoriel.js#L317)) — module
  - **Conseils.monstre**
  - **Conseils.pouvoir_pret** ([l. 330](fichierJs/campagne/tutoriel.js#L330))
  - **Conseils.score_vert** ([l. 331](fichierJs/campagne/tutoriel.js#L331))

## moteur

### [surprises.js](fichierJs/moteur/surprises.js)

- **Surprises** ([l. 16](fichierJs/moteur/surprises.js#L16)) — module : LES SURPRISES DU MODE VAGUES (vagues.js les appelle) De temps en temps, à partir de la 3e vague, une seule par vague :
  - **Surprises.SORTES** ([l. 18](fichierJs/moteur/surprises.js#L18))
  - **Surprises.VOIES** ([l. 20](fichierJs/moteur/surprises.js#L20)) : Le milieu de chaque voie libre (au métro, une rame est garée sur celle du haut)
  - **Surprises.demarrer** ([l. 32](fichierJs/moteur/surprises.js#L32))
  - **Surprises.preparer** ([l. 34](fichierJs/moteur/surprises.js#L34)) : Une vague commence : lui réserve-t-on quelque chose ?
  - **Surprises.arreter** ([l. 42](fichierJs/moteur/surprises.js#L42))
  - **Surprises.lancer** ([l. 79](fichierJs/moteur/surprises.js#L79)) : Rend false si ce n'est pas possible ici :
  - **Surprises.maj** ([l. 85](fichierJs/moteur/surprises.js#L85))
  - **Surprises.guetter** ([l. 103](fichierJs/moteur/surprises.js#L103))
  - **Surprises.passer** ([l. 104](fichierJs/moteur/surprises.js#L104))
  - **Surprises.ramasser** ([l. 266](fichierJs/moteur/surprises.js#L266)) : Fin de la vague : ce qui restait par terre est ramassé
  - **Surprises.tiree** ([l. 258](fichierJs/moteur/surprises.js#L258)) : Un tir l'ouvre, s'il ne touche pas un monstre avant elle (tir_joueur.js)
  - **Surprises.souffle** ([l. 264](fichierJs/moteur/surprises.js#L264))
  - **Surprises.dessiner_derriere** ([l. 223](fichierJs/moteur/surprises.js#L223))
  - **Surprises.joueur_derriere** ([l. 222](fichierJs/moteur/surprises.js#L222))
  - **Surprises.dessiner_brouillard** ([l. 329](fichierJs/moteur/surprises.js#L329)) : Il cache la moitié droite de l'écran, par-dessus les monstres
  - **Surprises.dessiner_alerte** ([l. 236](fichierJs/moteur/surprises.js#L236)) : L'alerte, par-dessus la nuit : la voie clignote, et des flèches montrent d'où il arrive
  - **Surprises.train_la** ([l. 350](fichierJs/moteur/surprises.js#L350))
  - **Surprises.phare** ([l. 352](fichierJs/moteur/surprises.js#L352)) : Le bout de ses phares, dans la nuit (nuit.js)
  - **Surprises.danger** ([l. 354](fichierJs/moteur/surprises.js#L354)) : À cette hauteur, le perso serait sur la voie du train qui arrive (le simulateur)
- **TRAIN_PARFOIS** ([l. 359](fichierJs/moteur/surprises.js#L359)) : Le train de temps en temps : le Classique, et le mode à deux (duo.js)
- **Classique** ([l. 363](fichierJs/moteur/surprises.js#L363))

### [vagues.js](fichierJs/moteur/vagues.js)

- **Vagues** ([l. 18](fichierJs/moteur/vagues.js#L18)) — module : MODE VAGUES (en plus du mode classique, choisi au lancement) - Une vague = des groupes de monstres séparés par un répit, puis l'assaut final.
  - **Vagues.demarrer** ([l. 113](fichierJs/moteur/vagues.js#L113))
  - **Vagues.maj** ([l. 154](fichierJs/moteur/vagues.js#L154)) : Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
  - **Vagues.arreter** ([l. 406](fichierJs/moteur/vagues.js#L406))
  - **Vagues.vague_suivante** ([l. 383](fichierJs/moteur/vagues.js#L383))
  - **Vagues.debloquer**
  - **Vagues.boutique_prete**
  - **Vagues.aller** ([l. 396](fichierJs/moteur/vagues.js#L396)) : Va tout de suite à la vague n (la console de triche)
  - **Vagues.tout_donner** ([l. 391](fichierJs/moteur/vagues.js#L391)) : Les quatre objets d'un coup (la console de triche) :
  - **Vagues.rafraichir**
  - **Vagues.decor** ([l. 103](fichierJs/moteur/vagues.js#L103))
  - **Vagues.nom_decor** ([l. 99](fichierJs/moteur/vagues.js#L99))
  - **Vagues.gilet** ([l. 266](fichierJs/moteur/vagues.js#L266)) : Le gilet encaisse un coup ; la trousse relève le joueur tombé à zéro vie
  - **Vagues.trousse** ([l. 271](fichierJs/moteur/vagues.js#L271))
  - **Vagues.barre** ([l. 423](fichierJs/moteur/vagues.js#L423)) : La barricade coupe-t-elle le passage, entre ces deux hauteurs (au sol) ?
  - **Vagues.dessiner_derriere** ([l. 425](fichierJs/moteur/vagues.js#L425)) : Les surprises (surprises.js)
  - **Vagues.joueur_derriere**
  - **Vagues.dessiner_dessus**
  - **Vagues.dessiner_alerte** ([l. 426](fichierJs/moteur/vagues.js#L426))
  - **Vagues.phare**
  - **Vagues.ouvre_caisse**
  - **Vagues.souffle**
  - **Vagues.enBoutique** ([l. 427](fichierJs/moteur/vagues.js#L427))
  - **Vagues.propositions** ([l. 219](fichierJs/moteur/vagues.js#L219)) : les deux cartes du moment, et celle qui a été achetée
  - **Vagues.choisir** ([l. 221](fichierJs/moteur/vagues.js#L221))
  - **Vagues.acheter** ([l. 431](fichierJs/moteur/vagues.js#L431))
  - **Vagues.acheter_vie** ([l. 432](fichierJs/moteur/vagues.js#L432))
  - **Vagues.prix_objet** ([l. 245](fichierJs/moteur/vagues.js#L245))
  - **Vagues.en_reserve** ([l. 434](fichierJs/moteur/vagues.js#L434))
  - **Vagues.objets_achetes** ([l. 435](fichierJs/moteur/vagues.js#L435))

### [chaine_boss.js](fichierJs/moteur/chaine_boss.js)

- **ChaineBoss** ([l. 9](fichierJs/moteur/chaine_boss.js#L9)) — module : BOSS À LA CHAÎNE Les quatre boss l'un après l'autre (TOUR_DES_BOSS, boss.js), chacun plus résistant que le précédent et dans son décor, contre la montre.
  - **ChaineBoss.demarrer** ([l. 24](fichierJs/moteur/chaine_boss.js#L24))
  - **ChaineBoss.maj** ([l. 34](fichierJs/moteur/chaine_boss.js#L34)) : Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
  - **ChaineBoss.tue** ([l. 42](fichierJs/moteur/chaine_boss.js#L42))
  - **ChaineBoss.fin** ([l. 58](fichierJs/moteur/chaine_boss.js#L58)) : L'écran de fin (main.js : habiller_fin, remplir_bilan)
  - **ChaineBoss.record** ([l. 51](fichierJs/moteur/chaine_boss.js#L51))
  - **ChaineBoss.duree** ([l. 20](fichierJs/moteur/chaine_boss.js#L20)) : 1274 dixièmes : « 2:07,4 »
  - **ChaineBoss.decor** ([l. 74](fichierJs/moteur/chaine_boss.js#L74))
  - **ChaineBoss.termine** ([l. 75](fichierJs/moteur/chaine_boss.js#L75))
  - **ChaineBoss.chrono** ([l. 76](fichierJs/moteur/chaine_boss.js#L76))

### [bizarreries.js](fichierJs/moteur/bizarreries.js)

- **PluieDeChiens** ([l. 12](fichierJs/moteur/bizarreries.js#L12)) — module : Il pleut des Chiens : ils tombent du ciel, leur ombre au sol, puis repartent en courant (aussi la commande « chiens »)
  - **PluieDeChiens.tomber**
- **Bizarreries** ([l. 49](fichierJs/moteur/bizarreries.js#L49)) — module
  - **Bizarreries.LISTE** ([l. 52](fichierJs/moteur/bizarreries.js#L52)) : possible (selon le décor choisi), et sinon pourquoi
  - **Bizarreries.possible** ([l. 75](fichierJs/moteur/bizarreries.js#L75))
  - **Bizarreries.cochee** ([l. 76](fichierJs/moteur/bizarreries.js#L76))
  - **Bizarreries.basculer** ([l. 78](fichierJs/moteur/bizarreries.js#L78))
  - **Bizarreries.actives** ([l. 82](fichierJs/moteur/bizarreries.js#L82))
  - **Bizarreries.tout_decocher** ([l. 83](fichierJs/moteur/bizarreries.js#L83))
  - **Bizarreries.au_hasard** ([l. 85](fichierJs/moteur/bizarreries.js#L85)) : Deux ou trois, qui vont ensemble
  - **Bizarreries.a** ([l. 101](fichierJs/moteur/bizarreries.js#L101))
  - **Bizarreries.demarrer** ([l. 103](fichierJs/moteur/bizarreries.js#L103))
  - **Bizarreries.toujours** ([l. 113](fichierJs/moteur/bizarreries.js#L113)) : À chaque pas, même quand les monstres sont figés
  - **Bizarreries.tue** ([l. 133](fichierJs/moteur/bizarreries.js#L133)) : Popcorn : deux petits sortent d'un mort (et eux n'en font pas sortir)
  - **Bizarreries.maj** ([l. 148](fichierJs/moteur/bizarreries.js#L148)) : Avec les apparitions, quand il n'y a pas de boss ;
  - **Bizarreries.annoncer_boss** ([l. 146](fichierJs/moteur/bizarreries.js#L146))
  - **Bizarreries.fige** ([l. 163](fichierJs/moteur/bizarreries.js#L163)) : Un, deux, trois, soleil : tout s'arrête, même ce qui est en l'air
  - **Bizarreries.glisser** ([l. 165](fichierJs/moteur/bizarreries.js#L165)) : Savonnette : il met du temps à partir, et bien plus à s'arrêter
- **bizarre** ([l. 175](fichierJs/moteur/bizarreries.js#L175)) : Cette règle bizarre est-elle en marche ? (rien que dans la partie sur mesure)

### [sur_mesure.js](fichierJs/moteur/sur_mesure.js)

- **SurMesure** ([l. 11](fichierJs/moteur/sur_mesure.js#L11)) — module : PARTIE SUR MESURE Le joueur choisit le décor, le jour ou la nuit, la vitesse des monstres et ceux qui viennent (l'écran :
  - **SurMesure.TRAIN_PARFOIS**
  - **SurMesure.demarrer** ([l. 66](fichierJs/moteur/sur_mesure.js#L66))
  - **SurMesure.maj** ([l. 82](fichierJs/moteur/sur_mesure.js#L82)) : Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
  - **SurMesure.fin** ([l. 101](fichierJs/moteur/sur_mesure.js#L101))
  - **SurMesure.record**
  - **SurMesure.decor**
  - **SurMesure.nom_decor**
  - **SurMesure.premier** ([l. 63](fichierJs/moteur/sur_mesure.js#L63)) : qui a commencé (la Roulette en change) : on rejoue avec lui
  - **SurMesure.toujours** ([l. 106](fichierJs/moteur/sur_mesure.js#L106))
  - **SurMesure.tue**
  - **SurMesure.fige**
  - **SurMesure.miroir**
  - **SurMesure.MONSTRES** ([l. 47](fichierJs/moteur/sur_mesure.js#L47))
  - **SurMesure.connu** ([l. 48](fichierJs/moteur/sur_mesure.js#L48))
  - **SurMesure.pris** ([l. 50](fichierJs/moteur/sur_mesure.js#L50)) : On garde ceux qu'il a renvoyés : un monstre tout juste rencontré est donc invité d'office
  - **SurMesure.basculer** ([l. 53](fichierJs/moteur/sur_mesure.js#L53)) : Il en faut au moins un : on ne peut pas renvoyer le dernier
  - **SurMesure.lieu** ([l. 35](fichierJs/moteur/sur_mesure.js#L35))
  - **SurMesure.lieu_suivant** ([l. 36](fichierJs/moteur/sur_mesure.js#L36))
  - **SurMesure.changer_nuit** ([l. 43](fichierJs/moteur/sur_mesure.js#L43))
  - **SurMesure.vitesse_suivante** ([l. 42](fichierJs/moteur/sur_mesure.js#L42))
  - **SurMesure.nuit** ([l. 109](fichierJs/moteur/sur_mesure.js#L109))
  - **SurMesure.vitesse**

### [relais.js](fichierJs/moteur/relais.js)

- **Relais** ([l. 11](fichierJs/moteur/relais.js#L11)) — module : LE RELAIS Toute l'équipe à la suite, une seule vie chacun :
  - **Relais.demarrer** ([l. 65](fichierJs/moteur/relais.js#L65)) : (init_game a déjà mis en place le premier de l'équipe)
  - **Relais.maj** ([l. 78](fichierJs/moteur/relais.js#L78))
  - **Relais.releve** ([l. 84](fichierJs/moteur/relais.js#L84)) : Celui qui jouait est tombé : true si quelqu'un prend sa place (ce qu'il avait lancé reste en l'air)
  - **Relais.vies** ([l. 113](fichierJs/moteur/relais.js#L113)) : Dans la barre du haut, l'équipe à la place des cœurs :
  - **Relais.fin** ([l. 136](fichierJs/moteur/relais.js#L136)) : L'écran de fin (main.js : habiller_fin, remplir_bilan)
  - **Relais.record** ([l. 144](fichierJs/moteur/relais.js#L144))
  - **Relais.garder** ([l. 126](fichierJs/moteur/relais.js#L126)) : En quittant la partie, même abandonnée (main.js)
  - **Relais.equipe_choisie** ([l. 43](fichierJs/moteur/relais.js#L43))
  - **Relais.deplacer** ([l. 48](fichierJs/moteur/relais.js#L48)) : Avance (-1) ou recule (1) quelqu'un d'une place
  - **Relais.meilleur** ([l. 56](fichierJs/moteur/relais.js#L56)) : Le meilleur temps d'une équipe de cette taille, en secondes (0 :
  - **Relais.dessiner_dessus** ([l. 148](fichierJs/moteur/relais.js#L148))
  - **Relais.dessiner_bulle** ([l. 149](fichierJs/moteur/relais.js#L149))
  - **Relais.intouchable** ([l. 150](fichierJs/moteur/relais.js#L150))
  - **Relais.ont_joue** ([l. 151](fichierJs/moteur/relais.js#L151))

### [ring_boxe.js](fichierJs/moteur/ring_boxe.js)

- **RING_SOL** ([l. 7](fichierJs/moteur/ring_boxe.js#L7)) : LE RING DE GÉGÉ : les cordes, le public, et ce qui vole au-dessus des boxeurs (textes, éclats, étoiles).
- **BOXE_ECH** ([l. 8](fichierJs/moteur/ring_boxe.js#L8)) : les boxeurs, tous à la même échelle (mêmes pixels à l'écran)
- **creer_ring** ([l. 10](fichierJs/moteur/ring_boxe.js#L10))
- **texte_cerne** ([l. 91](fichierJs/moteur/ring_boxe.js#L91))
- **jauge_boxeur** ([l. 97](fichierJs/moteur/ring_boxe.js#L97)) : La vie d'un boxeur, en haut : à droite, elle se vide vers le bord

### [combat_boxe.js](fichierJs/moteur/combat_boxe.js)

- **COUPS_BOXE** ([l. 11](fichierJs/moteur/combat_boxe.js#L11)) : LES RÈGLES DE LA BOXE (à deux, ou seul contre un bot), sans rien d'affiché Une seule machine pour les deux côtés :
- **REGLES_BOXE** ([l. 18](fichierJs/moteur/combat_boxe.js#L18))
- **combat_boxe** ([l. 37](fichierJs/moteur/combat_boxe.js#L37)) : suites : ce qui se voit et s'entend, { touche(qui, coup, degats, contre), bloque(qui), esquive(qui, coup), lance(qui, ordre), casse(qui), feinte(qui) }.

### [bot_boxe.js](fichierJs/moteur/bot_boxe.js)

- **FORCES_BOT** ([l. 11](fichierJs/moteur/bot_boxe.js#L11)) : CEUX QUI BOXENT TOUT SEULS (les règles : combat_boxe.js) Un adversaire a deux fonctions :
- **style_bot** ([l. 20](fichierJs/moteur/bot_boxe.js#L20)) : La façon de se battre de chacun. Elle ne change que ses choix :
- **STYLES_BOT** ([l. 21](fichierJs/moteur/bot_boxe.js#L21))
- **STYLES_ENTRE_BOTS** ([l. 33](fichierJs/moteur/bot_boxe.js#L33)) : Leur version quand personne ne joue : l'un moins sûr de lui, l'autre plus.
- **bot_boxe** ([l. 39](fichierJs/moteur/bot_boxe.js#L39)) : style : une clé de STYLES_BOT, ou rien ; entreBots :
- **bot_colosse** ([l. 218](fichierJs/moteur/bot_boxe.js#L218)) : Toujours en garde, et un seul coup, le lourd.
- **PUGILISTES** ([l. 241](fichierJs/moteur/bot_boxe.js#L241)) : Les persos du camp, et ceux qui n'existent que pour la boxe.
- **bot_entre_bots** ([l. 250](fichierJs/moteur/bot_boxe.js#L250)) : Celui-ci, face à un autre bot

### [uppercuts_boxe.js](fichierJs/moteur/uppercuts_boxe.js)

- **ECART_BOXE** ([l. 6](fichierJs/moteur/uppercuts_boxe.js#L6)) : L'EFFET DE CHAQUE UPPERCUT, quand il porte (la boxe :
- **cote_boxe** ([l. 7](fichierJs/moteur/uppercuts_boxe.js#L7)) : (le premier est à gauche)
- **visage_boxe** ([l. 8](fichierJs/moteur/uppercuts_boxe.js#L8)) : où est sa tête
- **ovale** ([l. 10](fichierJs/moteur/uppercuts_boxe.js#L10))
- **ligne** ([l. 11](fichierJs/moteur/uppercuts_boxe.js#L11))
- **miroir** ([l. 17](fichierJs/moteur/uppercuts_boxe.js#L17))
- **UppercutsBoxe** ([l. 19](fichierJs/moteur/uppercuts_boxe.js#L19)) — module
  - **UppercutsBoxe.dessiner** ([l. 139](fichierJs/moteur/uppercuts_boxe.js#L139)) : qui : le perso (une clé d'UPPERCUTS)

### [boxe_a_deux.js](fichierJs/moteur/boxe_a_deux.js)

- **genre_boxe** ([l. 13](fichierJs/moteur/boxe_a_deux.js#L13)) : Celui de tous les jours. Une fonction qui manque ne fait rien.
- **BoxeADeux** ([l. 43](fichierJs/moteur/boxe_a_deux.js#L43)) — module
  - **BoxeADeux.lancer** ([l. 83](fichierJs/moteur/boxe_a_deux.js#L83)) : Un nouveau combat, depuis un écran de choix (une revanche passe par recommencer)
  - **BoxeADeux.recommencer** ([l. 87](fichierJs/moteur/boxe_a_deux.js#L87))
  - **BoxeADeux.demarrer** ([l. 88](fichierJs/moteur/boxe_a_deux.js#L88))
  - **BoxeADeux.arreter** ([l. 107](fichierJs/moteur/boxe_a_deux.js#L107))
  - **BoxeADeux.maj** ([l. 179](fichierJs/moteur/boxe_a_deux.js#L179))
  - **BoxeADeux.dessiner** ([l. 404](fichierJs/moteur/boxe_a_deux.js#L404))
  - **BoxeADeux.geste** ([l. 159](fichierJs/moteur/boxe_a_deux.js#L159)) : Un appui est un ordre ; la garde, elle, se tient
  - **BoxeADeux.manette** ([l. 166](fichierJs/moteur/boxe_a_deux.js#L166))
  - **BoxeADeux.fin** ([l. 476](fichierJs/moteur/boxe_a_deux.js#L476))
  - **BoxeADeux.dire** ([l. 145](fichierJs/moteur/boxe_a_deux.js#L145)) : Sans arrêter le combat, en bas de l'écran
  - **BoxeADeux.taire** ([l. 146](fichierJs/moteur/boxe_a_deux.js#L146))
  - **BoxeADeux.annoncer** ([l. 148](fichierJs/moteur/boxe_a_deux.js#L148)) : En l'air, au milieu du ring
  - **BoxeADeux.possible** ([l. 62](fichierJs/moteur/boxe_a_deux.js#L62)) : La boxe s'ouvre en réussissant « Le Ring » ;
  - **BoxeADeux.camp** ([l. 66](fichierJs/moteur/boxe_a_deux.js#L66)) : Ceux qu'on peut jouer ; un autre n'apparaît nulle part
  - **BoxeADeux.boxeurs** ([l. 69](fichierJs/moteur/boxe_a_deux.js#L69)) : cle : 'solo', 'deux' ou 'bots' ; la : ceux entre qui on choisit
  - **BoxeADeux.choisir** ([l. 74](fichierJs/moteur/boxe_a_deux.js#L74))
  - **BoxeADeux.nom_boxeur** ([l. 67](fichierJs/moteur/boxe_a_deux.js#L67))
  - **BoxeADeux.en_garde** ([l. 341](fichierJs/moteur/boxe_a_deux.js#L341)) : Sa garde, dans un menu
  - **BoxeADeux.libelle** ([l. 470](fichierJs/moteur/boxe_a_deux.js#L470)) : Sa touche, ou son bouton de manette
  - **BoxeADeux.vainqueur** ([l. 131](fichierJs/moteur/boxe_a_deux.js#L131))
  - **BoxeADeux.choix** ([l. 491](fichierJs/moteur/boxe_a_deux.js#L491))
  - **BoxeADeux.actif** ([l. 492](fichierJs/moteur/boxe_a_deux.js#L492))
  - **BoxeADeux.parle** ([l. 493](fichierJs/moteur/boxe_a_deux.js#L493))
  - **BoxeADeux.phrase** ([l. 494](fichierJs/moteur/boxe_a_deux.js#L494))
  - **BoxeADeux.sans_triche** ([l. 495](fichierJs/moteur/boxe_a_deux.js#L495))
  - **BoxeADeux.decor** ([l. 496](fichierJs/moteur/boxe_a_deux.js#L496))
  - **BoxeADeux.deux** ([l. 497](fichierJs/moteur/boxe_a_deux.js#L497))
  - **BoxeADeux.touches** ([l. 498](fichierJs/moteur/boxe_a_deux.js#L498))
  - **BoxeADeux.autre_touche** ([l. 499](fichierJs/moteur/boxe_a_deux.js#L499))
  - **BoxeADeux.touches_changees** ([l. 500](fichierJs/moteur/boxe_a_deux.js#L500))
  - **BoxeADeux.quitte** ([l. 501](fichierJs/moteur/boxe_a_deux.js#L501))
  - **BoxeADeux.risque** ([l. 502](fichierJs/moteur/boxe_a_deux.js#L502))
  - **BoxeADeux.musique**
  - **BoxeADeux.duel** ([l. 369](fichierJs/moteur/boxe_a_deux.js#L369))
  - **BoxeADeux.apres_fin** ([l. 505](fichierJs/moteur/boxe_a_deux.js#L505))
  - **BoxeADeux.ont_joue** ([l. 506](fichierJs/moteur/boxe_a_deux.js#L506))
  - **BoxeADeux.etat** ([l. 508](fichierJs/moteur/boxe_a_deux.js#L508)) : Pour les genres, la console et les vérifications

### [championnat.js](fichierJs/moteur/championnat.js)

- **Championnat** ([l. 7](fichierJs/moteur/championnat.js#L7)) — module : LE CHAMPIONNAT DE BOXE (le ring : boxe_a_deux.js ;
  - **Championnat.combat** ([l. 28](fichierJs/moteur/championnat.js#L28)) : rang : 0, 1 ou 2 ; propre : aucune triche depuis le premier combat
  - **Championnat.ceinture** ([l. 25](fichierJs/moteur/championnat.js#L25))
  - **Championnat.dessiner** ([l. 78](fichierJs/moteur/championnat.js#L78)) : Cuir et or, ou noire et rouge pour le hardcore.
  - **Championnat.dessiner_ceintures** ([l. 87](fichierJs/moteur/championnat.js#L87)) : Celles qu'on a déjà, l'une à côté de l'autre à partir de x
  - **Championnat.image** ([l. 91](fichierJs/moteur/championnat.js#L91)) : Dans la page
  - **Championnat.adversaires**

### [lecon_boxe.js](fichierJs/moteur/lecon_boxe.js)

- **LeconBoxe** ([l. 7](fichierJs/moteur/lecon_boxe.js#L7)) — module : L'ENTRAÎNEMENT DE BOXE (le ring : boxe_a_deux.js) Huit leçons, une notion à la fois, puis un mannequin libre qui fait ce qu'on lui demande.
  - **LeconBoxe.combat** ([l. 49](fichierJs/moteur/lecon_boxe.js#L49))

### [pari.js](fichierJs/moteur/pari.js)

- **Pari** ([l. 7](fichierJs/moteur/pari.js#L7)) — module : L'ARÈNE DES BOTS ET SES PARIS (la boxe : boxe_a_deux.js ;
  - **Pari.combat** ([l. 46](fichierJs/moteur/pari.js#L46))
  - **Pari.arene** ([l. 44](fichierJs/moteur/pari.js#L44)) : Ceux qu'on peut envoyer dans l'arène : ceux qu'on joue, ceux qu'on peut affronter, et Gégé (la boxe s'ouvre en le battant)
  - **Pari.taux** ([l. 22](fichierJs/moteur/pari.js#L22))
  - **Pari.ouverts** ([l. 27](fichierJs/moteur/pari.js#L27)) : Quand on saurait d'avance qui gagne, on ne parie pas
  - **Pari.mise** ([l. 28](fichierJs/moteur/pari.js#L28))
  - **Pari.miser** ([l. 29](fichierJs/moteur/pari.js#L29))
  - **Pari.gain** ([l. 30](fichierJs/moteur/pari.js#L30)) : mise comprise
  - **Pari.ecrire** ([l. 31](fichierJs/moteur/pari.js#L31))
  - **Pari.prendre** ([l. 34](fichierJs/moteur/pari.js#L34)) : Prend la mise ; null si on ne parie pas
  - **Pari.choix** ([l. 20](fichierJs/moteur/pari.js#L20)) : Ce qu'on prépare, gardé d'un combat à l'autre
  - **Pari.choisir**

### [duo.js](fichierJs/moteur/duo.js)

- **Duo** ([l. 11](fichierJs/moteur/duo.js#L11)) — module : À DEUX, sur le même écran (les touches et la souris :
  - **Duo.commun** ([l. 109](fichierJs/moteur/duo.js#L109)) : Ce que le duel fait de la même façon
  - **Duo.installer** ([l. 43](fichierJs/moteur/duo.js#L43)) : (init_game a déjà mis en place le premier)
  - **Duo.demarrer** ([l. 58](fichierJs/moteur/duo.js#L58))
  - **Duo.garder** ([l. 90](fichierJs/moteur/duo.js#L90)) : En quittant la partie, même abandonnée (main.js)
  - **Duo.fin** ([l. 96](fichierJs/moteur/duo.js#L96))
  - **Duo.record** ([l. 39](fichierJs/moteur/duo.js#L39))
  - **Duo.VIES** ([l. 12](fichierJs/moteur/duo.js#L12)) : (PLACES : les monstres spéciaux à l'écran en même temps)
  - **Duo.equipe_choisie** ([l. 21](fichierJs/moteur/duo.js#L21))
  - **Duo.choisir** ([l. 27](fichierJs/moteur/duo.js#L27)) : Le perso suivant (1) ou précédent (-1), parmi ceux du camp ;
  - **Duo.libelle** ([l. 38](fichierJs/moteur/duo.js#L38)) : Sa touche, ou son bouton de manette
  - **Duo.a_la_manette** ([l. 36](fichierJs/moteur/duo.js#L36))
  - **Duo.passer_manette** ([l. 35](fichierJs/moteur/duo.js#L35))
  - **Duo.meilleur**
  - **Duo.choix** ([l. 123](fichierJs/moteur/duo.js#L123))
  - **Duo.equipe** ([l. 16](fichierJs/moteur/duo.js#L16)) : celle de la partie (null : celle qu'on a choisie)
  - **Duo.preparer** ([l. 136](fichierJs/moteur/duo.js#L136)) : Depuis l'écran de choix (une revanche, elle, garde les manches)
- **Duel** ([l. 129](fichierJs/moteur/duo.js#L129)) — module
  - **Duel.commun**
  - **Duel.PERTE**
  - **Duel.preparer** ([l. 136](fichierJs/moteur/duo.js#L136)) : Depuis l'écran de choix (une revanche, elle, garde les manches)
  - **Duel.demarrer** ([l. 137](fichierJs/moteur/duo.js#L137))
  - **Duel.maj** ([l. 145](fichierJs/moteur/duo.js#L145))
  - **Duel.marquer** ([l. 165](fichierJs/moteur/duo.js#L165)) : À celui qui donne le coup final ; ceux d'un boss se partagent selon les dégâts de chacun
  - **Duel.perd** ([l. 189](fichierJs/moteur/duo.js#L189))
  - **Duel.arrive** ([l. 191](fichierJs/moteur/duo.js#L191)) : S'il n'a touché personne, il a échappé au plus proche
  - **Duel.dessiner_devant** ([l. 204](fichierJs/moteur/duo.js#L204))
  - **Duel.fin** ([l. 228](fichierJs/moteur/duo.js#L228))
  - **Duel.maj_hud** ([l. 243](fichierJs/moteur/duo.js#L243))
  - **Duel.chrono**
  - **Duel.dessiner_bulle** ([l. 244](fichierJs/moteur/duo.js#L244))
  - **Duel.record** ([l. 245](fichierJs/moteur/duo.js#L245))

## campagne

### [histoire.js](fichierJs/campagne/histoire.js)

- **CHAPITRES** ([l. 24](fichierJs/campagne/histoire.js#L24)) : L'HISTOIRE DE LA CAMPAGNE (les données ; le moteur est dans campagne.js) Rangée par chapitre :
- **MISSIONS_CAMPAGNE** ([l. 25](fichierJs/campagne/histoire.js#L25))
- **SCENES_CAMPAGNE** ([l. 26](fichierJs/campagne/histoire.js#L26))
- **EPILOGUES** ([l. 27](fichierJs/campagne/histoire.js#L27))
- **REGLES_MISSION** ([l. 28](fichierJs/campagne/histoire.js#L28))
- **LIEUX_SCENE** ([l. 29](fichierJs/campagne/histoire.js#L29))

## campagne/chapitre2

### [boxe.js](fichierJs/campagne/chapitre2/boxe.js)

- **Boxe** ([l. 19](fichierJs/campagne/chapitre2/boxe.js#L19)) — module : COMBAT DE BOXE (chapitre 2, « Le Ring » :
  - **Boxe.demarrer** ([l. 25](fichierJs/campagne/chapitre2/boxe.js#L25))
  - **Boxe.arreter** ([l. 37](fichierJs/campagne/chapitre2/boxe.js#L37))
  - **Boxe.actif** ([l. 41](fichierJs/campagne/chapitre2/boxe.js#L41))
  - **Boxe.commencer** ([l. 44](fichierJs/campagne/chapitre2/boxe.js#L44)) : Après la présentation (les répliques d'avant-combat) :
  - **Boxe.maj** ([l. 263](fichierJs/campagne/chapitre2/boxe.js#L263))
  - **Boxe.dessiner** ([l. 307](fichierJs/campagne/chapitre2/boxe.js#L307))
  - **Boxe.super**
  - **Boxe.etat**

## campagne/chapitre3

### [orage.js](fichierJs/campagne/chapitre3/orage.js)

- **Orage** ([l. 12](fichierJs/campagne/chapitre3/orage.js#L12)) — module : ORAGE (chapitre 3, « Averse ») : l'averse et les éclaircies se relaient.
  - **Orage.demarrer** ([l. 40](fichierJs/campagne/chapitre3/orage.js#L40))
  - **Orage.arreter** ([l. 44](fichierJs/campagne/chapitre3/orage.js#L44))
  - **Orage.actif** ([l. 48](fichierJs/campagne/chapitre3/orage.js#L48))
  - **Orage.maj** ([l. 53](fichierJs/campagne/chapitre3/orage.js#L53))
  - **Orage.mouille** ([l. 85](fichierJs/campagne/chapitre3/orage.js#L85)) : Rayon des explosions : de 1 (au sec) à cfg.mouille (en pleine averse)
  - **Orage.averse** ([l. 86](fichierJs/campagne/chapitre3/orage.js#L86))
  - **Orage.gouttes** ([l. 31](fichierJs/campagne/chapitre3/orage.js#L31)) : n gouttes sur une surface L x H, au temps t en secondes (aussi pour la scène d'avant :
  - **Orage.dessiner_sol** ([l. 89](fichierJs/campagne/chapitre3/orage.js#L89)) : Sous les zombies : le sol mouillé et ses flaques (qui font des ronds sous la pluie)
  - **Orage.dessiner** ([l. 116](fichierJs/campagne/chapitre3/orage.js#L116)) : Par-dessus le jeu : la boue sur les Rampants, la pluie, le rideau qui cache le fond, l'éclair

### [murets.js](fichierJs/campagne/chapitre3/murets.js)

- **Murets** ([l. 16](fichierJs/campagne/chapitre3/murets.js#L16)) — module : MURETS (chapitre 3, mission 3 : le lotissement) :
  - **Murets.demarrer** ([l. 23](fichierJs/campagne/chapitre3/murets.js#L23))
  - **Murets.arreter** ([l. 29](fichierJs/campagne/chapitre3/murets.js#L29))
  - **Murets.actif** ([l. 30](fichierJs/campagne/chapitre3/murets.js#L30))
  - **Murets.touche** ([l. 35](fichierJs/campagne/chapitre3/murets.js#L35)) : Une grenade (son trajet de l'image) arrive sur un muret debout :
  - **Murets.protege** ([l. 46](fichierJs/campagne/chapitre3/murets.js#L46)) : Le souffle d'une explosion en (cx, cy) atteint-il ce monstre, ou un muret est-il entre eux ?
  - **Murets.souffle** ([l. 59](fichierJs/campagne/chapitre3/murets.js#L59)) : Une explosion (pas du ciel) abîme les murets proches d'un cran chacun
  - **Murets.dessiner** ([l. 123](fichierJs/campagne/chapitre3/murets.js#L123)) : Le dessin (sous les monstres) : le muret de pierres sèches, vu de dessus, avec son ombre vers l'est (le soleil se couche à l'ouest) ;
  - **Murets.dessiner_eclats** ([l. 162](fichierJs/campagne/chapitre3/murets.js#L162)) : Par-dessus : les éclats de pierre
  - **Murets.debout** ([l. 31](fichierJs/campagne/chapitre3/murets.js#L31))

### [voitures.js](fichierJs/campagne/chapitre3/voitures.js)

- **Voitures** ([l. 17](fichierJs/campagne/chapitre3/voitures.js#L17)) — module : VOITURES (chapitre 3, mission 4 : « Bouchon ») :
  - **Voitures.demarrer** ([l. 25](fichierJs/campagne/chapitre3/voitures.js#L25))
  - **Voitures.arreter** ([l. 30](fichierJs/campagne/chapitre3/voitures.js#L30))
  - **Voitures.actif** ([l. 34](fichierJs/campagne/chapitre3/voitures.js#L34))
  - **Voitures.silence** ([l. 36](fichierJs/campagne/chapitre3/voitures.js#L36)) : Fin de la mission : les alarmes se taisent (la sirène ne tourne pas sous le débriefing)
  - **Voitures.touche** ([l. 46](fichierJs/campagne/chapitre3/voitures.js#L46)) : Une grenade (son trajet de l'image) arrive sur une voiture :
  - **Voitures.souffle** ([l. 58](fichierJs/campagne/chapitre3/voitures.js#L58)) : Une explosion proche déclenche l'alarme des voitures qui n'ont pas encore sonné
  - **Voitures.dessiner** ([l. 107](fichierJs/campagne/chapitre3/voitures.js#L107)) : Le dessin (sous les monstres), vu de dessus :
  - **Voitures.restantes** ([l. 41](fichierJs/campagne/chapitre3/voitures.js#L41))
  - **Voitures.LONG** ([l. 19](fichierJs/campagne/chapitre3/voitures.js#L19)) : longueur d'une voiture, demi-largeur (en ligne)

## campagne/chapitre4

### [centrale.js](fichierJs/campagne/chapitre4/centrale.js)

- **Centrale** ([l. 16](fichierJs/campagne/chapitre4/centrale.js#L16)) — module : LA ROUTE DE LA CENTRALE (chapitre 4, mission 1) :
  - **Centrale.demarrer** ([l. 19](fichierJs/campagne/chapitre4/centrale.js#L19))
  - **Centrale.arreter** ([l. 24](fichierJs/campagne/chapitre4/centrale.js#L24))
  - **Centrale.actif** ([l. 28](fichierJs/campagne/chapitre4/centrale.js#L28))
  - **Centrale.maj** ([l. 31](fichierJs/campagne/chapitre4/centrale.js#L31)) : Une image : renvoie 'arrivee' (au portail), 'panne' (la jauge est vide) ou null
  - **Centrale.part_jauge** ([l. 46](fichierJs/campagne/chapitre4/centrale.js#L46))
  - **Centrale.part_route** ([l. 47](fichierJs/campagne/chapitre4/centrale.js#L47))
  - **Centrale.x_centrale** ([l. 50](fichierJs/campagne/chapitre4/centrale.js#L50)) : Le grillage de la centrale, à l'écran : il arrive par la droite et s'arrête devant le joueur (ce qu'il reste à parcourir, en pixels du monde de référence, le sépare du joueur)
  - **Centrale.fond** ([l. 55](fichierJs/campagne/chapitre4/centrale.js#L55))
  - **Centrale.dessiner_sol** ([l. 70](fichierJs/campagne/chapitre4/centrale.js#L70)) : L'entrée de la centrale, quand elle arrive à l'écran (sous les zombies)

## campagne

### [campagne.js](fichierJs/campagne/campagne.js)

- **arc_scene** ([l. 30](fichierJs/campagne/campagne.js#L30)) : Un arc électrique (une scène : Lassie qui se branche) :
- **DUREE_SOUS_TITRE** ([l. 50](fichierJs/campagne/campagne.js#L50)) : Ce que dit un perso sans arrêter le jeu, en bas de l'écran :
- **dessiner_sous_titre** ([l. 51](fichierJs/campagne/campagne.js#L51))
- **Campagne** ([l. 79](fichierJs/campagne/campagne.js#L79)) — module
  - **Campagne.demarrer** ([l. 158](fichierJs/campagne/campagne.js#L158))
  - **Campagne.arreter** ([l. 205](fichierJs/campagne/campagne.js#L205))
  - **Campagne.fermer_scene** ([l. 498](fichierJs/campagne/campagne.js#L498)) : On quitte la partie pendant une scène (de fin de mission) :
  - **Campagne.figer_scene** ([l. 543](fichierJs/campagne/campagne.js#L543)) : L'écran PAUSE s'ouvre par-dessus la scène :
  - **Campagne.recommencer_scene** ([l. 551](fichierJs/campagne/campagne.js#L551))
  - **Campagne.passer_scene**
  - **Campagne.finale**
  - **Campagne.termine**
  - **Campagne.maj** ([l. 235](fichierJs/campagne/campagne.js#L235)) : Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
  - **Campagne.tue** ([l. 276](fichierJs/campagne/campagne.js#L276)) : Un zombie est tombé : objectif atteint ?
  - **Campagne.fin** ([l. 319](fichierJs/campagne/campagne.js#L319))
  - **Campagne.lancer** ([l. 453](fichierJs/campagne/campagne.js#L453)) : perso : celui qu'on a choisi, pour une mission qui se joue au choix (m.persos)
  - **Campagne.ouvrir** ([l. 762](fichierJs/campagne/campagne.js#L762))
  - **Campagne.maj_continuer** ([l. 771](fichierJs/campagne/campagne.js#L771))
  - **Campagne.etape** ([l. 100](fichierJs/campagne/campagne.js#L100))
  - **Campagne.dessiner_nuit** ([l. 365](fichierJs/campagne/campagne.js#L365)) : Mission de nuit : à la lampe (nuit.js), avec les néons du quai dans le métro
  - **Campagne.dessiner_sol** ([l. 354](fichierJs/campagne/campagne.js#L354)) : Sous les zombies : ce que dessinent les règles (le camion, Brutus, le pont, les murets…)
  - **Campagne.dessiner_dessus** ([l. 359](fichierJs/campagne/campagne.js#L359)) : Par-dessus tout le reste : ce que dessinent les règles, et ce que dit un perso sans arrêter le jeu
  - **Campagne.balle** ([l. 897](fichierJs/campagne/campagne.js#L897))
  - **Campagne.miroir** ([l. 898](fichierJs/campagne/campagne.js#L898))
  - **Campagne.decor** ([l. 899](fichierJs/campagne/campagne.js#L899))
  - **Campagne.pouvoir** ([l. 900](fichierJs/campagne/campagne.js#L900))
  - **Campagne.cible** ([l. 901](fichierJs/campagne/campagne.js#L901))
  - **Campagne.finir** ([l. 902](fichierJs/campagne/campagne.js#L902))
  - **Campagne.voir_scene** ([l. 807](fichierJs/campagne/campagne.js#L807)) : L'intro ou l'outro d'une mission, même jamais jouée (la console de triche)
  - **Campagne.reussie** ([l. 90](fichierJs/campagne/campagne.js#L90))
  - **Campagne.connue** ([l. 904](fichierJs/campagne/campagne.js#L904))
  - **Campagne.soin** ([l. 905](fichierJs/campagne/campagne.js#L905))

## interface

### [triche.js](fichierJs/interface/triche.js)

- **Triche** ([l. 12](fichierJs/interface/triche.js#L12)) — module : CONSOLE DE TRICHE (cachée) : pour se servir et tester plus vite.
  - **Triche.ouvrir** ([l. 514](fichierJs/interface/triche.js#L514))
  - **Triche.fermer** ([l. 519](fichierJs/interface/triche.js#L519))
  - **Triche.executer** ([l. 477](fichierJs/interface/triche.js#L477))
