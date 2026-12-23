# Zombie Shooter 2 — version 1.5.2

Jeu de tir en pixel art dans le navigateur : les zombies arrivent, tu les retiens
le plus longtemps possible. Sur PC, au clavier ou à la manette, en Normal ou en Hardcore.

## Jouer

Ouvre `index.html` dans un navigateur récent : aucune installation, aucun serveur.
La progression est gardée dans le navigateur ; le menu 💾 permet de l'exporter et de la réimporter.

- **♾ Classique** : les zombies arrivent sans fin, de plus en plus nombreux.
- **🌊 Vagues** : des vagues à thème, une amélioration à choisir parmi deux après chacune, un boss toutes les 5 vagues. Et parfois une surprise : un train fantôme, une caisse larguée, le brouillard.
- **📖 Campagne** : l'histoire du camp, en 4 chapitres de 5 missions.
- **👹 Boss à la chaîne** : les quatre boss d'affilée, contre la montre.
- **🏁 Relais** : toute l'équipe à la suite, une seule vie chacun, dans l'ordre de ton choix (il faut au moins deux persos).
- **⚙ Partie sur mesure** : le décor, la nuit, la vitesse et les monstres de ton choix, sans récompense.

Le camp du menu est vivant : clique sur ses habitants, ils ont des choses à dire.

## Commandes

| Action | Clavier | Manette |
|---|---|---|
| Monter / descendre | ↑ ↓, Z / W, S | stick gauche, croix |
| Tirer | Espace | A ou gâchette droite |
| Pouvoir spécial | E ou Maj | X, LB ou RB |
| Acheter une vie (sauf en Vagues et au Relais) | V | Y |
| Pause | Échap ou P | Start |

Les touches, le son, les vibrations, les secousses et flashs (normaux ou réduits) et la langue (français, anglais, espagnol… et zombie)
se règlent dans les Options ⚙️. L'aide-mémoire « ? » permet de refaire l'entraînement.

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
- 20 défis par personnage et 77 succès avec titres.
- Des caisses de butin (monnaie du jeu uniquement) avec des tenues pour chaque perso, et une réserve de café aux meilleures chances.

## Dossiers

- `index.html`, `styles.css` : la page du jeu.
- `fichierJs/` : le code, en JavaScript sans framework.
  - `moteur/` : boucle de jeu, joueur, tir, zombies, pouvoirs, son, manette, mode Vagues ;
  - `ennemis/` : les créatures spéciales et les boss ;
  - `campagne/` : le moteur de la campagne, et un dossier par chapitre ;
  - `decors/`, `interface/`, `sprites/` : décors, menus, chargement des images ;
  - `donnees/` : réglages, sauvegarde, traductions.
- `assets/` : images et sons.
