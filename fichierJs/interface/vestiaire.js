/* =========================================================================
   LE VESTIAIRE
   Un onglet par perso. À gauche, la cabine : le perso porte la tenue regardée, marche,
   s'arrête et tire. À droite, toutes ses tenues, de la plus commune à la plus rare ; celles
   qu'on n'a pas encore ne sont qu'une ombre. En dessous, la collection d'objets inutiles.
   Survoler (ou choisir à la manette) : essayer ; cliquer : équiper.
   Les tenues et leurs descriptions : LOOT.skins (lootbox.js).
   ========================================================================= */
(() => {
    const $v = id => document.getElementById(id);
    const RANGS = LOOT.raretes.map(r => r.id);
    let perso = 'soldat';
    // Ce que montre la cabine : { skin } (null : la tenue d'origine), avec inconnue si on ne l'a pas ; ou { emoji }
    let essai = null;

    /* ---------- La cabine ---------- */
    const toile = $v('vestiaire-cabine'), ctx = toile.getContext('2d');
    const L = toile.width = 104, H = toile.height = 100, SOL = H - 14;
    // Le décor, dessiné une fois : la toile de tente, un miroir éteint et le plancher
    const decor = document.createElement('canvas');
    decor.width = L; decor.height = H;
    {
        const g = decor.getContext('2d'), r = (c, x, y, l, h) => { g.fillStyle = c; g.fillRect(x, y, l, h); };
        r('#2c3426', 0, 0, L, SOL);
        for (let x = 0; x < L; x += 13) { r('#262d21', x, 0, 4, SOL); r('#353f2e', x + 4, 0, 1, SOL); }   // les plis de la toile
        r('#1a1f16', 0, 0, L, 5); r('#4a5840', 0, 5, L, 1);
        for (let x = 6; x < L; x += 14) r('#c8a06a', x, 2, 2, 2);                                          // les œillets
        r('#4a2a1a', 0, SOL, L, H - SOL); r('#6e4026', 0, SOL, L, 1);
        for (let x = 10; x < L; x += 21) r('#3a2014', x, SOL + 1, 1, H - SOL);
    }

    const MARCHE = 2.4, ARRET = 1.2, TIR = 0.3;   // secondes : il marche, souffle, tire, et recommence
    let debut = 0, animation = null;
    const visible = () => !$v('vestiaire-overlay').classList.contains('hidden');

    function dessiner(t) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(decor, 0, 0);
        // Le projecteur et l'estrade prennent la couleur de la rareté
        const couleur = essai.couleur;
        ctx.save();
        ctx.fillStyle = couleur;
        ctx.globalAlpha = 0.13;
        ctx.beginPath(); ctx.moveTo(L / 2 - 8, 6); ctx.lineTo(L / 2 + 8, 6); ctx.lineTo(L / 2 + 40, SOL + 4); ctx.lineTo(L / 2 - 40, SOL + 4); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillRect(L / 2 - 36, SOL + 1, 72, 2);
        ctx.fillStyle = '#1c1210'; ctx.fillRect(L / 2 - 36, SOL + 3, 72, 5);
        ctx.restore();

        if (essai.emoji) {
            ctx.font = '40px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fff';
            ctx.fillText(essai.emoji, L / 2, SOL - 18 + Math.round(Math.sin(t * 2) * 2));
            return;
        }
        const s = Loot.sprites_skin(perso, essai.skin), def = LOOT.skins[essai.skin] || null;
        const phase = t % (MARCHE + ARRET + TIR), marche = phase < MARCHE, tire = phase >= MARCHE + ARRET;
        const pas = phase / CONFIG.joueur.dureeImageMarche;
        const img = essai.inconnue ? s.arret : tire ? s.tir : marche ? s.marche[Math.floor(pas) % s.marche.length] : s.arret;
        if (!img.complete || !img.naturalWidth) return;   // (pas encore chargée)
        const x = L / 2 - 32 - (tire ? 2 : 0), y = SOL - 62;
        if (essai.inconnue) { ctx.drawImage(image_filtree(img, 'brightness(0)'), x, y, 64, 64); return; }
        const buste = marche ? (pas % 1 > 0.5 ? 1 : 0) : tire ? 1 : Math.sin(t * Math.PI * 1.2) > 0.2 ? 1 : 0;
        if (def && def.aura) Loot.dessiner_skin(ctx, def, img, x, y, 64, 64, t);
        dessiner_corps(ctx, def && def.aura ? img : image_filtree(img, Loot.filtre_skin(def, t)), x, y, 64, buste);
        if (def && def.etoiles) draw_etoiles(ctx, img, def.etoiles, x, y, 64, buste, t);
    }
    function boucle(maintenant) {
        animation = visible() ? requestAnimationFrame(boucle) : null;
        if (animation) dessiner((maintenant - debut) / 1000);
    }

    /* ---------- La fiche ---------- */
    function montrer(nouvel, titre, texte) {
        // Il recommence sa marche seulement si on change de tenue
        if (!essai || essai.cle !== nouvel.cle) debut = performance.now();
        essai = nouvel;
        const nom = document.createElement('strong'), detail = document.createElement('span');
        nom.textContent = titre;
        nom.style.color = nouvel.couleur;
        detail.textContent = texte;
        $v('vestiaire-fiche').replaceChildren(nom, detail);
    }
    function essayer(skin) {
        const def = LOOT.skins[skin], portee = Loot.equipe(perso) === skin ? ' · ✓ ' + T('portée') : '', cle = perso + skin;
        if (!def) { montrer({ cle, skin: null, couleur: '#ffffff' }, CONFIG.personnages[perso].nom + ' · ' + T('Par défaut') + portee, CONFIG.personnages[perso].description); return; }
        const r = Loot.rarete(def.rarete);
        if (Loot.skinsDe(perso).includes(skin)) montrer({ cle, skin, couleur: r.couleur }, `${def.nom} · ${r.nom}${portee}`, def.texte);
        else montrer({ cle, skin, couleur: r.couleur, inconnue: true }, `??? · ${r.nom}`, T(Loot.cafe_ouvert() && Object.hasOwn(LOOT.cafe.poids, def.rarete)
            ? 'Pas encore à toi. Elle se cache dans une caisse douteuse, ou au fond du moulin de Monsieur Andrée.' : 'Pas encore à toi. Elle se cache dans une caisse douteuse.'));
    }
    // Survol, focus (manette, clavier) ou clic : on regarde
    const regarder = (bouton, fn) => { for (const e of ['mouseenter', 'focus', 'click']) bouton.addEventListener(e, fn); };

    /* ---------- Les tenues ---------- */
    // Toutes les tenues d'un perso, de la plus commune à la plus rare
    const tenues = p => Object.keys(LOOT.skins).filter(id => !LOOT.skins[id].perso || LOOT.skins[id].perso === p)
        .sort((a, b) => RANGS.indexOf(LOOT.skins[a].rarete) - RANGS.indexOf(LOOT.skins[b].rarete));

    function case_tenue(skin) {
        const def = LOOT.skins[skin], a_moi = !def || Loot.skinsDe(perso).includes(skin);
        const b = document.createElement('button'), img = document.createElement('img');
        b.className = 'vestiaire-tenue' + (a_moi ? '' : ' inconnue');
        b.style.setProperty('--rang', def ? Loot.rarete(def.rarete).couleur : '#888');
        b.setAttribute('aria-label', !def ? T('Par défaut') : a_moi ? def.nom : '???');
        img.src = Loot.sprites_skin(perso, skin).arret.src;
        img.alt = '';
        if (a_moi && def && def.anime) img.classList.add('arcenciel');
        else if (a_moi && def && def.filtre) img.style.filter = def.filtre;
        b.append(img);
        b.classList.toggle('portee', Loot.equipe(perso) === skin);
        const cle = `${perso}:${skin}`;
        b.classList.toggle('nouveau', Nouveautes.a_voir(cle));
        if (a_moi) b.addEventListener('click', () => {
            Loot.equiper(perso, skin);
            Son.bouton();
            for (const autre of $v('vestiaire-tenues').children) autre.classList.toggle('portee', autre === b);
            rafraichir_cartes_persos();
        });
        regarder(b, () => { essayer(skin); if (b.classList.contains('nouveau')) { b.classList.remove('nouveau'); Nouveautes.voir(cle); pastilles(); } });
        return b;
    }

    function case_dechet(id, n) {
        const def = LOOT.dechets[id], b = document.createElement('button');
        b.className = 'vestiaire-dechet' + (n ? '' : ' inconnue');
        b.textContent = n ? `${def.emoji} ×${n}` : '?';
        b.setAttribute('aria-label', n ? `${def.nom} ×${n}` : '???');
        regarder(b, () => montrer({ cle: id, emoji: n ? def.emoji : '?', couleur: '#9a9a9a' }, n ? `${def.nom} ×${n}` : '???',
            n ? def.texte : T('Pas encore trouvé. Rien ne presse : il ne sert à rien.')));
        return b;
    }

    // Un onglet garde sa pastille tant qu'il reste une nouvelle tenue à regarder
    function pastilles() {
        for (const b of $v('vestiaire-persos').children) b.classList.toggle('nouveau', Nouveautes.combien(id => id.startsWith(b.dataset.perso + ':')) > 0);
    }

    const compte = p => `${Loot.skinsDe(p).length} / ${tenues(p).length}`;
    function choisir(p) {
        perso = p;
        for (const b of $v('vestiaire-persos').children) b.classList.toggle('active', b.dataset.perso === p);
        $v('vestiaire-tenues').replaceChildren(...[null, ...tenues(p)].map(case_tenue));
        essayer(Loot.equipe(p));
    }

    function ouvrir() {
        $v('vestiaire-persos').replaceChildren(...Object.entries(CONFIG.personnages).map(([id, info]) => {
            const b = document.createElement('button'), n = document.createElement('small');
            b.className = 'missions-onglet';
            b.dataset.perso = id;
            n.textContent = compte(id);
            b.append(info.nom, ' ', n);
            b.addEventListener('click', () => { Son.bouton(); choisir(id); });
            return b;
        }));
        pastilles();
        const d = Loot.dechets(), ids = Object.keys(LOOT.dechets), titre = document.createElement('span');
        titre.textContent = T('Collection inutile : {a} / {b}', { a: ids.filter(id => d[id]).length, b: ids.length });
        $v('vestiaire-dechets').replaceChildren(titre, ...ids.map(id => case_dechet(id, d[id] || 0)));
        choisir(perso_choisi);
        $v('vestiaire-overlay').classList.remove('hidden');
        if (!animation) animation = requestAnimationFrame(boucle);
    }

    // La souris s'en va : il remet la tenue qu'il porte vraiment
    $v('vestiaire-choix').addEventListener('mouseleave', () => essayer(Loot.equipe(perso)));
    $v('btn-vestiaire').addEventListener('click', ouvrir);
    $v('btn-close-vestiaire').addEventListener('click', () => $v('vestiaire-overlay').classList.add('hidden'));
})();
