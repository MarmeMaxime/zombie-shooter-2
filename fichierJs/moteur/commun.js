/* =========================================================================
   PETITS OUTILS COMMUNS, chargés avant tous les autres scripts (index.html)
   ========================================================================= */

// Un élément de la page par son id
const $ = id => document.getElementById(id);

// Un nouvel élément : el('div', 'classe', 'du texte', unAutreElement…) ; le contenu s'ajoute dans l'ordre
function el(balise, classe, ...contenu) {
    const e = document.createElement(balise);
    if (classe) e.className = classe;
    e.append(...contenu.filter(c => c !== undefined));
    return e;
}

// Rejoue une animation CSS déjà jouée : on retire sa classe, le navigateur s'en aperçoit, on la remet
function relancer(e, classe) {
    e.classList.remove(classe);
    void e.offsetWidth;
    e.classList.add(classe);
}

// Un nombre écrit à la façon de la langue choisie (1 000 en français, 1,000 en anglais)
const nombre = n => (Number(n) || 0).toLocaleString(Langue.locale);
