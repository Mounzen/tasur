const difficultyCycle = [
  ['facile', 5],
  ['moyen', 10],
  ['difficile', 15],
  ['moyen', 10],
  ['facile', 5],
  ['difficile', 15],
  ['moyen', 10],
  ['facile', 5]
];

function buildQuestions(moduleId, topics, templates) {
  return topics.flatMap((topic, topicIndex) =>
    templates.map((template, templateIndex) => {
      const [difficulty, points] = difficultyCycle[(topicIndex + templateIndex) % difficultyCycle.length];
      const title = template.title(topic);
      const correctAnswer = template.correct(topic);
      const rawAnswers = [
        correctAnswer,
        template.wrong1(topic),
        template.wrong2(topic),
        template.wrong3(topic)
      ];
      const offset = (topicIndex + templateIndex) % rawAnswers.length;
      return {
        id: `${moduleId}-${topicIndex + 1}-${templateIndex + 1}`,
        title,
        answers: [...rawAnswers.slice(offset), ...rawAnswers.slice(0, offset)],
        correctAnswer,
        explanation: template.explanation(topic),
        difficulty,
        points,
        weakArea: topic.label
      };
    })
  );
}

const commonTemplates = [
  {
    title: (t) => `A Saint-Denis, quelle attitude est la plus sure face a ${t.context} ?`,
    correct: (t) => t.safe,
    wrong1: () => 'Accelerer pour sortir plus vite de la zone',
    wrong2: () => 'Rester tres proche du vehicule devant pour etre protege',
    wrong3: () => 'Regarder uniquement son application de navigation',
    explanation: (t) => `${t.safe} est attendu car cette reaction reduit la vitesse, augmente la marge de securite et rend votre trajectoire plus previsible.`
  },
  {
    title: (t) => `Avant une session pratique TASUR, que faut-il verifier concernant ${t.label} ?`,
    correct: (t) => t.check,
    wrong1: () => 'Rien si la trottinette est recente',
    wrong2: () => 'Seulement la vitesse maximale',
    wrong3: () => 'Uniquement apres un accident',
    explanation: (t) => `La verification conseillee est: ${t.check}. Cela reduit le risque pendant la circulation urbaine.`
  },
  {
    title: (t) => `Quel comportement montre une conduite responsable quand ${t.context} ?`,
    correct: (t) => t.behavior,
    wrong1: () => 'Klaxonner ou sonner en continu pour imposer sa priorite',
    wrong2: () => 'Rouler au milieu sans tenir compte des autres usagers',
    wrong3: () => 'Depasser sans regarder les angles morts',
    explanation: (t) => `${t.behavior} permet de rester previsible et compatible avec l esprit TASUR.`
  },
  {
    title: (t) => `Quel est le risque principal lie a ${t.label} a La Reunion ?`,
    correct: (t) => t.risk,
    wrong1: () => 'Aucun risque si le trajet est court',
    wrong2: () => 'Seulement une perte de temps',
    wrong3: () => 'Un risque uniquement pour les voitures',
    explanation: (t) => `Le risque principal est ${t.risk.toLowerCase()}, surtout avec la pluie, les pentes et la densite urbaine.`
  },
  {
    title: (t) => `Quelle decision TASUR est la plus adaptee si ${t.context} devient dangereux ?`,
    correct: (t) => t.decision,
    wrong1: () => 'Continuer a la meme vitesse pour ne pas gener le trafic',
    wrong2: () => 'Monter sur le trottoir a vive allure',
    wrong3: () => 'Freiner brutalement sans regarder derriere',
    explanation: (t) => `${t.decision} limite l exposition au danger et garde une marge de reaction.`
  },
  {
    title: (t) => `Dans un quartier comme Chaudron, Moufia ou Bellepierre, comment anticiper ${t.label} ?`,
    correct: (t) => t.anticipation,
    wrong1: () => 'Suivre exactement la trajectoire du premier usager devant soi',
    wrong2: () => 'Attendre le dernier moment avant de ralentir',
    wrong3: () => 'Ignorer les alertes meteo et signalements',
    explanation: (t) => `L anticipation correcte est: ${t.anticipation}. Elle est essentielle en environnement tropical.`
  },
  {
    title: (t) => `Quel signal faible doit alerter un usager TASUR sur ${t.label} ?`,
    correct: (t) => t.warning,
    wrong1: () => 'Une batterie chargee a 100 pour cent',
    wrong2: () => 'Un trajet deja connu',
    wrong3: () => 'La presence d autres trottinettes',
    explanation: (t) => `Ce signal doit alerter car il annonce souvent une perte d adherence, de visibilite ou de controle.`
  },
  {
    title: (t) => `Quelle action communautaire aide la ville a traiter ${t.label} ?`,
    correct: (t) => t.community,
    wrong1: () => 'Garder l information pour son groupe prive',
    wrong2: () => 'Publier une photo sans localisation utile',
    wrong3: () => 'Attendre plusieurs semaines avant de signaler',
    explanation: (t) => `${t.community} aide la mairie, les clubs et les assureurs a prioriser les actions de prevention.`
  }
];

const data = [
  {
    id: 'urban-circulation',
    title: 'Circulation urbaine',
    theme: 'Priorites, ecoles, intersections, pietons et conduite dense a Saint-Denis',
    recommendations: {
      intersections: 'Revoyez les priorites et ralentissez avant les intersections compactes du Centre-ville.',
      pietons: 'Travaillez le passage a basse vitesse pres des arrets de bus et passages pietons.',
      bus: 'Evitez les angles morts des bus et gardez une distance laterale visible.'
    },
    topics: [
      { label: 'intersections', context: 'une intersection chargee pres du Centre-ville', safe: 'Ralentir avant l intersection et chercher le contact visuel', check: 'freins reactifs et sonnette accessible', behavior: 'ceder clairement lorsque la priorite est incertaine', risk: 'collision laterale avec un vehicule ou un pieton', decision: 'ralentir et se replacer dans une trajectoire lisible', anticipation: 'observer les sorties de parking et les priorites avant la ligne', warning: 'un vehicule qui avance sans regarder la piste', community: 'signaler les croisements dangereux avec heure et sens de circulation' },
      { label: 'zones scolaires', context: 'une sortie d ecole a Sainte-Clotilde', safe: 'Passer a allure tres reduite avec les doigts sur les freins', check: 'eclairage, sonnette et freinage a faible vitesse', behavior: 'laisser une grande marge aux enfants imprevisibles', risk: 'apparition soudaine d enfants entre deux voitures', decision: 'descendre de la trottinette si la densite pietonne est forte', anticipation: 'reduire la vitesse avant d entrer dans la zone scolaire', warning: 'parents arretes en double file et portieres qui s ouvrent', community: 'partager les horaires sensibles avec le groupe de quartier' },
      { label: 'pietons', context: 'des pietons traversent pres du Barachois', safe: 'Leur laisser la priorite et repartir progressivement', check: 'sonnette audible et pneus en bon etat', behavior: 'annoncer sa presence sans surprendre', risk: 'accrochage avec un usager vulnerable', decision: 'ralentir jusqu a pouvoir s arreter net', anticipation: 'regarder les trottoirs et pas seulement la chaussee', warning: 'un pieton qui regarde son telephone au bord du passage', community: 'remonter les passages pietons mal visibles dans TASUR' },
      { label: 'bus', context: 'un bus redemarre pres de Moufia', safe: 'Rester hors angle mort et ne pas depasser a droite', check: 'feu avant visible et frein arriere progressif', behavior: 'garder une position visible derriere ou devant le bus', risk: 'ecrasement dans un angle mort lors du redemarrage', decision: 'attendre que le bus s eloigne avant de depasser', anticipation: 'prevoir les arrets frequents sur les axes etudiants', warning: 'clignotant ou roues braquees du bus', community: 'signaler les arrets ou la cohabitation est dangereuse' },
      { label: 'stationnement', context: 'des voitures sont garees le long de la rue', safe: 'Rouler hors zone d ouverture des portieres', check: 'freins et trajectoire stable a vitesse basse', behavior: 'tenir une ligne reguliere et visible', risk: 'collision avec une portiere ouverte brutalement', decision: 's eloigner des voitures garees meme si cela impose de ralentir', anticipation: 'chercher les conducteurs assis dans les voitures', warning: 'feux de detresse ou passagers qui bougent', community: 'indiquer les rues a fort risque de portiere' }
    ]
  },
  {
    id: 'mandatory-equipment',
    title: 'Equipements obligatoires',
    theme: 'Freins, lumiere, sonnette, casque, pneus et assurance avant certification',
    recommendations: { freins: 'Faites controler les freins avant la session pratique.', eclairage: 'Verifiez les feux avant et arriere avant la saison des pluies.', casque: 'Le casque renforce votre eligibilite assurance et votre score TASUR.' },
    topics: [
      { label: 'freins', context: 'le levier de frein devient mou', safe: 'Faire verifier le frein avant de reprendre un trajet rapide', check: 'course du levier, bruit, mordant et usure', behavior: 'tester le freinage a basse vitesse avant le depart', risk: 'allongement de la distance d arret', decision: 'reporter le trajet si le freinage est incertain', anticipation: 'controler les freins chaque semaine en periode de pluie', warning: 'levier qui touche presque la poignee', community: 'recommander un atelier partenaire apres diagnostic' },
      { label: 'eclairage', context: 'la pluie assombrit la route en fin d apres-midi', safe: 'Allumer les feux meme avant la nuit', check: 'feu avant, feu arriere et autonomie batterie', behavior: 'etre visible a 360 degres', risk: 'ne pas etre vu par voitures et pietons', decision: 'arreter le trajet si le feu avant ne fonctionne pas', anticipation: 'charger et tester les feux avant 18h', warning: 'clignotement faible ou feu masque par un sac', community: 'signaler les zones sans eclairage public' },
      { label: 'sonnette', context: 'un pieton marche pres de la piste', safe: 'Prevenir tot avec une sonnette breve et courtoise', check: 'son clair et bouton accessible', behavior: 'annoncer sa presence sans agressivite', risk: 'surprendre un pieton et provoquer un ecart', decision: 'ralentir si la personne ne reagit pas', anticipation: 'placer le pouce pres de la sonnette en zone dense', warning: 'sonnette faible ou bloquee par la pluie', community: 'rappeler les bonnes pratiques dans les sorties de quartier' },
      { label: 'casque', context: 'un trajet passe par une pente de Bellepierre', safe: 'Porter un casque ajuste et attache', check: 'serrage, jugulaire et absence de fissure', behavior: 'adapter l equipement au niveau de risque', risk: 'traumatisme en cas de chute sur pente', decision: 'choisir un itineraire moins expose sans casque', anticipation: 'preparer casque et elements reflechissants avant le depart', warning: 'casque qui bouge quand on secoue la tete', community: 'encourager le port du casque dans les defis' },
      { label: 'pneus', context: 'les pneus passent sur route humide', safe: 'Verifier pression et sculpture avant le trajet', check: 'pression, coupures et usure de la bande de roulement', behavior: 'eviter les marquages peints et plaques metalliques', risk: 'perte d adherence en virage ou freinage', decision: 'reduire la vitesse si les pneus sont uses', anticipation: 'controler les pneus apres chaque choc important', warning: 'glissade legere au demarrage ou vibration', community: 'signaler les revetements glissants aux autres usagers' }
    ]
  },
  {
    id: 'tropical-rain-safety',
    title: 'Securite sous pluie tropicale',
    theme: 'Averses tropicales, adherence, visibilite et distances de freinage',
    recommendations: { 'distance de freinage': 'La distance de freinage sous pluie semble fragile. Refaites un module pratique.', visibilite: 'Activez vos feux pendant les averses meme en journee.', flaques: 'Evitez les flaques profondes qui cachent trous et huile.' },
    topics: [
      { label: 'distance de freinage', context: 'une averse commence sur la route du Chaudron', safe: 'Doubler la distance de securite et freiner plus tot', check: 'freins, pneus et feux avant le depart', behavior: 'freiner progressivement sans bloquer la roue', risk: 'glissade et collision par manque de distance', decision: 'ralentir immediatement et eviter les freinages brusques', anticipation: 'prevoir une marge supplementaire des les premieres gouttes', warning: 'route brillante ou traces d huile en surface', community: 'partager une alerte pluie dans le groupe de quartier' },
      { label: 'visibilite', context: 'la pluie reduit la vue pres de Sainte-Clotilde', safe: 'Allumer les feux et porter des elements reflechissants', check: 'feux visibles, vetements clairs et batterie suffisante', behavior: 'se rendre visible sans zigzaguer', risk: 'etre detecte trop tard par les automobilistes', decision: 's abriter si la visibilite devient insuffisante', anticipation: 'consulter la meteo mobilite TASUR avant le trajet', warning: 'pare-brise des voitures embue ou pluie horizontale', community: 'signaler les axes ou l eclairage public est faible' },
      { label: 'flaques', context: 'des flaques apparaissent apres une pluie tropicale', safe: 'Les contourner lentement sans mouvement brusque', check: 'pneus, garde-boue et freinage apres passage humide', behavior: 'choisir une trajectoire seche quand elle existe', risk: 'trou cache, aquaplanage ou projection vers pieton', decision: 'descendre si la profondeur est incertaine', anticipation: 'memoriser les zones qui retiennent l eau', warning: 'flaque opaque ou bord irregulier', community: 'declarer les flaques recurrentes comme incident de voirie' },
      { label: 'marquages peints', context: 'un passage pieton est mouille', safe: 'Eviter de freiner ou tourner fort sur la peinture', check: 'adherence des pneus et vitesse d approche', behavior: 'traverser droit et doucement', risk: 'perte d adherence sur surface lisse', decision: 'ralentir avant le marquage, pas dessus', anticipation: 'identifier les bandes blanches avant le virage', warning: 'peinture brillante apres l averse', community: 'ajouter une alerte chaussee glissante sur la carte' },
      { label: 'vent et pluie', context: 'une rafale accompagne l averse', safe: 'Tenir le guidon a deux mains et reduire la vitesse', check: 'sac bien fixe et tenue non flottante', behavior: 'stabiliser la trajectoire et eviter les depassements', risk: 'deport lateral vers vehicules ou trottoir', decision: 's arreter si les rafales deviennent fortes', anticipation: 'eviter les axes exposes pendant l alerte meteo', warning: 'palmiers ou panneaux qui bougent fortement', community: 'prevenir les autres usagers de la zone exposee' }
    ]
  },
  {
    id: 'emergency-braking',
    title: 'Freinage d urgence',
    theme: 'Freinage progressif, obstacles, pluie, posture et reaction courte',
    recommendations: { 'freinage progressif': 'Travaillez la pression progressive avant la session pratique.', posture: 'Reculez legerement le poids du corps lors des freinages forts.', obstacle: 'Gardez une echappatoire visuelle au lieu de fixer l obstacle.' },
    topics: [
      { label: 'freinage progressif', context: 'un vehicule pile devant vous', safe: 'Freiner fort mais progressivement en gardant la direction', check: 'mordant des freins et adherence des pneus', behavior: 'preparer les doigts sur les freins en zone dense', risk: 'blocage de roue et chute', decision: 'freiner en ligne droite et chercher une zone libre', anticipation: 'garder une distance qui permet deux secondes de reaction', warning: 'vehicule devant qui colle au pare-chocs suivant', community: 'partager les zones ou les freinages d urgence sont frequents' },
      { label: 'posture', context: 'un freinage fort est necessaire en descente', safe: 'Flechir les genoux et reculer legerement le poids', check: 'hauteur du guidon et stabilite des appuis', behavior: 'rester souple plutot que raide', risk: 'passage par-dessus le guidon ou perte de controle', decision: 'reduire la vitesse avant la pente', anticipation: 'adopter la posture avant le danger', warning: 'sensation de guidon leger ou roue arriere qui saute', community: 'organiser un atelier freinage avec instructeur' },
      { label: 'obstacle', context: 'un trou apparait apres une voiture', safe: 'Regarder la trajectoire de sortie et ralentir', check: 'pneus et serrage apres un choc', behavior: 'eviter le geste brusque si un usager est a cote', risk: 'chute ou ecart vers circulation', decision: 'contourner seulement si l espace est libre', anticipation: 'ne pas rouler colle au vehicule devant', warning: 'vehicule qui evite soudainement un point au sol', community: 'signaler le trou avec localisation precise' },
      { label: 'freinage sous pluie', context: 'la chaussee est humide apres une averse', safe: 'Freiner plus tot et plus doucement', check: 'pneus, disques et plaquettes seches ou humides', behavior: 'eviter le freinage brusque sur peinture', risk: 'glissade de la roue avant', decision: 'augmenter la distance avec tous les usagers', anticipation: 'prevoir que le freinage sera moins efficace', warning: 'route brillante et projections des pneus', community: 'publier une alerte pluie sur l axe concerne' },
      { label: 'reaction courte', context: 'un pieton surgit entre deux voitures', safe: 'Freiner et sonner bref sans viser le pieton', check: 'sonnette, freins et vitesse adaptee', behavior: 'reduire deja la vitesse pres des voitures garees', risk: 'collision avec pieton vulnerable', decision: 's arreter plutot que forcer le passage', anticipation: 'scanner les espaces entre voitures', warning: 'jambes visibles sous une voiture ou portiere ouverte', community: 'identifier les rues a forte traversee pietonne' }
    ]
  },
  {
    id: 'sharing-with-pedestrians',
    title: 'Partage avec les pietons',
    theme: 'Passages, trottoirs, arrets de bus, seniors, enfants et courtoisie',
    recommendations: { trottoirs: 'Adoptez l allure du pas ou descendez en zone pietonne dense.', enfants: 'Augmentez la marge autour des enfants et sorties d ecole.', seniors: 'Laissez plus de temps aux seniors pour reagir.' },
    topics: [
      { label: 'passages pietons', context: 'un passage pieton est occupe', safe: 'S arreter et laisser traverser completement', check: 'freins a basse vitesse et sonnette douce', behavior: 'montrer clairement son intention de s arreter', risk: 'collision avec pieton prioritaire', decision: 'attendre meme si le trafic derriere presse', anticipation: 'ralentir avant le passage et observer les trottoirs', warning: 'pieton qui hesite au bord de la route', community: 'signaler les passages mal eclaires' },
      { label: 'trottoirs', context: 'le trottoir est dense en Centre-ville', safe: 'Descendre ou avancer a allure de marche', check: 'maitrise de l equilibre a tres basse vitesse', behavior: 'ne jamais surprendre par l arriere', risk: 'heurt avec pieton ou personne vulnerable', decision: 'choisir la chaussee adaptee ou descendre', anticipation: 'identifier les zones pietonnes avant le trajet', warning: 'groupes, poussettes ou sorties de magasin', community: 'proposer un itineraire alternatif au club local' },
      { label: 'arrets de bus', context: 'des passagers descendent a Moufia', safe: 'Ralentir fortement et garder une distance laterale', check: 'sonnette et freinage progressif', behavior: 'laisser les passagers se disperser', risk: 'pieton qui traverse sans voir la trottinette', decision: 'ne pas depasser entre bus et trottoir', anticipation: 'prevoir les flux aux horaires etudiants', warning: 'portes de bus ouvertes ou passagers massifs', community: 'marquer les arrets sensibles sur la carte TASUR' },
      { label: 'enfants', context: 'des enfants marchent pres d une ecole', safe: 'Rouler tres lentement et loin du groupe', check: 'freins, sonnette et casque attache', behavior: 'prevoir des mouvements imprevisibles', risk: 'ecart soudain d un enfant', decision: 's arreter si l espace est trop etroit', anticipation: 'adapter le trajet aux heures d entree et sortie', warning: 'ballon, cartable ou enfant qui court', community: 'relayer les horaires a risque dans le groupe de quartier' },
      { label: 'seniors', context: 'une personne agee traverse lentement', safe: 'Attendre sans pression ni depassement proche', check: 'capacite a tenir l equilibre a l arret', behavior: 'respecter le temps de reaction du pieton', risk: 'chute grave en cas de frayeur ou contact', decision: 's arreter completement si necessaire', anticipation: 'ralentir pres des commerces et services publics', warning: 'canne, hesitation ou regard oriente ailleurs', community: 'promouvoir les sorties courtoisie dans le quartier' }
    ]
  },
  {
    id: 'night-visibility',
    title: 'Visibilite de nuit',
    theme: 'Feux, reflechissants, angles morts, pluie nocturne et distance de detection',
    recommendations: { eclairage: 'Controlez le feu avant avant chaque trajet du soir.', 'angles morts': 'Evitez de rester lateralement pres des bus et utilitaires.', reflechissants: 'Ajoutez des elements reflechissants sur casque ou sac.' },
    topics: [
      { label: 'eclairage', context: 'vous roulez apres 18h a Saint-Denis', safe: 'Utiliser feu avant blanc et feu arriere rouge visibles', check: 'puissance, orientation et autonomie des feux', behavior: 'rester dans les zones eclairees quand possible', risk: 'detection trop tardive par les conducteurs', decision: 'ne pas partir si le feu avant est absent', anticipation: 'charger les feux avant la fin de journee', warning: 'feu qui clignote faiblement', community: 'signaler les rues dont l eclairage public est coupe' },
      { label: 'reflechissants', context: 'la route est sombre pres de La Montagne', safe: 'Porter elements reflechissants visibles de cote', check: 'bandes reflechissantes sur sac, casque ou veste', behavior: 'augmenter sa signature visuelle', risk: 'ne pas etre vu de profil dans un carrefour', decision: 'ajouter un accessoire avant le trajet sombre', anticipation: 'preparer l equipement avant la nuit', warning: 'vetements fonces sans contraste', community: 'partager les bons equipements dans les clubs' },
      { label: 'angles morts', context: 'un utilitaire tourne a droite', safe: 'Rester hors angle mort et ralentir', check: 'position visible et distance laterale', behavior: 'ne pas se placer entre vehicule et trottoir', risk: 'collision lors du changement de direction', decision: 'laisser tourner le vehicule avant d avancer', anticipation: 'observer clignotants et roues braquees', warning: 'vehicule haut dont le conducteur ne voit pas le bas-cote', community: 'signaler les intersections a angles morts recurrents' },
      { label: 'pluie nocturne', context: 'une averse tombe de nuit', safe: 'Reduire fortement la vitesse et augmenter la distance', check: 'feux, freins et pneus adaptes a la pluie', behavior: 'eviter marquages et plaques metalliques', risk: 'cumuler faible visibilite et faible adherence', decision: 's abriter si la visibilite chute', anticipation: 'consulter la meteo mobilite avant depart', warning: 'halo lumineux et reflets sur chaussee', community: 'declencher une alerte pluie nocturne' },
      { label: 'distance de detection', context: 'un automobiliste arrive en face', safe: 'Se rendre visible assez tot et garder une ligne stable', check: 'orientation du feu avant sans eblouir', behavior: 'eviter zigzags et changements brusques', risk: 'reaction tardive du conducteur', decision: 'ralentir si la route est etroite', anticipation: 'supposer que l on est vu plus tard que prevu', warning: 'phares qui masquent le relief ou la pluie', community: 'cartographier les zones de detection faible' }
    ]
  },
  {
    id: 'slopes-downhill',
    title: 'Descente et pente',
    theme: 'Pentes, descentes, trajectoire, virages et freinage a Bellepierre/La Montagne',
    recommendations: { descente: 'Controlez la vitesse avant que la pente ne devienne forte.', virages: 'Evitez les trajectoires serrees sur sol humide.', freins: 'Alternez la pression pour eviter la surchauffe en longue descente.' },
    topics: [
      { label: 'descente', context: 'vous descendez une route de Bellepierre', safe: 'Reduire la vitesse avant la pente et garder une marge', check: 'freins, pneus et posture avant la descente', behavior: 'regarder loin et rester souple sur les appuis', risk: 'prise de vitesse impossible a corriger', decision: 's arreter si les freins chauffent ou faiblissent', anticipation: 'choisir un itineraire moins raide si la pluie arrive', warning: 'vitesse qui augmente sans acceleration', community: 'partager les descentes a risque avec le club' },
      { label: 'freins', context: 'la descente est longue et humide', safe: 'Freiner par pressions controlees et anticiper', check: 'temperature, bruit et reponse des freins', behavior: 'eviter de garder le frein serre en continu', risk: 'surchauffe ou perte d efficacite', decision: 'faire une pause si le freinage devient faible', anticipation: 'ralentir avant les virages et intersections', warning: 'odeur, bruit ou levier qui s allonge', community: 'recommander un controle atelier apres descente difficile' },
      { label: 'virages', context: 'un virage serre arrive en descente', safe: 'Ralentir avant le virage et garder une trajectoire large', check: 'adherence des pneus et pression correcte', behavior: 'ne pas freiner brutalement en plein virage', risk: 'glissade laterale ou sortie de trajectoire', decision: 'entrer plus lentement et accelerer seulement apres', anticipation: 'lire le virage avant d y entrer', warning: 'graviers, feuilles ou peinture humide', community: 'signaler les virages glissants recurrentement' },
      { label: 'trajectoire', context: 'la chaussee est etroite a La Montagne', safe: 'Tenir une ligne previsible sans couper les virages', check: 'direction stable et guidon bien serre', behavior: 'laisser de l espace aux vehicules qui montent', risk: 'face a face ou ecart dans le bas-cote', decision: 'ralentir plutot que serrer un virage aveugle', anticipation: 'ecouter et regarder avant les zones sans visibilite', warning: 'muret, vegetation ou virage sans echappatoire', community: 'creer une alerte trajectoire dangereuse sur la carte' },
      { label: 'pente humide', context: 'la route pentue est mouillee apres pluie', safe: 'Descendre tres lentement et eviter les surfaces lisses', check: 'pneus avec grip et freins progressifs', behavior: 'augmenter la distance de securite', risk: 'perte d adherence au freinage', decision: 'descendre a pied si la pente est trop glissante', anticipation: 'eviter cette route pendant les averses', warning: 'roue qui patine ou route brillante', community: 'prevenir les usagers du quartier en temps reel' }
    ]
  },
  {
    id: 'responsible-riding',
    title: 'Conduite responsable',
    theme: 'Assurance, signalements, communaute, sobriete, respect et donnees de ville intelligente',
    recommendations: { signalement: 'Signalez rapidement les risques utiles a la ville.', assurance: 'Gardez vos informations assurance a jour pour les reductions.', communaute: 'Rejoignez les groupes de district pour apprendre les risques locaux.' },
    topics: [
      { label: 'signalement', context: 'vous observez un danger recurrent', safe: 'Creer un signalement precis avec lieu, type et gravite', check: 'localisation, photo si sure et description utile', behavior: 'signaler sans se mettre en danger', risk: 'laisser persister un danger pour les autres', decision: 's arreter en securite avant de signaler', anticipation: 'noter les horaires ou le risque se repete', warning: 'plusieurs usagers evitent le meme point', community: 'partager le signalement avec le groupe de quartier' },
      { label: 'assurance', context: 'vous voulez obtenir la reduction partenaire', safe: 'Maintenir certification, scooter conforme et assurance renseignee', check: 'attestation, QR code et informations a jour', behavior: 'rouler selon les conditions de certification', risk: 'perdre eligibilite ou couverture en cas d incident', decision: 'mettre a jour le profil avant la session pratique', anticipation: 'verifier les documents avant renouvellement', warning: 'assurance expiree ou scooter non declare', community: 'orienter les usagers vers les partenaires eligibles' },
      { label: 'communaute', context: 'un club organise une sortie de quartier', safe: 'Rejoindre si le niveau et l equipement sont adaptes', check: 'casque, lumiere, freins et autonomie', behavior: 'respecter l allure du groupe et les consignes', risk: 'mettre le groupe en danger par ego ou vitesse', decision: 'choisir une sortie debutant si necessaire', anticipation: 'lire le parcours et la meteo avant inscription', warning: 'invitation sans itineraire ni niveau indique', community: 'proposer des sorties securite avec itineraire partage' },
      { label: 'sobriete', context: 'un trajet est possible en mode eco', safe: 'Choisir une vitesse moderee et economiser la batterie', check: 'autonomie restante et mode de conduite', behavior: 'eviter accelerations brutales', risk: 'batterie faible dans une zone exposee', decision: 'adapter le mode au trajet et a la meteo', anticipation: 'prevoir une marge batterie pour detour ou pluie', warning: 'batterie qui chute vite en montee', community: 'partager les itineraire economes et surs' },
      { label: 'respect', context: 'un conflit apparait avec un autre usager', safe: 'Ralentir, laisser de l espace et rester courtois', check: 'maitrise de la vitesse et trajectoire', behavior: 'ne pas repondre par acceleration ou intimidation', risk: 'escalade et accident par comportement agressif', decision: 'sortir de la situation sans provoquer', anticipation: 'garder une conduite lisible et calme', warning: 'gestes brusques ou usager en colere', community: 'promouvoir les regles de respect dans les defis' }
    ]
  }
];

export const quizModules = data.map((module) => ({
  ...module,
  questions: buildQuestions(module.id, module.topics, commonTemplates)
}));

export function getCertificationLevel(percentage) {
  if (percentage >= 95) return 'Or';
  if (percentage >= 85) return 'Argent';
  if (percentage >= 70) return 'Bronze';
  return 'A retravailler';
}

export function getLevelTone(level) {
  if (level === 'Or') return 'good';
  if (level === 'Argent') return 'good';
  if (level === 'Bronze') return 'warn';
  return 'danger';
}
