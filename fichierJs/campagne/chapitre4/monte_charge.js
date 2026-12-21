/* =========================================================================
   LE MONTE-CHARGE (chapitre 4, mission 2 : « Au fond du trou ») : tenir
   jusqu'à ce qu'il soit rechargé.
   - Lassie est tombée dans une vieille mine. Pour remonter, il faut recharger
     le monte-charge, et il ne se charge que quand elle est tout en haut de
     l'écran, collée à la réserve de courant (MINE.reserve, mine_decor.js) :
     un arc électrique va d'elle à la borne, les voyants de la cage s'allument.
   - Loin de la réserve, la charge s'arrête ; en hardcore, au bout d'un délai,
     elle redescend doucement. Et la barre de l'objectif clignote en rouge.
   - Rechargé : la mission est gagnée. Les zombies abattus ne comptent pas.
   - La première fois que Lassie lance son Orage, Mira s'étonne (la foudre…
     sous terre).
   Réglages de la mission (chapitre4/c4m2.js, m.monteCharge) : duree
   { normal, hardcore } (secondes de charge), perte { normal, hardcore }
   (secondes perdues par seconde loin de la réserve), delai (secondes loin
   d'elle avant que la perte commence), zone { normal, hardcore }
   (la hauteur du perso, en pixels, sous laquelle il charge), repliques (à une part de la
   charge), loin (ce qui se dit quand on s'éloigne trop longtemps), orage.
   ========================================================================= */
REGLES_MISSION.monteCharge = (() => {
    let M = null, c = null;   // { charge, max, perte, dits, affiche, loin, rappel, pret, orage }
    const cfg = () => M.m.monteCharge;
    const proche = () => joueur.y <= cfg().zone[etat.mode];
    const part = () => (c ? c.charge / c.max : 0);

    return {
        demarrer(contexte) {
            M = contexte;
            c = { charge: 0, max: cfg().duree[etat.mode], perte: cfg().perte[etat.mode], dits: new Set(), affiche: -1, loin: 0, rappel: 0, pret: false, orage: false };
        },
        arreter() { c = null; },
        cible: () => (c ? cfg().zone[etat.mode] : null),   // (pour la console de triche : où se mettre)
        part,   // (la charge, de 0 à 1 : le simulateur la note)
        maj(dt) {
            if (!c) return false;
            const ici = proche();
            c.loin = ici ? 0 : c.loin + dt;
            if (ici) c.charge = Math.min(c.max, c.charge + dt);
            else if (c.loin > cfg().delai) c.charge = Math.max(0, c.charge - c.perte * dt);
            // La barre ne change qu'à chaque % (ou quand on arrive à la réserve, ou qu'on la quitte)
            const e = Math.floor(100 * part()) * 2 + (ici ? 1 : 0);
            if (e !== c.affiche) { c.affiche = e; M.hud(); }
            if (c.charge >= c.max) { M.terminer(true); return true; }
            // Ce qui se dit à une part de la charge (sans arrêter le jeu)
            const lignes = cfg().repliques;
            for (let i = 0; i < lignes.length; i++) if (!c.dits.has(i) && part() >= lignes[i].charge) { c.dits.add(i); M.dire(lignes[i].qui, lignes[i].texte); break; }
            // Trop longtemps loin de la réserve : Mira le rappelle (pas trop souvent)
            c.rappel = Math.max(0, c.rappel - dt);
            if (c.loin > 4 && !c.rappel && c.charge > 0) {
                const l = cfg().loin[Math.floor(Math.random() * cfg().loin.length)];
                M.dire(l.qui, l.texte);
                c.rappel = 18;
            }
            // Le premier Orage de Lassie… sous terre
            const pret = pouvoir_pret();
            if (c.pret && !pret && !c.orage) {
                c.orage = true;
                const [a, b] = cfg().orage;
                M.dire(a.qui, a.texte);
                M.plus_tard(() => { if (c) M.dire(b.qui, b.texte); }, 4200);
            }
            c.pret = pret;
            return false;
        },
        tue: () => true,   // l'objectif, c'est le monte-charge : les zombies abattus ne comptent pas
        hud() {
            const p = Math.floor(100 * part()), ici = proche();
            document.getElementById('hud-mission').classList.toggle('alerte', !ici);   // loin de la réserve : elle clignote en rouge
            return ici ? T('⚡ Monte-charge : {p} %', { p }) : T('⚡ Monte-charge : {p} % · ⬆ La réserve !', { p });
        },
        fond: () => decor_mine(),
        // Les voyants de la cage, et la réserve qui appelle quand on s'en éloigne
        dessiner_sol(ctx) {
            if (!c) return;
            const V = MINE.voyants, allumes = Math.floor(part() * V.n), t = etat.temps;
            for (let k = 0; k < V.n; k++) {
                const y = V.y + (V.n - 1 - k) * V.pas;   // ils s'allument de bas en haut
                const prochain = k === allumes && proche() && Math.floor(t * 4) % 2;
                ctx.fillStyle = k < allumes ? '#60f070' : prochain ? '#c8f0a0' : '#3a1a14';
                ctx.fillRect(V.x, y, 3, 3);
            }
            if (!proche()) {
                // La borne clignote : c'est là qu'il faut revenir
                const R = MINE.reserve, a = (Math.sin(t * 6) + 1) / 2;
                ctx.save();
                ctx.globalAlpha = 0.25 + 0.45 * a;
                ctx.strokeStyle = '#bfe8ff';
                ctx.lineWidth = 2;
                ctx.strokeRect(R.x - 3, R.y - 3, R.l + 6, R.h + 10);
                ctx.restore();
            }
        },
        // L'arc électrique entre Lassie et la borne, quand elle charge
        dessiner_dessus(ctx) {
            if (!c || !proche() || c.charge >= c.max) return;
            const [bx, by] = MINE.reserve.borne;
            const x0 = joueur.x + 22, y0 = joueur.y + 22;
            ctx.save();
            for (const [couleur, largeur, alpha] of [['#5ab0ff', 4, 0.35], ['#e8f6ff', 1.5, 0.95]]) {
                ctx.strokeStyle = couleur; ctx.lineWidth = largeur; ctx.globalAlpha = alpha;
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                const n = 6;
                for (let k = 1; k < n; k++) {
                    const f = k / n;
                    ctx.lineTo(x0 + (bx - x0) * f + (Math.random() - 0.5) * 8, y0 + (by - y0) * f + (Math.random() - 0.5) * 8);
                }
                ctx.lineTo(bx, by);
                ctx.stroke();
            }
            ctx.restore();
        },
        resume: () => T('Recharger le monte-charge, collée à la réserve de courant')
    };
})();
