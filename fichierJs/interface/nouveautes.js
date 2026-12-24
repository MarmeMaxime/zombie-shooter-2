/* =========================================================================
   LES NOUVEAUTÉS : une pastille sur les boutons du menu et du vestiaire, tant qu'on n'a pas
   regardé la nouvelle tenue ou le nouveau monstre. La liste est gardée dans la sauvegarde
   (nouveautes) : « perso:skin » pour une tenue, « monstre:type » pour un monstre.
   ========================================================================= */
const Nouveautes = (() => {
    const liste = () => Sauvegarde.donnees.nouveautes;
    const est_monstre = id => id.startsWith('monstre:');
    // Bouton -> ce qu'il annonce (le vestiaire s'ouvre du menu et des caisses : tous ont la pastille)
    const BOUTONS = { 'btn-caisses': id => !est_monstre(id), 'btn-vestiaire': id => !est_monstre(id), 'btn-vestiaire-menu': id => !est_monstre(id), 'btn-bestiaire': est_monstre };

    const a_voir = id => liste().includes(id);
    const combien = test => liste().filter(test).length;
    function afficher() {
        for (const [bouton, test] of Object.entries(BOUTONS)) document.getElementById(bouton).classList.toggle('nouveau', combien(test) > 0);
    }
    // (celui qui note une nouveauté sauvegarde déjà la partie, et choisit quand montrer la pastille)
    function noter(id) { if (!a_voir(id)) liste().push(id); }
    function voir(...ids) {
        if (!ids.some(a_voir)) return;
        Sauvegarde.donnees.nouveautes = liste().filter(id => !ids.includes(id));
        Sauvegarde.sauver();
        afficher();
    }
    return { noter, voir, a_voir, combien, afficher };
})();
