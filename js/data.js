// Données des cartes mémoire, du quiz et des sujets de rédaction.
// CARTES : [chapitre, recto, verso]
// QUIZ   : [chapitre, question, [bonne réponse, faux, faux, faux], explication]
// SUJETS : sujets d’entraînement (inventés pour s’exercer, pas des sujets officiels)
window.CARTES = [
  // Les lieux de la ville
  ['lieux', 'Pour envoyer une lettre', 'à la poste'],
  ['lieux', 'Pour prendre le train', 'à la gare'],
  ['lieux', 'Pour acheter du pain', 'à la boulangerie'],
  ['lieux', 'Pour acheter de la viande', 'à la boucherie'],
  ['lieux', 'Pour acheter des médicaments', 'à la pharmacie'],
  ['lieux', 'Pour acheter un livre', 'à la librairie'],
  ['lieux', 'Pour nager', 'à la piscine'],
  ['lieux', 'Pour voir un film', 'au cinéma'],
  ['lieux', 'Pour voir des tableaux', 'au musée'],
  ['lieux', 'Les lieux d’études', 'la crèche · l’école · le collège · le lycée · l’université'],
  ['lieux', 'Les lieux de sport', 'le stade · la piscine · la patinoire · la salle de sport · le court de tennis'],
  ['lieux', 'Les bâtiments anciens', 'le château · l’église · la cathédrale · les monuments historiques'],
  ['lieux', 'Les routes et les transports de la ville', 'l’autoroute · le rond-point · le tramway · le métro · les pistes cyclables'],
  ['lieux', 'Les problèmes de la ville', 'les embouteillages · la pollution'],
  ['lieux', 'aller + à + le · la · l’ · les', 'au · à la · à l’ · aux'],
  ['lieux', 'Transports : en ou à ?', 'en : voiture, bus, métro, train · à : vélo, moto, pied'],

  // Où est-ce ?
  ['position', 'à gauche de ↔ ?', 'à droite de'],
  ['position', 'sur ↔ ?', 'sous'],
  ['position', 'devant ↔ ?', 'derrière'],
  ['position', 'près de ↔ ?', 'loin de'],
  ['position', 'en face de', 'de l’autre côté de la rue : la gare est en face de la poste'],
  ['position', 'au coin de', 'à l’angle de la rue : le café est au coin de la rue'],
  ['position', 'au milieu de · entre', 'au milieu de la ville · entre la banque et la poste'],
  ['position', 'autour de', 'tout autour : autour de l’église'],
  ['position', 'de + le · de + la · de + l’ · de + les', 'du · de la · de l’ · des'],
  ['position', 'La piscine est à côté ___ collège.', 'du : à côté du collège'],

  // Décrire sa ville
  ['decrire', 'Il y a… à la forme négative', 'Il n’y a pas de / d’ : Il n’y a pas de piscine · Il n’y a pas d’autoroute'],
  ['decrire', 'Contraire de propre', 'sale'],
  ['decrire', 'Contraire de calme', 'bruyant(e)'],
  ['decrire', 'Contraire de sûr(e)', 'dangereux (-euse)'],
  ['decrire', 'Contraire de moderne', 'ancien(ne)'],
  ['decrire', 'Comparer', 'plus … que · moins … que'],
  ['decrire', 'Situer sa ville', 'Elle se trouve au nord-ouest du pays, au bord de la mer.'],
  ['decrire', 'Dire pourquoi une ville est célèbre', 'Elle est connue pour ses remparts.'],
  ['decrire', 'Donner son opinion', 'Je pense que… · À mon avis… · Pour moi…'],
  ['decrire', 'Demander l’opinion', 'Qu’est-ce que tu en penses ?'],
  ['decrire', 'Être d’accord · ne pas être d’accord', 'Je suis d’accord · Je ne suis pas d’accord'],

  // Passé composé avec avoir
  ['avoir', 'Formule du passé composé (avoir)', 'avoir au présent + participe passé'],
  ['avoir', 'Participes : -er · -ir · -re', '-é · -i · -u : mangé · fini · répondu'],
  ['avoir', 'Négation du passé composé', 'ne + avoir + pas + participe : Il n’a pas mangé.'],
  ['avoir', 'faire · dire · voir', 'fait · dit · vu'],
  ['avoir', 'prendre · comprendre · apprendre · mettre', 'pris · compris · appris · mis'],
  ['avoir', 'boire · lire · pouvoir · vouloir', 'bu · lu · pu · voulu'],
  ['avoir', 'connaître · recevoir · vivre · devoir', 'connu · reçu · vécu · dû'],
  ['avoir', 'ouvrir · offrir · être · avoir', 'ouvert · offert · été · eu'],
  ['avoir', 'il y a au passé composé', 'il y a eu'],

  // Passé composé avec être
  ['etre', 'Les 14 verbes avec être', 'aller · venir · arriver · partir · entrer · sortir · monter · descendre · naître · mourir · rester · tomber · passer · retourner'],
  ['etre', 'Verbes pronominaux au passé composé', 'Toujours être : il s’est levé · elles se sont habillées'],
  ['etre', 'Accord avec être', 'Le participe s’accorde avec le sujet : elle est allée · ils sont allés'],
  ['etre', 'aller · venir · partir · arriver (participes)', 'allé · venu · parti · arrivé'],
  ['etre', 'naître · mourir · rester · tomber (participes)', 'né · mort · resté · tombé'],
  ['etre', 'descendre · monter · sortir · entrer (participes)', 'descendu · monté · sorti · entré'],
  ['etre', 'Négation avec un verbe pronominal', 'Le train ne s’est pas arrêté.'],

  // Raconter au passé
  ['raconter', 'Avoir ou être ? visiter', 'avoir : j’ai visité le musée'],
  ['raconter', 'Avoir ou être ? aller', 'être : je suis allé(e) à la gare'],
  ['raconter', 'Avoir ou être ? se promener', 'être : je me suis promené(e) dans le parc'],
  ['raconter', 'Expressions du passé', 'hier · hier soir · ce matin · samedi dernier · la semaine dernière · il y a deux ans'],
  ['raconter', 'Enchaîner les actions', 'd’abord · ensuite · puis · après · finalement · enfin'],
  ['raconter', 'Dire combien de temps', 'pendant 30 minutes · toute la journée · jusqu’à minuit'],
  ['raconter', 'Poser une question au passé', 'Qu’est-ce que tu as fait ? · Où est-ce que tu es allé(e) ?'],

  // La rédaction
  ['redaction', 'Les quatre pas de la rédaction', 'Lire le sujet · choisir quatre idées · écrire des phrases courtes · relire'],
  ['redaction', 'Commencer une rédaction au passé', 'Samedi dernier, je suis allé(e) à… · Hier, j’ai passé la journée à…'],
  ['redaction', 'Finir une rédaction', 'J’ai passé une très bonne journée. · J’ai adoré cette ville.'],
  ['redaction', 'Donner son avis dans un texte', 'J’aime bien… parce que… · À mon avis, …'],
  ['redaction', 'Que relire à la fin ?', 'l’auxiliaire · l’accord du participe · la négation · les accents · les majuscules et les points']
];

window.QUIZ = [
  // Les lieux de la ville
  ['lieux', 'Où achète-t-on des médicaments ?', ['À la pharmacie', 'À la boulangerie', 'À la poste', 'À la librairie'], 'On achète les médicaments à la pharmacie.'],
  ['lieux', 'Quel lieu est un lieu de sport ?', ['la patinoire', 'la crèche', 'la banque', 'le cimetière'], 'La patinoire est un lieu de sport.'],
  ['lieux', 'Quelle phrase est correcte ?', ['Je vais à l’école en métro.', 'Je vais à l’école à métro.', 'Je vais à l’école au métro.', 'Je vais à l’école dans métro.'], 'Transport fermé (métro, bus, voiture) : en.'],
  ['lieux', 'Léa va ___ université.', ['à l’', 'au', 'à la', 'aux'], 'Université commence par une voyelle : à l’.'],
  ['lieux', 'Quel mot est féminin ?', ['la boulangerie', 'le supermarché', 'le musée', 'le château'], 'Les magasins en -erie sont féminins.'],
  ['lieux', 'Elle va à la gare ___ pied.', ['à', 'en', 'au', 'dans'], 'À pied, à vélo, à moto : on dit à.'],

  // Où est-ce ?
  ['position', 'La piscine est à côté ___ collège.', ['du', 'de le', 'de la', 'des'], 'de + le = du.'],
  ['position', 'Le château est loin ___ gare.', ['de la', 'du', 'de l’', 'des'], 'Gare est féminin : de la.'],
  ['position', 'L’hôpital est près ___ stade.', ['du', 'de la', 'de le', 'des'], 'Stade est masculin : du.'],
  ['position', 'Le contraire de « à gauche de » est…', ['à droite de', 'derrière', 'sous', 'loin de'], 'Gauche ↔ droite.'],
  ['position', 'Quelle expression veut dire « de l’autre côté de la rue » ?', ['en face de', 'au coin de', 'autour de', 'entre'], 'En face de : de l’autre côté.'],
  ['position', 'Le fast-food est ___ la boucherie et la librairie.', ['entre', 'sous', 'contre', 'autour'], 'Il est au milieu des deux : entre.'],

  // Décrire sa ville
  ['decrire', 'Il n’y a pas ___ piscine.', ['de', 'une', 'la', 'du'], 'Après il n’y a pas : de.'],
  ['decrire', 'Il n’y a pas ___ aéroport.', ['d’', 'de l’', 'un', 'de la'], 'Devant une voyelle : d’.'],
  ['decrire', 'Quel adjectif est négatif ?', ['bruyant', 'calme', 'agréable', 'propre'], 'Bruyant (avec du bruit) est négatif.'],
  ['decrire', 'Habiter en ville, c’est ___ agréable qu’habiter à la campagne.', ['plus', 'très', 'trop', 'aussi de'], 'plus … que : comparatif.'],
  ['decrire', 'Quelle phrase donne une opinion ?', ['À mon avis, la ville est trop bruyante.', 'Il y a une gare.', 'Je vais à la poste.', 'Nous avons visité le musée.'], 'À mon avis introduit une opinion.'],
  ['decrire', 'Ma ville ___ au bord de la mer.', ['se trouve', 'trouve', 'est trouvé', 'se trouvent'], 'se trouver = être situé.'],

  // Passé composé avec avoir
  ['avoir', 'Hier, nous ___ au restaurant. (dîner)', ['avons dîné', 'sommes dîné', 'avons dînons', 'ont dîné'], 'dîner se conjugue avec avoir.'],
  ['avoir', 'Elle ___ ses brocolis. (ne pas manger)', ['n’a pas mangé', 'n’est pas mangé', 'ne a pas mangé', 'n’a mangé pas'], 'ne + avoir + pas + participe.'],
  ['avoir', 'Participe passé de faire', ['fait', 'faisé', 'fais', 'faît'], 'faire → fait.'],
  ['avoir', 'Participe passé de prendre', ['pris', 'prendu', 'pri', 'prenu'], 'prendre → pris.'],
  ['avoir', 'Participe passé de boire', ['bu', 'boi', 'buvé', 'boit'], 'boire → bu.'],
  ['avoir', 'Hier, il y ___ une grève. (passé composé)', ['a eu', 'a été', 'est eu', 'avait'], 'il y a → il y a eu.'],

  // Passé composé avec être
  ['etre', 'Elle ___ au restaurant. (aller)', ['est allée', 'a allé', 'est allé', 'a allée'], 'aller + être, accord au féminin.'],
  ['etre', 'Ils ___ à deux heures du matin. (rentrer)', ['sont rentrés', 'ont rentré', 'sont rentrées', 'est rentré'], 'rentrer + être, accord au masculin pluriel.'],
  ['etre', 'Je ___ de train. (se tromper) — une femme parle', ['me suis trompée', 'm’ai trompée', 'suis trompée', 'me ai trompé'], 'Verbe pronominal + être, accord féminin.'],
  ['etre', 'Quel verbe se conjugue avec être ?', ['arriver', 'manger', 'visiter', 'marcher'], 'arriver fait partie des 14 verbes.'],
  ['etre', 'Quel verbe se conjugue avec avoir ?', ['visiter', 'partir', 'tomber', 'rester'], 'partir, tomber, rester se conjuguent avec être.'],

  // Raconter au passé
  ['raconter', 'Quelle phrase est correcte ?', ['Hier, je suis allé à la poste.', 'Hier, j’ai allé à la poste.', 'Hier, je suis visité le musée.', 'Hier, j’ai arrivé à midi.'], 'aller se conjugue avec être.'],
  ['raconter', 'Quel mot sert à enchaîner les actions ?', ['ensuite', 'hier', 'pendant', 'dernier'], 'Ensuite place une action après une autre.'],
  ['raconter', 'Quelle expression parle du passé ?', ['samedi dernier', 'demain', 'dans deux jours', 'la semaine prochaine'], 'Dernier = déjà passé.'],
  ['raconter', 'Ils ___ tard. (se lever)', ['se sont levés', 'ont levé', 'se sont levé', 'sont levés'], 'Pronominal + être, accord avec ils.']
];

window.SUJETS = [
  {
    titre: 'Un week-end dans une ville',
    consigne: 'Le week-end dernier, tu as visité une ville. Raconte : où tu es allé(e), ce que tu as fait et ce que tu as aimé.',
    aide: ['Passé composé : avoir et être', 'Les lieux de la ville', 'd’abord, ensuite, finalement']
  },
  {
    titre: 'Ma journée d’hier en ville',
    consigne: 'Hier, tu as passé la journée en ville. Raconte ta journée : les lieux, le transport, le repas.',
    aide: ['Où tu es allé(e) : à la poste, à la boulangerie…', 'Comment : en bus, à pied', 'Une fin : J’ai passé une très bonne journée.']
  },
  {
    titre: 'Ma ville',
    consigne: 'Présente ta ville à un ami français. Qu’est-ce qu’il y a ? Qu’est-ce qu’il n’y a pas ? Qu’est-ce que tu aimes ?',
    aide: ['il y a / il n’y a pas de', 'Des adjectifs : calme, animée, bruyante…', 'J’aime bien… parce que…']
  },
  {
    titre: 'Une carte postale',
    consigne: 'Tu es en vacances dans une ville française. Écris une carte postale à un ami : raconte tes premiers jours.',
    aide: ['Cher / Chère… au début', 'Passé composé : Nous sommes arrivés…', 'Ton avis sur la ville']
  },
  {
    titre: 'Ville ou campagne ?',
    consigne: 'Compare la ville et la campagne et dis où tu préfères habiter. Raconte aussi ce que tu as fait le week-end dernier.',
    aide: ['plus … que · moins … que', 'À mon avis… · Je préfère…', 'Un passé composé pour le week-end']
  },
  {
    titre: 'Une soirée avec des amis',
    consigne: 'Samedi dernier, tu as passé la soirée en ville avec des amis. Raconte : le restaurant, le cinéma, l’heure de retour.',
    aide: ['d’abord, ensuite, puis, après', 'Nous sommes allés… · Nous avons mangé…', 'Nous sommes rentrés à… heures']
  }
];
