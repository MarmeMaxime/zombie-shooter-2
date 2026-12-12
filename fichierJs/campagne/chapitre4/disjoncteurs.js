/* =========================================================================
   LES DISJONCTEURS (chapitre 4, mission 3 : « Dispersez-vous ») : rendre le
   courant à la ville, une armoire après l'autre. La mission suit ses étapes
   (m.disjoncteurs.etapes), de trois sortes :
   - « armoire » : Lassie se tient à la hauteur d'une armoire du poste
     (PREFECTURE.armoires, prefecture_decor.js) le temps de la réarmer. Loin
     d'elle, rien ne bouge ; en hardcore, au bout d'un délai, ça redescend. Armée,
     elle rallume deux réverbères de la place ;
   - « vague » : ceux que la lumière (ou le mégaphone) a réveillés : il faut en
     repousser un certain nombre avant l'armoire suivante ;
   - « finale » : tenir jusqu'à ce que le courant arrive au camp.
   Chaque étape a ses répliques (à une part de l'étape), son bandeau, et sa
   part de chaque espèce, ajoutée à m.apparition.
   Le mégaphone de la fourgonnette se remet en marche à l'étape qui a
   « megaphone » : il répète son dernier avertissement, Lassie lui répond.
   ========================================================================= */
REGLES_MISSION.disjoncteurs = (() => {
    let M = null, d = null;   // { i, fait, temps, dits, file, parle, affiche, allumes, mega, fois, ondes, fumee, loin, rappel, melange }
    const cfg = () => M.m.disjoncteurs;
    const etape = () => cfg().etapes[d.i];
    const armoire = () => PREFECTURE.armoires[etape().armoire];
    const milieu = a => a.y + a.h / 2 - joueur.taille / 2;   // la hauteur du perso quand il est en face
    const proche = () => etape().type === 'armoire' && Math.abs(joueur.y - milieu(armoire())) <= cfg().zone;
    const but = () => (etape().type === 'vague' ? etape().tues : etape().duree)[etat.mode];
    const part = () => Math.min(1, d.fait / but());

    // Des répliques, l'une après l'autre (sans arrêter le jeu)
    const dire = (...lignes) => d.file.push(...lignes);

    function entrer(i) {
        Object.assign(d, { i, fait: 0, loin: 0, affiche: null });
        d.dits.clear();
        const e = etape();
        d.melange = { ...M.m.apparition[etat.mode], ...(e.parts || {}) };
        if (e.bandeau) M.bandeau(T(e.bandeau));
        if (e.megaphone && d.mega === null) d.mega = 1.5;
        M.hud();
    }
    function suivante() {
        if (etape().type === 'armoire') { d.allumes.push(d.temps, d.temps + 0.5); Son.effet('foudreImpact'); Son.effet('pouvoirPret'); }
        if (d.i + 1 >= cfg().etapes.length) M.terminer(true);
        else entrer(d.i + 1);
    }

    return {
        demarrer(contexte) {
            M = contexte;
            d = { temps: 0, dits: new Set(), file: [], parle: 0, allumes: [], mega: null, fois: 0, ondes: 0, fumee: false, rappel: 0 };
            entrer(0);
        },
        arreter() { d = null; },
        // (pour le simulateur : où se mettre, et où en est la mission, de 0 à 1)
        cible: () => (d && etape().type === 'armoire' ? milieu(armoire()) : null),
        avance: () => (d ? (d.i + part()) / cfg().etapes.length : 0),
        apparition: () => d && d.melange,
        maj(dt) {
            if (!d) return false;
            d.temps += dt;
            const e = etape(), ici = proche();
            if (e.type === 'armoire') {
                d.loin = ici ? 0 : d.loin + dt;
                if (ici) d.fait += dt;
                else if (d.loin > cfg().delai) d.fait = Math.max(0, d.fait - cfg().perte[etat.mode] * dt);
            } else if (e.type === 'finale') {
                d.fait += dt;
                // Les derniers réverbères se rallument pendant que le courant remonte la ligne
                if (d.allumes.length < PREFECTURE.reverberes.length && part() > (d.allumes.length - 5) / 3) d.allumes.push(d.temps);
            }
            (e.repliques || []).forEach((l, k) => { if (!d.dits.has(k) && part() >= l.a) { d.dits.add(k); dire(l); } });
            if (!d.fumee && fumigenes.length) { d.fumee = true; dire(...cfg().fumee); }   // les premières cartouches
            // Trop longtemps loin de l'armoire : on le lui rappelle
            d.rappel = Math.max(0, d.rappel - dt);
            if (d.loin > 5 && !d.rappel && !d.file.length) { dire(cfg().loin[Math.floor(Math.random() * cfg().loin.length)]); d.rappel = 16; }
            // Le mégaphone, quand personne d'autre ne parle
            if (d.mega !== null && (d.mega -= dt) <= 0 && !d.file.length && d.parle <= 0) {
                const { avertissement, toutes, reponses } = cfg().megaphone, reponse = reponses[d.fois++];
                d.mega = toutes;
                dire(avertissement, ...(reponse ? [{ qui: 'lassie', texte: reponse }] : []));
            }
            d.ondes = Math.max(0, d.ondes - dt);
            d.parle -= dt;
            if (d.parle <= 0 && d.file.length) {
                const l = d.file.shift();
                M.dire(l.qui, l.texte);
                if (l.qui === 'megaphone') { Son.effet('megaphone'); d.ondes = 2.5; }
                d.parle = 3.8;
            }
            // La barre ne change que quand ce qu'elle montre change
            const affiche = Math.floor(100 * part()) * 2 + (ici ? 1 : 0);
            if (affiche !== d.affiche) { d.affiche = affiche; M.hud(); }
            if (part() >= 1) suivante();
            return false;
        },
        tue() {
            if (d && etape().type === 'vague') d.fait++;
            return true;   // l'objectif, c'est le courant
        },
        hud() {
            if (!d) return null;
            const e = etape(), p = Math.floor(100 * part()), ici = proche();
            document.getElementById('hud-mission').classList.toggle('alerte', e.type === 'armoire' && !ici);
            if (e.type === 'vague') return '🎯 ' + Math.min(d.fait, but()) + ' / ' + but();
            if (e.type === 'finale') return T('⚡ Courant vers le camp : {p} %', { p });
            const n = cfg().etapes.slice(0, d.i + 1).filter(x => x.type === 'armoire').length;
            if (ici) return T('⚡ Disjoncteur {n}/3 : {p} %', { n, p });
            return T(milieu(armoire()) < joueur.y ? '⚡ Disjoncteur {n}/3 : {p} % · ⬆ Plus haut !' : '⚡ Disjoncteur {n}/3 : {p} % · ⬇ Plus bas !', { n, p });
        },
        fond: () => decor_prefecture(),
        // Les réverbères rallumés trouent la nuit (nuit.js) ; la première seconde, ils hésitent
        neons() {
            if (!d) return null;
            const lumieres = [];
            d.allumes.forEach((t0, i) => {
                const age = d.temps - t0, [f, y] = PREFECTURE.reverberes[i];
                if (age > 1 || (age > 0 && Math.floor(age * 12) % 3)) lumieres.push([f, y + 8, 125, 0.9]);
            });
            return lumieres;
        },
        dessiner_sol(ctx) {
            if (!d) return;
            d.allumes.forEach((t0, i) => { if (d.temps > t0) allumer_reverbere(ctx, MONDE.largeur, i); });
        },
        // Par-dessus la nuit : les voyants des armoires, l'arc de Lassie, le gyrophare et les ondes du mégaphone
        dessiner_dessus(ctx) {
            if (!d || M.fini()) return;
            const e = etape(), t = d.temps, ici = proche();
            ctx.save();
            PREFECTURE.armoires.forEach((a, k) => {
                const armee = cfg().etapes.findIndex(x => x.armoire === k) < d.i, visee = e.type === 'armoire' && e.armoire === k;
                for (let v = 0; v < 4; v++) {
                    const allume = armee || (visee && part() * 4 > v);
                    ctx.fillStyle = allume ? '#60f070' : '#c83a30';
                    ctx.globalAlpha = allume ? 1 : visee ? 0.5 + 0.5 * Math.sin(t * 6) : 0.5;
                    ctx.fillRect(a.x + 6 + v * 5, a.y + (allume ? 8 : 14), 3, 4);   // la manette, relevée ou tombée
                }
                if (visee && !ici) {   // c'est là qu'il faut aller
                    ctx.globalAlpha = 0.35 + 0.225 * (Math.sin(t * 6) + 1);
                    ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 2;
                    ctx.strokeRect(a.x - 3, a.y - 3, a.l + 10, a.h + 6);
                }
            });
            if (ici) {
                const a = armoire(), bx = a.x + a.l + 3, by = a.y + a.h / 2, x0 = joueur.x + 22, y0 = joueur.y + 24;
                for (const [couleur, largeur, alpha] of [['#5ab0ff', 4, 0.35], ['#e8f6ff', 1.5, 0.95]]) {
                    ctx.strokeStyle = couleur; ctx.lineWidth = largeur; ctx.globalAlpha = alpha;
                    ctx.beginPath(); ctx.moveTo(x0, y0);
                    for (let k = 1; k < 5; k++) ctx.lineTo(x0 + (bx - x0) * k / 5 + (Math.random() - 0.5) * 8, y0 + (by - y0) * k / 5 + (Math.random() - 0.5) * 8);
                    ctx.lineTo(bx, by); ctx.stroke();
                }
            }
            if (d.mega !== null) {
                const x = MONDE.largeur * PREFECTURE.fourgon.f - 28, y = PREFECTURE.fourgon.y, bleu = Math.floor(t * 4) % 2;
                ctx.fillStyle = bleu ? '#4a8aff' : '#ff4a40';
                for (const [r, alpha] of [[26, 0.14], [14, 0.25], [4, 0.9]]) { ctx.globalAlpha = alpha; ctx.beginPath(); ctx.arc(x, y + (bleu ? -11 : 11), r, 0, Math.PI * 2); ctx.fill(); }
            }
            if (d.ondes > 0) ondes_megaphone(ctx, MONDE.largeur, t, Math.min(1, d.ondes));
            ctx.restore();
        },
        resume: () => T('Réarmer les trois disjoncteurs de la place, et tenir')
    };
})();
