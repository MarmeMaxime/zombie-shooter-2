/* =========================================================================
   BESTIAIRE
   Une fiche par monstre : sprite, description (pas très sérieuse), conseil et
   nombre de victimes. Un monstre est « découvert » dès qu'il apparaît dans
   une partie (Sauvegarde.donnees.bestiaire) ; les autres restent des
   silhouettes. Une ancienne sauvegarde découvre ceux qu'elle a déjà tués.
   ========================================================================= */
// (les succès « Naturaliste » et « Bestiaire complet » comptent ces fiches : voir la fin du fichier)
const FICHES = [
    {
        type: 'normal', nom: 'Le Zombie',
        description: 'Le modèle de base. Pas de permis, pas de projet de vie, juste une envie irrépressible de te croquer la cervelle. Il traîne des pieds depuis 2009 et ne compte pas s\'arrêter.',
        conseil: 'Une balle suffit. Le problème, c\'est qu\'ils sont des centaines.'
    },
    {
        type: 'tank', nom: 'Le Tank',
        description: 'Ancienne videuse de boîte de nuit. Elle ne laisse toujours entrer personne, sauf que maintenant elle te mange aussi. Il faut trois balles pour qu\'elle remarque qu\'elle saigne. Et elle déteste qu\'on l\'appelle « le » Tank : c\'est une question de respect.',
        conseil: '3 PV : vise-la tôt, avant qu\'elle soit sur toi.'
    },
    {
        type: 'magicalgirl', nom: 'La Magical Girl', hardcore: true,
        description: 'Elle a signé un contrat avec une adorable créature sans bouche. Elle aurait dû lire les petites lignes. Elle se téléporte dans un nuage de paillettes, ce qui reste plus classe que ta façon de marcher.',
        conseil: 'Un cercle rose annonce où elle va réapparaître : vise-le.'
    },
    {
        type: 'joggeur', nom: 'Le Joggeur',
        description: 'Mort pendant son semi-marathon, il a décidé de finir la course quand même. Quand il crie, c\'est qu\'il a repéré la ligne d\'arrivée : toi.',
        conseil: 'Abats-le dès qu\'il crie, ou quand il reprend son souffle. En hardcore, il ne s\'arrête plus jusqu\'au camp.'
    },
    {
        type: 'emeute', nom: 'L\'Anti-émeute',
        description: 'Il maintient l\'ordre bien après sa mort. Son bouclier encaisse tout, et il n\'a visiblement rien retenu des cours de physique : la foudre s\'arrête net sur lui.',
        conseil: 'Il ne perd qu\'un PV par tir, quelle que soit l\'arme.'
    },
    {
        type: 'pondeuse', nom: 'La Pondeuse',
        description: 'Elle attend un heureux événement. Plusieurs, en fait. Personne n\'a osé demander qui était le père. Au premier tir, elle éclate et tout le monde fait connaissance.',
        conseil: 'Tue-la de loin : ses larves auront plus de chemin à faire.'
    },
    {
        type: 'larve', nom: 'La Larve',
        description: 'Blanche, molle et pressée. Ce sont les enfants de la Pondeuse : ils ont hérité de son appétit, mais pas de sa lenteur. Elles ne t\'appelleront jamais maman.',
        conseil: 'Une balle chacune, mais elles arrivent par trois.'
    },
    {
        type: 'infirmier', nom: 'L\'Infirmier',
        description: 'Toujours de garde, malgré trois arrêts cardiaques dont le sien. Il soigne les autres zombies mais jamais lui-même : le règlement interdit l\'automédication.',
        conseil: 'Abats-le en premier, sinon tu recommences tout.'
    },
    {
        type: 'boxeur', nom: 'Le Boxeur', hardcore: true,
        description: 'Ancien champion poids moyen. Il esquive les balles comme il esquivait les impôts. Mais une seule fois : ensuite il doit reprendre son souffle, comme à la fin de chaque round.',
        conseil: 'Tire une fois pour le faire bouger, puis achève-le pendant qu\'il transpire.'
    },
    {
        // Le Pourri et son Rampant ne font qu'un : on compte les Rampants achevés
        type: 'pourri', nom: 'Le Pourri', compte: 'rampant',
        description: 'Il a raté l\'apocalypse de peu : il était déjà en train de pourrir. Ses jambes tiennent avec de la bonne volonté et un peu de lichen. Au premier coup, elles abandonnent. Lui, non.',
        conseil: 'Il tombe au premier tir, mais son buste continue en rampant, au ras du sol : baisse ta visée.'
    },
    {
        type: 'promeneur', nom: 'Le Promeneur',
        description: 'Il sortait le chien quand tout a commencé. Il n\'a jamais trouvé de raison de rentrer. Robe de chambre, pantoufles, et toujours pas de sac pour ramasser.',
        conseil: 'Tue le chien d\'abord. Si tu tues le maître, le chien est lâché, et il est rapide.'
    },
    {
        type: 'chien', nom: 'Le Chien',
        description: 'Un bon chien. Enfin, il l\'a été. Il rapporte encore, mais plus la balle : ton bras. En laisse, il tire à droite, à gauche, partout sauf au pied.',
        conseil: 'En laisse, il zigzague devant son maître. Lâché, il zigzague sur tout l\'écran.'
    },
    {
        type: 'mineur', nom: 'Le Mineur',
        description: 'Il était au fond de la mine quand tout a commencé. Six mois à creuser vers la surface, à la pioche, dans le noir. Quand la roche a enfin cédé, il avait oublié qu\'on peut marcher dessus.',
        conseil: 'La terre qui bouge, c\'est lui : sous la roche, les balles ne lui font rien. Il remonte à mi-chemin du camp, encore loin des sacs de sable, puis avance à son pas de mineur. Vise-le dès qu\'il sort.'
    },
    {
        type: 'emeutier', nom: 'L\'Émeutier',
        description: 'Le premier soir, il était déjà dans la rue, capuche relevée, à jeter des choses sur les gens en uniforme. Il y est resté. Dans sa sacoche, d\'étranges cartouches sans marque ni numéro : personne ne sait où il les a trouvées. Le labo aimerait bien en avoir une.',
        conseil: 'En tombant, il lâche ses cartouches, et la fumée cache ce qui marche derrière. Tes tirs la traversent quand même : continue de viser la ligne. Mieux vaut l\'abattre loin du camp.'
    },
    {
        type: 'chanteuse', nom: 'La Diva', hardcore: true,
        description: 'Elle devait chanter le soir de la première. La salle s\'est vidée, puis s\'est remplie de zombies. Ils adorent. Chaque fois qu\'elle pousse sa note, ils accourent pour le rappel.',
        conseil: 'Quand elle s\'arrête pour chanter, abats-la avant la dernière note, sinon une horde arrive.'
    },
    {
        type: 'boss', nom: 'Le Mastodonte', boss: true,
        description: 'Deux mètres cinquante de chair verdâtre. Des pustules qui clignotent comme des guirlandes de Noël, une haleine qui décolle le papier peint, un crachat d\'acide qui troue le bitume. Elle sent le fromage oublié tout l\'été dans une voiture. Les autres zombies changent de trottoir quand elle passe. Et pourtant… elle t\'aime. Vraiment. Chaque crachat est une déclaration, chaque zombie qu\'elle invoque, un bouquet de fleurs. Son petit nom, c\'est Alana.',
        conseil: 'C\'est toujours la première à venir te voir. Sors de la ligne de son crachat, et recommence : blessée, elle crache deux fois. Ne lui brise pas le cœur trop vite.'
    },
    {
        type: 'fossoyeur', nom: 'Le Fossoyeur', boss: true,
        description: 'Il a enterré tout le village, puis le village d\'à côté, puis lui-même. Il ne s\'en est jamais remis. Maintenant il creuse pour les autres, il te réserve une place au premier rang et il prend les mesures à distance, à coups de pelle. Il est très professionnel : chaque tombe est livrée avec son occupant.',
        conseil: 'Sors du cercle avant que la pelletée tombe, et continue de bouger : blessé, il en jette deux. Casse les tombes avant qu\'elles s\'ouvrent, ou tape le patron.'
    },
    {
        type: 'ferrailleur', nom: 'Le Ferrailleur', boss: true,
        description: 'Un mutant qui se prend pour une casse automobile. Personne ne sait d\'où sort sa ferraille : il plonge les bras dans le sable et il en tire une portière, un enjoliveur, une plaque du Nord. Il se rhabille avec. C\'est son côté coquet.',
        conseil: 'Chaque tir arrache une pièce de son armure. Une fois nu, il creuse pour s\'en refaire une : c\'est là qu\'il faut taper. Sors de la ligne de ce qui roule.'
    },
    {
        type: 'candidat', nom: 'Le Candidat', boss: true,
        description: 'Battu de peu, il a voulu se rattraper : couper le courant de la ville, équiper la foule, puis revenir en sauveur avec la lumière. Les morts n\'étaient pas dans le programme. Six mois plus tard, il n\'a toujours pas reconnu sa défaite. Son écharpe, il l\'avait commandée d\'avance.',
        conseil: 'Touche-le pendant qu\'il fait sa promesse : le micro tombe, et chaque tir compte double. S\'il coupe le courant, vise le boîtier qui fait des étincelles.'
    },
    {
        // Seulement quand le disco tourne (danseur.js)
        type: 'danseur', nom: 'Le Danseur', inconnu: 'Pas encore rencontré. Il attend que le disco tourne…',
        description: 'Il avance à reculons, ce qui explique qu\'il ait raté la fin du monde. Il glisse, il tourne, il prend la pose, et les zombies autour de lui oublient qu\'ils ont faim. Personne ne l\'a invité. Personne n\'ose le lui dire.',
        conseil: 'Quand il prend la pose, tous les zombies autour de lui dansent sur place : profites-en pour les viser. Il ne vient que si le disco tourne.'
    }
];

Langue.traduire_objets(FICHES, ['nom', 'description', 'conseil']);

const Bestiaire = (() => {
    const decouverts = () => Sauvegarde.donnees.bestiaire;
    const fiche = type => FICHES.find(f => f.type === type);

    // Ancienne sauvegarde : les monstres déjà tués sont découverts
    for (const f of FICHES) {
        if (!decouverts().includes(f.type) && (Sauvegarde.donnees.stats.tues[f.compte || f.type] || 0) > 0) decouverts().push(f.type);
    }

    // Appelée à la première apparition d'un monstre dans une partie (zombie.js)
    function rencontre(type) {
        if (decouverts().includes(type) || !fiche(type)) return;
        decouverts().push(type);
        Nouveautes.noter('monstre:' + type);
        Nouveautes.afficher();
        Sauvegarde.sauver();
        Succes.notifier(T('📖 Nouveau monstre dans le bestiaire : {nom}', { nom: fiche(type).nom }));
    }

    /* ---------- Écran ---------- */

    // Sprite (image ou canvas) recadré dans une petite vignette
    function vignette(type, connu) {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        c.className = 'bestiaire-sprite' + (connu ? '' : ' inconnu');
        const img = TYPES_ZOMBIE[type] && TYPES_ZOMBIE[type].images[0];
        if (img) {
            const g = c.getContext('2d');
            g.imageSmoothingEnabled = false;
            const dessiner = () => g.drawImage(img, 0, 0, 64, 64);   // le boss (128 px) est réduit
            if (img.complete === false) img.addEventListener('load', dessiner, { once: true }); else dessiner();
        }
        return c;
    }

    function remplir() {
        const connus = FICHES.filter(f => decouverts().includes(f.type)).length;
        $('bestiaire-compte').textContent = T('{a} / {b} monstres découverts', { a: connus, b: FICHES.length });
        $('bestiaire-liste').replaceChildren(...FICHES.map(f => {
            const connu = decouverts().includes(f.type);
            const ligne = document.createElement('div');
            ligne.className = 'bestiaire-fiche' + (connu ? '' : ' inconnu') + (f.boss ? ' boss' : '');

            const texte = document.createElement('div');
            texte.className = 'bestiaire-texte';
            const nom = document.createElement('strong');
            nom.textContent = connu ? f.nom : '???';
            if (f.hardcore || f.boss) {
                const tag = document.createElement('span');
                tag.className = 'bestiaire-tag';
                tag.textContent = f.boss ? T('BOSS') : T('Hardcore').toUpperCase();
                nom.append(' ', tag);
            }
            const desc = document.createElement('p');
            desc.textContent = connu ? f.description : T(f.inconnu || (f.hardcore ? 'Pas encore rencontré. Il rôde en hardcore…' : 'Pas encore rencontré.'));
            if (Nouveautes.a_voir('monstre:' + f.type)) {
                const tag = document.createElement('span');
                tag.className = 'bestiaire-tag nouveau';
                tag.textContent = T('NOUVEAU');
                nom.append(' ', tag);
            }
            texte.append(nom, desc);
            if (connu) {
                const conseil = document.createElement('small');
                conseil.textContent = T('💡 {conseil} · Tués : {n}', { conseil: f.conseil, n: Sauvegarde.donnees.stats.tues[f.compte || f.type] || 0 });
                texte.append(conseil);
            }
            ligne.append(vignette(f.type, connu), texte);
            return ligne;
        }));
    }

    $('btn-bestiaire').addEventListener('click', () => {
        remplir();
        $('bestiaire-overlay').classList.remove('hidden');
        // On arrive sur le premier nouveau ; une fois l'écran ouvert, ils sont vus
        const liste = $('bestiaire-liste'), nouveau = liste.querySelector('.nouveau');
        liste.scrollTop = nouveau ? nouveau.closest('.bestiaire-fiche').offsetTop - liste.offsetTop : 0;
        Nouveautes.voir(...FICHES.map(f => 'monstre:' + f.type));
    });
    $('btn-close-bestiaire').addEventListener('click', () => $('bestiaire-overlay').classList.add('hidden'));

    return { rencontre, vignette };   // (vignette : aussi pour les statistiques)
})();

// Les succès du bestiaire suivent les fiches : « Naturaliste » (les découvrir toutes) et
// « Bestiaire complet » (en tuer au moins un de chaque espèce ; le Pourri compte à la mort de son Rampant)
if (typeof SUCCES !== 'undefined') {
    const naturaliste = SUCCES.find(s => s.id === 'naturaliste'), complet = SUCCES.find(s => s.id === 'bestiaire');
    if (naturaliste) { naturaliste.objectif = FICHES.length; naturaliste.desc = T('Découvrir les {n} monstres du bestiaire', { n: FICHES.length }); }
    if (complet) {
        complet.objectif = FICHES.length;
        complet.valeur = () => FICHES.filter(f => (Sauvegarde.donnees.stats.tues[f.compte || f.type] || 0) > 0).length;
    }
    if (typeof Succes !== 'undefined') Succes.verifier();   // maintenant que les objectifs sont les bons
}
