/* =========================================================================
   ÉCRAN TITRE ET FOND ANIMÉ DU MENU
   Derrière le titre et les menus : le camp (camp_decor.js), qui grandit avec
   la campagne, le Sergent devant le labo, le feu de camp. Devant le mur de
   sacs de sable, le personnage choisi (avec son skin) abat les zombies qui
   arrivent. Tout s'arrête pendant les parties pour ne rien coûter.
   ========================================================================= */
(() => {
    const toile = document.getElementById('fond-anime'), conteneur = document.getElementById('game-container');
    const c = toile.getContext('2d');
    const H = 400;                      // même hauteur de référence que le jeu
    let echelle = 1, L = 800;
    let zombiesDemo = [], ballesDemo = [], mortsDemo = [];
    let chronoApparition = 0, chronoTir = 1, dernier = performance.now();
    const perso = { y: 200, animTir: 0 };
    // Décalage du camp : sur un écran étroit, il glisse à gauche pour laisser voir le combat
    const decalage = () => Math.min(0, Math.round(L * 0.42 - CAMP.bord));
    const xPerso = () => CAMP.bord + decalage() + 14;

    function redimensionner() {
        const dpr = window.devicePixelRatio || 1;
        toile.width = Math.round(toile.clientWidth * dpr);
        toile.height = Math.round(toile.clientHeight * dpr);
        echelle = toile.height / H;
        L = toile.width / echelle;
    }
    window.addEventListener('resize', redimensionner);

    function apparition() {
        const r = Math.random();
        const type = r < 0.52 ? 'normal' : r < 0.64 ? 'tank' : r < 0.73 ? 'joggeur' : r < 0.81 ? 'emeute'
            : r < 0.88 ? 'pondeuse' : r < 0.94 ? 'infirmier' : 'magicalgirl';
        zombiesDemo.push({
            type, x: L + 20, y: 50 + Math.random() * 270, taille: 64,
            vitesse: 25 + Math.random() * 30, etape: 0, tempsImage: 0, pv: type === 'tank' || type === 'emeute' ? 3 : type === 'infirmier' ? 2 : 1
        });
    }

    function mettre_a_jour(dt) {
        chronoApparition -= dt;
        if (chronoApparition <= 0) { apparition(); chronoApparition = 1.4 + Math.random() * 1.2; }

        for (const z of zombiesDemo) {
            const type = TYPES_ZOMBIE[z.type];
            z.x -= z.vitesse * dt;
            z.tempsImage += dt;
            if (z.tempsImage >= type.config.dureeImage) { z.tempsImage = 0; z.etape = (z.etape + 1) % type.images.length; }
        }
        zombiesDemo = zombiesDemo.filter(z => z.x > xPerso() + 20);   // arrivés au mur : ils disparaissent

        // Le personnage vise le zombie le plus proche et tire
        const cible = zombiesDemo.filter(z => z.x < L * 0.85).sort((a, b) => a.x - b.x)[0];
        if (cible) perso.y += Math.sign(cible.y - perso.y) * Math.min(Math.abs(cible.y - perso.y), 90 * dt);
        chronoTir -= dt;
        perso.animTir = Math.max(0, perso.animTir - dt);
        if (cible && chronoTir <= 0 && Math.abs(cible.y - perso.y) < 10) {
            chronoTir = 0.7;
            perso.animTir = 0.25;
            ballesDemo.push({ x: xPerso() + CONFIG.canon.x, y: perso.y + CONFIG.canon.y });
        }

        for (const b of ballesDemo) {
            b.x += 700 * dt;
            const touche = zombiesDemo.find(z => b.x > z.x + 12 && b.x < z.x + 52 && b.y > z.y + 12 && b.y < z.y + 52);
            if (touche) {
                b.fini = true;
                if (--touche.pv <= 0) {
                    zombiesDemo.splice(zombiesDemo.indexOf(touche), 1);
                    mortsDemo.push({ ...touche, age: 0 });
                }
            }
        }
        ballesDemo = ballesDemo.filter(b => !b.fini && b.x < L);
        for (const m of mortsDemo) m.age += dt;
        mortsDemo = mortsDemo.filter(m => m.age < 0.8);
    }

    function dessiner() {
        // Le camp et le désert, dans le même pixel art que les parties
        const dx = decalage(), etapeCamp = typeof Campagne !== 'undefined' ? Campagne.etape() : 0;   // (le titre s'anime pendant que la page charge encore les scripts)
        c.setTransform(echelle, 0, 0, echelle, dx * echelle, 0);
        c.imageSmoothingEnabled = false;
        c.drawImage(decor_camp(L - dx, H, etapeCamp), 0, 0);
        const t = performance.now() / 1000;
        dessiner_feu(c, t);
        c.drawImage(OBJETS_CAMP.jeep, CAMP.jeep.x, CAMP.jeep.y);
        dessiner_sergent(c, CAMP.sergent.x, CAMP.sergent.y, t);   // il respire, son cigare fume
        c.setTransform(echelle, 0, 0, echelle, 0, 0);
        c.imageSmoothingEnabled = false;
        if (Sauvegarde.donnees.sousCafe && typeof Disco !== 'undefined') Disco.dessiner(c, L, H, 1);   // (un avant-goût, derrière les zombies)

        for (const m of mortsDemo) {
            const t = m.age / 0.8;
            c.save();
            c.globalAlpha = 1 - t;
            c.translate(m.x + 32, m.y + 64);
            c.rotate(Math.min(1, m.age / 0.3) * Math.PI / 2);
            c.drawImage(TYPES_ZOMBIE[m.type].images[m.etape], -32, -64, 64, 64);
            c.restore();
        }
        for (const z of zombiesDemo) c.drawImage(TYPES_ZOMBIE[z.type].images[z.etape], z.x, z.y, z.taille, z.taille);

        c.fillStyle = '#ffd541';
        for (const b of ballesDemo) c.fillRect(b.x, b.y, 14, 4);

        // Personnage choisi, avec son skin équipé
        const idPerso = typeof perso_choisi !== 'undefined' ? perso_choisi : 'soldat';
        const sprites = Loot.sprites(idPerso);
        Loot.dessiner(c, idPerso, perso.animTir > 0 ? sprites.tir : sprites.arret, xPerso(), perso.y, 64, 64, performance.now() / 1000);
    }

    function boucle(instant) {
        requestAnimationFrame(boucle);   // en premier : une image ratée n'arrête pas l'animation
        const dt = Math.min(0.05, (instant - dernier) / 1000);
        dernier = instant;
        // Pendant une partie ou une scène de la campagne, le fond est caché : on ne calcule rien
        if (!etat.enCours && !document.hidden && !conteneur.classList.contains('en-scene')) {
            if (toile.width !== Math.round(toile.clientWidth * (window.devicePixelRatio || 1))) redimensionner();
            if (!toile.width || !toile.height) return;   // fenêtre réduite ou cachée : rien à dessiner
            mettre_a_jour(dt);
            dessiner();
        }
    }

    redimensionner();
    for (let i = 0; i < 3; i++) { apparition(); zombiesDemo[i].x = L * (0.45 + i * 0.2); }
    requestAnimationFrame(boucle);
})();

/* ---------- Écran titre : « Appuie sur une touche » ---------- */
const EcranTitre = (() => {
    const ecran = document.getElementById('ecran-titre');
    let parti = false;
    function entrer(e) {
        if (parti) return;
        if (e && e.type === 'keydown') e.preventDefault();   // la touche ne déclenche rien d'autre
        parti = true;
        Son.bouton();
        ecran.classList.add('sortie');
        document.getElementById('game-container').classList.remove('titre-actif');   // le menu apparaît
        setTimeout(() => ecran.classList.add('hidden'), 600);
        document.removeEventListener('keydown', entrer);
    }
    document.addEventListener('keydown', entrer);
    ecran.addEventListener('pointerdown', entrer);

    // Après un changement de langue : pas d'écran titre, on rouvre l'écran où on était et le voile se lève
    function reprendre() {
        let bouton = null;
        try { bouton = sessionStorage.getItem('zs2-reprise'); sessionStorage.removeItem('zs2-reprise'); } catch { /* stockage refusé */ }
        if (bouton === null) return;
        entrer();
        ecran.classList.add('hidden');
        if (bouton) document.getElementById(bouton).click();
        // (les langues sont tout en bas des options)
        if (bouton === 'btn-options') { const carte = document.querySelector('.options-card'); carte.scrollTop = carte.scrollHeight; }
        document.documentElement.classList.remove('change-langue');
    }
    return { reprendre };
})();
