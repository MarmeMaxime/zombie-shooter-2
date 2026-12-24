# Zombie Shooter 2 — version 1.5.2

Jeu de tir en pixel art dans le navigateur : les zombies arrivent, tu les retiens
le plus longtemps possible. Sur PC, au clavier ou à la manette, en Normal ou en Hardcore.

## Jouer

Ouvre `index.html` dans un navigateur récent : aucune installation, aucun serveur.
La progression est gardée dans le navigateur ; le menu 💾 permet de l'exporter et de la réimporter.

- **♾ Classique** : les zombies arrivent sans fin, de plus en plus nombreux. De temps en temps, le train fantôme passe.
- **🌊 Vagues** : des vagues à thème, une amélioration à choisir parmi deux après chacune, un boss toutes les 5 vagues. Et parfois une surprise : un train fantôme, une caisse larguée, le brouillard.
- **📖 Campagne** : l'histoire du camp, en 4 chapitres de 5 missions.
- **👹 Boss à la chaîne** : les quatre boss d'affilée, contre la montre.
- **🏁 Relais** : toute l'équipe à la suite, une seule vie chacun, dans l'ordre de ton choix (il faut au moins deux persos).
- **🎮 À deux** : sur le même écran, en équipe (5 vies et des points partagés, deux fois plus de zombies) ou en duel (cinq minutes, chacun ses points, un coup reçu en coûte 50).
- **🥊 Boxe** : sur le ring de Gégé, en deux manches gagnantes. Le ring ouvre une fois « Le Ring » gagné dans la campagne (chapitre 2). Contre un bot (Normal ou Hardcore) ou à deux, avec un entraînement (huit leçons et un mannequin libre), un championnat et ses ceintures, et des combats de bots sur lesquels parier ses crânes.
- **⚙ Partie sur mesure** : le décor, la nuit, la vitesse et les monstres de ton choix, sans récompense. Et 17 règles bizarres à mélanger : géants, popcorn, ricochet, « un, deux, trois, soleil »…

Le camp du menu est vivant : clique sur ses habitants, ils ont des choses à dire.

## Commandes

| Action | Clavier | Souris (en solo) | Manette |
|---|---|---|---|
| Monter / descendre | ↑ ↓, Z / W, S | | stick gauche, croix |
| Tirer | Espace | clic gauche | A ou gâchette droite |
| Pouvoir spécial | E ou Maj | clic droit | X, LB ou RB |
| Acheter une vie (sauf en Vagues, au Relais et en duel) | V | clic molette | Y |
| Pause | Échap ou P | | Start |

À deux, le premier joue avec Z, S, Espace, E (pouvoir) et A (acheter une vie) ; le second avec ↑ ↓ et la souris :
clic gauche pour tirer, clic droit pour le pouvoir, clic molette pour acheter une vie. Une manette peut remplacer l'un des deux.

| Boxe | Seul, ou joueur 1 | Joueur 2 |
|---|---|---|
| Coup rapide | Espace | clic gauche |
| Coup lourd | D | clic droit |
| Uppercut (jauge pleine) | E | clic molette |
| Esquiver | Z | ↑ |
| Se garder (maintenir) | S | ↓ |

Une garde trop longue finit par casser ; se garder au début d'un coup lourd l'annule, c'est la feinte.

Les touches (celles du jeu, à deux et de la boxe), le son, les vibrations, les secousses et flashs (normaux ou réduits) et la langue (français, anglais, espagnol… et zombie)
se règlent dans les Options ⚙️. L'écran Sauvegarde 💾 a trois emplacements : on peut commencer une partie neuve sans toucher à la sienne. L'aide-mémoire « ? » permet de refaire l'entraînement.

## Personnages

On commence avec le Soldat ; les autres se débloquent en avançant dans la campagne.

| Perso | Arme | Pouvoir spécial |
|---|---|---|
| Soldat | Fusil : longue portée, une cible | Rafale : tir automatique pendant 3 s |
| Brutus | Fusil à pompe : 5 plombs en éventail | Onde de choc : blesse tout l'écran |
| Mira | Lance-grenades : dégâts de zone | Tapis de bombes : 6 obus |
| Lassie | Fusil électrique : la foudre saute sur 3 zombies | Orage : frappe tout l'écran |

## Contenu

- 20 monstres, dont 4 boss, à découvrir dans le bestiaire 📖.
- 20 défis par personnage et 88 succès avec titres.
- Des caisses de butin (monnaie du jeu uniquement) avec des tenues pour chaque perso, et une réserve de café aux meilleures chances. La boutique de Monsieur Andrée est vivante : la caisse gigote, il réagit à ce qui en sort, et on peut toucher à tout avec la souris.

## Dossiers

- `index.html`, `styles.css` : la page du jeu.
- `fichierJs/` : le code, en JavaScript sans framework.
  - `moteur/` : boucle de jeu, joueur, tir, zombies, pouvoirs, son, manette, mode Vagues ;
  - `ennemis/` : les créatures spéciales et les boss ;
  - `campagne/` : le moteur de la campagne, et un dossier par chapitre ;
  - `decors/`, `interface/`, `sprites/` : décors, menus, chargement des images ;
  - `donnees/` : réglages, sauvegarde, traductions.
- `assets/` : images et sons.
