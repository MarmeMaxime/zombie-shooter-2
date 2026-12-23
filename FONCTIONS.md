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

- **Sauvegarde** ([l. 16](fichierJs/donnees/sauvegarde.js#L16)) — module : SAUVEGARDE - Une seule sauvegarde, versionnée, dans le stockage du navigateur.
  - **Sauvegarde.donnees** ([l. 158](fichierJs/donnees/sauvegarde.js#L158))
  - **Sauvegarde.sauver** ([l. 166](fichierJs/donnees/sauvegarde.js#L166))
  - **Sauvegarde.point_de_restauration** ([l. 189](fichierJs/donnees/sauvegarde.js#L189)) : raison : le texte en français (traduit à l'affichage, menu.js), params :
  - **Sauvegarde.historique** ([l. 184](fichierJs/donnees/sauvegarde.js#L184))
  - **Sauvegarde.restaurer** ([l. 205](fichierJs/donnees/sauvegarde.js#L205))
  - **Sauvegarde.garder_avant_triches** ([l. 216](fichierJs/donnees/sauvegarde.js#L216)) : La vraie progression est mise de côté à la première triche, hors de l'historique (qui finirait par l'effacer).
  - **Sauvegarde.annuler_triches** ([l. 222](fichierJs/donnees/sauvegarde.js#L222))
  - **Sauvegarde.telecharger** ([l. 234](fichierJs/donnees/sauvegarde.js#L234))
  - **Sauvegarde.analyser** ([l. 248](fichierJs/donnees/sauvegarde.js#L248)) : Renvoie { ok, message, retouche } ; n'applique rien si le fichier est invalide
  - **Sauvegarde.importer** ([l. 258](fichierJs/donnees/sauvegarde.js#L258))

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
  - **Son.jouerAmbiance** ([l. 148](fichierJs/moteur/audio.js#L148))
  - **Son.ambiance** ([l. 40](fichierJs/moteur/audio.js#L40)) : 'menu' | 'normal' | 'entrainement' | 'hardcore' | null
  - **Son.setVolume** ([l. 710](fichierJs/moteur/audio.js#L710)) : Réglage d'un volume ('musique' ou 'effets', de 0 à 1), gardé dans la sauvegarde
  - **Son.vibrer** ([l. 1836](fichierJs/moteur/audio.js#L1836)) : Vibrations de la manette. force de 0 à 1, duree en millisecondes.
  - **Son.setVibrations** ([l. 1845](fichierJs/moteur/audio.js#L1845))
  - **Son.vibrations** ([l. 1925](fichierJs/moteur/audio.js#L1925))
  - **Son.volume** ([l. 1926](fichierJs/moteur/audio.js#L1926))
  - **Son.sortieMusique** ([l. 1927](fichierJs/moteur/audio.js#L1927))
  - **Son.effet** ([l. 1928](fichierJs/moteur/audio.js#L1928))
  - **Son.fichier** ([l. 288](fichierJs/moteur/audio.js#L288)) : Joue le MP3 d'un bruitage ; false s'il n'est pas là (on joue alors sa version synthétisée)
  - **Son.FICHIERS** ([l. 241](fichierJs/moteur/audio.js#L241)) : Le nom de l'effet (Son.effet('pompe')) → son fichier.
  - **Son.chanter** ([l. 1853](fichierJs/moteur/audio.js#L1853))
  - **Son.arreterMusique** ([l. 168](fichierJs/moteur/audio.js#L168))
  - **Son.setActif** ([l. 181](fichierJs/moteur/audio.js#L181))
  - **Son.suspendreMusique** ([l. 194](fichierJs/moteur/audio.js#L194))
  - **Son.reprendreMusique** ([l. 195](fichierJs/moteur/audio.js#L195))
  - **Son.longueurMusique** ([l. 1936](fichierJs/moteur/audio.js#L1936))
  - **Son.musiqueCaisse** ([l. 97](fichierJs/moteur/audio.js#L97)) : Les musiques des caisses (lootbox.js) en MP3 :
  - **Son.arreterMusiqueCaisse** ([l. 1938](fichierJs/moteur/audio.js#L1938))
  - **Son.estActif** ([l. 1939](fichierJs/moteur/audio.js#L1939))
  - **Son.contexte** ([l. 338](fichierJs/moteur/audio.js#L338))
  - **Son.ton** ([l. 383](fichierJs/moteur/audio.js#L383)) : Une note : fréquence f1 (ou glissando de f1 à f2), départ et durée en secondes.
  - **Son.bruit** ([l. 363](fichierJs/moteur/audio.js#L363)) : Souffle filtré : coup de feu, explosion, pas lourd…
  - **Son.moteur** ([l. 616](fichierJs/moteur/audio.js#L616)) : Moteur (camion, jeep) : un ronronnement en fond, bien sous la musique.
  - **Son.pluie** ([l. 658](fichierJs/moteur/audio.js#L658)) : Pluie (« Averse ») : du bruit blanc en boucle, filtré comme un crépitement.
  - **Son.pauseBoucles** ([l. 337](fichierJs/moteur/audio.js#L337))
  - **Son.alarme** ([l. 683](fichierJs/moteur/audio.js#L683)) : Alarme de voiture (« Bouchon ») : la sirène à deux tons qui monte et descend, en boucle, jusqu'à ce qu'on l'arrête.
  - **Son.bouton** ([l. 1947](fichierJs/moteur/audio.js#L1947))

## interface

### [options.js](fichierJs/interface/options.js)

- **TOUCHES_DEFAUT** ([l. 10](fichierJs/interface/options.js#L10)) : OPTIONS : son, touches du clavier, langue (bouton ⚙️) - Touches :
- **ACTIONS_TOUCHES** ([l. 19](fichierJs/interface/options.js#L19))
- **Touches** ([l. 21](fichierJs/interface/options.js#L21)) — module
  - **Touches.action** ([l. 31](fichierJs/interface/options.js#L31))
  - **Touches.libelle** ([l. 50](fichierJs/interface/options.js#L50)) : Libellé court d'une action (sa première touche), ou toutes ses touches
  - **Touches.liste** ([l. 29](fichierJs/interface/options.js#L29)) : Sans choix (ou une liste vide d'une ancienne sauvegarde) :
  - **Touches.nom** ([l. 36](fichierJs/interface/options.js#L36))
  - **Touches.changer** ([l. 52](fichierJs/interface/options.js#L52))
  - **Touches.par_defaut** ([l. 64](fichierJs/interface/options.js#L64))
  - **Touches.maj_affichages** ([l. 71](fichierJs/interface/options.js#L71)) : Partout où une touche est écrite : HUD, tutoriel, bouton du pouvoir
- **effets_reduits** ([l. 95](fichierJs/interface/options.js#L95)) : Réduits, l'écran bouge et s'illumine cinq fois moins.
- **doux** ([l. 96](fichierJs/interface/options.js#L96)) : une secousse, ou l'opacité d'un flash
- **Options** ([l. 99](fichierJs/interface/options.js#L99)) — module
  - **Options.ouvrir** ([l. 149](fichierJs/interface/options.js#L149))
  - **Options.remplir_touches** ([l. 115](fichierJs/interface/options.js#L115))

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

- **BOXE_TOILE** ([l. 14](fichierJs/sprites/boxe_sprites.js#L14)) : SPRITES DU COMBAT DE BOXE (« Le Ring ») :
- **GORILLE_TOILE** ([l. 15](fichierJs/sprites/boxe_sprites.js#L15))
- **SPRITES_BOXE** ([l. 17](fichierJs/sprites/boxe_sprites.js#L17)) — module
  - **SPRITES_BOXE.getbrutus**
  - **SPRITES_BOXE.gorille** ([l. 36](fichierJs/sprites/boxe_sprites.js#L36))
  - **SPRITES_BOXE.foule** ([l. 42](fichierJs/sprites/boxe_sprites.js#L42))

## moteur

### [deplacement_joueur.js](fichierJs/moteur/deplacement_joueur.js)

- **chargerImage** ([l. 4](fichierJs/moteur/deplacement_joueur.js#L4)) : JOUEUR : sprites, état, déplacement et animation
- **charger_sprites** ([l. 11](fichierJs/moteur/deplacement_joueur.js#L11)) : Images d'un perso ou d'une tenue : un dossier avec arret.png, tir.png, marche1..8.png
- **SPRITES_PERSO** ([l. 19](fichierJs/moteur/deplacement_joueur.js#L19))
- **joueur** ([l. 22](fichierJs/moteur/deplacement_joueur.js#L22))
- **commandes** ([l. 49](fichierJs/moteur/deplacement_joueur.js#L49)) : État des commandes (clavier et manette écrivent au même endroit) avancer :
- **reset_joueur** ([l. 51](fichierJs/moteur/deplacement_joueur.js#L51))
- **remplacer_joueur** ([l. 67](fichierJs/moteur/deplacement_joueur.js#L67)) : Un autre prend sa place en pleine partie (relais.js, triche.js) :
- **oublier_gestes** ([l. 79](fichierJs/moteur/deplacement_joueur.js#L79)) : Rien ne reste des gestes d'avant : ceux de la dernière partie (dont le flash rouge du coup qui a tué), ou, au relais, ceux du perso qui vient de tomber
- **relacher_commandes** ([l. 83](fichierJs/moteur/deplacement_joueur.js#L83))
- **update_joueur** ([l. 88](fichierJs/moteur/deplacement_joueur.js#L88))
- **animer_tenue** ([l. 123](fichierJs/moteur/deplacement_joueur.js#L123)) : Ce que retiennent les tenues uniques, d'une image à l'autre
- **tenue_unique** ([l. 133](fichierJs/moteur/deplacement_joueur.js#L133)) : Celle que porte le joueur : 'prototype', 'veteran', 'teto', 'celeste', ou undefined
- **joueur_touche** ([l. 136](fichierJs/moteur/deplacement_joueur.js#L136)) : Appelée quand le joueur perd une vie : il clignote en rouge et recule un peu
- **HANCHE_JOUEUR** ([l. 146](fichierJs/moteur/deplacement_joueur.js#L146)) : En plus des images (arrêt, tir, 8 de marche), le corps est animé en deux parties, buste et jambes, coupées à la hanche :
- **FILTRE_TOUCHE** ([l. 147](fichierJs/moteur/deplacement_joueur.js#L147))
- **dessiner_corps** ([l. 150](fichierJs/moteur/deplacement_joueur.js#L150)) : Les jambes (fixes), puis le buste décalé verticalement
- **draw_joueur** ([l. 156](fichierJs/moteur/deplacement_joueur.js#L156))
- **gerer_touche** ([l. 183](fichierJs/moteur/deplacement_joueur.js#L183)) : Les touches sont réglables (options.js) :

### [tir_joueur.js](fichierJs/moteur/tir_joueur.js)

- **img_balle** ([l. 6](fichierJs/moteur/tir_joueur.js#L6)) : ARMES ET PROJECTILES Chaque arme a sa fonction de tir.
- **projectiles** ([l. 8](fichierJs/moteur/tir_joueur.js#L8))
- **explosions** ([l. 9](fichierJs/moteur/tir_joueur.js#L9))
- **arcs** ([l. 10](fichierJs/moteur/tir_joueur.js#L10)) : arcs électriques de la foudre en chaîne
- **auteurs** ([l. 13](fichierJs/moteur/tir_joueur.js#L13)) : Au relais (relais.js), qui a tiré quoi : { tir :
- **noter_auteur** ([l. 14](fichierJs/moteur/tir_joueur.js#L14))
- **auteur_du_tir** ([l. 15](fichierJs/moteur/tir_joueur.js#L15))
- **reset_balles** ([l. 17](fichierJs/moteur/tir_joueur.js#L17))
- **compteurTirs** ([l. 24](fichierJs/moteur/tir_joueur.js#L24))
- **creer_projectile** ([l. 25](fichierJs/moteur/tir_joueur.js#L25))
- **TIRS** ([l. 42](fichierJs/moteur/tir_joueur.js#L42))
- **foudroyer** ([l. 79](fichierJs/moteur/tir_joueur.js#L79)) : Le zombie touché est foudroyé, puis la foudre saute vers le zombie le plus proche de LUI (dans le rayon), puis depuis celui-là, etc.
- **tirer** ([l. 104](fichierJs/moteur/tir_joueur.js#L104))
- **exploser** ([l. 115](fichierJs/moteur/tir_joueur.js#L115))
- **update_balles** ([l. 155](fichierJs/moteur/tir_joueur.js#L155))
- **DUREE_ARC** ([l. 213](fichierJs/moteur/tir_joueur.js#L213))
- **zigzag** ([l. 216](fichierJs/moteur/tir_joueur.js#L216)) : Ligne brisée entre deux points, redessinée à chaque image pour qu'elle grésille
- **draw_arcs** ([l. 226](fichierJs/moteur/tir_joueur.js#L226))
- **draw_balles** ([l. 253](fichierJs/moteur/tir_joueur.js#L253))
- **draw_paillettes** ([l. 323](fichierJs/moteur/tir_joueur.js#L323)) : Une explosion en paillettes : un éclair rose qui s'efface, puis des étoiles qui volent, retombent et scintillent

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
- **trouver_cible** ([l. 106](fichierJs/moteur/zombie.js#L106)) : Zombie touché le plus proche du joueur (le plus à gauche)
- **parMode** ([l. 115](fichierJs/moteur/zombie.js#L115))
- **y_aleatoire** ([l. 117](fichierJs/moteur/zombie.js#L117))
- **espece_voulue** ([l. 124](fichierJs/moteur/zombie.js#L124)) : Le type d'un monstre qui arrive de lui-même :
- **creer_zombie** ([l. 126](fichierJs/moteur/zombie.js#L126))
- **changer_taille** ([l. 147](fichierJs/moteur/zombie.js#L147)) : Un monstre plus grand ou plus petit que d'habitude, les pieds sur la même ligne (la console de triche)
- **intervalle_apparition** ([l. 153](fichierJs/moteur/zombie.js#L153))
- **est_special** ([l. 164](fichierJs/moteur/zombie.js#L164)) : Les tombes comptent tant que le Fossoyeur est là ;
- **gerer_apparitions** ([l. 170](fichierJs/moteur/zombie.js#L170))
- **gerer_teleport** ([l. 195](fichierJs/moteur/zombie.js#L195))
- **ajouter_effet** ([l. 222](fichierJs/moteur/zombie.js#L222))
- **toucher_zombie** ([l. 227](fichierJs/moteur/zombie.js#L227))
- **chronoGrognement** ([l. 263](fichierJs/moteur/zombie.js#L263)) : Grognements : un de temps en temps, plus souvent quand ils sont nombreux (jamais plus d'un toutes les 1,5 s :
- **grogner** ([l. 264](fichierJs/moteur/zombie.js#L264))
- **piloter_apparitions** ([l. 273](fichierJs/moteur/zombie.js#L273)) : Qui fait venir les monstres : le mode Vagues, la mission de campagne, ou les apparitions classiques
- **maj_zombie** ([l. 281](fichierJs/moteur/zombie.js#L281)) : Un monstre avance d'une image. Renvoie false s'il doit disparaître (tombe ouverte…).
- **zombie_passe** ([l. 306](fichierJs/moteur/zombie.js#L306)) : Un monstre a atteint le joueur ou est sorti de l'écran :
- **update_zombies** ([l. 317](fichierJs/moteur/zombie.js#L317))
- **dessiner_etoile** ([l. 342](fichierJs/moteur/zombie.js#L342))
- **dessiner_annonce** ([l. 357](fichierJs/moteur/zombie.js#L357)) : Cercle magique à l'endroit où la magical girl va apparaître
- **dessiner_effets** ([l. 380](fichierJs/moteur/zombie.js#L380))
- **decaler_monde** ([l. 398](fichierJs/moteur/zombie.js#L398)) : Le monde recule de dx (la route de la centrale, quand on avance) :
- **a_l_envers** ([l. 410](fichierJs/moteur/zombie.js#L410)) : Dessiné retourné : le moonwalk de la console, ou un zombie que le Danseur fait danser (il se tourne en rythme).
- **retourner** ([l. 412](fichierJs/moteur/zombie.js#L412)) : Où tombe un point x de son dessin, s'il est retourné
- **draw_zombie** ([l. 414](fichierJs/moteur/zombie.js#L414))
- **draw_zombies** ([l. 434](fichierJs/moteur/zombie.js#L434))

## ennemis

### [boss.js](fichierJs/ennemis/boss.js)

- **frappe_double** ([l. 37](fichierJs/ennemis/boss.js#L37)) : Sous la moitié de leur vie, le Mastodonte et le Fossoyeur frappent deux fois de suite
- **est_boss** ([l. 38](fichierJs/ennemis/boss.js#L38))
- **TOUR_DES_BOSS** ([l. 41](fichierJs/ennemis/boss.js#L41)) : L'ordre d'arrivée en Classique et en Vagues (puis on recommence)
- **boss** ([l. 43](fichierJs/ennemis/boss.js#L43))
- **prochainBoss** ([l. 44](fichierJs/ennemis/boss.js#L44))
- **bossApparus** ([l. 45](fichierJs/ennemis/boss.js#L45))
- **crachats** ([l. 46](fichierJs/ennemis/boss.js#L46))
- **ui_boss** ([l. 47](fichierJs/ennemis/boss.js#L47))
- **reset_boss** ([l. 49](fichierJs/ennemis/boss.js#L49))
- **faire_apparaitre_boss** ([l. 57](fichierJs/ennemis/boss.js#L57))
- **placer_barre_boss** ([l. 79](fichierJs/ennemis/boss.js#L79)) : La barre du boss se place juste sous la barre d'infos, qui peut passer sur deux lignes (écran étroit, mission en cours…) :
- **fin_boss** ([l. 91](fichierJs/ennemis/boss.js#L91))
- **secouer_ecran** ([l. 103](fichierJs/ennemis/boss.js#L103)) : Même tremblement que celui des lootbox (lootbox.js)
- **cracher** ([l. 106](fichierJs/ennemis/boss.js#L106)) : Un crachat d'acide sur la ligne où se trouve le joueur
- **gerer_boss** ([l. 111](fichierJs/ennemis/boss.js#L111))
- **update_crachats** ([l. 147](fichierJs/ennemis/boss.js#L147))
- **draw_crachats** ([l. 159](fichierJs/ennemis/boss.js#L159))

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

- **MORTS** ([l. 19](fichierJs/moteur/morts.js#L19)) : Le corps est ARTICULÉ : on dessine séparément le haut du corps (tête, buste, bras) et les jambes, reliés à la hanche.
- **cadavres** ([l. 27](fichierJs/moteur/morts.js#L27))
- **entre** ([l. 29](fichierJs/moteur/morts.js#L29)) : progression 0 -> 1 entre a et b
- **lisse** ([l. 30](fichierJs/moteur/morts.js#L30)) : départ et arrivée en douceur
- **ajouter_cadavre** ([l. 32](fichierJs/moteur/morts.js#L32))
- **update_cadavres** ([l. 57](fichierJs/moteur/morts.js#L57))
- **pose_articulee** ([l. 86](fichierJs/moteur/morts.js#L86)) : Pose du corps articulé à l'instant c.age :
- **position_hanche** ([l. 131](fichierJs/moteur/morts.js#L131)) : Position de la hanche : les pieds restent au sol, la hanche suit les jambes qui basculent, sans descendre sous l'épaisseur du corps allongé
- **dessiner_corps_articule** ([l. 142](fichierJs/moteur/morts.js#L142)) : Haut du corps et jambes dessinés séparément autour de la hanche
- **draw_cadavres** ([l. 163](fichierJs/moteur/morts.js#L163))

## ennemis

### [pondeuse.js](fichierJs/ennemis/pondeuse.js)

- **eclaboussures** ([l. 8](fichierJs/ennemis/pondeuse.js#L8)) : LA PONDEUSE ET SES LARVES Très lente, 1 PV.

### [infirmier.js](fichierJs/ennemis/infirmier.js)

- **soins** ([l. 9](fichierJs/ennemis/infirmier.js#L9)) : L'INFIRMIER Il avance lentement en boitant.

### [fossoyeur.js](fichierJs/ennemis/fossoyeur.js)

- **pelletees** ([l. 12](fichierJs/ennemis/fossoyeur.js#L12)) : BOSS « LE FOSSOYEUR » (alterne avec le Mastodonte, voir boss.js) - Il s'arrête vers la droite de l'écran et suit la ligne du joueur.
- **jeter_pelletee** ([l. 15](fichierJs/ennemis/fossoyeur.js#L15)) : Une pelletée sur la position actuelle du joueur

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

- **pouvoir** ([l. 11](fichierJs/moteur/pouvoirs.js#L11)) : POUVOIRS SPÉCIAUX Chaque personnage a un pouvoir lié à son arme (CONFIG.pouvoirs) :
- **cfg_pouvoir** ([l. 21](fichierJs/moteur/pouvoirs.js#L21))
- **pouvoir_mission** ([l. 23](fichierJs/moteur/pouvoirs.js#L23)) : Une mission de la campagne peut remplacer le spécial (« Mèche courte » :
- **kills_requis** ([l. 25](fichierJs/moteur/pouvoirs.js#L25)) : Victimes nécessaires pour remplir la jauge (moins avec les améliorations des Vagues)
- **pouvoir_pret** ([l. 26](fichierJs/moteur/pouvoirs.js#L26))
- **reset_pouvoir** ([l. 28](fichierJs/moteur/pouvoirs.js#L28))
- **pouvoir_zombie_tue** ([l. 35](fichierJs/moteur/pouvoirs.js#L35)) : Appelée par toucher_zombie à chaque zombie tué (y compris par un pouvoir)
- **activer_pouvoir** ([l. 45](fichierJs/moteur/pouvoirs.js#L45))
- **centre_zombie** ([l. 59](fichierJs/moteur/pouvoirs.js#L59))
- **zombies_visibles** ([l. 61](fichierJs/moteur/pouvoirs.js#L61)) : (pas ceux qui sont sous terre : seule l'onde de choc les atteint, elle passe par le sol)
- **POUVOIRS** ([l. 63](fichierJs/moteur/pouvoirs.js#L63))
- **update_pouvoir** ([l. 108](fichierJs/moteur/pouvoirs.js#L108))
- **draw_pouvoir** ([l. 152](fichierJs/moteur/pouvoirs.js#L152))
- **draw_flash_pouvoir** ([l. 221](fichierJs/moteur/pouvoirs.js#L221)) : Flash blanc de l'orage, par-dessus tout le reste
- **texte_pouvoir** ([l. 231](fichierJs/moteur/pouvoirs.js#L231))
- **maj_hud_pouvoir** ([l. 233](fichierJs/moteur/pouvoirs.js#L233))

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
  - **Ivresse.niveau** ([l. 21](fichierJs/moteur/ivresse.js#L21)) : niveau : celui de la console ; sous café, c'est toujours le plus fort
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
- **MODES** ([l. 12](fichierJs/moteur/main.js#L12)) : Classique n'a pas de module ; les autres en ont un :
- **comme_classique** ([l. 14](fichierJs/moteur/main.js#L14)) : Les monstres, les boss et la nuit y viennent tout seuls (le Relais ne change que celui qui joue)
- **du_mode** ([l. 15](fichierJs/moteur/main.js#L15))
- **ctx** ([l. 19](fichierJs/moteur/main.js#L19)) : opaque (le décor couvre tout) : moins de travail pour l'affichage
- **REFERENCE** ([l. 30](fichierJs/moteur/main.js#L30)) : Le canvas couvre toute la page et est dessiné à la résolution réelle de l'écran (net, pas d'image étirée).
- **MONDE** ([l. 31](fichierJs/moteur/main.js#L31))
- **redimensionner** ([l. 33](fichierJs/moteur/main.js#L33))
- **maj_echelle_ui** ([l. 47](fichierJs/moteur/main.js#L47)) : Échelle de l'interface (menus, HUD, boutons) :
- **dessiner** ([l. 54](fichierJs/moteur/main.js#L54))
- **dessiner_effets_ecran** ([l. 92](fichierJs/moteur/main.js#L92)) : Le café bizarre (ou la console) : par-dessus tout le reste
- **ui** ([l. 97](fichierJs/moteur/main.js#L97))
- **etat** ([l. 110](fichierJs/moteur/main.js#L110))
- **TRICHES** ([l. 122](fichierJs/moteur/main.js#L122)) : Les triches qui durent (la console cachée :
- **triches_actives** ([l. 137](fichierJs/moteur/main.js#L137))
- **idAnimation** ([l. 139](fichierJs/moteur/main.js#L139))
- **dernierInstant** ([l. 140](fichierJs/moteur/main.js#L140))
- **partie_en_cours** ([l. 142](fichierJs/moteur/main.js#L142))
- **ecran_pause** ([l. 145](fichierJs/moteur/main.js#L145))
- **mettre_en_pause** ([l. 148](fichierJs/moteur/main.js#L148)) : ecran = false : pause sans l'écran « PAUSE » (quand le sergent parle)
- **scene_en_cours** ([l. 170](fichierJs/moteur/main.js#L170)) : Une discussion : quelqu'un parle pendant la partie (elle est déjà figée), ou une scène de la campagne se joue, avant ou après une mission.
- **en_discussion** ([l. 171](fichierJs/moteur/main.js#L171))
- **pauseDiscussion** ([l. 172](fichierJs/moteur/main.js#L172))
- **mettre_discussion_en_pause** ([l. 174](fichierJs/moteur/main.js#L174))
- **ouvrir_pause** ([l. 184](fichierJs/moteur/main.js#L184))
- **fermer_pause** ([l. 185](fichierJs/moteur/main.js#L185))
- **DECOMPTE** ([l. 189](fichierJs/moteur/main.js#L189)) : On sort de l'écran PAUSE : 3, 2, 1, le temps de reprendre ses repères.
- **reprise** ([l. 190](fichierJs/moteur/main.js#L190)) : le minuteur du décompte
- **reprendre_partie** ([l. 191](fichierJs/moteur/main.js#L191))
- **arreter_decompte** ([l. 205](fichierJs/moteur/main.js#L205))
- **annuler_reprise** ([l. 213](fichierJs/moteur/main.js#L213)) : Rend true si un décompte était en cours (l'écran PAUSE est alors de retour)
- **passer_discussion** ([l. 220](fichierJs/moteur/main.js#L220)) : Toute la discussion d'un coup (Tab, Y à la manette)
- **sansEcranMuet** ([l. 250](fichierJs/moteur/main.js#L250)) : … et reprennent au retour dans l'onglet (l'écran PAUSE, lui, attend qu'on le ferme)
- **mission_finie** ([l. 260](fichierJs/moteur/main.js#L260)) : Mission déjà finie (on écoutait le débriefing ou sa scène de fin) :
- **confirmations** ([l. 263](fichierJs/moteur/main.js#L263)) : RECOMMENCER et ABANDONNER sont juste sous REPRENDRE :
- **oublier_confirmations** ([l. 264](fichierJs/moteur/main.js#L264))
- **avec_confirmation** ([l. 265](fichierJs/moteur/main.js#L265))
- **afficher_bandeau** ([l. 306](fichierJs/moteur/main.js#L306)) : Bandeau animé au centre de l'écran (vagues, nuit, objets ;
- **minutes_secondes** ([l. 316](fichierJs/moteur/main.js#L316)) : 84 secondes : « 1:24 »
- **maj_temps** ([l. 319](fichierJs/moteur/main.js#L319)) : (Boss à la chaîne : le chrono s'arrête au dernier boss)
- **maj_hud** ([l. 321](fichierJs/moteur/main.js#L321))
- **ont_joue** ([l. 335](fichierJs/moteur/main.js#L335)) : Tous ceux qui ont joué dans cette partie (au relais, il peut y en avoir quatre)
- **ajuster_milieu** ([l. 338](fichierJs/moteur/main.js#L338)) : Le milieu de la barre ne touche jamais les côtés :
- **ajouter_score** ([l. 355](fichierJs/moteur/main.js#L355))
- **payer_vie** ([l. 362](fichierJs/moteur/main.js#L362)) : Une vie payée, et la suivante plus chère (jusqu'au plafond)
- **achat_permis** ([l. 369](fichierJs/moteur/main.js#L369)) : Mode Vagues : les vies s'achètent uniquement entre deux vagues (vagues.js) ;
- **acheter_vie** ([l. 370](fichierJs/moteur/main.js#L370))
- **perdre_vie** ([l. 376](fichierJs/moteur/main.js#L376))
- **boucle** ([l. 401](fichierJs/moteur/main.js#L401))
- **avancer_partie** ([l. 422](fichierJs/moteur/main.js#L422)) : Un pas de la partie : le temps, puis tout ce qui bouge
- **arreter_boucle** ([l. 443](fichierJs/moteur/main.js#L443))
- **init_game** ([l. 454](fichierJs/moteur/main.js#L454)) : tuto = true : entraînement (tutoriel.js), connu dès le départ pour que la toute première image montre déjà le camp et que la marche démarre directement variante :
- **quitter_partie** ([l. 513](fichierJs/moteur/main.js#L513))
- **points_en_cranes** ([l. 530](fichierJs/moteur/main.js#L530)) : Les points qui deviennent des crânes : ce qui reste, sans les points offerts (on dépense ceux-là d'abord)
- **game_over** ([l. 532](fichierJs/moteur/main.js#L532))
- **FIN_ORIGINE** ([l. 550](fichierJs/moteur/main.js#L550)) : Titre et texte de l'écran de fin : ceux d'origine (gardés au premier affichage, donc déjà traduits), ou ceux d'une mission de campagne
- **habiller_fin** ([l. 551](fichierJs/moteur/main.js#L551))
- **remplir_bilan** ([l. 566](fichierJs/moteur/main.js#L566))
- **rejouer** ([l. 601](fichierJs/moteur/main.js#L601)) : La même partie, depuis le début (écran de fin, ou RECOMMENCER dans la pause)
- **ouvertureFin** ([l. 606](fichierJs/moteur/main.js#L606)) : Raccourcis de l'écran de fin : Entrée pour réessayer, Échap pour le menu.

## interface

### [cafe.js](fichierJs/interface/cafe.js)

- **Cafe** ([l. 8](fichierJs/interface/cafe.js#L8)) — module : LA RÉSERVE DU TORRÉFACTEUR (les dessins de la caisse au café, lootbox.js) Un comptoir en pixel art :
  - **Cafe.IMAGES** ([l. 22](fichierJs/interface/cafe.js#L22))
  - **Cafe.PORTRAITS** ([l. 246](fichierJs/interface/cafe.js#L246))
  - **Cafe.OUVERTURE** ([l. 10](fichierJs/interface/cafe.js#L10)) : secondes entre le départ du moulin et l'objet (calé sur le suspense)
  - **Cafe.montrer**
  - **Cafe.moudre**
  - **Cafe.parler**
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
- **SonLoot** ([l. 450](fichierJs/interface/lootbox.js#L450)) — module : SONS DE LOOTBOX : les MP3 de assets/son/bruitages/caisses/ et assets/son/musiques/ (audio.js), sinon synthétisés (Web Audio)
  - **SonLoot.musique** ([l. 660](fichierJs/interface/lootbox.js#L660))
  - **SonLoot.suspense** ([l. 683](fichierJs/interface/lootbox.js#L683))
  - **SonLoot.voix** ([l. 459](fichierJs/interface/lootbox.js#L459)) : Une syllabe de Monsieur Andrée : basse, ronde et posée
  - **SonLoot.couper** ([l. 492](fichierJs/interface/lootbox.js#L492))
  - **SonLoot.tick** ([l. 688](fichierJs/interface/lootbox.js#L688)) : Clic de la roulette, un peu plus aigu quand ça ralentit (suspense) (chacun :
  - **SonLoot.ouverture** ([l. 1082](fichierJs/interface/lootbox.js#L1082)) : La musique de l'onglet revient une fois la fanfare passée (sauf si l'écran a été rouvert :
  - **SonLoot.revelation** ([l. 739](fichierJs/interface/lootbox.js#L739))
- **EffetsLoot** ([l. 704](fichierJs/interface/lootbox.js#L704)) — module : EFFETS VISUELS : lumière, tremblement de l'écran, confettis
  - **EffetsLoot.revelation** ([l. 739](fichierJs/interface/lootbox.js#L739))
  - **EffetsLoot.trembler** ([l. 708](fichierJs/interface/lootbox.js#L708))
- **LootUI** ([l. 755](fichierJs/interface/lootbox.js#L755)) — module : INTERFACE : écran des caisses (roulette et café) ;
  - **LootUI.maj_soldes** ([l. 786](fichierJs/interface/lootbox.js#L786))
  - **LootUI.dire** ([l. 854](fichierJs/interface/lootbox.js#L854)) : Son portrait et une phrase dans la zone z (clic :
  - **LootUI.dit** ([l. 876](fichierJs/interface/lootbox.js#L876)) : une phrase précise (cafe_bizarre.js)
  - **LootUI.occupe**

### [tenues_uniques.js](fichierJs/interface/tenues_uniques.js)

- **TenuesUniques** ([l. 14](fichierJs/interface/tenues_uniques.js#L14)) — module : LES TENUES UNIQUES Chaque perso en a une, et elle bouge toute seule (LOOT.skins :
  - **TenuesUniques.dessiner** ([l. 413](fichierJs/interface/tenues_uniques.js#L413)) : Un perso dans sa tenue unique, en (x, y), taille l × h ;
  - **TenuesUniques.aura_rafale** ([l. 112](fichierJs/interface/tenues_uniques.js#L112)) : Autour de lui pendant la Rafale : une aura qui bat, et une onde quand elle se déclenche (age :
  - **TenuesUniques.teto_repos** ([l. 230](fichierJs/interface/tenues_uniques.js#L230)) : À l'arrêt : elle respire, ses anglaises se balancent, et elle cligne des yeux
  - **TenuesUniques.teto_foreuse** ([l. 236](fichierJs/interface/tenues_uniques.js#L236))
  - **TenuesUniques.teto_etincelles** ([l. 249](fichierJs/interface/tenues_uniques.js#L249)) : Des étincelles giclent des deux pointes
  - **TenuesUniques.tomber** ([l. 341](fichierJs/interface/tenues_uniques.js#L341))
  - **TenuesUniques.maj_pluie** ([l. 345](fichierJs/interface/tenues_uniques.js#L345))
  - **TenuesUniques.dessiner_pluie** ([l. 383](fichierJs/interface/tenues_uniques.js#L383))
  - **TenuesUniques.BELE** ([l. 130](fichierJs/interface/tenues_uniques.js#L130)) : après l'onde de choc, la chèvre retombe et proteste
  - **TenuesUniques.reset** ([l. 425](fichierJs/interface/tenues_uniques.js#L425))

### [premium.js](fichierJs/interface/premium.js)

- **PREMIUM** ([l. 8](fichierJs/interface/premium.js#L8)) : LA BOUTIQUE PREMIUM : une fausse boutique On n'y paie jamais rien :

### [succes.js](fichierJs/interface/succes.js)

- **SV** ([l. 6](fichierJs/interface/succes.js#L6)) : SUCCÈS ET TITRES Chaque succès a une valeur à atteindre, rapporte des crânes et débloque un titre affiché dans le menu.
- **totalTues** ([l. 7](fichierJs/interface/succes.js#L7))
- **meilleur** ([l. 8](fichierJs/interface/succes.js#L8))
- **campagne_reussies** ([l. 10](fichierJs/interface/succes.js#L10)) : Missions de campagne d'un chapitre réussies dans l'une des difficultés données
- **SUCCES** ([l. 14](fichierJs/interface/succes.js#L14)) : (les descriptions des Vétérans et de Légende reçoivent leur nombre de missions dans missions.js)
- **COMMENTAIRES_SUCCES** ([l. 132](fichierJs/interface/succes.js#L132)) : Un petit commentaire pour chaque succès (affiché sous sa description)
- **ORDRE_SUCCES** ([l. 219](fichierJs/interface/succes.js#L219)) : Ordre d'affichage : progression d'un joueur, du premier zombie aux défis de fin (le code au-dessus reste rangé par thème).
- **Succes** ([l. 232](fichierJs/interface/succes.js#L232)) — module
  - **Succes.zombie_tue** ([l. 275](fichierJs/interface/succes.js#L275)) : (une partie trichée ne compte pas : etat.triche, triche.js)
  - **Succes.seconde** ([l. 285](fichierJs/interface/succes.js#L285)) : Appelé une fois par seconde pendant la partie
  - **Succes.fin_partie** ([l. 297](fichierJs/interface/succes.js#L297))
  - **Succes.apres_caisse** ([l. 315](fichierJs/interface/succes.js#L315)) : Après la roulette : les succès des caisses (les compteurs, eux, sont déjà à jour :
  - **Succes.notifier** ([l. 243](fichierJs/interface/succes.js#L243)) : Bandeau partagé par les succès et les missions (missions.js)
  - **Succes.verifier** ([l. 257](fichierJs/interface/succes.js#L257))
  - **Succes.compter** ([l. 308](fichierJs/interface/succes.js#L308)) : Compteur générique de la sauvegarde (esquives, sprints stoppés…)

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
- **lancer_combat** ([l. 156](fichierJs/interface/menu.js#L156))
- **retour_menu_principal** ([l. 167](fichierJs/interface/menu.js#L167))
- **ecran_save** ([l. 177](fichierJs/interface/menu.js#L177))
- **message_save** ([l. 178](fichierJs/interface/menu.js#L178))
- **resume** ([l. 180](fichierJs/interface/menu.js#L180))
- **remplir_ecran_save** ([l. 186](fichierJs/interface/menu.js#L186))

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
  - **Instructeur.visage** ([l. 57](fichierJs/campagne/tutoriel.js#L57)) : Visage dessiné dans un canvas (bouche ouverte ou fermée)
  - **Instructeur.parler** ([l. 73](fichierJs/campagne/tutoriel.js#L73))
  - **Instructeur.valider** ([l. 122](fichierJs/campagne/tutoriel.js#L122))
  - **Instructeur.revenir** ([l. 133](fichierJs/campagne/tutoriel.js#L133)) : La réplique précédente : comme si on acceptait celle-ci, mais dans l'autre sens
  - **Instructeur.passer** ([l. 142](fichierJs/campagne/tutoriel.js#L142)) : Toute la discussion d'un coup : chaque réplique est acceptée sans attendre, avec ce qu'elle déclenche.
  - **Instructeur.figer** ([l. 148](fichierJs/campagne/tutoriel.js#L148))
  - **Instructeur.cacher** ([l. 157](fichierJs/campagne/tutoriel.js#L157))
  - **Instructeur.ouvert** ([l. 109](fichierJs/campagne/tutoriel.js#L109))
  - **Instructeur.parleEncore**
  - **Instructeur.nom**
- **commande** ([l. 180](fichierJs/campagne/tutoriel.js#L180)) : Nom d'une commande pour les consignes : la touche choisie
- **poteaux** ([l. 186](fichierJs/campagne/tutoriel.js#L186)) : Il se débat au poteau ; abattu, son corps tombe et le poteau reste debout.
- **Tutoriel** ([l. 202](fichierJs/campagne/tutoriel.js#L202)) — module
  - **Tutoriel.demarrer** ([l. 279](fichierJs/campagne/tutoriel.js#L279))
  - **Tutoriel.maj** ([l. 290](fichierJs/campagne/tutoriel.js#L290)) : Appelée à chaque image de la partie (main.js)
  - **Tutoriel.arreter** ([l. 305](fichierJs/campagne/tutoriel.js#L305))
- **Conseils** ([l. 316](fichierJs/campagne/tutoriel.js#L316)) — module
  - **Conseils.monstre**
  - **Conseils.pouvoir_pret** ([l. 329](fichierJs/campagne/tutoriel.js#L329))
  - **Conseils.score_vert** ([l. 330](fichierJs/campagne/tutoriel.js#L330))

## moteur

### [surprises.js](fichierJs/moteur/surprises.js)

- **Surprises** ([l. 14](fichierJs/moteur/surprises.js#L14)) — module : LES SURPRISES DU MODE VAGUES (vagues.js les appelle) De temps en temps, à partir de la 3e vague, une seule par vague :
  - **Surprises.SORTES** ([l. 16](fichierJs/moteur/surprises.js#L16))
  - **Surprises.demarrer** ([l. 30](fichierJs/moteur/surprises.js#L30))
  - **Surprises.preparer** ([l. 32](fichierJs/moteur/surprises.js#L32)) : Une vague commence : lui réserve-t-on quelque chose ?
  - **Surprises.arreter** ([l. 40](fichierJs/moteur/surprises.js#L40))
  - **Surprises.lancer** ([l. 77](fichierJs/moteur/surprises.js#L77)) : Rend false si ce n'est pas possible ici :
  - **Surprises.maj** ([l. 83](fichierJs/moteur/surprises.js#L83))
  - **Surprises.ramasser** ([l. 250](fichierJs/moteur/surprises.js#L250)) : Fin de la vague : ce qui restait par terre est ramassé
  - **Surprises.tiree** ([l. 242](fichierJs/moteur/surprises.js#L242)) : Un tir l'ouvre, s'il ne touche pas un monstre avant elle (tir_joueur.js)
  - **Surprises.souffle** ([l. 248](fichierJs/moteur/surprises.js#L248))
  - **Surprises.dessiner_derriere** ([l. 207](fichierJs/moteur/surprises.js#L207))
  - **Surprises.joueur_derriere** ([l. 206](fichierJs/moteur/surprises.js#L206))
  - **Surprises.dessiner_brouillard** ([l. 313](fichierJs/moteur/surprises.js#L313)) : Il cache la moitié droite de l'écran, par-dessus les monstres
  - **Surprises.dessiner_alerte** ([l. 220](fichierJs/moteur/surprises.js#L220)) : L'alerte, par-dessus la nuit : la voie clignote, et des flèches montrent d'où il arrive
  - **Surprises.train_la** ([l. 334](fichierJs/moteur/surprises.js#L334))
  - **Surprises.phare** ([l. 336](fichierJs/moteur/surprises.js#L336)) : Le bout de ses phares, dans la nuit (nuit.js)
  - **Surprises.danger** ([l. 338](fichierJs/moteur/surprises.js#L338)) : À cette hauteur, le perso serait sur la voie du train qui arrive (le simulateur)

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

### [sur_mesure.js](fichierJs/moteur/sur_mesure.js)

- **SurMesure** ([l. 10](fichierJs/moteur/sur_mesure.js#L10)) — module : PARTIE SUR MESURE Le joueur choisit le décor, le jour ou la nuit, la vitesse des monstres et ceux qui viennent (l'écran :
  - **SurMesure.demarrer** ([l. 64](fichierJs/moteur/sur_mesure.js#L64))
  - **SurMesure.maj** ([l. 78](fichierJs/moteur/sur_mesure.js#L78)) : Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
  - **SurMesure.fin** ([l. 95](fichierJs/moteur/sur_mesure.js#L95))
  - **SurMesure.record**
  - **SurMesure.decor**
  - **SurMesure.MONSTRES** ([l. 46](fichierJs/moteur/sur_mesure.js#L46))
  - **SurMesure.connu** ([l. 47](fichierJs/moteur/sur_mesure.js#L47))
  - **SurMesure.pris** ([l. 49](fichierJs/moteur/sur_mesure.js#L49)) : On garde ceux qu'il a renvoyés : un monstre tout juste rencontré est donc invité d'office
  - **SurMesure.basculer** ([l. 52](fichierJs/moteur/sur_mesure.js#L52)) : Il en faut au moins un : on ne peut pas renvoyer le dernier
  - **SurMesure.lieu** ([l. 34](fichierJs/moteur/sur_mesure.js#L34))
  - **SurMesure.lieu_suivant** ([l. 35](fichierJs/moteur/sur_mesure.js#L35))
  - **SurMesure.changer_nuit** ([l. 42](fichierJs/moteur/sur_mesure.js#L42))
  - **SurMesure.vitesse_suivante** ([l. 41](fichierJs/moteur/sur_mesure.js#L41))
  - **SurMesure.nuit** ([l. 101](fichierJs/moteur/sur_mesure.js#L101))
  - **SurMesure.vitesse**

### [relais.js](fichierJs/moteur/relais.js)

- **Relais** ([l. 11](fichierJs/moteur/relais.js#L11)) — module : LE RELAIS Toute l'équipe à la suite, une seule vie chacun :
  - **Relais.demarrer** ([l. 66](fichierJs/moteur/relais.js#L66)) : (init_game a déjà mis en place le premier de l'équipe)
  - **Relais.maj** ([l. 79](fichierJs/moteur/relais.js#L79))
  - **Relais.releve** ([l. 85](fichierJs/moteur/relais.js#L85)) : Celui qui jouait est tombé : true si quelqu'un prend sa place (ce qu'il avait lancé reste en l'air)
  - **Relais.vies** ([l. 128](fichierJs/moteur/relais.js#L128)) : Dans la barre du haut, l'équipe à la place des cœurs :
  - **Relais.fin** ([l. 151](fichierJs/moteur/relais.js#L151)) : L'écran de fin (main.js : habiller_fin, remplir_bilan)
  - **Relais.record** ([l. 159](fichierJs/moteur/relais.js#L159))
  - **Relais.garder** ([l. 141](fichierJs/moteur/relais.js#L141)) : En quittant la partie, même abandonnée (main.js)
  - **Relais.dessiner_bulle** ([l. 105](fichierJs/moteur/relais.js#L105)) : La bulle de celui qui vient d'entrer, sous lui
  - **Relais.equipe_choisie** ([l. 44](fichierJs/moteur/relais.js#L44))
  - **Relais.deplacer** ([l. 49](fichierJs/moteur/relais.js#L49)) : Avance (-1) ou recule (1) quelqu'un d'une place
  - **Relais.meilleur** ([l. 57](fichierJs/moteur/relais.js#L57)) : Le meilleur temps d'une équipe de cette taille, en secondes (0 :
  - **Relais.dessiner_dessus** ([l. 163](fichierJs/moteur/relais.js#L163))
  - **Relais.intouchable** ([l. 164](fichierJs/moteur/relais.js#L164))
  - **Relais.ont_joue** ([l. 165](fichierJs/moteur/relais.js#L165))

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
  - **Boxe.demarrer** ([l. 26](fichierJs/campagne/chapitre2/boxe.js#L26))
  - **Boxe.arreter** ([l. 39](fichierJs/campagne/chapitre2/boxe.js#L39))
  - **Boxe.actif** ([l. 43](fichierJs/campagne/chapitre2/boxe.js#L43))
  - **Boxe.commencer** ([l. 46](fichierJs/campagne/chapitre2/boxe.js#L46)) : Après la présentation (les répliques d'avant-combat) :
  - **Boxe.maj** ([l. 317](fichierJs/campagne/chapitre2/boxe.js#L317))
  - **Boxe.dessiner** ([l. 365](fichierJs/campagne/chapitre2/boxe.js#L365))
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
  - **Campagne.demarrer** ([l. 157](fichierJs/campagne/campagne.js#L157))
  - **Campagne.arreter** ([l. 203](fichierJs/campagne/campagne.js#L203))
  - **Campagne.fermer_scene** ([l. 483](fichierJs/campagne/campagne.js#L483)) : On quitte la partie pendant une scène (de fin de mission) :
  - **Campagne.figer_scene** ([l. 528](fichierJs/campagne/campagne.js#L528)) : L'écran PAUSE s'ouvre par-dessus la scène :
  - **Campagne.recommencer_scene** ([l. 536](fichierJs/campagne/campagne.js#L536))
  - **Campagne.passer_scene**
  - **Campagne.finale**
  - **Campagne.termine**
  - **Campagne.maj** ([l. 233](fichierJs/campagne/campagne.js#L233)) : Appelée à chaque image à la place des apparitions du mode classique (zombie.js)
  - **Campagne.tue** ([l. 264](fichierJs/campagne/campagne.js#L264)) : Un zombie est tombé : objectif atteint ?
  - **Campagne.fin** ([l. 307](fichierJs/campagne/campagne.js#L307))
  - **Campagne.lancer** ([l. 438](fichierJs/campagne/campagne.js#L438)) : perso : celui qu'on a choisi, pour une mission qui se joue au choix (m.persos)
  - **Campagne.ouvrir** ([l. 747](fichierJs/campagne/campagne.js#L747))
  - **Campagne.maj_continuer** ([l. 756](fichierJs/campagne/campagne.js#L756))
  - **Campagne.etape** ([l. 100](fichierJs/campagne/campagne.js#L100))
  - **Campagne.dessiner_nuit** ([l. 353](fichierJs/campagne/campagne.js#L353)) : Mission de nuit : à la lampe (nuit.js), avec les néons du quai dans le métro
  - **Campagne.dessiner_sol** ([l. 342](fichierJs/campagne/campagne.js#L342)) : Sous les zombies : ce que dessinent les règles (le camion, Brutus, le pont, les murets…)
  - **Campagne.dessiner_dessus** ([l. 347](fichierJs/campagne/campagne.js#L347)) : Par-dessus tout le reste : ce que dessinent les règles, et ce que dit un perso sans arrêter le jeu
  - **Campagne.balle** ([l. 882](fichierJs/campagne/campagne.js#L882))
  - **Campagne.miroir** ([l. 883](fichierJs/campagne/campagne.js#L883))
  - **Campagne.decor** ([l. 884](fichierJs/campagne/campagne.js#L884))
  - **Campagne.pouvoir** ([l. 885](fichierJs/campagne/campagne.js#L885))
  - **Campagne.cible** ([l. 886](fichierJs/campagne/campagne.js#L886))
  - **Campagne.finir** ([l. 887](fichierJs/campagne/campagne.js#L887))
  - **Campagne.voir_scene** ([l. 792](fichierJs/campagne/campagne.js#L792)) : L'intro ou l'outro d'une mission, même jamais jouée (la console de triche)
  - **Campagne.reussie** ([l. 90](fichierJs/campagne/campagne.js#L90))
  - **Campagne.connue** ([l. 889](fichierJs/campagne/campagne.js#L889))
  - **Campagne.soin** ([l. 890](fichierJs/campagne/campagne.js#L890))

## interface

### [triche.js](fichierJs/interface/triche.js)

- **Triche** ([l. 12](fichierJs/interface/triche.js#L12)) — module : CONSOLE DE TRICHE (cachée) : pour se servir et tester plus vite.
  - **Triche.ouvrir** ([l. 532](fichierJs/interface/triche.js#L532))
  - **Triche.fermer** ([l. 537](fichierJs/interface/triche.js#L537))
  - **Triche.executer** ([l. 495](fichierJs/interface/triche.js#L495))
