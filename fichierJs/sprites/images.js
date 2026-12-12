/* =========================================================================
   CHARGEMENT DES IMAGES (assets/)
   Tous les sprites sont des PNG rangés dans assets/ : un dossier par créature
   ou par personnage, une image par étape d'animation (marche1, marche2…).
   Ceux qu'on a dessinés en code ont leur générateur dans outils/sprites/
   (outils/sprites/exporter.html les réécrit en PNG).
   - image('monstres/joggeur/course3') : une image
   - images('monstres/joggeur/course', 12) : course1 … course12
   ========================================================================= */
function image(chemin) {
    const i = new Image();
    i.src = `./assets/${chemin}.png`;
    return i;
}

const images = (chemin, n) => Array.from({ length: n }, (_, k) => image(chemin + (k + 1)));

/* Une image passée par un filtre (ctx.filter : couleurs d'une tenue, flash blanc d'un zombie
   touché, halo…), préparée une seule fois puis gardée en cache. Appliquer un filtre au moment
   de dessiner coûte cher au navigateur, à chaque image et pour chaque sprite (un halo
   drop-shadow peut prendre plus de 30 ms) ; recopier une petite toile déjà filtrée ne coûte
   presque rien. marge : des pixels de plus autour (pour un halo qui déborde du sprite).
   Rend l'image telle quelle si elle n'est pas encore chargée (ou sans filtre). */
const CACHE_FILTRES = new WeakMap();   // image -> Map(filtre|marge -> toile)
function image_filtree(img, filtre, marge = 0) {
    if (!filtre) return img;
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (!w || !h || img.complete === false) return img;
    let parImage = CACHE_FILTRES.get(img);
    if (!parImage) CACHE_FILTRES.set(img, (parImage = new Map()));
    const cle = filtre + '|' + marge;
    let toile = parImage.get(cle);
    if (!toile) {
        toile = document.createElement('canvas');
        toile.width = w + 2 * marge; toile.height = h + 2 * marge;
        const g = toile.getContext('2d');
        g.filter = filtre;
        g.drawImage(img, marge, marge);
        parImage.set(cle, toile);
    }
    return toile;
}
