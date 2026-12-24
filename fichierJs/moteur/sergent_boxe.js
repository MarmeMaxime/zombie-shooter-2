/* =========================================================================
   LE SERGENT SUR LE RING (la boxe : boxe_a_deux.js ; son style : bot_boxe.js, « renard »)
   Après la ceinture du hardcore, celui qui commentait depuis le début pose son chapeau. Mêmes
   règles que les autres : il est seulement patient, menteur, et il s'habitue à toi d'une manche
   à l'autre. Battu, il se joue en boxe. Rien dans le jeu ne l'annonce : que ça reste ainsi.
   ========================================================================= */
const CombatSergent = (() => {
    const S = () => Sauvegarde.donnees.boxe;
    // Il est déjà monté sur le ring : on peut retourner le défier
    const rencontre = () => Boolean(S().sergentVu), battu = () => Boolean(S().sergentBattu);
    function rencontrer() { S().sergentVu = true; }
    // Comme si on l'avait battu (console)
    function debloquer() { rencontrer(); S().sergentBattu = true; }
    const parler = texte => BoxeADeux.dire('sergent', texte);
    // Ce que lui répétait son entraîneur : pour qui a tout gagné sur le ring (affiche.js)
    const METHODE = ['Mon vieil entraîneur répétait toujours : deux en haut, deux en bas, gauche, droite, gauche, droite.',
        'B, A, et tu entres. J\'ai jamais compris.', 'Il le récitait aussi à l\'envers. Il disait que ça réveillait les morts.'];

    // arrivee : il interrompt la remise de la ceinture ; sinon, c'est toi qui viens le chercher
    // essai : lancé par la console, rien n'est retenu
    function combat(moi, arrivee, essai = false, victoires = [0, 0]) {
        const DUREES = { ceinture: 2.8, silence: 2.6, monte: arrivee ? 1.8 : 2.4, chapeau: arrivee ? 3 : 1.4, parole: 3.8 };
        const etapes = arrivee ? ['ceinture', 'silence', 'monte', 'chapeau', 'parole'] : ['monte', 'chapeau'];
        let rang = -1, depuis = 0, fanfare = null;
        let conte = -1;                // où il en est de cette histoire (METHODE), ou -1
        const etape = () => etapes[rang];
        // Où en est cette étape, de 0 (pas commencée) à 1 (passée), si elle prenait tant de secondes
        function part(e, s) {
            const i = etapes.indexOf(e);
            return rang > i ? 1 : rang < i ? 0 : Math.min(1, depuis / s);
        }
        const couper = () => { fanfare?.arreter(0); fanfare = null; };
        const perdre_chapeau = () => part('chapeau', 0.6);
        function commencer(e) {
            const { ring, combat: { b: [champion] } } = BoxeADeux.etat();
            if (e === 'ceinture') { fanfare = Son.jingle('fanfare'); ring.chauffer(1); champion.etat = 'victoire'; }
            if (e === 'silence') { couper(); champion.etat = 'repos'; parler('Coupez-moi cette musique.'); }
            if (e === 'monte' && !arrivee) parler('Encore toi ? Tiens-moi mon chapeau.');
            if (e === 'chapeau') { Son.effet('esquive'); if (arrivee) parler('Que personne ne touche au chapeau.'); }
            if (e === 'parole') parler('Tu as battu tout le monde, recrue. Tout le monde sauf moi.');
        }
        return genre_boxe({
            coins: [moi, 'sergent'], mode: 'hardcore', compte: false, apres: 5, victoires,
            musique: () => (arrivee ? '' : 'hardcore'),
            nom: i => T(i ? 'SERGENT' : 'TOI'),
            titre: v => T(v ? 'LE SERGENT GAGNE !' : 'TU GAGNES !'),
            nouveau: () => combat(moi, false, essai, victoires),
            arrete: couper,
            manche(numero) {
                if (numero === 1) { couper(); Son.jouerAmbiance(BoxeADeux.duel() ? DUEL.musique : 'hardcore'); }
                if (numero === 2) parler('Bien. J\'arrête de m\'échauffer.');
                if (numero === 3) parler('Celle-là, je ne l\'ai apprise à personne.');
            },
            // Gardé aussitôt, comme une ceinture
            fini(v) {
                if (!essai && Affiche.permise() && (!S().sergentRaconte || Math.random() < 0.2)) {
                    S().sergentRaconte = true;
                    Sauvegarde.sauver();
                    conte = 0;
                    parler(METHODE[0]);
                    return;            // (il est déjà battu : rien d'autre à retenir)
                }
                if (v) { parler('La ceinture est à toi. Le ring est à moi. Reviens quand tu veux.'); return; }
                parler('J\'ai glissé. … Bien joué, recrue.');
                if (essai || !BoxeADeux.sans_triche() || battu()) return;
                debloquer();
                Succes.notifier(T('🥊 Nouveau boxeur : le Sergent est jouable en boxe !'));
                Succes.verifier();
                Sauvegarde.sauver();
            },

            /* ---------- Son arrivée ---------- */
            entre(dt) {
                depuis += dt;
                if (rang >= 0 && depuis < DUREES[etape()]) return false;
                rang++;
                depuis = 0;
                if (!etape()) { BoxeADeux.taire(); return true; }
                commencer(etape());
                return false;
            },
            passer() {                 // un coup rapide passe à la suite
                if (conte < 0) depuis = 99;
                else if (BoxeADeux.phrase()?.t > 0.8) BoxeADeux.taire();
            },
            encore: () => conte >= 0,
            apres_image() {
                if (conte < 0 || BoxeADeux.parle()) return;
                conte = conte + 1 < METHODE.length ? conte + 1 : -1;
                if (conte >= 0) parler(METHODE[conte]);
            },
            present: i => i === 0 || part('monte', 1) > 0,
            decalage: i => (i ? -400 * (1 - part('monte', 1.6)) : 0),
            // Tant qu'il l'a sur la tête : dans le même miroir que lui
            parer(ctx, i, x, y) { if (i === 1 && perdre_chapeau() === 0) chapeau(ctx, x + 14 * BOXE_ECH, y + 2 * BOXE_ECH); },
            decorer(ctx) {
                const q = perdre_chapeau(), l = 22 * BOXE_ECH, h = 9 * BOXE_ECH, m = MONDE.largeur / 2;
                if (q > 0) {   // de sa tête au poteau, en cloche ; il y reste tout le combat
                    const x0 = m + ECART_BOXE - 7 * BOXE_ECH, y0 = RING_SOL - 69 * BOXE_ECH, x1 = m + 270 - l / 2, y1 = 284 - h * 0.8;
                    chapeau(ctx, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - 70 * Math.sin(Math.PI * q));
                }
                if (arrivee && (etape() === 'ceinture' || etape() === 'silence')) {   // la ceinture descend au bout de ses deux cordes, jusqu'au-dessus du champion
                    const bas = part('ceinture', 2.4), x = m - ECART_BOXE, y = -20 + 160 * bas * (2 - bas);
                    ctx.fillStyle = '#d8c9a4';
                    ctx.fillRect(x - 40, 0, 2, y); ctx.fillRect(x + 38, 0, 2, y);
                    Championnat.dessiner(ctx, 'hardcore', x, y, 120);
                }
            }
        });
    }

    /* ---------- Dessin ---------- */
    let repos = null;
    function chapeau(ctx, x, y) {
        repos ??= image('campagne/sergent/repos');
        if (image_prete(repos)) ctx.drawImage(repos, 20, 0, 22, 9, x, y, 22 * BOXE_ECH, 9 * BOXE_ECH);
    }
    // Où est le bout rouge de son cigare, sur les images où l'uppercut se charge
    const BRAISE = { accroupi: [42, 32], uppercut2: [36, 20] };
    // Il rougeoie quand l'uppercut se charge, et ne tombe qu'à la chute. (x, y) : le coin de son image
    function cigare(ctx, q, pose, tx, ty, t) {
        const uppercut = q.etat === 'frappe' && q.coup === 'uppercut' && q.age < COUPS_BOXE.uppercut.impact, braise = BRAISE[pose];
        if (uppercut && braise) {
            const u = q.age / COUPS_BOXE.uppercut.impact, x = tx + braise[0] * BOXE_ECH, y = ty + braise[1] * BOXE_ECH;
            ctx.globalAlpha = doux(0.25 + 0.35 * u); ctx.fillStyle = '#ff4a1a'; ovale(ctx, x, y, 5 + 13 * u, 5 + 13 * u);
            ctx.globalAlpha = 1; ctx.fillStyle = '#ffb040'; ovale(ctx, x, y, 2 + 4 * u, 2 + 4 * u);
        }
        if (q.etat !== 'ko') return;
        const VOL = 0.62, vol = Math.min(q.age, VOL), x = tx + 40 * BOXE_ECH + 90 * vol, y = Math.min(RING_SOL + 6, ty + 20 * BOXE_ECH - 150 * vol + 460 * vol * vol);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(vol * 4 * Math.PI / VOL);
        ctx.fillStyle = '#050403'; ctx.fillRect(-9, -3, 18, 6);
        ctx.fillStyle = '#8a5630'; ctx.fillRect(-8, -2, 13, 4);
        ctx.fillStyle = '#ff8a2a'; ctx.fillRect(5, -2, 3, 4);
        ctx.restore();
        if (q.age <= VOL) return;
        ctx.save();
        ctx.fillStyle = '#dcdcdc';
        for (let k = 0; k < 4; k++) {   // un filet de fumée
            const h = (t * 14 + k * 7) % 28;
            ctx.globalAlpha = 0.7 * (1 - h / 28);
            ctx.fillRect(x + 6 + 2 * Math.sin(h / 4 + k), y - 5 - h, 2, 4);
        }
        ctx.restore();
    }
    return { combat, rencontre, battu, rencontrer, debloquer, cigare };
})();
