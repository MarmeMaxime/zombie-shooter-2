/* =========================================================================
   ÉCRAN TITRE ET FOND ANIMÉ DU MENU
   Derrière le titre et les menus : le camp (camp_decor.js), qui grandit avec
   la campagne, ceux qui y vivent (habitants.js), le feu de camp. Devant le mur de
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
        Habitants.dessiner(c, t);
        c.drawImage(OBJETS_CAMP.jeep, CAMP.jeep.x, CAMP.jeep.y);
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

    /* Ceux du camp (habitants.js) : leur nom au survol, et une bulle quand on clique dessus.
       Le menu est par-dessus la toile : c'est lui qui reçoit la souris, et ses boutons passent avant. */
    const menu = $('main-menu'), etiquette = $('camp-nom'), bulle = $('camp-bulle');
    let souris = null;   // où elle est sur le menu, hors des boutons
    function habitant_vise() {
        if (!souris) return null;
        const r = toile.getBoundingClientRect();
        return Habitants.trouver((souris.x - r.left) / r.width * L - decalage(), (souris.y - r.top) / r.height * H);
    }
    const viser = e => { souris = e.target.closest('button') ? null : { x: e.clientX, y: e.clientY }; };
    menu.addEventListener('pointermove', viser);
    menu.addEventListener('pointerleave', () => { souris = null; });
    menu.addEventListener('click', e => { viser(e); const h = habitant_vise(); if (h) Habitants.parler(h); });

    function placer_bulles() {
        if (menu.classList.contains('hidden')) return;
        const ui = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ui')) || 1;
        const k = toile.clientHeight / H / ui, ou = h => ({ x: (h.x + decalage()) * k, pieds: h.y * k, tete: (h.y - 60) * k });   // (dans l'échelle de l'interface)
        const vise = habitant_vise(), dit = Habitants.bulle();
        menu.style.cursor = vise ? 'pointer' : '';
        etiquette.classList.toggle('hidden', !vise || Boolean(dit && dit.qui === vise));
        if (vise) {
            const p = ou(vise);
            etiquette.textContent = Habitants.nom(vise);
            etiquette.style.color = Habitants.couleur(vise);
            etiquette.style.left = Math.max(etiquette.offsetWidth / 2 + 6, p.x) + 'px';
            etiquette.style.top = p.tete - 22 + 'px';
        }
        bulle.classList.toggle('hidden', !dit);
        if (!dit) return;
        const [titre, texte] = bulle.children, p = ou(dit.qui);
        titre.textContent = Habitants.nom(dit.qui);
        titre.style.color = Habitants.couleur(dit.qui);
        texte.textContent = dit.texte;
        // Au-dessus de lui, ou à ses pieds s'il n'y a pas la place ; à gauche des boutons
        const l = bulle.offsetWidth, h = bulle.offsetHeight, haut = menu.querySelector('h1').offsetTop + menu.querySelector('h1').offsetHeight;
        const boutons = Math.min(...[$('btn-start'), $('btn-normal'), $('btn-sous-cafe')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect().left)) / ui;
        const x = Math.max(8, Math.min(p.x - 60, boutons - 10 - l));
        const dessous = p.tete - h - 10 < haut;
        bulle.classList.toggle('dessous', dessous);
        bulle.style.left = x + 'px';
        bulle.style.top = (dessous ? p.pieds + 10 : p.tete - h - 10) + 'px';
        bulle.style.setProperty('--pointe', Math.max(14, Math.min(l - 14, p.x - x)) + 'px');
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
            Habitants.maj(dt, perso_choisi);
            dessiner();
            placer_bulles();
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
