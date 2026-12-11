/* =========================================================================
   LA LISTE DES SPRITES À EXPORTER EN PNG (outils/sprites/exporter.html)
   Pour chaque image générée par les générateurs de ce dossier : son chemin dans
   assets/ (sans « .png »). Le jeu charge ensuite ces PNG (fichierJs/sprites/).
   Rangement : comme le reste d'assets/ — un dossier par créature ou par
   personnage, une image par étape d'animation (marche1, marche2…).
   ========================================================================= */
async function liste_sprites() {
    const A = (typeof window !== 'undefined' && window.RACINE_ASSETS) || '../../assets/';   // où sont les PNG d'origine
    const charger = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(src)); i.src = src; });
    const L = [];
    const serie = (dossier, nom, images) => images.forEach((c, i) => L.push([`${dossier}/${nom}${i + 1}`, c]));
    const une = (chemin, c) => L.push([chemin, c]);

    // ---- Les créatures (assets/monstres/)
    serie('monstres/mastodonte', 'marche', SPRITES_BOSS.marche);
    serie('monstres/mastodonte', 'charge', SPRITES_BOSS.charge);
    serie('monstres/joggeur', 'marche', SPRITES_JOGGEUR.marche);
    serie('monstres/joggeur', 'course', SPRITES_JOGGEUR.course);
    serie('monstres/joggeur', 'essouffle', SPRITES_JOGGEUR.essouffle);
    serie('monstres/emeute', 'garde', SPRITES_EMEUTE.garde);
    serie('monstres/emeute', 'sans', SPRITES_EMEUTE.sans);
    serie('monstres/pondeuse', 'marche', SPRITES_PONDEUSE.marche);
    serie('monstres/larve', 'marche', SPRITES_PONDEUSE.larve);
    serie('monstres/infirmier', 'marche', SPRITES_INFIRMIER.marche);
    serie('monstres/infirmier', 'soin', SPRITES_INFIRMIER.soin);
    serie('monstres/boxeur', 'marche', SPRITES_BOXEUR.marche);
    serie('monstres/boxeur', 'esquive', SPRITES_BOXEUR.esquive);
    serie('monstres/fossoyeur', 'marche', SPRITES_FOSSOYEUR.marche);
    serie('monstres/fossoyeur', 'lancer', SPRITES_FOSSOYEUR.lancer);
    serie('monstres/tombe', 'tombe', SPRITES_FOSSOYEUR.tombe);
    // Tirés des zombies d'origine, pour garder leur style (zombies_derives.js) : le Pourri, son Rampant
    // et le Promeneur à partir du Zombie, la Diva à partir du Tank ; le chien, lui, est dessiné en code
    const pixels = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; };
    const toile = im => { const c = document.createElement('canvas'); c.width = im.w; c.height = im.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(im.d), im.w, im.h), 0, 0); return c; };
    const D = ZOMBIES_DERIVES;
    const zombies = await Promise.all([1, 2, 3, 4, 5, 6].map(i => charger(A + 'monstres/zombie/marche' + i + '.png').then(pixels)));
    const tanks = await Promise.all(Array.from({ length: 12 }, (_, i) => charger(A + 'monstres/tank/marche' + (i + 1) + '.png').then(pixels)));
    const pourris = zombies.map(D.pourri);
    serie('monstres/pourri', 'marche', pourris.map(toile));
    serie('monstres/rampant', 'marche', Array.from({ length: 8 }, (_, i) => toile(D.rampant(pourris[2], i))));
    serie('monstres/promeneur', 'marche', zombies.map(z => toile(D.promeneur(z).image)));
    serie('monstres/chien', 'marche', SPRITES_CHIEN.chien);
    serie('monstres/chanteuse', 'marche', tanks.map((t, i) => toile(D.diva(t, false, i).image)));
    serie('monstres/chanteuse', 'chant', [4, 5, 6, 5].map((k, i) => toile(D.diva(tanks[k], true, i).image)));
    serie('monstres/ferrailleur', 'marche', SPRITES_FERRAILLEUR.marche);
    serie('monstres/ferrailleur', 'creuse', SPRITES_FERRAILLEUR.creuse);
    serie('monstres/ferrailleur', 'plaque', SPRITES_FERRAILLEUR.plaques);
    SPRITES_FERRAILLEUR.portees.forEach((p, k) => serie('monstres/ferrailleur', 'armure' + (k + 1) + '-', p));
    // Le zombie attaché de l'entraînement : le zombie de base (3e image de marche), ficelé
    const zombie = await charger(A + 'monstres/zombie/marche3.png');
    const ATTACHE = [[0, 0], [-1, -1], [-1, -2], [-1, -1], [0, 0], [1, 1], [0, 0], [0, -2]];
    serie('monstres/zombie-attache', 'attache', ATTACHE.map(([torse, tete]) => SPRITES_ATTACHE.lier(zombie, torse, tete)));
    une('monstres/zombie-attache/poteau', SPRITES_ATTACHE.poteau);

    // ---- La campagne (assets/campagne/)
    une('campagne/sergent/repos', SPRITES_SERGENT[0]); une('campagne/sergent/parle', SPRITES_SERGENT[1]);
    une('campagne/sergent-pyjama/repos', SPRITES_SERGENT.pyjama[0]); une('campagne/sergent-pyjama/parle', SPRITES_SERGENT.pyjama[1]);
    une('campagne/sergent/portrait-repos', SPRITES_INSTRUCTEUR[0]); une('campagne/sergent/portrait-parle', SPRITES_INSTRUCTEUR[1]);
    une('campagne/sergent-pyjama/portrait-repos', SPRITES_INSTRUCTEUR.pyjama[0]); une('campagne/sergent-pyjama/portrait-parle', SPRITES_INSTRUCTEUR.pyjama[1]);
    une('campagne/labo/portrait-eteint', PORTE_LABO.portrait[0]); une('campagne/labo/portrait-allume', PORTE_LABO.portrait[1]);
    une('campagne/radio/portrait-eteinte', SPRITES_RADIO[0]); une('campagne/radio/portrait-allumee', SPRITES_RADIO[1]);
    une('campagne/labo/porte', PORTE_LABO.camp); une('campagne/labo/porte-allumee', PORTE_LABO.campAllume);
    for (const [nom, c] of [['tente', OBJETS_CAMP.tente], ['tente-commandement', OBJETS_CAMP.tenteCommandement], ['tente-brutus', OBJETS_CAMP.tenteBrutus], ['jeep', OBJETS_CAMP.jeep], ['camion', OBJETS_CAMP.camion]]) une('campagne/objets/' + nom, c);
    une('campagne/chercheur/repos', SPRITES_CHERCHEUR[0]); une('campagne/chercheur/parle', SPRITES_CHERCHEUR[1]);
    une('campagne/commandant/repos', SPRITES_COMMANDANT[0]); une('campagne/commandant/parle', SPRITES_COMMANDANT[1]);
    une('campagne/commandant/portrait-repos', SPRITES_COMMANDANT.portrait[0]); une('campagne/commandant/portrait-parle', SPRITES_COMMANDANT.portrait[1]);
    une('campagne/odette/repos', SPRITES_ODETTE[0]); une('campagne/odette/parle', SPRITES_ODETTE[1]);
    une('campagne/odette/portrait-repos', SPRITES_ODETTE.portrait[0]); une('campagne/odette/portrait-parle', SPRITES_ODETTE.portrait[1]);
    // Mira assise (intro du chapitre 3), faite à partir de son sprite debout : pour le perso et chaque tenue
    for (const dossier of ['persos/mira', ...['rousse', 'treillis', 'gothique', 'plage', 'cyber', 'teto'].map(t => 'skins/mira/' + t)]) {
        const m = MIRA_ASSISE.depuis(await charger(A + dossier + '/arret.png'));
        une(dossier + '/assise', m.corps); une(dossier + '/assise-bras1', m.bras[0]); une(dossier + '/assise-bras2', m.bras[1]);
    }

    // ---- Le combat de boxe : Gégé, la foule, Brutus dans chaque tenue
    const G = SPRITES_BOXE.gorille;
    serie('campagne/gege', 'garde', G.garde); une('campagne/gege/parle', G.parle);
    serie('campagne/gege', 'armer', G.armer); serie('campagne/gege', 'frappe', G.frappe);
    serie('campagne/gege', 'ouvert', G.ouvert); une('campagne/gege/touche', G.touche);
    serie('campagne/gege', 'rugir', G.rugir); une('campagne/gege/ko', G.ko);
    une('campagne/gege/portrait-repos', G.portrait[0]); une('campagne/gege/portrait-parle', G.portrait[1]);
    SPRITES_BOXE.foule.gens.forEach((s, i) => { une(`campagne/foule/spectateur${i + 1}-bas`, s.bas); une(`campagne/foule/spectateur${i + 1}-haut`, s.haut); });
    serie('campagne/foule', 'dos', SPRITES_BOXE.foule.dos);
    const boxe = (dossier, B) => {
        serie(dossier, 'garde', B.garde); serie(dossier, 'jab', B.jab); serie(dossier, 'direct', B.direct);
        serie(dossier, 'uppercut', B.uppercut); serie(dossier, 'esquive', B.esquive);
        une(dossier + '/touche', B.touche); une(dossier + '/victoire', B.victoire); une(dossier + '/ko', B.ko);
    };
    boxe('persos/brutus/boxe', SPRITES_BOXE.brutus_pour(await charger(A + 'persos/brutus/arret.png')));
    for (const tenue of ['marcel', 'fonce', 'hawai', 'noel', 'catch', 'veteran'])
        boxe(`skins/brutus/${tenue}/boxe`, SPRITES_BOXE.brutus_pour(await charger(A + `skins/brutus/${tenue}/arret.png`)));
    return L;
}

// Envoie chaque image au petit serveur d'export (outils/exporter_sprites.js), qui l'écrit dans assets/
async function exporter_sprites(port = 8767) {
    const L = await liste_sprites();
    for (const [chemin, c] of L) {
        const base64 = c.toDataURL('image/png').split(',')[1];
        const r = await fetch(`http://localhost:${port}/`, { method: 'POST', body: JSON.stringify({ chemin, base64 }) });
        if (!r.ok) throw new Error(chemin + ' : ' + await r.text());
    }
    return L.length;
}
