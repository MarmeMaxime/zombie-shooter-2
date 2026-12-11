# Zombie Shooter 2 — version 1.4.3

Jeu de tir en pixel art dans le navigateur : les zombies arrivent par la droite,
tu les retiens le plus longtemps possible. Deux difficultés (Normal et Hardcore),
trois façons de jouer (Classique, Vagues et Campagne), sur PC, téléphone ou à la manette.

## Jouer

Ouvre `index.html` dans un navigateur récent (aucune installation, aucun serveur).
La progression est enregistrée dans le navigateur ; elle peut être téléchargée et
réimportée depuis le menu 💾.

Au lancement d'un combat, on choisit le mode :

- **♾ Classique** : les zombies arrivent sans fin, de plus en plus nombreux. Les
  points achètent des vies en cours de partie (touche V). De temps en temps, la
  nuit tombe : 40 s à la lampe torche, où chaque victime rapporte 50 % de points en plus.
- **🌊 Vagues** : une vague à la fois, une boutique entre chaque vague (vie,
  cadence de tir, vitesse, recharge du pouvoir), un boss toutes les 5 vagues.
  Après chaque boss, le décor change (désert, ville, métro), et certaines vagues
  se jouent de nuit, à la lampe (+50 % de points).
- **📖 Campagne** : l'histoire du camp que le soldat protège, avec sous terre un
  labo qui cherche un remède. Chapitre 1, « La Recrue », en cinq missions, chacune
  avec son intro dans le camp et jouable en normal comme en hardcore :
  1. « Premier contact » : repousser la première attaque.
  2. « Couvre-feu » : de nuit, à la lampe torche.
  3. « La Livraison » : escorter un camion jusqu'au camp (premiers Tanks).
  4. « La Brèche » : couvrir la réparation du mur (premiers Joggeurs).
  5. « Coup de foudre » : une horde, puis la Mastodonte, échantillon du labo qui a muté.

  Chapitre 2, « Le Cogneur » : l'arrivée de Brutus, puis son histoire, qu'il raconte
  au coin du feu et qu'on joue avec lui :
  1. « La Débandade » : à l'ouest (l'écran est en miroir), une horde qui fuit
     quelque chose… et la rencontre avec Brutus. Une fin secrète s'y cache.
  2. « Déménagement express » : en ville, le jour où tout a commencé.
  3. « Terminus » : la fuite par le métro, dans le noir (premiers Infirmiers).
  4. « Le Ring » : un combat de boxe contre Gégé, un ancien collègue qui a muté en
     gorille, pour regagner son fusil. Tir pour frapper, Haut ou Bas pour esquiver
     quand Gégé prévient (« ! ») ; une esquive au dernier moment le laisse ouvert pour
     un contre, et ★ lance l'uppercut quand la rage est pleine.
  5. « La Longue Marche » : des mois dans le désert, puis le Fossoyeur. Le lendemain,
     Brutus voit le mur du camp : la boucle se referme sur « La Débandade ».

  Chapitre 3, « L'Artificière » : le Sergent demande des démineurs, le
  génie n'a plus que Mira, qui donne un nom à chacune de ses bombes.
  1. « Mèche courte » : en route vers l'ouest, en panne d'essence juste après un pont, une horde aux trousses.
     Le spécial de Mira ne lance pas le Tapis de bombes : chaque fois, une charge
     se colle au pont. Quatre charges, et le pont saute avec la horde.
  2. « Averse » : à pied vers l'ouest et le camp, d'autres zombies aux trousses, l'orage éclate. Sous la pluie, les mèches prennent
     l'eau (explosions plus petites) et le rideau de pluie cache le fond du terrain ;
     les éclaircies sont le moment de frapper. Arrivée du Pourri et de son Rampant.
  3. « Promenade du soir » : un lotissement au coucher du soleil, où les morts promènent encore
     leur chien (arrivée du Promeneur). Les murets de pierre des jardins arrêtent les
     explosions et tombent au troisième coup ; les morts les enjambent, les chiens sautent
     par-dessus, le Tapis de bombes passe au-dessus. Pour l'instant, une seule rue.
  4. « Bouchon » (en miroir : cette fois, Mira avance vers le camp) : la nationale bouchée
     par les voitures du premier jour, à moitié démontées. Une grenade sur une voiture
     déclenche son alarme : les monstres s'y regroupent, et une seule grenade les emporte.
     Chaque voiture ne sonne qu'une fois. En hardcore, la Diva couvre les alarmes.
  5. « La Casse » : au bout de la nationale, devant une casse, à une colline du camp. Ceux
     de la nationale l'ont suivie ; puis le Ferrailleur, celui qui démontait les voitures,
     rentre chez lui par la même route. L'épilogue : Mira arrive enfin au camp, où l'attendent
     le Sergent, Brutus et le Soldat.

  Chaque mission garde son meilleur temps et ses vies restantes ; on peut revoir son
  intro et, une fois réussie, son outro. Chaque chapitre se termine sur un épilogue.
  Le camp s'affiche derrière le menu et grandit avec la campagne (palissade et tour
  de guet après « La Brèche », la tente de Brutus après « La Débandade »).

À la toute première partie, le Sergent propose un **entraînement** (on peut le
refaire à tout moment depuis l'aide-mémoire « ? »).

| Action | Clavier | Tactile | Manette |
|---|---|---|---|
| Monter / descendre | ↑ ↓, Z / W, S | joystick | stick gauche, croix |
| Tirer | Espace | TIR (maintenu : tir auto) | A ou gâchette droite (maintenu : tir auto) |
| Pouvoir spécial | E ou Maj | ★ | X, LB ou RB |
| Acheter une vie (Classique) | V | V | Y |
| Pause | Échap ou P | ⏸ | Start |
| Écran de fin : réessayer / menu | Entrée / Échap | boutons | A / B |

Dans les menus, à la manette : A pour jouer ou valider, B pour revenir.
Les touches du clavier se changent dans les **Options ⚙️**, qui règlent aussi le
son (musique, bruitages), les vibrations (téléphone Android et manette) et la
langue : français, anglais, espagnol… et zombie.

## Personnages

On commence avec le Soldat ; chaque personnage suivant se débloque en réussissant
3 défis avec le précédent.

| Perso | Arme | Pouvoir spécial |
|---|---|---|
| Soldat | Fusil : longue portée, une cible | Rafale : tir automatique pendant 3 s |
| Brutus | Fusil à pompe : 5 plombs en éventail | Onde de choc : la terre se fend sur tout l'écran, chaque zombie perd un PV et reste étourdi |
| Mira | Lance-grenades : dégâts de zone | Tapis de bombes : 6 obus |
| Lassie | Fusil électrique : la foudre saute sur 3 zombies | Orage : frappe tous les zombies à l'écran |

## Ennemis

Zombie, Tank, Magical girl (hardcore, se téléporte), Joggeur (charge quand il est
aligné), Anti-émeute (3 PV, un seul par tir, arrête la foudre), Pondeuse (éclate en
larves), Infirmier (soigne les zombies autour de lui), Boxeur (hardcore, esquive un
tir puis s'essouffle), Pourri (tombe au premier tir, puis continue en Rampant au ras
du sol ; les deux comptent pour une victime), Promeneur (son chien zigzague en laisse
devant lui ; maître tué d'abord, le chien est lâché), Diva (hardcore, s'arrête pour
chanter : à la dernière note, une horde arrive), et trois boss à tour de rôle : le
Mastodonte, le Fossoyeur et le Ferrailleur (chaque tir arrache une pièce de son
armure de ferraille, il fait rouler des pneus et des bidons ; nu, il creuse pour se
refaire une armure, et c'est là qu'il est vulnérable). Un ennemi spécial prend la
place d'un zombie normal (ou d'un zombie entier pour ceux qui viennent à deux), et
leur nombre à l'écran est plafonné.
Chaque monstre rencontré rejoint le **bestiaire 📖**, avec sa fiche.

## Contenu

- Caisses de butin (parodie assumée, monnaie du jeu uniquement) : 20 tenues,
  3 skins universels, déchets, et un skin Unique par perso (0,001 %, jamais en double,
  avec son effet : halo, paillettes, étoiles…). 100 💀 la caisse, à ouvrir une par une, par 5 ou par 10 ;
  un légendaire (ou mieux) est garanti au bout de 100 caisses sans, sans compteur affiché.
- 15 défis par personnage, 57 succès avec titres.
- Bilan à la fin de chaque partie : victimes par espèce, records, défis et
  succès obtenus.
- Musiques du menu, du mode normal et de l'entraînement générées par le jeu
  (Web Audio) ; le mode hardcore garde sa playlist.
- Bruitages générés eux aussi : voix des dialogues, radio de l'éclaireur, moteurs,
  grognements de zombies, fanfare de victoire, toujours sous la musique.
- Sauvegarde versionnée avec historique et export / import.

## Dossiers

- `index.html`, `styles.css` : la page du jeu.
- `fichierJs/` : tout le code du jeu, rangé par sujet :
  - `moteur/` : la boucle de jeu, le joueur, le tir, les zombies, les pouvoirs, le son, la manette, le mode Vagues ;
  - `ennemis/` : le comportement de chaque créature spéciale (Joggeur, Fossoyeur…) ;
  - `campagne/` : le moteur de la campagne (`campagne.js`), l'entraînement, et son histoire (`histoire.js`) rangée par chapitre : `chapitreN/` contient le titre et l'épilogue du chapitre (`chapitre.js`), une mission par fichier (`cNmK.js`, avec la scène de son intro) les règles de chaque sorte de mission (le camion, le chantier, l'arrivée de Brutus, le combat de boxe, les charges du pont, l'orage, les murets, les voitures, la route de la centrale), inscrites dans `REGLES_MISSION` et appelées par le moteur, et les scènes qui ne se passent pas au camp (`scenes.js`) ;
  - `decors/` : les décors dessinés à la largeur de l'écran (désert, camp, ville, métro, pont, caserne…) ;
  - `interface/` : menus, options, bestiaire, succès, missions, lootbox, écran titre ;
  - `donnees/` : réglages, sauvegarde, traductions ;
  - `sprites/` : le chargement des PNG d'`assets/`.
- `assets/persos/<perso>/` : les images d'un perso (`arret`, `tir`, `marche1` à `marche4`) ;
  `assets/persos/brutus/boxe/` : Brutus boxeur (« Le Ring ») ; `assets/persos/soldat/soldat-sans-casque/`.
- `assets/skins/<perso>/<tenue>/` : les mêmes images pour chaque tenue (et `boxe/` pour Brutus).
- `assets/monstres/<monstre>/` : les images des monstres, une par étape d'animation
  (`marche1`…, `course1`…, `charge1`…).
- `assets/campagne/` : un dossier par personnage de l'histoire (le Sergent, le labo,
  la radio de l'éclaireur, la personne du labo, Gégé), avec son portrait de dialogue
  (`portrait-…`), plus les objets du camp et la foule de la bâtisse.
- `assets/son/` : sons et playlist du mode hardcore ; `assets/son/bruitages/<dossier>/` : les bruitages en MP3
  (la liste des noms : FICHIERS, dans `fichierJs/moteur/audio.js`) ; `assets/son/musiques/` : les musiques
  du menu, du mode normal (une playlist), de l'entraînement et des caisses. Tous sont enregistrés depuis
  les sons synthétisés du jeu (`outils/sons/`, voir `outils/README.md`) : un son dont le fichier manque
  est synthétisé.
- `outils/` (sur l'ordinateur seulement, ignoré par git) : scripts de génération des sprites et simulateurs d'équilibrage
  (`node outils/simulation.js`, `node outils/simulation_boxe.js`). Voir `outils/README.md`.
  Les sprites dessinés en code ont leur générateur dans `outils/sprites/` : pour les
  réécrire en PNG, lancer `node outils/exporter_sprites.js` puis ouvrir
  `outils/sprites/exporter.html` depuis le serveur du jeu.
- `ancien/` : fichiers que le jeu n'utilise plus, gardés pour mémoire.
