/* =========================================================================
   LA BOUTIQUE PREMIUM : une fausse boutique
   On n'y paie jamais rien : aucun champ à remplir, aucune connexion, aucun argent.
   Chaque « paiement » est refusé, et Monsieur Andrée se moque du client. Les caisses
   premium demandent un ticket « Retentez votre chance » (un objet inutile des caisses
   douteuses) ; il est toujours rendu, puisque la caisse ne s'ouvre jamais.
   ========================================================================= */
const PREMIUM = {
    offres: [
        { id: 'cranes', icone: '💀', nom: '10 000 crânes', texte: 'Prélevés sur des gens qui n\'en avaient plus besoin.', avant: 99.99, prix: 9.99 },
        { id: 'caisse', icone: '📦', nom: 'Caisse premium', texte: 'La même caisse, mais avec un ruban.', avant: 49.99, prix: 4.99, tickets: 1 },
        { id: 'ultra', icone: '🎁', nom: 'Caisse premium ULTRA', texte: 'La même caisse, avec deux rubans.', avant: 499.99, prix: 49.99, tickets: 10 },
        { id: 'vip', icone: '👑', nom: 'Abonnement VIP', texte: 'Vous donne le droit de dire que vous l\'avez.', avant: 199.99, prix: 19.99, mensuel: true }
    ],
    etapes: ['Connexion à la banque…', 'Comptage de vos économies…', 'La banque se retient de rire…', 'Recherche d\'une bonne raison d\'acheter…', 'Appel de votre mère…'],
    accueil: [
        'Bienvenue à la boutique premium. Tout est à vendre. Rien ne s\'achète.',
        'Ah, vous revoilà à la boutique premium. Je préviens la banque, elle adore.',
        'La boutique premium. Un endroit où l\'on entre pauvre et d\'où l\'on sort pareil.'
    ],
    // Les refus, dans l'ordre : plus il insiste, plus ça pique (puis on mélange)
    refus: [
        'Paiement refusé. Tout est gratuit ici. Vous avez quand même appuyé. Je le note.',
        'Refusé. La banque a demandé si c\'était bien vous. J\'ai dit oui. Elle a soupiré.',
        'Encore refusé. À ce stade, ce n\'est plus un achat, c\'est un loisir.',
        'Refusé. Dehors, ils n\'ont plus de cerveau. Et pourtant, c\'est vous qui insistez.',
        'Refusé. Le pigeon des caisses douteuses vous a reconnu. Il parle d\'un air de famille.',
        'Refusé. Votre argent est très bien où il est. Il m\'a supplié de vous le dire.',
        'Refusé. Vous êtes notre client du mois. Personne d\'autre n\'a essayé.',
        'Refusé. Le Sergent vous regarde faire. Il a retiré son chapeau. Par compassion.',
        'Refusé. On ne peut pas payer. On n\'a jamais pu. Le bouton, c\'est pour vous occuper.',
        'Refusé. J\'ai vu des zombies lâcher une porte fermée plus vite que vous.'
    ],
    refusTicket: [
        'Ticket accepté, paiement refusé. Je vous rends le ticket. Il vous va bien.',
        'Le ticket est valable. C\'est le client qui pose problème.',
        'Vous étiez à un paiement de la fortune. Vous y êtes toujours.',
        'J\'ai secoué la caisse premium pour vous. Elle a ri.'
    ],
    refusUltra: ['Dix tickets. Vous les avez gardés. Tous. Je refuse le paiement, par pudeur.'],
    refusVip: [
        'Abonnement refusé. Vous étiez seul sur la liste, et on vous a mis en attente.',
        'Refusé. Le carré VIP est une chaise. Elle est prise.'
    ],
    sansTicket: [
        'Il faut un ticket. Il traîne dans les caisses douteuses, entre la chaussette et le caillou.',
        'Sans ticket, pas de caisse. Avec un ticket, pas de caisse non plus, mais avec de l\'espoir.',
        'Payer pour une caisse fermée, avec un ticket que vous n\'avez pas. J\'admire l\'ambition.'
    ]
};

(() => {
    const $p = id => document.getElementById(id);
    const ecran = $p('premium-overlay');
    const euros = n => n.toLocaleString(Langue.locale, { style: 'currency', currency: 'EUR' });
    const tickets = () => Loot.dechets().ticket || 0;
    const manque = o => tickets() < (o.tickets || 0);
    const DUREE_ETAPE = 900, COMPTE_A_REBOURS = 10;

    /* ---------- Ce que dit Monsieur Andrée ---------- */
    const rangs = {};   // où il en est dans chaque liste : dans l'ordre la première fois, puis au hasard
    function phrase(liste) {
        const l = PREMIUM[liste], n = rangs[liste] = (rangs[liste] ?? -1) + 1;
        if (n < l.length) return l.derniere = l[n];
        const autres = l.filter(x => x !== l.derniere);
        return l.derniere = autres[Math.floor(Math.random() * autres.length)] || l[0];
    }
    const dire = liste => LootUI.dire($p('premium-message'), T(phrase(liste)));

    /* ---------- Les offres ---------- */
    let refuses = 0, paiement = null, horloge = null;

    function element(balise, classe, texte) {
        const e = document.createElement(balise);
        e.className = classe;
        e.textContent = texte;
        return e;
    }

    const boutons = PREMIUM.offres.map(o => {
        const b = document.createElement('button');
        b.className = 'premium-offre';
        const prix = element('span', 'premium-prix', '');
        prix.append(element('s', '', euros(o.avant)), ' ', element('b', '', euros(o.prix) + (o.mensuel ? T(' / mois') : '')));
        b.append(element('span', 'premium-icone', o.icone), element('strong', '', T(o.nom)), element('small', '', T(o.texte)), prix);
        if (o.tickets) b.append(element('span', 'premium-ticket', ''));
        b.addEventListener('click', () => payer(o, b));
        return b;
    });
    $p('premium-offres').replaceChildren(...boutons);

    function rafraichir() {
        $p('premium-tickets').textContent = tickets();
        $p('premium-refus').textContent = T('Paiements refusés : {n}', { n: refuses });
        PREMIUM.offres.forEach((o, i) => {
            if (!o.tickets) return;
            const t = boutons[i].querySelector('.premium-ticket');
            t.textContent = `+ 🎟️ ${Math.min(tickets(), o.tickets)} / ${o.tickets}`;
            t.classList.toggle('manque', manque(o));
        });
    }

    /* ---------- Le « paiement » ---------- */
    function payer(o, bouton) {
        if (paiement) return;
        if (manque(o)) { dire('sansTicket'); return; }
        // Trois étapes au hasard (le ticket d'abord), et une barre qui s'arrête juste avant la fin
        const etapes = [...PREMIUM.etapes].sort(() => Math.random() - 0.5).slice(0, 3);
        if (o.tickets) etapes[0] = 'Le ticket est accepté ! Il ne reste plus qu\'à payer…';
        const texte = element('span', '', ''), barre = element('div', 'premium-barre', ''), plein = document.createElement('div');
        barre.append(plein);
        $p('premium-message').replaceChildren(texte, barre);
        ecran.classList.add('en-paiement');
        bouton.classList.add('choisie');
        let k = 0;
        const suivante = () => {
            if (k === etapes.length) { refuser(o, bouton); return; }
            texte.textContent = T(etapes[k++]);
            plein.style.width = `${[40, 75, 99][k - 1]}%`;
            SonLoot.tick(k / etapes.length);
            paiement = setTimeout(suivante, DUREE_ETAPE);
        };
        suivante();
    }

    function liberer() {
        clearTimeout(paiement);
        paiement = null;
        ecran.classList.remove('en-paiement');
        for (const b of boutons) b.classList.remove('choisie', 'refusee');
    }

    function refuser(o, bouton) {
        liberer();
        refuses++;
        void bouton.offsetWidth;   // force le navigateur à rejouer l'animation du tampon
        bouton.classList.add('refusee');
        SonLoot.revelation('commun');
        EffetsLoot.trembler(1);
        // Une fois sur deux, une phrase sur ce qu'il a voulu acheter
        const propre = { caisse: 'refusTicket', ultra: 'refusUltra', vip: 'refusVip' }[o.id];
        dire(propre && (rangs[propre] === undefined || Math.random() < 0.5) ? propre : 'refus');
        rafraichir();
    }

    /* ---------- L'offre qui expire (et qui n'expire jamais) ---------- */
    function lancer_horloge() {
        let reste = COMPTE_A_REBOURS;
        const afficher = () => {
            $p('premium-horloge').textContent = reste > 0
                ? T('⏳ L\'offre expire dans {s} s !', { s: reste }) : T('⏳ Offre prolongée. Comme d\'habitude.');
            reste = reste > -2 ? reste - 1 : COMPTE_A_REBOURS;
        };
        clearInterval(horloge);
        afficher();
        horloge = setInterval(afficher, 1000);
    }

    $p('btn-payer').addEventListener('click', () => {
        if (LootUI.occupe()) return;   // (une caisse est en train de s'ouvrir)
        ecran.classList.remove('hidden');
        liberer();
        rafraichir();
        lancer_horloge();
        dire('accueil');
    });
    $p('btn-close-premium').addEventListener('click', () => {
        liberer();
        clearInterval(horloge);
        ecran.classList.add('hidden');
    });
})();
