/* =========================================================================
   LA GARDEROBE DU RING : chaque coin a sa tenue, même quand c'est deux fois le même perso.
   Sans choix, c'est celle du vestiaire, qui ne change jamais d'ici.
   Sauvegarde : boxe.tenues, « solo1:grenadier » → l'identifiant de la tenue, ou '' pour celle d'origine.
   ========================================================================= */
const Garderobe = (() => {
    const S = () => Sauvegarde.donnees.boxe.tenues;
    // Celles qu'il peut mettre : la sienne d'abord (null), puis celles qu'on a trouvées
    function choix(perso) {
        const a_moi = CONFIG.personnages[perso] ? Loot.skinsDe(perso) : [];
        return [null, ...Object.keys(LOOT.skins).filter(id => a_moi.includes(id))];
    }
    // ring : 'solo', 'deux' ou 'bots', où ce choix est gardé ; null : celle du vestiaire
    function tenue(ring, coin, perso) {
        if (!CONFIG.personnages[perso]) return null;
        const id = ring ? S()[`${ring}${coin}:${perso}`] : undefined;
        if (id === '') return null;
        return choix(perso).includes(id) ? id : Loot.equipe(perso);
    }
    function changer(ring, coin, perso, sens) {
        const l = choix(perso);
        S()[`${ring}${coin}:${perso}`] = l[(l.indexOf(tenue(ring, coin, perso)) + sens + l.length) % l.length] || '';
        Sauvegarde.sauver();
    }
    return { choix, tenue, changer };
})();
