/* =========================================================================
   OUTILS DES DÉCORS : ce que partagent tous les décors dessinés en code.
   - hasard(graine) : un hasard à graine, toujours les mêmes tirages (un décor
     est identique à chaque fois) ;
   - toile_decor(W, H, graine) : une toile neuve et de quoi la peindre ;
   - decor_en_cache(construire) : la fonction qui rend le décor pour une
     largeur donnée, recalculé seulement si la taille change.
   ========================================================================= */
function hasard(graine) {
    let s = graine >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function toile_decor(W, H, graine) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d'), r = hasard(graine);
    return {
        c, g, r,
        rect: (x, y, l, h, couleur) => { g.fillStyle = couleur; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(h))); },
        choix: liste => liste[Math.floor(r() * liste.length)],
        ombre: (fn, a = 0.3) => { g.globalAlpha = a; fn(); g.globalAlpha = 1; },
        rond: (x, y, rx, ry, couleur) => { g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fillStyle = couleur; g.fill(); },
        // une ligne brisée, de point en point
        trait: (points, couleur, largeur = 1) => { g.strokeStyle = couleur; g.lineWidth = largeur; g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); },
        // dessine autour de (x, y), tourné
        tourne: (x, y, angle, fn) => { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(angle); fn(); g.restore(); }
    };
}

// Par défaut, la taille du monde ; on garde les dernières tailles demandées
function decor_en_cache(construire) {
    const caches = new Map();
    return (largeur = MONDE.largeur, hauteur = MONDE.hauteur) => {
        const W = Math.round(largeur), cle = W + 'x' + hauteur;
        if (!caches.has(cle)) {
            if (caches.size > 3) caches.clear();
            caches.set(cle, construire(W, hauteur));
        }
        return caches.get(cle);
    };
}
