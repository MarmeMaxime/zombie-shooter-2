/* =========================================================================
   LE DISCO (la commande « disco » de la console, et le café bizarre), à trois
   niveaux : la couleur de la salle, des faisceaux qui balaient le terrain, et
   les taches de lumière d'une boule à facettes. Tout glisse doucement, rien
   ne clignote.
   ========================================================================= */
const Disco = (() => {
    const NIVEAUX = [
        null,
        // teinte (force de la couleur de la salle), faisceaux (nombre), eclat (leur force), taches (nombre),
        // sature (à quel point toutes les couleurs deviennent vives, de 0 à 1)
        { teinte: 0.45, faisceaux: 6, eclat: 0.45, taches: 0, sature: 0 },
        { teinte: 0.6, faisceaux: 9, eclat: 0.55, taches: 40, sature: 0.3 },
        { teinte: 0.75, faisceaux: 12, eclat: 0.65, taches: 90, sature: 0.7 }
    ];
    const max = NIVEAUX.length - 1;
    let niveau = 0;   // celui de la console ; sous café, c'est toujours le plus fort

    const force = () => (etat.sousCafe ? max : Math.max(niveau, !bizarre('disco') ? 0 : effets_reduits() ? 1 : 2));

    // Par-dessus une image de L × H, au niveau en cours (ou à celui demandé : le fond du menu)
    function dessiner(ctx, L, H, voulu = force()) {
        const n = NIVEAUX[voulu];
        if (!n) return;
        const t = performance.now() / 1000;
        ctx.save();
        // Deux couleurs opposées, d'un bord à l'autre
        const salle = ctx.createLinearGradient(0, 0, L, H), h = Math.round(t * 40);
        salle.addColorStop(0, `hsla(${h % 360}, 100%, 50%, ${n.teinte})`);
        salle.addColorStop(1, `hsla(${(h + 150) % 360}, 100%, 50%, ${n.teinte})`);
        ctx.globalCompositeOperation = 'overlay';
        ctx.fillStyle = salle;
        ctx.fillRect(0, 0, L, H);
        ctx.globalCompositeOperation = 'screen';   // (« lighter » devenait blanc là où ils se croisent, et cachait les zombies)
        for (let k = 0; k < n.faisceaux; k++) {
            const x = L * (k + 0.5) / n.faisceaux, bout = x + Math.tan(Math.sin(t * 0.9 + k * 1.3) * 0.7) * H;
            const couleur = Math.round(t * 60 + k * 60) % 360, g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, `hsla(${couleur}, 100%, 55%, ${n.eclat})`);
            g.addColorStop(1, `hsla(${couleur}, 100%, 55%, ${n.eclat / 5})`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(x, -10); ctx.lineTo(bout + 45, H); ctx.lineTo(bout - 45, H);
            ctx.fill();
        }
        // Les taches tournent autour du milieu, plus larges loin de la boule
        for (let k = 0; k < n.taches; k++) {
            const angle = k * 2.4 + t * 0.25, loin = Math.sqrt((k + 1) / n.taches), r = 3 + 6 * loin;
            ctx.fillStyle = `hsla(${k * 47 % 360}, 100%, 65%, 0.5)`;
            ctx.beginPath();
            ctx.ellipse(L / 2 + Math.cos(angle) * loin * L * 0.6, H / 2 + Math.sin(angle) * loin * H * 0.7, r * 1.4, r, angle, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'saturation';
        ctx.fillStyle = `hsla(0, 100%, 50%, ${n.sature})`;
        ctx.fillRect(0, 0, L, H);
        ctx.restore();
    }

    return { regler(n) { niveau = n; }, niveau: () => niveau, force, max, dessiner };
})();
