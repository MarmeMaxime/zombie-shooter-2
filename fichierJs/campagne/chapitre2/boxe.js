/* =========================================================================
   COMBAT DE BOXE (chapitre 2, « Le Ring » : Brutus contre Gégé, le gorille)
   Une mécanique à part, qui remplace le tir le temps d'une mission :
   - TIR : coup de poing (jab et direct en alternance). Sur la garde de
     Gégé, ça ne fait rien ; pendant qu'il arme son coup, ça le touche ;
     quand il est déséquilibré, c'est un CONTRE, qui fait très mal.
   - HAUT ou BAS : esquive. Gégé prévient avant de frapper (« ! » au-dessus
     de lui). Esquiver au bon moment le fait frapper dans le vide : il part
     en avant, la garde ouverte, et c'est le moment de contrer. Esquiver au
     tout dernier moment (PARFAIT) le laisse ouvert plus longtemps.
   - POUVOIR (★) : quand la rage est pleine (esquives et contres la
     remplissent), un uppercut que rien n'arrête.
   Gégé change de rythme à 2/3 et 1/3 de sa vie : il rugit (il se tape la
   poitrine : il est ouvert), puis enchaîne deux, trois coups, plus vite ;
   en hardcore, il fait aussi des feintes (il arme… puis se remet en garde).
   Les réglages viennent de la mission (chapitre2/c2m4.js, « boxe »).
   La foule de la bâtisse s'agite selon le combat.
   ========================================================================= */
const Boxe = (() => {
    let c = null, terminer = null;   // terminer(victoire) : à la fin du combat (la mission)
    const ECH = BOXE_ECH, SOL = RING_SOL;   // (ring_boxe.js)

    const alea = (a, b) => a + Math.random() * (b - a);

    function demarrer(reglages, fin) {
        terminer = fin;
        ui_combat(true);
        c = {
            r: reglages, lance: false, t: 0, fin: 0,
            b: { pv: 100, etat: 'garde', t: 0, duree: 0, cool: 0, alterne: 0, rage: 0, debutEsq: -9, frappe: false },
            g: { pv: reglages.pv, pvMax: reglages.pv, etat: 'attente', t: 0, duree: 0, serie: 0, rate: false, parfait: false,
                feinte: false, phase: 1, combo: 0, flash: 0, bloques: 0, cri: '', criT: 0, rugir: false },
            prec: { tir: true, esq: true }, parfaits: 0, ring: creer_ring()
        };
        maj_hud_rage();
    }
    function arreter() { c = null; ui_combat(false); }
    // Pendant le combat, l'interface du tir disparaît (score, vies, temps, achat de vie) :
    // il reste la croix, TIR (frapper), ★ (uppercut) et la pause
    function ui_combat(oui) { const j = typeof document !== 'undefined' && document.getElementById('game-container'); if (j) j.classList.toggle('en-boxe', oui); }
    const actif = () => Boolean(c);

    // Après la présentation (les répliques d'avant-combat) : la cloche sonne
    function commencer() {
        if (!c || c.lance) return;
        c.lance = true;
        c.debut = c.t;
        c.g.etat = 'garde'; c.g.t = 0; c.g.duree = 1.2;
        Son.effet('cloche');
        texte(T('COMBAT !'), MONDE.largeur / 2, 150, '#ffd060', 26, 1.4);
    }

    const texte = (...t) => c.ring.texte(...t), eclat = (...e) => c.ring.eclat(...e);

    /* ---------- Rage (le ★) : on réutilise la jauge du pouvoir ---------- */
    function maj_hud_rage() {
        if (typeof pouvoir === 'undefined' || typeof maj_hud_pouvoir !== 'function' || !c) return;
        pouvoir.charge = Math.round(Math.min(100, c.b.rage) / 100 * kills_requis());
        maj_hud_pouvoir();
    }
    function rage(n) { if (!c) return; c.b.rage = Math.min(100, c.b.rage + n); maj_hud_rage(); }

    /* ---------- Brutus ---------- */
    function changer_b(etat, duree) { Object.assign(c.b, { etat, t: 0, duree, frappe: false }); }

    function super_coup() {
        if (!c || !c.lance || c.b.rage < 100 || !['garde', 'jab', 'direct'].includes(c.b.etat) || c.g.etat === 'ko') return;
        c.b.rage = 0; maj_hud_rage();
        changer_b('uppercut', 0.55);
    }

    function entrees() {
        const esq = commandes.haut || commandes.bas || Math.abs(commandes.axe || 0) > 0.5;
        const tir = commandes.tir;
        const appuiTir = tir && !c.prec.tir, appuiEsq = esq && !c.prec.esq;
        c.prec.tir = tir; c.prec.esq = esq;
        return { appuiTir, appuiEsq };
    }

    function maj_brutus(dt, { appuiTir, appuiEsq }) {
        const b = c.b;
        b.t += dt; b.cool = Math.max(0, b.cool - dt);
        if (b.etat === 'ko' || b.etat === 'victoire') return;
        const libre = b.etat === 'garde' || ((b.etat === 'jab' || b.etat === 'direct') && b.t > 0.12);
        if (c.lance && appuiEsq && libre && b.cool <= 0) {
            changer_b('esquive', 0.4);
            b.debutEsq = c.t;
            Son.effet('esquive');
        } else if (c.lance && appuiTir && b.etat === 'garde' && b.cool <= 0) {
            changer_b(b.alterne ? 'direct' : 'jab', 0.24);
            b.alterne = 1 - b.alterne;
        }
        // Le coup part : il touche à la 2e image
        if ((b.etat === 'jab' || b.etat === 'direct') && !b.frappe && b.t >= 0.08) { b.frappe = true; coup_brutus(false); }
        if (b.etat === 'uppercut' && !b.frappe && b.t >= 0.26) { b.frappe = true; coup_brutus(true); }
        if (b.etat === 'victoire') return;   // ce coup-là vient de mettre Gégé K.O.
        if (b.etat !== 'garde' && b.t >= b.duree) {
            if (b.etat === 'esquive') b.cool = 0.12;
            else if (b.etat === 'jab' || b.etat === 'direct') b.cool = 0.06;
            changer_b('garde', 0);
        }
    }

    // Le coup de Brutus arrive sur Gégé
    function coup_brutus(uppercut) {
        const g = c.g, r = c.r, gx = MONDE.largeur / 2 - 4, gy = SOL - 150;
        if (g.etat === 'ko' || g.etat === 'attente') return;
        if (uppercut) {
            blesser(r.super, '#ffb040', T('UPPERCUT !'), true);
            secouer_ecran(4);
            if (g.pv > 0) changer_g('ouvert', 1.1);
            return;
        }
        if (g.etat === 'garde' || g.etat === 'frappe' || g.etat === 'recup') {
            // Sur la garde : bloqué. À force de taper dans ses gants, il riposte tout de suite
            Son.effet('coupBloque');
            texte(T('BLOQUÉ'), gx + alea(-10, 10), gy, '#b8b8c0', 11, 0.6);
            g.flash = 0.06;
            if (g.etat === 'garde' && ++g.bloques >= 3) { g.bloques = 0; g.duree = Math.min(g.duree, g.t + 0.15); }
            return;
        }
        if (g.etat === 'ouvert' || g.etat === 'rugir') {
            g.combo++;
            blesser(r.contre + (g.combo - 1) * 2, '#ffd060', g.combo === 1 ? T('CONTRE !') : T('CONTRE ×{n}', { n: g.combo }), g.combo >= 3);
            rage(7);
            return;
        }
        // Il armait son coup : touché, mais il ne s'arrête pas
        blesser(r.jab, '#ffffff', '', false);
    }

    function blesser(n, couleur, mot, gros) {
        const g = c.g, gx = MONDE.largeur / 2 - 4, gy = SOL - 150;
        g.pv = Math.max(0, g.pv - n);
        g.flash = 0.14;
        Son.effet(gros ? 'coupFort' : 'coupPoing');
        eclat(gx - 10 + alea(-6, 6), gy + alea(-10, 10), gros);
        texte('-' + n, gx + alea(-14, 14), gy - 18, couleur, gros ? 16 : 12);
        if (mot) texte(mot, gx, gy - 40, couleur, 15, 1);
        c.ring.chauffer((gros ? 0.25 : 0.08));
        if (gros) Son.effet('foule');
        if (g.pv <= 0) ko_gorille();
    }

    /* ---------- Gégé ---------- */
    function changer_g(etat, duree) { Object.assign(c.g, { etat, t: 0, duree }); }

    function phase_g() { const p = c.g.pv / c.g.pvMax; return p > 0.66 ? 1 : p > 0.33 ? 2 : 3; }

    function lancer_serie() {
        const g = c.g, ph = g.phase;
        g.serie = ph === 1 ? 1 : ph === 2 ? (Math.random() < 0.5 ? 1 : 2) : (Math.random() < 0.5 ? 2 : 3);
        g.premier = true;
        armer();
    }
    function armer() {
        const g = c.g, r = c.r;
        // Les coups suivants d'une série arrivent plus vite, mais on a toujours le temps de ré-esquiver
        let d = g.premier ? r.armer * (g.phase === 3 ? 0.88 : 1) : Math.max(0.46, r.armer * 0.7);
        g.feinte = Boolean(r.feintes) && g.phase >= 2 && g.premier && Math.random() < r.feintes;
        g.rate = false; g.parfait = false;
        changer_g('armer', d);
    }

    function maj_gorille(dt) {
        const g = c.g, b = c.b, r = c.r;
        g.t += dt; g.flash = Math.max(0, g.flash - dt); g.criT = Math.max(0, g.criT - dt);
        if (g.etat === 'attente' || g.etat === 'ko') return;
        // Changement de phase : il rugira à la fin de sa garde
        const ph = phase_g();
        if (ph > g.phase) { g.phase = ph; g.rugir = true; }

        if (g.etat === 'armer' && g.feinte && g.t >= g.duree * 0.7) {
            // Feinte : il se remet en garde… et attaque vraiment peu après
            texte('?', MONDE.largeur / 2 + 30, SOL - 196, '#ffd060', 16, 0.6);
            g.feinte = false;
            changer_g('garde', 0.35);
            return;
        }
        if (g.t < g.duree) return;
        switch (g.etat) {
            case 'garde':
            case 'recup':
                g.bloques = 0;
                if (g.rugir) { g.rugir = false; rugir(); }
                else lancer_serie();
                break;
            case 'armer': {
                // L'impact
                changer_g('frappe', 0.2);
                Son.effet('esquive');
                if (b.etat === 'esquive') {
                    g.rate = true;
                    g.parfait = c.t - b.debutEsq <= r.parfait;   // esquive lancée au tout dernier moment
                    if (g.parfait) c.parfaits++;                    // (succès « Danse avec le gorille »)
                    texte(g.parfait ? T('PARFAIT !') : T('ESQUIVÉ !'), MONDE.largeur / 2 - 150, SOL - 150, g.parfait ? '#7aff9a' : '#c8e8ff', g.parfait ? 16 : 13, 0.8);
                    rage(g.parfait ? 15 : 8);
                    c.ring.chauffer(0.1);
                } else if (b.etat === 'uppercut') {
                    g.rate = true;   // l'uppercut que rien n'arrête : Brutus passe sous le coup
                } else if (b.etat !== 'ko') {
                    touche_brutus();
                }
                break;
            }
            case 'frappe':
                g.premier = false;
                if (--g.serie > 0 && c.b.etat !== 'ko') armer();
                else if (g.rate) { g.combo = 0; changer_g('ouvert', r.ouvert * (g.parfait ? 1.45 : 1)); }
                else changer_g('recup', 0.5);
                break;
            case 'ouvert':
            case 'rugir':
                g.combo = 0;
                changer_g('garde', alea(r.garde[0], r.garde[1]) * (g.phase === 3 ? 0.7 : 1));
                break;
        }
    }

    function rugir() {
        const g = c.g;
        changer_g('rugir', 1.6);
        g.combo = 0;
        g.cri = g.phase === 2 ? T('Tu frappes comme tu portes : de travers !') : T('Je vais te faire monter le piano… avec les dents !');
        g.criT = 2.2;
        Son.effet('rugissement');
        c.ring.chauffer(1);
    }

    function touche_brutus() {
        const b = c.b;
        if (typeof Missions !== 'undefined') Missions.degat();   // (il ne perd pas de vie : ses PV de boxeur baissent)
        b.pv = Math.max(0, b.pv - c.r.degats);
        changer_b('sonne', 0.5);
        Son.effet('coupFort');
        secouer_ecran(3);
        if (typeof Son.vibrer === 'function') Son.vibrer(1, 150);
        eclat(MONDE.largeur / 2 - 92, SOL - 104, true);
        texte('-' + c.r.degats, MONDE.largeur / 2 - 110, SOL - 140, '#ff5a4a', 15);
        rage(4);
        c.ring.chauffer(0.15);
        if (b.pv <= 0) {
            changer_b('ko', 0);
            changer_g('recup', 99);
            c.fin = 2.2; c.issue = false;
            Son.effet('cloche');
            texte('K.O.', MONDE.largeur / 2, 180, '#ff5a4a', 30, 2);
        }
    }

    function ko_gorille() {
        changer_g('ko', 0);
        changer_b('victoire', 0);
        c.fin = 2.6; c.issue = true;
        c.ring.chauffer(1);
        Son.effet('cloche');
        Son.effet('foule');
        secouer_ecran(5);
        texte('K.O. !', MONDE.largeur / 2, 180, '#ffd060', 30, 2.2);
    }

    /* ---------- Mise à jour ---------- */
    function maj(dt) {
        if (!c) return;
        c.t += dt;
        const e = entrees();
        maj_brutus(dt, e);
        maj_gorille(dt);
        c.ring.maj(dt);
        if (c.fin > 0) {
            c.fin -= dt;
            if (c.fin <= 0) { const issue = c.issue; c.fin = -1; terminer(issue); }
        }
    }

    /* ---------- Dessin ---------- */
    function image_b() {
        const S = SPRITES_BOXE.boxeur('brute'), b = c.b, k = b.duree ? b.t / b.duree : 0;
        switch (b.etat) {
            case 'jab': return S.jab[b.t < 0.08 ? 0 : 1];
            case 'direct': return S.direct[b.t < 0.08 ? 0 : 1];
            case 'uppercut': return S.uppercut[Math.min(2, Math.floor(k * 3.2))];
            case 'esquive': return S.esquive[k < 0.25 || k > 0.8 ? 0 : 1];
            case 'sonne': return S.touche;
            case 'ko': return S.ko;
            case 'victoire': return S.victoire;
            default: return S.garde[Math.floor(c.t * 6) % 4];
        }
    }
    function image_g() {
        const S = SPRITES_BOXE.gorille, g = c.g, k = g.duree ? g.t / g.duree : 0;
        if (g.flash > 0 && g.etat !== 'ko') return S.touche;
        switch (g.etat) {
            case 'armer': return S.armer[k < 0.45 ? 0 : 1];
            case 'frappe': return S.frappe[g.t < 0.08 ? 0 : 1];
            case 'ouvert': return S.ouvert[Math.floor(c.t * 4) % 2];
            case 'rugir': return S.rugir[Math.floor(c.t * 8) % 2];
            case 'ko': return S.ko;
            case 'attente': return typeof Instructeur !== 'undefined' && Instructeur.ouvert() && Instructeur.parleEncore() && Math.floor(c.t * 8) % 2 ? S.parle : S.garde[Math.floor(c.t * 4) % 4];
            default: return S.garde[Math.floor(c.t * 5) % 4];
        }
    }

    // Un combattant (couché s'il est K.O. : son sprite « ko » est déjà allongé)
    const poser = (ctx, img, x, y, taille) => ctx.drawImage(img, Math.round(x), Math.round(y), taille, taille);

    function dessiner(ctx) {
        if (!c) return;
        const W = MONDE.largeur, cx = W / 2, b = c.b, g = c.g;
        c.ring.derriere(ctx);
        // Ombres au sol
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(cx - 86, SOL - 2, 38, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 40, SOL - 2, 62, 9, 0, 0, Math.PI * 2); ctx.fill();

        // Gégé (derrière Brutus) : il avance quand il frappe, recule quand il est touché
        const dxg = g.etat === 'frappe' ? -16 : g.etat === 'armer' ? 6 : g.etat === 'ouvert' ? -10 : g.flash > 0 ? 8 : 0;
        poser(ctx, image_g(), cx - 60 + (g.etat === 'ko' ? 20 : dxg), SOL - GORILLE_PIEDS * ECH, GORILLE_TOILE * ECH);   // mêmes pixels que Brutus
        // Brutus : il recule quand il esquive ou qu'il est sonné
        const dxb = b.etat === 'esquive' ? -14 : b.etat === 'sonne' ? -18 * (1 - b.t / 0.5) : (b.etat === 'jab' || b.etat === 'direct') ? 6 : b.etat === 'uppercut' ? 10 : 0;
        // (son vrai sprite : les pieds sur la dernière ligne, le corps vers la gauche de l'image)
        poser(ctx, image_b(), cx - 140 - BOXE_MARGE * ECH + (b.etat === 'ko' ? -24 : dxb), SOL - BOXE_PIEDS * ECH, BOXE_TOILE * ECH);

        c.ring.devant(ctx);

        // Le « ! » : Gégé arme son coup (il rougit quand l'impact approche)
        if (g.etat === 'armer') {
            const k = g.t / g.duree, gros = 1 + Math.sin(c.t * 30) * 0.08;
            ctx.save();
            ctx.translate(cx + 30, SOL - 196);
            ctx.scale(gros, gros);
            ctx.font = 'bold 30px monospace'; ctx.textAlign = 'center';
            ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.strokeText('!', 0, 0);
            ctx.fillStyle = k > 0.65 ? '#ff4a3a' : '#ffd060'; ctx.fillText('!', 0, 0);
            ctx.restore();
        }
        // Il est sonné (ouvert) ou K.O. : les étoiles, au-dessus de sa tête (debout, ou couché la tête à droite)
        if (g.etat === 'ko') c.ring.etoiles(ctx, cx + 128, SOL - 46);
        else if (g.etat === 'ouvert') c.ring.etoiles(ctx, cx - 10 + dxg, SOL - 140);
        c.ring.dessiner_eclats(ctx);
        // La bulle de Gégé quand il rugit
        if (g.criT > 0 && g.cri) bulle(ctx, g.cri, cx + 20, SOL - 222);
        c.ring.dessiner_textes(ctx);
        hud(ctx);
    }

    function bulle(ctx, s, x, y) {
        ctx.font = 'bold 11px monospace';
        const l = Math.min(MONDE.largeur - 20, ctx.measureText(s).width + 16);
        const bx = Math.max(10, Math.min(MONDE.largeur - 10 - l, x - l / 2));
        ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(bx), y - 14, Math.round(l), 20);
        ctx.fillRect(Math.round(x) - 3, y + 6, 6, 5);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(Math.round(bx), y - 14, Math.round(l), 20);
        ctx.fillStyle = '#1a1a1a'; ctx.textAlign = 'center'; ctx.fillText(s, bx + l / 2, y);
    }

    // Les deux barres de vie, en haut, et la rage de Brutus
    function hud(ctx) {
        const W = MONDE.largeur, l = Math.min(260, W * 0.36), y = 124;   // sous la banderole, loin du HUD du haut
        jauge_boxeur(ctx, 16, l, c.b.pv / 100, c.b.pv > 35 ? '#4ad060' : '#e83a3a', 'BRUTUS', false);
        jauge_boxeur(ctx, W - 16 - l, l, c.g.pv / c.g.pvMax, '#e8a030', 'GÉGÉ', true);
        // Rage
        const pr = c.b.rage / 100;
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(14, y + 14, l * 0.6 + 4, 8);
        ctx.fillStyle = pr >= 1 && Math.floor(c.t * 6) % 2 ? '#fff0a0' : '#ff8a2a'; ctx.fillRect(16, y + 16, l * 0.6 * pr, 4);
        if (pr >= 1) {
            const s = T('★ UPPERCUT PRÊT ({touche})', { touche: Touches.libelle('pouvoir') });
            texte_cerne(ctx, s, 16 + l * 0.6 + 10, y + 22, 10, 3, '#ffd060', 'left');
        }
        // Les commandes, le temps des premiers échanges (ce n'est pas un combat de tir)
        const depuis = c.t - (c.debut ?? Infinity);
        if (depuis >= 0 && depuis < 10) {
            const s = T('{tir} : frapper · {haut}/{bas} : esquiver au « ! » · {pouvoir} : uppercut', {
                tir: Touches.libelle('tir'), haut: Touches.libelle('haut'), bas: Touches.libelle('bas'), pouvoir: Touches.libelle('pouvoir')
            });
            ctx.globalAlpha = Math.min(1, (10 - depuis) / 1.5);
            ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
            const lt = Math.min(W - 12, ctx.measureText(s).width + 20);
            ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(W / 2 - lt / 2, 372, lt, 20);
            ctx.fillStyle = '#ffffff'; ctx.fillText(s, W / 2, 386, W - 20);
            ctx.globalAlpha = 1;
        }
    }

    return { demarrer, arreter, actif, commencer, maj, dessiner, super: super_coup, etat: () => c };
})();

/* La règle de la mission (campagne.js, REGLES_MISSION : une mission avec un champ « boxe ») :
   le combat remplace toute la partie ; pas d'objectif affiché, la vie des deux boxeurs suffit.
   À la fin, les exploits du combat (gagné sans être touché, esquives parfaites). */
REGLES_MISSION.boxe = (() => {
    let M = null;
    return {
    demarrer(contexte) {
        M = contexte;
        document.getElementById('hud-mission').classList.add('hidden');
        Boxe.demarrer(M.m.boxe[etat.mode], victoire => { if (!M.fini()) M.terminer(victoire); });
    },
    go: () => Boxe.commencer(),   // la présentation, puis la cloche
    arreter: () => Boxe.arreter(),
    hud: () => '',
    terminer(victoire) {
        const combat = Boxe.etat();
        if (!combat) return;
        const exploits = Sauvegarde.donnees.campagne.exploits || {};
        if (combat.parfaits > (exploits.esquivesParfaites || 0)) M.exploit('esquivesParfaites', combat.parfaits);
        if (victoire && combat.b.pv >= 100) M.exploit('gegeIntouchable');
        Sauvegarde.sauver();
        if (typeof Succes !== 'undefined') Succes.verifier();
    },
    resume: () => T('Battre Gégé sur le ring')
    };
})();
