/* =========================================================================
   L'ÉCRAN DES RÈGLES BIZARRES (les règles : bizarreries.js), ouvert depuis la
   partie sur mesure : une case par règle, et celles qui ne marchent pas ici, grisées.
   ========================================================================= */
(() => {
    const cases = new Map();   // règle -> son bouton

    function remplir() {
        for (const [b, bouton] of cases) {
            const possible = Bizarreries.possible(b), prise = possible && Bizarreries.cochee(b);
            bouton.disabled = !possible;
            bouton.classList.toggle('prise', prise);
            bouton.setAttribute('aria-pressed', prise);
            bouton.querySelector('small').textContent = T(possible ? b.phrase : b.empeche);
        }
        const n = Bizarreries.actives().length, compte = $('regles-compte');
        compte.textContent = n === 0 ? T('Aucune règle active') : n === 1 ? T('1 règle active') : T('{n} règles actives', { n });
        compte.classList.toggle('actif', n > 0);
    }
    // Le bouton de la partie sur mesure
    function maj_bouton() {
        const n = Bizarreries.actives().length;
        $('btn-regles').textContent = T('RÈGLES BIZARRES') + (n ? ` (${n})` : '');
        $('btn-regles').classList.toggle('actif', n > 0);
    }
    function case_regle(b) {
        const bouton = el('button', 'regle', el('strong', '', T(b.nom)), el('small'));
        bouton.addEventListener('click', e => {
            Son.bouton();
            Bizarreries.basculer(b);
            remplir();
            if (e.detail) bouton.blur();   // (à la manette, il garde le focus)
        });
        return bouton;
    }

    $('btn-regles').addEventListener('click', () => {
        cases.clear();
        for (const b of Bizarreries.LISTE) cases.set(b, case_regle(b));
        $('regles-liste').replaceChildren(...cases.values(), $('regles-compte'));
        remplir();
        $('mesure-overlay').classList.add('hidden');
        $('regles-overlay').classList.remove('hidden');
    });
    $('btn-regles-hasard').addEventListener('click', () => { Bizarreries.au_hasard(); remplir(); });
    $('btn-regles-aucune').addEventListener('click', () => { Bizarreries.tout_decocher(); remplir(); });
    $('btn-close-regles').addEventListener('click', () => {
        maj_bouton();
        $('regles-overlay').classList.add('hidden');
        $('mesure-overlay').classList.remove('hidden');
    });
    window.maj_bouton_regles = maj_bouton;
})();
