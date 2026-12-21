/* =========================================================================
   LE CAFÉ BIZARRE DE MONSIEUR ANDRÉE
   Dans sa réserve, il garde un café périmé. Il prévient, on accepte quand même :
   on est « sous café » (Sauvegarde.donnees.sousCafe).
   - Le choix Normal / Hardcore disparaît : toutes les parties se jouent avec les
     règles du Hardcore, l'ivresse et le disco au plus fort (etat.sousCafe, main.js ;
     ivresse.js, disco.js), et le Danseur s'invite (danseur.js). Pas l'entraînement.
   - Les records du Classique et des Vagues sont à part (Records, missions.js).
     Une mission de campagne réussie compte comme en Hardcore.
   - Pour en sortir : lui demander l'antidote, au même endroit.
   ========================================================================= */
(() => {
    const overlay = $('bizarre-overlay');

    function changer(oui) {
        Sauvegarde.donnees.sousCafe = oui;
        Sauvegarde.sauver();
        maj_difficulte();
        LootUI.maj_soldes();
    }

    // Le bouton de la réserve : le café, ou l'antidote si on en a bu
    $('btn-bizarre').addEventListener('click', () => {
        if (LootUI.occupe()) return;
        Cafe.ranger();
        if (Sauvegarde.donnees.sousCafe) {
            changer(false);
            Son.effet('soin');
            LootUI.dit(T('Cul sec. Cela a un goût de chaussette, mais les murs vont se rasseoir.'));
            return;
        }
        overlay.classList.remove('hidden');
        LootUI.dire($('bizarre-andree'), T('Celui-là ? Il était déjà périmé avant la fin du monde. Croyez-moi, ce n\'est pas une bonne idée.'));
    });
    $('btn-bizarre-boire').addEventListener('click', () => {
        overlay.classList.add('hidden');
        changer(true);
        Son.effet('danseur');
        LootUI.dit(T('Vous l\'aurez voulu. J\'ai l\'antidote derrière le comptoir : il suffira de me le demander.'));
    });
    $('btn-bizarre-non').addEventListener('click', () => {
        overlay.classList.add('hidden');
        LootUI.dit(T('Voilà une décision raisonnable. On en prend peu, dans ma boutique.'));
    });

    // Au menu, à la place des difficultés : le chemin vers l'antidote
    $('btn-sous-cafe').addEventListener('click', () => { $('btn-caisses').click(); $('onglet-cafe').click(); });
})();
