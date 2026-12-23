/* =========================================================================
   CHARGEMENT DES IMAGES (assets/)
   Tous les sprites sont des PNG rangés dans assets/ : un dossier par créature
   ou par personnage, une image par étape d'animation (marche1, marche2…).
   Ceux qu'on a dessinés en code ont leur générateur dans outils/sprites/
   (outils/sprites/exporter.html les réécrit en PNG).
   - image('monstres/joggeur/course3') : une image
   - images('monstres/joggeur/course', 12) : course1 … course12
   ========================================================================= */
// Quelques images dont on lit les pixels sont écrites dans un script (images_lisibles.js)
function src_lisible(src) {
    const image = IMAGES_LISIBLES[src.slice('./assets/'.length, -'.png'.length)];
    return image ? 'data:image/png;base64,' + image : src;
}

function image(chemin) {
    const i = new Image();
    i.src = src_lisible(`./assets/${chemin}.png`);
    return i;
}

const images = (chemin, n) => Array.from({ length: n }, (_, k) => image(chemin + (k + 1)));

const image_prete = img => img.complete !== false && (img.naturalWidth || img.width) > 0;

/* Les pixels d'une image, lus une seule fois : { l, h, couleur(x, y), alpha(x, y), donnees } ; null si elle
   n'est pas encore chargée, ou si le navigateur refuse (d'où images_lisibles.js : chaque image lue doit y être). */
const PIXELS = new WeakMap();
function pixels_image(img) {
    if (PIXELS.has(img)) return PIXELS.get(img);
    if (!image_prete(img)) return null;
    let res = null;
    try {
        const l = img.naturalWidth || img.width, h = img.naturalHeight || img.height, c = document.createElement('canvas');
        c.width = l; c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, l, h).data;
        res = {
            l, h, donnees: d,
            couleur: (x, y) => { const i = (y * l + x) * 4; return (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; },
            alpha: (x, y) => d[(y * l + x) * 4 + 3]
        };
    } catch { res = null; }
    PIXELS.set(img, res);
    return res;
}
// Une image tirée d'une autre pixel par pixel, préparée une fois par étape :
// faire(pixels d'origine, poser(x, y, couleur, alpha)). Sans ses pixels, l'image d'origine.
const DERIVEES = new WeakMap();
function image_derivee(img, etape, faire) {
    const p = pixels_image(img);
    if (!p) return img;
    let parEtape = DERIVEES.get(img);
    if (!parEtape) DERIVEES.set(img, (parEtape = new Map()));
    if (!parEtape.has(etape)) {
        const c = document.createElement('canvas');
        c.width = p.l; c.height = p.h;
        const g = c.getContext('2d'), r = g.createImageData(p.l, p.h);
        r.data.set(p.donnees);
        faire(p, (x, y, couleur, alpha) => {
            const i = (y * p.l + x) * 4;
            r.data[i] = couleur >> 16; r.data[i + 1] = couleur >> 8 & 255; r.data[i + 2] = couleur & 255;
            if (alpha !== undefined) r.data[i + 3] = alpha;
        });
        g.putImageData(r, 0, 0);
        parEtape.set(etape, c);
    }
    return parEtape.get(etape);
}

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
