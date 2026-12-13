/* =========================================================================
   LA SOIRÉE ÉLECTORALE (chapitre 4, mission 5 : « Second tour »)
   D'abord les électeurs (m.boss.avant), puis le Candidat (ennemis/candidat.js).
   Cette règle s'occupe de la salle :
   - la sono, qui repasse des bouts de son discours enregistré, et ce que Lassie
     lui répond ; tout ce qui se dit pendant le combat passe par ici (evenement) ;
   - la panne : il coupe la lumière, comme le premier soir. Seuls restent la lampe
     de Lassie, les yeux, et le néon de son slogan (lui, il a sa batterie). Un des
     trois boîtiers de la salle fait des étincelles : un tir dedans, et tout se
     rallume. Sinon, la lumière finit par revenir toute seule.
   Les boîtiers, le néon : GALA (gala_decor.js).
   ========================================================================= */
REGLES_MISSION.gala = (() => {
    let M = null, g = null;   // { temps, noir, panne (secondes restantes), boitier, eclat, tues, dits, file, parle, promesses, reponses }
    const cfg = () => M.m.gala;
    const boitier = () => { const [f, y] = GALA.boitiers[g.boitier]; return { x: Math.round(f * MONDE.largeur), y }; };

    const dire = (...lignes) => g.file.push(...lignes);
    // Les répliques d'un moment du combat, seulement la première fois
    function une_fois(cle) {
        if (g.dits.has(cle) || !cfg().repliques[cle]) return;
        g.dits.add(cle);
        dire(...cfg().repliques[cle]);
    }

    function rallumer(tir) {
        g.panne = 0;
        g.eclat = 0.6;
        Son.effet('foudreImpact');
        Son.effet('pouvoirPret');
        une_fois(tir ? 'rallume' : 'revient');
    }

    return {
        demarrer(contexte) {
            M = contexte;
            g = { temps: 0, noir: 0, panne: 0, boitier: -1, eclat: 0, tues: 0, dits: new Set(), file: [], parle: 0, promesses: 0 };
        },
        arreter() { g = null; },
        active: () => Boolean(g),
        // (pour le simulateur : la hauteur où se mettre pour toucher le boîtier)
        cible: () => (g && g.panne > 0 ? boitier().y - CONFIG.canon.y - 5 : null),

        // Ce que fait le Candidat (candidat.js)
        evenement(nom) {
            if (nom === 'promesse') {
                // Il reprend son discours : tout ce qui attendait d'être dit attendra encore
                const p = cfg().promesses[g.promesses++ % cfg().promesses.length];
                g.file.unshift({ qui: 'sono', texte: p });
                g.parle = Math.min(g.parle, 0);
            } else {
                if (nom === 'enfume' && !g.dits.has(nom)) { g.file = []; g.parle = 0; }   // (le combat est presque fini : elle le dit tout de suite)
                une_fois(nom);
            }
        },
        peut_couper: () => Boolean(g && g.panne <= 0),
        couper() {
            g.panne = cfg().panne[etat.mode];
            const autres = GALA.boitiers.map((_, k) => k).filter(k => k !== g.boitier);
            g.boitier = autres[Math.floor(Math.random() * autres.length)];
            Son.effet('foudre');
            secouer_ecran(1);
            une_fois('noir');
        },

        maj(dt) {
            if (!g) return false;
            g.temps += dt;
            g.eclat = Math.max(0, g.eclat - dt);
            if (boss) une_fois('arrive');
            if (g.panne > 0 && (g.panne -= dt) <= 0) rallumer(false);
            const but = g.panne > 0 ? 1 : 0;
            g.noir += Math.max(-4 * dt, Math.min(3 * dt, but - g.noir));
            g.parle -= dt;
            if (g.parle <= 0 && g.file.length) { const l = g.file.shift(); M.dire(l.qui, l.texte); g.parle = 3.6; }
            return false;
        },
        // Les électeurs : la sono continue, quoi qu'il arrive (le compte, lui, reste au moteur)
        tue() {
            if (g) cfg().salle.forEach((s, k) => { if (g.tues === s.a && !g.dits.has('salle' + k)) { g.dits.add('salle' + k); dire(...s.lignes); } });
            if (g) g.tues++;
            return false;
        },
        // Dans le noir, ils arrivent plus vite
        apparition() {
            if (!g || g.panne <= 0) return null;
            const a = M.m.apparition[etat.mode], k = cfg().presses;
            return { ...a, depart: a.depart * k, min: a.min * k };
        },
        // Un tir dans le boîtier qui fait des étincelles
        balle(r) {
            if (!g || g.panne <= 0 || g.noir < 0.5) return false;
            const b = boitier();
            if (!collision(r, { x: b.x - 4, y: b.y - 22, largeur: 34, hauteur: 44 })) return false;
            rallumer(true);
            return true;
        },

        nuit: () => (g ? g.noir : 0),
        neons: () => (g ? [...GALA.lueurs.map(([dx, y]) => [(GALA.neon_x(MONDE.largeur) + dx) / MONDE.largeur, y, 62, 0.5]), ...(g.panne > 0 ? [[(boitier().x + 13) / MONDE.largeur, boitier().y, 44, 0.75]] : [])] : null),
        dessiner_sol(ctx) {
            if (!g) return;
            dessiner_neon_gala(ctx, MONDE.largeur, g.temps);
            // Les projecteurs de la scène, tant qu'il y a du courant
            if (g.noir < 0.5) {
                ctx.save();
                ctx.globalAlpha = 0.07 + 0.015 * Math.sin(g.temps * 2);
                ctx.fillStyle = '#fff0c0';
                const cx = boss ? boss.x + 64 : MONDE.largeur - 80, cy = boss ? boss.y + 118 : 250;
                for (const dx of [-60, 60]) { ctx.beginPath(); ctx.moveTo(cx + dx * 2 - 6, 0); ctx.lineTo(cx + dx * 2 + 6, 0); ctx.lineTo(cx + 52, cy); ctx.lineTo(cx - 52, cy); ctx.fill(); }
                ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.ellipse(cx, cy, 58, 13, 0, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
        },
        // Par-dessus la nuit : le boîtier à toucher
        dessiner_dessus(ctx) {
            if (!g || M.fini()) return;
            if (g.panne <= 0 && g.eclat <= 0) return;
            const b = boitier(), t = g.temps;
            ctx.save();
            if (g.panne > 0) {
                const bat = 0.5 + 0.5 * Math.sin(t * 7);
                ctx.globalAlpha = 0.5 + 0.5 * bat; ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 2; ctx.strokeRect(b.x - 6, b.y - 24, 38, 48);
                ctx.globalAlpha = 1; ctx.fillStyle = bat > 0.5 ? '#ff5040' : '#801c14'; ctx.fillRect(b.x + 10, b.y - 16, 6, 6);
                ctx.fillStyle = '#e8f6ff';
                for (let k = 0; k < 6; k++) { const p = (t * 2.2 + k * 0.17) % 1, a = k * 1.9 + Math.floor(t * 2.2 + k * 0.17); ctx.globalAlpha = 1 - p; ctx.fillRect(Math.round(b.x + 13 + Math.cos(a) * p * 26), Math.round(b.y - 4 + Math.sin(a) * p * 18 + p * p * 14), 2, 2); }
            }
            if (g.eclat > 0) { ctx.globalAlpha = g.eclat / 0.6 * 0.55; ctx.fillStyle = '#e8f8ff'; ctx.beginPath(); ctx.arc(b.x + 13, b.y, 30 + (0.6 - g.eclat) * 160, 0, Math.PI * 2); ctx.fill(); }
            ctx.restore();
        }
    };
})();
