/* =========================================================================
   L'ÉCRAN DE LA PARTIE SUR MESURE (les réglages et la partie : sur_mesure.js)
   Le décor en petit, trois boutons (lieu, moment, vitesse), et une case par
   monstre : dorée s'il vient, éteinte s'il est renvoyé, « ? » s'il n'est pas
   encore au bestiaire.
   ========================================================================= */
(() => {
    const cases = new Map();   // espèce -> son bouton

    function remplir() {
        maj_bouton_regles();   // (certaines dépendent du décor : ecran_bizarre.js)
        const lieu = SurMesure.lieu(), nuit = SurMesure.nuit();
        $('mesure-decor').textContent = T('Décor : {lieu}', { lieu: T(lieu.nom) });
        $('mesure-nuit').textContent = nuit ? T('Moment : la nuit') : T('Moment : le jour');
        $('mesure-vitesse').textContent = T(SurMesure.vitesse());
        // Le décor en petit
        const toile = $('mesure-apercu'), g = toile.getContext('2d');
        g.drawImage(lieu.decor(), 0, 0, 600, 400, 0, 0, toile.width, toile.height);
        if (nuit) { g.fillStyle = 'rgba(6, 10, 28, 0.75)'; g.fillRect(0, 0, toile.width, toile.height); }
        for (const [type, b] of cases) {
            b.classList.toggle('pris', SurMesure.pris(type));
            b.setAttribute('aria-pressed', SurMesure.pris(type));
        }
    }
    function case_monstre(type) {
        const connu = SurMesure.connu(type), b = el('button', 'mesure-monstre');
        b.title = connu ? FICHES.find(f => f.type === type).nom : '?';
        b.disabled = !connu;
        b.append(connu ? Bestiaire.vignette(type, true) : '?');
        b.addEventListener('click', e => {
            Son.bouton();
            SurMesure.basculer(type);
            remplir();
            if (e.detail) b.blur();   // (à la manette, il garde le focus)
        });
        return b;
    }

    $('btn-mesure').addEventListener('click', () => {
        cases.clear();
        for (const type of SurMesure.MONSTRES) cases.set(type, case_monstre(type));
        $('mesure-monstres').replaceChildren(...cases.values());
        remplir();
        $('choix-variante').classList.add('hidden');
        $('mesure-overlay').classList.remove('hidden');
    });
    for (const [id, changer] of [['mesure-decor', SurMesure.lieu_suivant], ['mesure-nuit', SurMesure.changer_nuit], ['mesure-vitesse', SurMesure.vitesse_suivante]]) {
        $(id).addEventListener('click', () => { changer(); remplir(); });
    }
    $('btn-mesure-jouer').addEventListener('click', () => {
        $('mesure-overlay').classList.add('hidden');
        lancer_combat('mesure');
    });
    $('btn-close-mesure').addEventListener('click', () => {
        $('mesure-overlay').classList.add('hidden');
        $('choix-variante').classList.remove('hidden');
    });
})();
