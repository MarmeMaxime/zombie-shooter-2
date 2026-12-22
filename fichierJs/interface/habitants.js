/* =========================================================================
   LES HABITANTS DU CAMP (derrière le menu : ecran_titre.js)
   Les persos débloqués s'y promènent, dans leur tenue, sauf celui qui garde le
   mur. Un clic sur l'un d'eux, ou sur le Sergent, et il répond : jamais deux
   fois la même chose de suite. Certaines répliques n'arrivent qu'une fois une
   mission réussie (« apres »).
   ========================================================================= */
const Habitants = (() => {
    // Les endroits où s'arrêter (au niveau des pieds) et les chemins qui les relient, entre les tentes, le labo et la jeep
    const LIEUX = [[25, 125], [79, 125], [152, 125], [79, 216], [152, 212], [26, 222], [122, 216], [195, 218], [195, 276], [122, 248]];
    const CHEMINS = [[1], [0, 2, 3], [1, 4], [1, 5, 6], [2, 6, 7], [3], [3, 4, 9], [4, 8], [7], [6]];
    const VITESSE = 26, PAS = 0.27, DUREE_BULLE = 5;

    const GENS = {
        sergent: { couleur: '#c8d890', voix: 'voixSergent', repliques: [
            { dit: 'Repos, Soldat. Enfin, pas trop longtemps.' },
            { dit: 'Touche à tout ce que tu veux. Sauf à ma cafetière.' },
            { dit: 'J\'ai demandé des renforts. On m\'a envoyé un formulaire.' },
            { dit: 'Ce mur tient depuis six mois. Ne t\'appuie pas dessus.' },
            { dit: 'Ce cigare ? C\'est le même depuis le début. Je l\'économise.' },
            { apres: 'c4m5', dit: 'On a de la lumière, maintenant. Je vois enfin ce que je mange. Je regrette.' }
        ] },
        soldat: { couleur: '#a8b8c8', repliques: [   // (il ne parle pas : pas de voix)
            { dit: '…' },
            { dit: '… (hoche la tête)' },
            { dit: '… (recompte ses balles)' },
            { dit: '… (regarde le mur)' },
            { dit: '… (te tend une boîte de conserve)' }
        ] },
        brute: { couleur: '#ff9a5a', voix: 'voixBrutus', repliques: [
            { dit: 'Mon fusil à pompe ? Une balle par seconde. Le reste du temps, je souris.' },
            { dit: 'J\'étais déménageur. Rien de cassé. Presque rien. Bon, un piano.' },
            { dit: 'J\'ai voulu aider à ranger le camp. On m\'a demandé d\'arrêter.' },
            { dit: 'Chef Cigare dit que je parle trop. Il ne m\'a jamais entendu au petit-déjeuner.' },
            { dit: 'Si tu as un meuble à descendre, je suis ton homme. Évite les étages.' },
            { apres: 'c2m5', dit: 'Gégé me doit une revanche. Ou c\'est moi. On ne sait plus.' }
        ] },
        grenadier: { couleur: '#ff7ab0', voix: 'voixMira', repliques: [
            { dit: 'Ne marche pas là. Ni là. Là, ça va.' },
            { dit: 'Le Sergent a caché mes allumettes. Il est mignon.' },
            { dit: 'Je suis très calme. C\'est la mèche qui est courte.' },
            { dit: 'Ma tente est à l\'écart. Ce n\'est pas moi qui ai choisi.' },
            { dit: 'J\'ai compté mes bombes ce matin. Il en manque une. Ne panique pas.' },
            { apres: 'c4m5', dit: 'Lassie fait la foudre, moi le tonnerre. On devrait monter un groupe.' }
        ] },
        lassie: { couleur: '#7ad8ff', voix: 'voixLassie', repliques: [
            { dit: 'Non, je ne recharge pas les téléphones. … Bon, donne.' },
            { dit: 'Ne me caresse pas. C\'est pour toi que je dis ça.' },
            { dit: 'Le premier qui me lance un bâton prend dix mille volts.' },
            { dit: 'J\'ai dormi près du générateur. On s\'est très bien entendus.' },
            { dit: 'L\'humidité, c\'est l\'enfer. Je double de volume.' },
            { apres: 'c4m5', dit: 'Odette m\'a prêtée. Personne n\'a parlé de me rendre.' }
        ] }
    };

    // Quelqu'un du camp : { id, x (son milieu), y (ses pieds), lieu, attente, temps, aGauche, derniere }
    const sergent = { id: 'sergent', x: CAMP.sergent.x + 32, y: CAMP.sergent.y + 64, derniere: null };
    let promeneurs = [];
    let parle = null, ageBulle = 0;   // celui à qui on vient de parler

    const entre = (a, b) => a + Math.random() * (b - a);
    const au_hasard = liste => liste[Math.floor(Math.random() * liste.length)];
    const libre = lieu => !promeneurs.some(h => h.lieu === lieu);
    const nom = h => (h === sergent ? T('Sergent') : CONFIG.personnages[h.id].nom);

    // Ceux qui sont là : tous les persos débloqués, moins celui qui se bat devant
    function recenser(garde) {
        const la = id => id !== garde && Deblocage.est_debloque(id);
        promeneurs = promeneurs.filter(h => la(h.id));
        for (const id of Object.keys(CONFIG.personnages)) {
            if (!la(id) || promeneurs.some(h => h.id === id)) continue;
            const lieu = au_hasard(LIEUX.map((_, k) => k).filter(libre));
            promeneurs.push({ id, lieu, x: LIEUX[lieu][0], y: LIEUX[lieu][1], attente: entre(0.5, 5), temps: 0, aGauche: false, derniere: null });
        }
        if (parle && parle !== sergent && !promeneurs.includes(parle)) parle = null;
    }

    function maj(dt, garde) {
        recenser(garde);
        if (parle && (ageBulle += dt) > DUREE_BULLE) parle = null;
        for (const h of promeneurs) {
            h.temps += dt;
            if (h === parle) continue;   // il s'arrête pour répondre
            if (h.attente > 0) {
                if ((h.attente -= dt) > 0) continue;
                const suite = CHEMINS[h.lieu].filter(libre);
                if (!suite.length) { h.attente = 1; continue; }
                h.lieu = au_hasard(suite);
                h.temps = 0;
            }
            const dx = LIEUX[h.lieu][0] - h.x, dy = LIEUX[h.lieu][1] - h.y, reste = Math.hypot(dx, dy);
            const pas = VITESSE * (CONFIG.personnages[h.id].vitesse || 1) * dt;
            if (Math.abs(dx) > 1) h.aGauche = dx < 0;
            if (reste > pas) { h.x += dx / reste * pas; h.y += dy / reste * pas; continue; }
            h.x += dx; h.y += dy;
            h.attente = Math.random() < 0.3 ? 0.01 : entre(2, 8);   // une pause, ou il continue son tour
            if (Math.random() < 0.4) h.aGauche = !h.aGauche;
        }
    }

    // Celui qui est à cet endroit du camp (le plus devant), ou null
    const tous = () => [sergent, ...promeneurs].sort((a, b) => a.y - b.y);
    const trouver = (x, y) => tous().findLast(h => Math.abs(x - h.x) < 15 && y > h.y - 60 && y < h.y) || null;

    function parler(h) {
        const { repliques, voix } = GENS[h.id];
        const possibles = repliques.filter(r => !r.apres || Campagne.reussie(r.apres));
        h.derniere = au_hasard(possibles.filter(r => r !== h.derniere));
        h.aGauche = false;
        parle = h;
        ageBulle = 0;
        if (voix) Son.effet(voix);
    }

    // Dans le repère du camp (camp_decor.js)
    function dessiner(c, t) {
        for (const h of tous()) {
            if (h === sergent) { dessiner_sergent(c, CAMP.sergent.x, CAMP.sergent.y, t, SPRITES_SERGENT, h === parle && ageBulle < 2 && Math.floor(t * 7) % 2 === 0); continue; }
            const sprites = Loot.sprites(h.id), marche = h !== parle && h.attente <= 0;
            const img = marche ? sprites.marche[Math.floor(h.temps / PAS) % sprites.marche.length] : sprites.arret;
            const buste = marche ? (h.temps % PAS > PAS / 2 ? 1 : 0) : (Math.sin(t * Math.PI * 1.2 + h.id.length) > 0.2 ? 1 : 0);   // il rebondit, ou il respire
            const x = Math.round(h.x) - 32, y = Math.round(h.y) - 62;
            c.save();
            c.fillStyle = 'rgba(0, 0, 0, 0.25)';
            c.beginPath();
            c.ellipse(h.x, h.y, 15, 3.5, 0, 0, Math.PI * 2);
            c.fill();
            if (h.aGauche) { c.translate(2 * x + 64, 0); c.scale(-1, 1); }
            const aura = Loot.dessiner_aura(c, h.id, img, x, y, 64, 64, t);
            dessiner_corps(c, image_filtree(img, aura ? '' : Loot.filtre(h.id, t)), x, y, 64, buste);
            c.restore();
        }
    }

    return {
        maj, dessiner, trouver, parler, nom,
        couleur: h => GENS[h.id].couleur,
        bulle: () => (parle ? { qui: parle, texte: T(parle.derniere.dit) } : null)
    };
})();
