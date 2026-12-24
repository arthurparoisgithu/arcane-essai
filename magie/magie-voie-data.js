/* ================================================================
   LA VOIE : le cours de magie en sept degrés et trente-cinq gestes
   Écrit d'après « L'Art magique » (sept tomes) et « L'Atelier du magicien ».
   Un geste : le sens, les étapes guidées, l'épreuve, la trace, la page du grimoire.
   Une étape : E(titre, texte, secondes, figure, {dire, trad, br})
     secondes = 0 : on avance soi-même, à son rythme.
     br = [inspire, retiens, expire, vide] : le carré du souffle s'anime.
   ================================================================ */
window.MAGIE_VOIE = (() => {
  const E = (t, x, d, f, o) => Object.assign({t, x, d:d || 0, f:f || ""}, o || {});
  const G = {};

  /* ---------- I · SE POSER ---------- */
  G.detente = {t:"La détente", sous:"Déposer le corps", min:7, f:"detente1-4", assis:true, p:[1, 25],
    sens:["Tout commence ici. Un corps tendu occupe l'esprit : il réclame, il gratte, il s'impatiente. Un corps détendu se fait oublier, et l'attention devient libre.",
      "Tu vas faire monter une lumière tiède des pieds à la tête. L'image n'a pas besoin d'être nette : il suffit de savoir qu'elle est là. C'est déjà ton premier exercice d'imagination."],
    etapes:[
      E("S'asseoir", "Assieds-toi au bord d'une chaise, le dos droit, les pieds à plat, les mains sur les cuisses. Ferme les yeux. Trois respirations lentes.", 30, "asana"),
      E("Les pieds, les jambes", "Imagine une sphère de lumière dorée, tiède, autour de tes pieds. Partout où elle passe, les muscles se relâchent. Elle monte : chevilles, mollets, genoux, cuisses.", 70, "detente1"),
      E("Le ventre, les reins", "Elle emplit le bassin, le ventre, le bas du dos. Laisse le ventre se gonfler et retomber tout seul.", 60, "detente2"),
      E("La poitrine, les bras", "Elle monte dans la poitrine et le haut du dos, puis descend dans les épaules, les bras, jusqu'au bout des doigts. Laisse tomber les épaules.", 70, "detente3"),
      E("Le visage", "Le cou, la mâchoire : desserre les dents. Les joues, les yeux, le front, le sommet du crâne.", 60, "detente4"),
      E("Tout le corps", "Parcours-toi une fois, de la tête aux pieds. Là où il reste une tension, envoie un peu plus de lumière.", 60, "detente4"),
      E("Rester", "Ne fais plus rien. Le corps est lourd, tiède, tranquille.", 60, "asana"),
      E("Revenir", "Respire plus fort, bouge les doigts, ouvre les yeux.", 15, "asana")],
    epreuve:["Tu sens nettement la différence entre avant et après.", "Tu peux relâcher tes épaules et ta mâchoire à volonté dans la journée."],
    duree:"Une à deux semaines, une fois par jour. Ensuite, trois minutes suffisent.",
    astuce:"Trop tendu pour imaginer quoi que ce soit ? Contracte fort chaque partie du corps pendant cinq secondes, puis relâche d'un coup. Ça marche toujours.",
    trace:"Où la tension résistait-elle ?", page:["Lumière dorée, des pieds à la tête.", "Pieds, jambes, ventre, dos, bras, mâchoire, front.", "Les jours difficiles : contracter cinq secondes, relâcher d'un coup."],
    lec:["m1l1"], tools:[]};

  G.souffle = {t:"Le souffle carré", sous:"Quatre temps égaux", min:5, f:"carre", assis:true, p:[1, 29],
    sens:["La respiration marche toute seule, et on peut aussi la conduire. Elle est à la frontière entre ce que tu commandes et ce qui t'échappe : c'est pour cela que toutes les traditions passent par elle.",
      "La Golden Dawn enseignait cette respiration en quatre temps à ses débutants. Elle te servira à te calmer en quelques secondes, à rythmer les rituels et à porter ta voix."],
    garde:"Des vertiges, des picotements : arrête, respire normalement, reprends plus doucement demain. Saute les temps d'arrêt si tu es enceinte, ou si tu as un problème de cœur ou de tension. Jamais dans l'eau ni au volant.",
    etapes:[
      E("Par le ventre", "Une main sur le ventre, l'autre sur la poitrine. Inspire par le nez : seule la main du bas monte. Expire sans pousser. Une dizaine de fois.", 60, "asana"),
      E("Le carré", "Inspire, retiens, expire, reste vide. Quatre temps chaque fois. Suis le point. On suspend le souffle sans verrouiller la gorge.", 128, "", {br:[4, 4, 4, 4]}),
      E("Avec une qualité", "Continue. À chaque inspiration, pense simplement « calme », comme si l'air en était plein.", 96, "", {br:[4, 4, 4, 4]}),
      E("Laisser faire", "Abandonne le compte. Laisse le souffle reprendre son propre rythme, et regarde-le.", 30, "asana")],
    epreuve:["Tu tiens cinq minutes sans perdre le compte.", "Tu n'as pas besoin de « rattraper » ton souffle ensuite."],
    duree:"Une semaine sur quatre temps, puis cinq, puis six si c'est confortable.",
    astuce:"Tu manques d'air ? Passe à trois temps. Et sers-t'en dehors des séances : trois cycles avant un appel difficile, dans une file d'attente, avant de dormir.",
    trace:"À quel moment as-tu perdu le compte ?", page:["Inspirer 4, retenir 4, expirer 4, rester vide 4.", "Toujours confortable, jamais forcé.", "Trois cycles suffisent pour redescendre, partout."],
    lec:["m10l1"], tools:[]};

  G.pensee = {t:"Une seule pensée", sous:"Tenir l'attention", min:6, f:"asana", assis:true, p:[1, 31],
    sens:["Ferme les yeux et pense à une pomme rouge, rien qu'à elle. Dix secondes plus tard, tu penses à ton dîner. C'est comme ça pour tout le monde : on compare l'esprit à un singe qui saute de branche en branche.",
      "Un rituel demande de tenir une image et une intention plusieurs minutes. L'attention est un muscle. Chaque fois que tu remarques que tu es parti et que tu reviens, tu fais une répétition."],
    etapes:[
      E("Le pont", "Yeux fermés. Regarde passer tes pensées comme des voitures depuis un pont. Si tu t'aperçois que tu es monté dans l'une d'elles, reviens sur le pont, sans te gronder.", 90, "asana"),
      E("Choisir", "Prends un objet simple : ta tasse, une bougie, une clé. Ou un mot : « calme ».", 15, "asana"),
      E("Une seule pensée", "Ne pense qu'à lui. Fais-en le tour : sa forme, sa couleur, son usage. Chaque fois que tu pars ailleurs, plie un doigt, et reviens.", 180, "asana"),
      E("Le silence", "Lâche l'objet aussi. Quelques secondes sans rien. Le vide ne dure pas : c'est normal.", 60, "asana"),
      E("Compter", "Combien de doigts pliés ? C'est ton chiffre du jour. Il baissera.", 15, "asana")],
    epreuve:["Sur cinq minutes, tu décroches moins de dix fois."],
    duree:"Deux semaines environ. Note ton chiffre à chaque séance : c'est la seule façon de voir le progrès.",
    astuce:"Les décrochages ont des types : un bruit, un souvenir, un projet, un commentaire sur l'exercice lui-même. Repère le tien.",
    trace:"Ton nombre de décrochages, et vers quoi tu partais.", page:["D'abord regarder passer les pensées, depuis le pont.", "Puis n'en garder qu'une, et compter les départs.", "Revenir sans se gronder : c'est le retour qui muscle."],
    lec:["m14l1"], tools:[]};

  G.image = {t:"L'image qui tient", sous:"Voir, entendre, toucher en pensée", min:6, f:"tattvas", assis:true, p:[1, 34],
    sens:["Dans un rituel, tu traceras une étoile de feu bleu, tu verras une lumière descendre. Tout cela se fait avec l'imagination, entraînée jusqu'à devenir stable.",
      "Presque personne n'a une image nette comme sur un écran. La plupart des gens ont des éclairs pâles, et progressent. Certains n'ont aucune image du tout, et pratiquent très bien : ils savent où est l'étoile, comme tu sais où est la porte derrière toi."],
    etapes:[
      E("Regarder", "Pose devant toi un petit objet : une clé, un fruit, une cuillère. Regarde-le une minute. La forme, les reflets, les défauts.", 60, ""),
      E("Reconstruire", "Ferme les yeux. Refais-le devant toi, à sa place sur la table. Quand il se brouille, rouvre les yeux, regarde, referme. Autant de fois qu'il faut.", 120, "asana"),
      E("Les formes", "Sur un fond noir, fais apparaître un cercle blanc. Puis un triangle rouge. Un carré jaune. Un croissant argenté.", 75, "tattvas"),
      E("Les autres sens", "Entends une cloche au loin. Sens la chaleur d'un bol dans tes mains. L'odeur d'une orange qu'on épluche. Lequel vient le plus facilement ?", 75, "asana"),
      E("Noter ton sens fort", "Ce sens-là sera ton point d'appui dans les rituels.", 15, "asana")],
    epreuve:["Tu tiens l'image, ou la présence, d'un objet simple pendant une minute."],
    duree:"Deux semaines. Change d'objet tous les trois ou quatre jours.",
    astuce:"Rien ne vient ? Décris l'objet à voix basse, ou trace-le du doigt. Les mots et le geste font venir l'image.",
    trace:"Quel objet, et quel sens était le plus fort ?", page:["Regarder une minute, fermer les yeux, refaire.", "Savoir vaut voir.", "Le sens le plus fort sert d'appui à tous les autres."],
    lec:["m14l3"], tools:["palais"]};

  G.croix = {t:"La Croix kabbalistique", sous:"Ton premier rituel", min:4, f:"croix1-5", quotidien:true, p:[1, 56],
    sens:["En une minute et cinq mots, tu te places au centre. Une colonne de lumière te traverse du ciel à la terre, une autre de droite à gauche. Tu deviens le point où elles se croisent.",
      "Les mots viennent de la fin du Notre Père, en hébreu : à toi, le Royaume, et la Puissance, et la Gloire, pour les siècles. « Toi », c'est ce que tu places le plus haut : Dieu, la Vie, ou la meilleure part de toi.",
      "On les vibre : un son grave, tenu sur toute l'expiration, qui résonne dans la poitrine. À voix basse si les murs sont fins."],
    etapes:[
      E("Se tenir debout", "Face à l'est, les bras le long du corps. Relâche les épaules et la mâchoire. Trois souffles carrés.", 45, "geste5"),
      E("Grandir", "Tu dépasses le plafond, le toit, les nuages. La Terre est une petite sphère sous tes pieds. Tu te tiens parmi les étoiles, immense et tranquille.", 30, "croix1"),
      E("Le front", "Une sphère de lumière blanche brille au-dessus de ta tête. Touche ton front : un rayon descend.", 15, "croix1", {dire:"ATAH", trad:"À toi"}),
      E("La poitrine", "Descends la main jusqu'à la poitrine, les doigts vers le sol. Le rayon traverse ton corps et s'enfonce dans la terre.", 15, "croix2", {dire:"MALKOUTH", trad:"le Royaume"}),
      E("L'épaule droite", "Touche l'épaule droite. Un rayon part vers la droite, à l'infini.", 15, "croix3", {dire:"VE-GEBOURAH", trad:"et la Puissance"}),
      E("L'épaule gauche", "Ramène la main vers l'épaule gauche. Le rayon file vers la gauche, à l'infini.", 15, "croix4", {dire:"VE-GUEDOULAH", trad:"et la Gloire"}),
      E("Le cœur", "Joins les mains sur la poitrine. Une lumière vive s'allume là où les rayons se croisent.", 18, "croix5", {dire:"LE-OLAM, AMEN", trad:"pour les siècles, ainsi soit-il"}),
      E("Demeurer", "Reste immobile. Tu es relié en haut, en bas, à droite, à gauche.", 30, "croix5"),
      E("Revenir", "Reprends ta taille. Garde la croix en toi. Sens tes pieds sur le sol.", 15, "geste5")],
    epreuve:["Tu la fais de mémoire, sans hésiter.", "Tu peux dire ce que signifie chacun des cinq mots.", "Tu l'as pratiquée au moins dix jours."],
    duree:"Deux jours pour les gestes seuls, deux pour ajouter les mots, puis le rituel entier, matin et soir.",
    astuce:"Tu te sens ridicule à chanter de l'hébreu dans ta chambre ? C'est le cas de presque tout le monde. Ça passe en une ou deux semaines.",
    trace:"Quel moment était le plus net ?", page:["Front : ATAH. Poitrine : MALKOUTH.", "Épaule droite : VE-GEBOURAH. Épaule gauche : VE-GUEDOULAH.", "Mains jointes : LE-OLAM, AMEN.", "D'abord grandir, à la fin revenir."],
    lec:["m6l1", "m5l1"], tools:["rituels"]};

  /* ---------- II · LIRE LE MONDE ---------- */
  G.elements = {t:"Vivre un élément", sous:"Terre, Eau, Air, Feu", min:6, f:"elements", assis:true, p:[2, 75],
    sens:["Les quatre éléments décrivent des façons d'être plus que des substances. Le Feu veut et commence. L'Eau ressent et relie. L'Air pense et parle. La Terre tient et fait durer.",
      "Un projet les traverse dans l'ordre : une envie (Feu), qui touche le cœur (Eau), devient un plan (Air), puis une chose réelle (Terre). Tu vas en prendre un par semaine, du plus dense au plus subtil : Terre, Eau, Air, Feu."],
    etapes:[
      E("Choisir", "Cette semaine : la Terre d'abord, puis l'Eau, l'Air, le Feu. Prends le premier que tu n'as pas encore vécu.", 0, "elements"),
      E("Son signe", "Assis, yeux fermés. Tiens en pensée sa couleur : brun pour la Terre, bleu pour l'Eau, jaune pour l'Air, rouge pour le Feu.", 60, "asana"),
      E("Sa sensation", "Laisse-la venir dans le corps. La Terre pèse et rafraîchit. L'Eau coule. L'Air allège. Le Feu réchauffe.", 120, "asana"),
      E("Où est-il en toi ?", "Un souvenir récent où il était là. Trop présent ? Trop peu ?", 60, "asana"),
      E("Un acte", "Choisis un petit acte pour aujourd'hui. Terre : ranger, cuisiner, finir. Eau : appeler quelqu'un, écouter. Air : apprendre, écrire. Feu : faire tout de suite ce que tu repousses.", 0, "elements")],
    epreuve:["Tu as passé une semaine avec chacun des quatre.", "Tu donnes de mémoire la direction, la couleur et le verbe de chaque élément."],
    duree:"Quatre semaines, une par élément. Une fois dans la semaine, vingt minutes dehors avec lui : une forêt, une rivière, le vent, une flamme.",
    astuce:"La boussole est une horloge solaire. Est, l'aube : Air. Sud, midi : Feu. Ouest, le soir : Eau. Nord, là où le soleil n'est jamais : Terre.",
    trace:"Quel élément, et où l'as-tu croisé ?", page:["Air : est, jaune, savoir. Feu : sud, rouge, vouloir.", "Eau : ouest, bleu, oser. Terre : nord, brun ou vert, se taire.", "Au centre, l'Esprit : aller."],
    lec:["m2l1", "m2l3"], tools:["corresp", "toile"]};

  G.miroirs = {t:"Les deux miroirs", sous:"Se connaître, avec bienveillance", min:8, f:"homme", assis:true, ecrit:true, p:[1, 37],
    sens:["La magie amplifie ce que tu es. Si tu es dispersé, elle te disperse davantage. Franz Bardon refusait donc qu'un élève touche à quoi que ce soit avant d'avoir dressé son inventaire.",
      "Deux listes : un miroir noir pour les défauts, un miroir blanc pour les qualités. Le blanc doit être aussi long que le noir. Ensuite, chaque ligne va sous un élément, et tu vois lequel domine et lequel te manque."],
    garde:"Cet exercice n'est pas un procès. S'il te tire vers le bas, arrête le miroir noir, remplis seulement le blanc pendant une semaine, et reprends plus tard, ou avec un psychologue.",
    etapes:[
      E("Ta journée", "Repasse la journée dans ta tête, du réveil à maintenant. Sans juger : comme un film.", 60, "asana"),
      E("Le miroir blanc", "Écris deux ou trois lignes concrètes. « J'ai aidé un voisin à porter ses courses » vaut mieux que « je suis gentil ».", 0, "homme"),
      E("Le miroir noir", "Deux ou trois lignes, aussi concrètes. « J'ai coupé la parole à ma sœur trois fois » vaut mieux que « je suis égoïste ».", 0, "homme"),
      E("L'élément", "Chaque ligne sous un élément. Colère ou courage : Feu. Bavardage ou curiosité : Air. Paresse ou douceur : Eau. Entêtement ou patience : Terre.", 0, "elements"),
      E("Nourrir", "On ne combat pas un excès, on nourrit son contraire. Quel élément te manque ? Offre-lui un petit acte demain.", 0, "homme")],
    epreuve:["Tu as une cinquantaine de lignes dans chaque miroir.", "Tu sais lequel de tes éléments domine et lequel manque."],
    duree:"Deux semaines, quelques lignes chaque soir.",
    astuce:"Pour commencer à changer une habitude, choisis-en une minuscule. Pendant sept jours, fais un bâton sur une carte chaque fois qu'elle revient. Le total chute, simplement parce que tu regardes.",
    trace:"Une ligne blanche, une ligne noire.", page:["Du concret, jamais d'adjectif.", "Autant de blanc que de noir.", "On nourrit l'élément qui manque."],
    lec:["m8l1", "m8l2"], tools:[]};

  G.planete = {t:"La planète du jour", sous:"Sept forces, une semaine", min:4, f:"etoile7", quotidien2:true, p:[2, 81],
    sens:["Les éléments disent de quoi les choses sont faites. Les planètes disent ce qui les anime : sept grandes forces, une par jour. Presque tout ce qu'on peut vouloir tombe sous l'une d'elles.",
      "Un examen, c'est Mercure, le mercredi. Un emploi, Jupiter, le jeudi. Mettre fin à quelque chose, Saturne, le samedi. Avant de t'en servir, apprends à les reconnaître dans une journée ordinaire."],
    etapes:[
      E("Le jour", "Quel jour sommes-nous ? Trouve sa planète sur l'étoile.", 20, "etoile7"),
      E("Sa force", "Soleil : rayonner. Lune : rêver, refléter. Mars : trancher, oser. Mercure : échanger. Jupiter : faire grandir. Vénus : relier, embellir. Saturne : limiter, finir.", 40, "etoile7"),
      E("Trois traces", "Cherche trois manifestations de cette force depuis ce matin, autour de toi ou en toi. Un mardi : une dispute, un effort, un geste courageux.", 90, "etoile7"),
      E("Ton image à toi", "Une personne, un film, un lieu, une musique qui a ce caractère-là.", 60, "etoile7")],
    epreuve:["Tu donnes pour chaque planète son domaine, son jour, sa couleur et son nombre."],
    duree:"Deux semaines, une minute le matin et trois le soir.",
    astuce:"Suis les traits de l'étoile : tu obtiens l'ordre des jours. Suis le cercle : celui des vitesses, de Saturne la lente à la Lune.",
    trace:"Où as-tu vu la planète aujourd'hui ?", page:["Soleil 6, or. Lune 9, violet. Mars 5, rouge. Mercure 8, orange.", "Jupiter 4, bleu. Vénus 7, vert. Saturne 3, noir.", "On agit le jour de la force concernée."],
    lec:["m3l1", "m3l3"], tools:["corresp", "kepler"]};

  G.arbre = {t:"L'Arbre de mémoire", sous:"Dix sphères, vingt-deux chemins", min:5, f:"arbre", ecrit:true, p:[2, 91],
    sens:["L'Arbre de vie est une carte. Dix sphères, de la source tout en haut jusqu'au monde concret, tout en bas. Chaque chose y a une place : une planète, une couleur, un état de conscience.",
      "Tu vas t'en servir dans presque tous les gestes suivants. Le dessiner deux minutes par jour est le meilleur investissement de ce degré."],
    etapes:[
      E("Regarder", "Trois colonnes. À gauche : 3, 5, 8. Au milieu : 1, 6, 9, 10. À droite : 2, 4, 7.", 40, "arbre"),
      E("Dessiner", "Une feuille, un crayon. Dix cercles, puis les vingt-deux traits. De mémoire autant que possible.", 0, ""),
      E("Nommer", "Écris les noms : Kether, Hokhmah, Binah, Hésed, Gebourah, Tiphéreth, Netsah, Hod, Yesod, Malkouth.", 0, ""),
      E("Vérifier", "Compare avec le modèle. Corrige au crayon rouge. Demain, tu recommences.", 0, "arbre")],
    epreuve:["Tu dessines l'Arbre de mémoire, avec les noms, leur sens et les planètes."],
    duree:"Deux minutes par jour pendant un mois. Une couche par semaine : les noms, leur sens, les planètes, les couleurs.",
    astuce:"Pour les couleurs, 4, 5 et 6 sont les primaires : bleu, rouge, jaune. Celles d'en dessous sont leurs mélanges : 7 vert, 8 orange, 9 violet.",
    trace:"Quelle sphère t'a échappé aujourd'hui ?", page:["Gauche : 3, 5, 8. Milieu : 1, 6, 9, 10. Droite : 2, 4, 7.", "4 bleu, 5 rouge, 6 or, 7 vert, 8 orange, 9 violet.", "Tout descend de Kether, tout finit en Malkouth."],
    lec:["m5l2", "m5l3"], tools:["arbre"]};

  G.pentagramme = {t:"Le rituel du pentagramme", sous:"Faire place nette", min:9, f:"trace1-6", quotidien:true, p:[2, 125],
    sens:["C'est la gamme quotidienne du magicien. Il nettoie le lieu et l'humeur de la journée, il trace un dedans, il te place au milieu des quatre éléments. Beaucoup le pratiquent trente ans sans l'épuiser.",
      "Il se lit comme une histoire. Tu te relies à la lumière. Tu dresses une étoile vers chaque horizon, tu refermes le cercle. L'espace est vide : tu y appelles aussitôt quatre gardiens. Puis tu reviens au centre.",
      "Tu sais ce que tu dis. À l'est, « Celui qui est ». Au sud, « mon Seigneur ». À l'ouest, « Je suis ». Au nord, « Tu es puissant pour toujours »."],
    etapes:[
      E("Se préparer", "Porte fermée, téléphone ailleurs. Debout, face à l'est. Trois souffles carrés.", 45, "geste5"),
      E("La Croix", "Fais la Croix kabbalistique, comme tu la connais.", 80, "croix1-5", {dire:"ATAH, MALKOUTH, VE-GEBOURAH, VE-GUEDOULAH, LE-OLAM, AMEN"}),
      E("Le tracé", "Deux doigts tendus. Pars du bas à gauche, monte au sommet, descends en bas à droite, puis à gauche, à droite, et reviens au départ. Grand : de la hanche au-dessus de la tête, en flamme bleue.", 25, "trace1-6"),
      E("L'est", "Trace l'étoile. Pointe son centre et vibre. Vois-la s'embraser.", 25, "trace1-6", {dire:"YOD, HÉ, VAV, HÉ", trad:"Celui qui est"}),
      E("Le sud", "Sans baisser le bras, tourne à droite en traçant une ligne blanche. Une étoile. Vibre.", 28, "trace1-6", {dire:"ADONAÏ", trad:"mon Seigneur"}),
      E("L'ouest", "Continue la ligne. Une étoile. Vibre.", 28, "trace1-6", {dire:"É-HÉ-YÉ", trad:"Je suis"}),
      E("Le nord", "Continue la ligne. Une étoile. Vibre.", 28, "trace1-6", {dire:"AGLA", trad:"Tu es puissant pour toujours, Seigneur"}),
      E("Fermer le cercle", "Porte la ligne jusqu'à l'est et referme-la au centre de la première étoile. Reviens au milieu.", 20, "cercle"),
      E("Les quatre gardiens", "Bras en croix. Prends un temps après chaque nom, jusqu'à sentir quelque chose : une brise devant, la fraîcheur derrière, la chaleur à droite, la solidité à gauche.", 60, "anges", {dire:"Devant moi, RAPHAËL. Derrière moi, GABRIEL. À ma droite, MIKHAËL. À ma gauche, OURIEL."}),
      E("L'étoile", "Un hexagramme d'or s'allume dans ta poitrine.", 25, "anges", {dire:"Car autour de moi flamboie le pentagramme, et dans la colonne brille l'étoile à six rayons."}),
      E("La Croix, de nouveau", "Exactement comme au début.", 70, "croix1-5", {dire:"ATAH, MALKOUTH, VE-GEBOURAH, VE-GUEDOULAH, LE-OLAM, AMEN"}),
      E("Rester", "Immobile, au milieu de ton cercle. Puis sens tes pieds.", 45, "geste5")],
    epreuve:["Tu le fais de mémoire en cinq à dix minutes.", "Tu l'as pratiqué chaque jour pendant trois semaines.", "À la fin, l'espace et toi n'êtes plus dans le même état qu'au début."],
    duree:"Dix jours pour l'apprendre : trois pour les noms et le tracé, deux pour la flamme et la ligne, trois pour les gardiens, deux d'une seule coulée. Ensuite, tous les jours.",
    astuce:"Si tu te trompes, continue : on ne recommence pas. En voyage ou malade, fais-le entièrement en pensée, assis, les yeux fermés.",
    trace:"Quel gardien était le plus présent ?", page:["Est YHVH, sud ADONAÏ, ouest EHEIEH, nord AGLA.", "L'étoile part du bas à gauche. On tourne vers la droite et on referme.", "Devant Raphaël, derrière Gabriel, à droite Mikhaël, à gauche Ouriel.", "Une Croix au début, une Croix à la fin."],
    lec:["m6l2", "m6l1"], tools:["rituels"]};

  /* ---------- III · ALLUMER ---------- */
  G.boule = {t:"La boule entre les mains", sous:"Sentir la force", min:5, f:"boule", p:[3, 140],
    sens:["Prana, chi, pneuma, fluide : presque toutes les cultures ont un mot pour une force portée par le souffle et dirigée par l'attention. Aucun instrument ne l'a jamais mesurée.",
      "Ce qui est établi, c'est que l'attention change la sensation, la chaleur de la peau, la circulation du sang. Tes sensations sont donc réelles. Ce qu'elles sont au fond reste ouvert, et tu peux travailler sans trancher."],
    garde:"Trois règles pour tout ce degré. On commence par nettoyer et on finit les pieds au sol. On ne force jamais. Ce qu'on accumule, on le relâche. Si tu dors mal ou si tu te sens à vif les jours suivants, arrête une semaine.",
    etapes:[
      E("Frotter", "Assis ou debout. Frotte tes paumes l'une contre l'autre.", 20, "boule"),
      E("Écarter", "Écarte-les d'une trentaine de centimètres, paumes face à face, doigts détendus. Respire lentement.", 20, "boule"),
      E("L'accordéon", "Rapproche-les très lentement jusqu'à dix centimètres, puis écarte. Cherche une résistance élastique, une tiédeur, un picotement.", 75, "boule"),
      E("La lumière", "Entre tes mains, une boule de lumière. À chaque expiration elle devient plus dense. Fais-la grandir, rétrécir, passer d'une main à l'autre.", 90, "boule"),
      E("La rendre", "Pose les deux mains sur le plexus et laisse-la se fondre en toi.", 30, "geste5"),
      E("Toucher terre", "Sens tes pieds. Touche le sol ou un mur des deux mains. Bois un verre d'eau.", 25, "geste5")],
    epreuve:["Tu retrouves la sensation en moins d'une minute, plusieurs jours de suite."],
    duree:"Une semaine, après ton rituel du pentagramme.",
    astuce:"Rien du tout ? Fais-le juste après avoir marché, les mains chaudes, et ralentis encore.",
    trace:"Chaleur, picotement, pression : qu'as-tu senti ?", page:["Frotter, écarter, jouer de l'accordéon.", "Toujours rendre ce qu'on a pris.", "Finir les pieds au sol."],
    lec:["m10l1"], tools:[]};

  G.pilier = {t:"Le Pilier du Milieu", sous:"L'Arbre dans le corps", min:10, f:"centre1-5", quotidien:true, p:[3, 143],
    sens:["La Croix traçait un trait de lumière. Le Pilier allume une à une cinq sphères le long de ce trait : au-dessus de la tête, à la gorge, au cœur, au bassin, sous les pieds.",
      "Israel Regardie, magicien et thérapeute, l'a enseigné toute sa vie. En n'éveillant que la colonne centrale, on gagne en force sans pencher d'un côté. C'est ce qui le rend sûr pour débuter."],
    garde:"Chez certains, il réveille au point d'empêcher de dormir. Si c'est ton cas, garde-le pour le matin.",
    etapes:[
      E("Se poser", "Après le pentagramme. Debout ou assis, bras le long du corps, souffle lent.", 30, "geste5"),
      E("Au-dessus de la tête", "Une sphère blanche, éclatante. Vibre trois fois, une par expiration. À chaque fois elle gagne en éclat.", 70, "centre1", {dire:"É-HÉ-YÉ", trad:"Je suis"}),
      E("À la gorge", "Un rayon descend. Une sphère couleur lavande s'allume.", 75, "centre2", {dire:"YHVH ÉLOHIM", trad:"yod, hé, vav, hé, é-lo-him"}),
      E("Au cœur", "Le rayon descend. Une sphère d'or, chaude comme un soleil.", 75, "centre3", {dire:"YHVH ÉLOAH VA-DAATH", trad:"yod, hé, vav, hé, é-lo-ah, va-da-at"}),
      E("Au bassin", "Le rayon descend. Une sphère violette.", 75, "centre4", {dire:"SHADDAÏ EL HAÏ", trad:"cha-daï, èl, khaï"}),
      E("Aux pieds", "Le rayon descend le long des jambes. Une sphère sombre, à demi enfoncée dans le sol.", 75, "centre5", {dire:"ADONAÏ HA-ARETS", trad:"a-do-naï, ha-a-rèts"}),
      E("La colonne entière", "Vois les cinq sphères ensemble, reliées par le rayon. Respire tranquillement.", 90, "pilier"),
      E("Refermer", "Laisse les images s'estomper. Refais la Croix, puis sens tes pieds.", 60, "croix5")],
    epreuve:["Tu connais les cinq centres, leurs couleurs et leurs noms par cœur.", "Tu le fais chaque jour depuis deux semaines."],
    duree:"Une vibration par centre la première semaine, trois la suivante.",
    astuce:"Un centre est presque toujours plus sourd que les autres. Note lequel, et insiste un peu sur lui.",
    trace:"Quel centre était le plus net, lequel était sourd ?", page:["Tête, blanc, EHEIEH. Gorge, lavande, YHVH ÉLOHIM.", "Cœur, or, YHVH ÉLOAH VA-DAATH.", "Bassin, violet, SHADDAÏ EL HAÏ. Pieds, noir, ADONAÏ HA-ARETS."],
    lec:["m6l3", "m5l2"], tools:["rituels", "arbre"]};

  G.circulation = {t:"La circulation", sous:"Faire tourner la lumière", min:6, f:"circuit1-3", p:[3, 147],
    sens:["Le Pilier a allumé une colonne au centre de toi. Si tu t'arrêtes là, la force reste dans l'axe. La circulation la répand partout et l'accorde au souffle.",
      "Tu finis dans un œuf de lumière. C'est l'état de travail du magicien. Tu peux le garder pour la journée, l'envoyer vers un endroit fatigué, ou plus tard le projeter dans un objet."],
    etapes:[
      E("Repartir du Pilier", "Juste après le Pilier du Milieu. L'attention au-dessus de la tête.", 15, "centre5"),
      E("Les côtés", "Expire : la lumière descend le long du côté gauche, jusque sous le pied. Inspire : elle remonte par la droite. Une grande roue, vue de face. Huit fois.", 80, "circuit1"),
      E("Devant, derrière", "Expire : elle descend par le visage, le ventre, les jambes. Inspire : elle remonte par les talons, le dos, la nuque. Huit fois.", 80, "circuit2"),
      E("La fontaine", "Inspire : un jet monte de tes pieds par le centre. Expire : il jaillit au sommet et retombe en pluie autour de toi. Huit fois.", 80, "circuit3"),
      E("L'œuf", "Tu es au centre d'un grand œuf de lumière. Si tu as une demande pour la journée, dis-la maintenant, en une phrase.", 40, "circuit1"),
      E("Refermer", "Laisse l'image se résorber. La Croix, puis les pieds au sol.", 50, "croix5")],
    epreuve:["Tu enchaînes pentagramme, Pilier et circulation sans notes.", "Les circuits tournent tout seuls avec le souffle."],
    duree:"Deux à trois semaines, chaque jour, à la suite du Pilier.",
    astuce:"Dans le métro ou avant une rencontre pénible, reforme l'œuf en une seule respiration.",
    trace:"Ton énergie dans les heures qui ont suivi ?", page:["Descendre à gauche, remonter à droite.", "Descendre devant, remonter derrière.", "La fontaine : monter par le centre, retomber en pluie.", "Une demande, au centre de l'œuf."],
    lec:["m6l3"], tools:[]};

  G.respirer = {t:"Respirer un élément", sous:"L'aspirer, puis le rendre", min:6, f:"asana", assis:true, p:[3, 151],
    sens:["Tu as observé les éléments pendant quatre semaines. Maintenant tu les absorbes. La méthode vient de Franz Bardon : l'imagination, liée au souffle, charge l'air d'une qualité, et tout le corps la boit.",
      "Au bout d'un mois, tu fais venir à volonté la chaleur, la légèreté, la fraîcheur et le poids. Et tu peux nourrir l'élément que tes miroirs disent trop faible."],
    garde:"Rendre l'élément est obligatoire, avec autant d'expirations que d'inspirations. Rester « plein de Feu » rend irritable et insomniaque. Si tu te sens mal après, refais l'expiration lentement, puis marche dehors.",
    etapes:[
      E("Choisir", "Dans l'ordre de Bardon : Feu, Air, Eau, Terre. Une semaine chacun.", 0, "elements"),
      E("L'espace", "Assis, détendu. Construis l'élément autour de toi, à perte de vue : un espace de feu, d'air pur, un océan, une masse de terre.", 45, "asana"),
      E("Aspirer", "Sept inspirations. À chacune, toute ta peau boit l'élément, comme une éponge. Le Feu réchauffe, l'Air allège, l'Eau rafraîchit, la Terre pèse.", 60, "asana"),
      E("Garder", "Garde la sensation, une minute au plus.", 45, "asana"),
      E("Rendre", "Sept expirations. Rends-le à l'espace par toute la peau, jusqu'à ce que la sensation ait entièrement disparu.", 70, "asana"),
      E("Toucher terre", "Les pieds, les mains, un verre d'eau.", 25, "asana")],
    epreuve:["Tu fais venir les quatre sensations à volonté.", "Tu sais les rendre entièrement."],
    duree:"Quatre semaines. Sept souffles le premier jour, un de plus chaque jour, vingt au maximum.",
    astuce:"Besoin de calme, de courage, de patience ? Aspire la qualité elle-même, comme si l'air en était saturé.",
    trace:"Quel élément, combien de souffles, et était-il parti à la fin ?", page:["Sept souffles pour prendre, sept pour rendre.", "Feu chaud, Air léger, Eau fraîche, Terre lourde.", "On ne garde jamais un élément."],
    lec:["m2l3", "m13l2"], tools:[]};

  G.appeler = {t:"Appeler un élément", sous:"Ta première invocation", min:14, f:"entrant1-4", p:[3, 166],
    sens:["Jusqu'ici tu nettoyais. Voici l'autre moitié du geste : appeler. Toute opération suit le même ordre, qui ne change jamais : bannir, invoquer, œuvrer, bannir.",
      "Une étoile s'ouvre quand on trace vers la pointe de l'élément, et se ferme quand on part de cette pointe. Tu demandes à l'élément une qualité précise : le courage au Feu, la clarté à l'Air, la douceur à l'Eau, la patience à la Terre."],
    garde:"On n'appelle jamais sans avoir banni d'abord, et on ne quitte pas le cercle sans avoir congédié ce qu'on a appelé. Une fois par semaine suffit.",
    etapes:[
      E("Nettoyer", "Le rituel du pentagramme, en entier.", 0, "cercle"),
      E("Se tourner", "Terre au nord, Air à l'est, Eau à l'ouest, Feu au sud. Dis simplement ce que tu fais.", 25, "geste5", {dire:"J'appelle la force du Feu, pour connaître sa nature et fortifier en moi le courage."}),
      E("Ouvrir l'étoile", "Trace un grand pentagramme dans sa couleur. Terre : du sommet vers le bas à gauche. Feu : du sommet vers le bas à droite. Air : de droite à gauche. Eau : de gauche à droite.", 40, "homme"),
      E("Projeter le nom", "Inspire le nom, avance d'un pas, projette les bras vers le centre de l'étoile en vibrant. Terre ADONAÏ, Air YHVH, Eau EL, Feu ÉLOHIM.", 25, "entrant1-4"),
      E("Sceller", "Recule, redresse-toi, l'index sur les lèvres : le signe du Silence.", 12, "silence1-2"),
      E("Recevoir", "Assieds-toi face à l'étoile. Laisse l'élément venir d'elle vers toi. Observe les images, les idées, les émotions, sans les retenir.", 300, "asana"),
      E("Remercier et rendre", "Remercie. Rends l'élément par autant d'expirations qu'il faut.", 60, "asana"),
      E("Refermer l'étoile", "Trace la même étoile en partant de la pointe de l'élément, avec le même nom. Puis le pentagramme complet, une dernière fois.", 0, "trace1-6"),
      E("Revenir", "Les pieds au sol, un repas léger.", 30, "geste5")],
    epreuve:["Tu as invoqué puis renvoyé chacun des quatre éléments."],
    duree:"Quatre semaines, une fois par semaine : Terre, Air, Eau, Feu.",
    astuce:"L'élément colore souvent les jours suivants : une semaine de Feu pleine d'élans et d'accrochages. Note-le, sans en tirer de conclusion hâtive.",
    trace:"L'élément, ce que tu as demandé, ce qui s'est présenté.", page:["Bannir, invoquer, œuvrer, bannir.", "Vers la pointe pour ouvrir, depuis la pointe pour fermer.", "Terre ADONAÏ, Air YHVH, Eau EL, Feu ÉLOHIM."],
    lec:["m6l1", "m9l2"], tools:["composer"]};

  /* ---------- IV · S'ÉQUIPER ---------- */
  G.temple = {t:"Établir ton temple", sous:"Un coin, quatre directions", min:12, f:"temple", ecrit:true, p:[4, 188],
    sens:["Un temple est un endroit où l'on ne fait qu'une chose. Un coin de chambre, une étagère, une boîte qui s'ouvre en deux minutes : tout convient, pourvu que ce soit toujours le même.",
      "Un lieu et des objets réservés à un seul usage finissent par faire basculer ton état tout seuls. L'autel, un petit meuble avec une nappe, reproduit le cercle en réduction."],
    etapes:[
      E("Choisir et nettoyer", "L'emplacement définitif. Range-le, nettoie-le à fond : poussière d'abord, rituel ensuite.", 0, "temple"),
      E("Les directions", "Repère l'est avec une boussole. Marque discrètement les quatre côtés : une pastille de couleur sur la plinthe suffit.", 0, "temple"),
      E("L'autel", "Au centre, à hauteur de hanche, recouvert d'un tissu uni. Une bougie au milieu. Tu te tiens à l'ouest, face à l'est.", 0, "autel"),
      E("Le pentagramme", "Fais-y le rituel, en entier.", 0, "cercle"),
      E("Emplir le lieu", "Aspire la lumière sept fois. À chaque expiration, elle sort de toi et emplit la pièce jusqu'aux murs.", 90, "geste5"),
      E("Déclarer", "À voix haute.", 15, "salut1", {dire:"Ce lieu est consacré à mon Œuvre."}),
      E("Le plan", "Dessine-le dans ton carnet. À partir de maintenant, tes séances ont lieu ici.", 0, "temple")],
    epreuve:["Tu as un lieu fixe, orienté, avec un autel et une lampe.", "Tu y as fait tes séances pendant une semaine."],
    duree:"Un après-midi, puis toutes tes séances.",
    astuce:"Aucune intimité chez toi ? Une boîte fermée contient tout le nécessaire. Et le même temple peut exister dans ton imagination, avec les mêmes directions et le même autel.",
    trace:"Où est-il, et qu'as-tu posé sur l'autel ?", page:["Est : dague, Air. Sud : baguette, Feu.", "Ouest : coupe, Eau. Nord : pentacle, Terre.", "Au centre la lampe, et moi à l'ouest, face à l'est."],
    lec:["m14l3", "m6l1"], tools:["palais"]};

  G.eau = {t:"L'eau et la fumée", sous:"Purifier, consacrer", min:6, f:"salut3", p:[4, 194],
    sens:["Deux gestes ouvrent presque tous les rituels. L'eau salée lave : elle efface ce qui était là. La fumée élève : une résine (Terre), brûlée par une braise (Feu), devient un parfum (Eau) porté par l'air (Air). Les quatre éléments en un seul geste.",
      "Un parfum réservé au rituel te met en condition en une respiration."],
    garde:"Encens et bougie sur un support stable et incombustible, jamais sans surveillance, fenêtre entrouverte. Pas d'huile essentielle pure sur la peau : la cannelle brûle.",
    etapes:[
      E("Réunir", "Un petit bol d'eau fraîche, une soucoupe de sel, un bâton d'encens.", 0, "autel"),
      E("Le sel", "Tends la main au-dessus. Laisse la lumière descendre dans ton bras.", 25, "salut3", {dire:"Que ce sel soit pur, et qu'il purifie tout ce qu'il touche."}),
      E("L'eau", "De même.", 25, "salut3", {dire:"Que cette eau soit pure, et qu'elle emporte tout ce qui n'a pas sa place ici."}),
      E("Unir", "Trois pincées de sel dans l'eau. Remue.", 20, "coupe"),
      E("Le tour de l'eau", "Fais le tour de ton espace depuis l'est, vers la droite, en aspergeant du bout des doigts.", 60, "temple", {dire:"Par l'eau, je purifie ce temple."}),
      E("Le tour de la fumée", "Un second tour, avec l'encens.", 60, "temple", {dire:"Par le feu, je le consacre."}),
      E("Après", "Verse le reste dans la terre ou dans l'évier, sans cérémonie.", 0, "salut3")],
    epreuve:["Tu prépares l'eau et fais les deux tours sans notes."],
    duree:"Une semaine, au début de chaque séance.",
    astuce:"Pas d'encens possible ? Une flamme de bougie portée autour du cercle fait le même office.",
    trace:"Le parfum choisi, et l'effet du second tour.", page:["Trois pincées de sel dans l'eau.", "Un tour d'eau : je purifie. Un tour de fumée : je consacre.", "Depuis l'est, vers la droite."],
    lec:["m18l4", "m15l5"], tools:[]};

  G.pentacle = {t:"Fabriquer ton pentacle", sous:"Le premier de tes quatre outils", min:15, f:"pentacle", ecrit:true, p:[4, 207],
    sens:["Quatre outils, quatre facultés posées sur la table. La baguette est ta volonté : elle dirige. La coupe est ton cœur : elle reçoit. La dague est ta raison : elle tranche. Le pentacle est ton corps : il porte.",
      "On commence par lui, le plus humble. C'est un disque où tu dessines l'univers tel que tu le comprends aujourd'hui. Tout ce que tu consacreras y sera posé."],
    garde:"En France, une dague est une arme de catégorie D : vente réservée aux majeurs, port interdit sans motif légitime. Un coupe-papier non affûté fait exactement le même travail, et ne quitte pas ton temple.",
    etapes:[
      E("Le support", "Un disque de dix à quinze centimètres : une rondelle de bois, de la terre cuite. Neuf, acheté sans marchander.", 0, "pentacle"),
      E("La question", "Comment dessinerais-je le tout, tel que je le comprends aujourd'hui ? Fais des brouillons pendant une semaine.", 0, "homme"),
      E("Si rien ne s'impose", "Un pentagramme dans un cercle, avec un élément à chaque pointe et l'Esprit en haut. Ou un hexagramme sur quatre couleurs.", 0, "pentacle"),
      E("Tracer", "Au compas et à la règle, puis peint ou pyrogravé. En silence. Au dos : le signe de la Terre, le nom Adonaï, ta devise.", 0, "pentacle"),
      E("Envelopper", "Dans un tissu, jusqu'à sa consécration. Personne d'autre n'y touche.", 0, "pentacle")],
    epreuve:["Ton pentacle existe, fait ou fini de ta main.", "Tu expliques le sens des quatre outils."],
    duree:"Deux semaines d'essais et un après-midi d'exécution. La dague, la coupe et la baguette suivront, sans hâte.",
    astuce:"La baguette : une branche droite, longue comme ton avant-bras, fraîchement tombée, séchée un mois. La coupe : un verre à pied neuf, beau à tes yeux.",
    trace:"Ce que tu as mis au centre, et pourquoi.", page:["Baguette, Feu : elle dirige. Coupe, Eau : elle reçoit.", "Dague, Air : elle tranche, et ne coupe rien de matériel.", "Pentacle, Terre : il porte."],
    lec:["m15l2", "m15l6"], tools:["pentacles"]};

  G.consacrer = {t:"Consacrer un outil", sous:"Purifier, consacrer, charger, dédier", min:20, f:"projection", p:[4, 209],
    sens:["Consacrer, c'est retirer une chose de l'usage commun et la vouer à un seul usage. Quatre gestes, toujours les mêmes, des grimoires à la Golden Dawn.",
      "L'eau efface son passé. La fumée l'élève. La force invoquée la remplit. La parole lui donne sa fonction, une fois pour toutes. Commence par le pentacle."],
    etapes:[
      E("Le moment", "En lune croissante, un jour où tu es reposé. L'outil sur son tissu, l'eau salée, l'encens, la lampe.", 0, "lune"),
      E("Ouvrir", "Le pentagramme. Puis ton intention, à voix haute.", 0, "cercle", {dire:"Je suis ici pour consacrer ce pentacle, afin qu'il porte mon œuvre."}),
      E("Purifier", "Un doigt humide sur toute sa surface, trois fois.", 25, "pentacle", {dire:"Par l'eau, je te purifie de tout ce que tu as été."}),
      E("Consacrer", "Trois fois dans la fumée.", 25, "pentacle", {dire:"Par le feu, je te consacre à ce que tu vas être."}),
      E("Se relier", "Le Pilier du Milieu et la circulation. Demande que l'outil serve le meilleur de toi.", 0, "centre5"),
      E("Invoquer l'élément", "Tourné vers sa direction, trace au-dessus de lui l'étoile de son élément et vibre son nom. Pour le pentacle : au nord, ADONAÏ.", 45, "entrant1-4", {dire:"ADONAÏ"}),
      E("Charger", "Tiens-le à deux mains. À chaque expiration, la lumière du cœur descend dans tes bras et coule dans l'objet. Jusqu'à ce qu'il te semble plein.", 90, "projection"),
      E("Dédier", "Lève-le et dis sa fonction, avec tes mots.", 30, "salut1", {dire:"Tu es mon pentacle. Sur toi je pose ce qui doit prendre corps."}),
      E("Premier usage", "Pose tes deux mains dessus. Sens le sol.", 25, "pentacle"),
      E("Envelopper, puis fermer", "Enveloppe-le avant de bannir, pour ne pas disperser ce que tu viens d'y mettre. Le pentagramme. Éteins la lampe, mange quelque chose.", 0, "trace1-6")],
    epreuve:["Tu as consacré au moins un outil.", "Tu récites les quatre gestes d'une consécration."],
    duree:"Un outil par séance. Dans l'ordre : pentacle, dague, coupe, baguette.",
    astuce:"Un outil consacré sert. C'est l'usage qui l'entretient : celui qui dort se vide.",
    trace:"L'outil, la Lune, la phrase de dédicace.", page:["Purifier par l'eau, consacrer par la fumée.", "Charger par la force, dédier par la parole.", "Envelopper avant de bannir."],
    lec:["m15l6", "m15l5"], tools:["election", "pentacles"]};

  G.dedicace = {t:"La dédicace", sous:"Un serment que tu peux tenir", min:25, f:"serment", p:[4, 217],
    sens:["Ton premier grand rituel. Tous les rituels cérémoniels suivent la même courbe en huit temps : préparer, ouvrir, invoquer le plus haut, invoquer la force, œuvrer, remercier, fermer, revenir. On monte par degrés, on accomplit un seul acte, on redescend par les mêmes degrés.",
      "Ici, l'acte est un serment. Trois à six phrases, à la première personne, pour un an. « Pendant un an, je pratique chaque jour, même cinq minutes » est un excellent serment."],
    garde:"Ne jure que ce que tu peux tenir. Pas de vœu à vie, rien qui engage quelqu'un d'autre.",
    etapes:[
      E("Préparer", "Les jours d'avant : écris ton serment. Le jour venu, en lune croissante : une douche, une tenue réservée, l'autel dressé.", 0, "autel"),
      E("Ouvrir", "Allume la lampe. Le pentagramme. Un tour d'eau, un tour de fumée.", 0, "cercle", {dire:"J'ouvre ce temple pour me vouer au Grand Œuvre."}),
      E("Invoquer le plus haut", "Le Pilier et la circulation. Puis, bras levés, une prière avec tes mots.", 0, "salut1"),
      E("Les témoins", "À chaque direction, salue le gardien et présente-lui l'outil de son élément.", 80, "anges", {dire:"Raphaël, sois témoin. Mikhaël, sois témoin. Gabriel, sois témoin. Ouriel, sois témoin."}),
      E("Le serment", "Face à l'est, la main sur le pentacle. Lis lentement, à voix haute.", 0, "serment"),
      E("Le silence", "Une minute. Puis frappe un coup sur l'autel : c'est dit.", 60, "serment"),
      E("Sceller", "Bois une gorgée dans la coupe.", 20, "coupe"),
      E("Remercier et fermer", "Remercie les quatre gardiens. Le pentagramme. Éteins la lampe.", 0, "trace1-6", {dire:"Ce temple est clos."}),
      E("Revenir", "Un vrai repas. Recopie le serment et sa date dans ton grimoire.", 0, "geste5")],
    epreuve:["Tu as accompli le rituel de dédicace.", "Tu récites sans notes les huit temps d'un rituel."],
    duree:"Un soir. Tu relis ton serment chaque mois ; dans un an, tu choisis de le renouveler, de le changer ou d'en rester là.",
    astuce:"Répète une fois à blanc, gestes et déplacements, sans rien invoquer. Tu verras ce qui manque sur l'autel.",
    trace:"Ton serment, mot pour mot.", page:["Préparer, ouvrir, invoquer le plus haut, invoquer la force,", "œuvrer, remercier, fermer, revenir.", "Une intention par rituel, une seule."],
    lec:["m1l3", "m13l1"], tools:["composer"]};

  /* ---------- V · AGIR ---------- */
  G.cartes = {t:"Tirer trois cartes", sous:"Interroger avant d'agir", min:8, f:"talis", ecrit:true, p:[5, 241],
    sens:["Agir sans interroger, c'est conduire les yeux fermés. Trois cartes : la situation, l'obstacle, le conseil. Une carte dit autre chose selon la place où elle tombe et la question posée.",
      "Aucune méthode n'a montré qu'elle prédisait l'avenir. Des images riches, tirées au hasard, t'obligent à regarder ta question sous un angle que tu n'aurais pas choisi. C'est déjà beaucoup."],
    garde:"Un tirage éclaire une décision, il ne la prend pas à ta place. Santé, justice, argent : on demande aux gens dont c'est le métier.",
    etapes:[
      E("La question", "Écris-la. Une question ouverte : « Que dois-je comprendre de… ? », « Que se passera-t-il si je… ? ».", 0, ""),
      E("Se calmer", "La Croix, ou trois souffles carrés. On ne tire pas en pleine panique.", 40, "croix5"),
      E("Battre", "Bats les cartes en tenant la question, jusqu'à ce que ça suffise. Coupe de la main gauche.", 40, ""),
      E("Poser et retourner", "Trois cartes : situation, obstacle, conseil. Regarde avant de lire. Des arcanes majeurs ? Une couleur dominante ?", 0, ""),
      E("Raconter", "Une phrase par carte, puis une histoire, puis une seule phrase : la réponse.", 0, ""),
      E("Une seule fois", "Si la réponse déplaît, on ne retire pas « pour vérifier ». Note, range le jeu.", 0, "")],
    epreuve:["Tu lis un tirage à trois cartes sans livre.", "Tu conclus toujours par une phrase."],
    duree:"Une carte chaque matin, un tirage de trois deux fois par semaine, pendant un mois.",
    astuce:"Avant chaque opération, demande : « Que se passera-t-il si je fais ce rituel ? » Tirage franchement mauvais : abstiens-toi.",
    trace:"La question, les cartes, ta phrase.", page:["Situation, obstacle, conseil.", "Le sens : la carte, sa place, la question.", "Une question, un tirage, une phrase."],
    lec:["m5l3"], tools:[], ext:["tarot", "Faire le tirage dans Arcanes"]};

  G.sigil = {t:"Lancer un sigil", sous:"Écrire, déguiser, oublier", min:8, f:"sigil", p:[5, 245],
    sens:["Vers 1910, le peintre Austin Spare a une idée : un désir qu'on rumine ne se réalise pas, parce que l'esprit le surveille et doute. Il faut le déguiser en un signe que la pensée ne reconnaît plus, le déposer dans un instant de silence, puis l'oublier.",
      "Pas de temple, pas d'outil, dix minutes. C'est la forme la plus simple de magie pratique, et celle où l'on apprend le plus vite."],
    garde:"Pas de sigil sur la volonté de quelqu'un. Tu peux viser ton aisance devant une personne, jamais sa décision.",
    etapes:[
      E("La phrase", "Petite, précise, affirmative, datée. « Je reçois des nouvelles d'un vieil ami avant la fin du mois. » À côté, note tes chances sans magie : 10 %, 50 % ?", 0, ""),
      E("Le signe", "Garde chaque lettre une seule fois. Fonds-les en un seul dessin, simplifie jusqu'à ne plus rien lire. L'outil « Le sigil » peut le faire avec toi. Recopie-le sur un petit papier.", 0, "sigil"),
      E("Se préparer", "Pose le papier devant toi, à hauteur des yeux. Souffle très lent.", 45, "asana"),
      E("Le regard fixe", "Ne regarde que la forme. Ne pense pas à son sens. Laisse-la emplir tout le champ, jusqu'à la seconde où la pensée s'arrête.", 150, "sigil"),
      E("Rompre", "Détourne les yeux et ris, franchement, exprès. Le rire est le meilleur des bannissements.", 15, "salut1"),
      E("Oublier", "Déchire le papier ou range-le hors de vue. Dans ton carnet : « sigil n° 1 » et l'échéance. Pense à autre chose.", 0, "")],
    epreuve:["Tu as lancé dix sigils et noté leurs résultats.", "Tu compares ce score à tes chances de départ."],
    duree:"Dix petites intentions, deux ou trois par semaine, tirées au hasard.",
    astuce:"Fabrique-en plusieurs d'avance et mélange-les : au moment de lancer, tu ne sais plus lequel est lequel. L'oubli est acquis.",
    trace:"« Sigil n° … », l'échéance, rien de plus.", page:["Une phrase, des lettres sans doublon, un signe.", "Regarder jusqu'au silence, rire, oublier.", "Tenir le compte, réussites et ratés."],
    lec:["m7l3", "m7l1", "m7l2"], tools:["sigil"]};

  G.moment = {t:"Choisir son moment", sous:"La Lune, le jour, l'heure", min:5, f:"lune", ecrit:true, p:[5, 249],
    sens:["La règle la plus ancienne tient en une ligne : ce qu'on veut faire croître se fait quand la Lune croît, ce qu'on veut faire décroître quand elle décroît.",
      "Presque tout but se tourne des deux façons : attirer la santé en lune croissante, chasser la fatigue en lune décroissante. Tu n'es donc jamais obligé d'attendre deux semaines."],
    etapes:[
      E("Ton but", "Une phrase, datée, dont tu pourras dire si c'est fait ou non.", 0, ""),
      E("Sa planète", "Emploi, argent : Jupiter. Études, contrats : Mercure. Amour, amitié : Vénus. Courage : Mars. Réussite, santé : Soleil. Rêves, foyer : Lune. Finir, protéger : Saturne.", 0, "etoile7"),
      E("La Lune", "Croissante pour attirer, décroissante pour écarter. Éclairée à droite comme un p, « premier » ; à gauche comme un d, « dernier ».", 0, "lune"),
      E("Le jour et l'heure", "Le jour de la planète. Son heure, si tu veux affiner : l'outil « Choisir son moment » la calcule pour ta ville.", 0, "etoile7"),
      E("Et surtout toi", "Reposé, disponible, tranquille. Un rituel bien fait un mauvais jour vaut cent fois un rituel bâclé au moment parfait.", 0, "geste5")],
    epreuve:["Tu sais choisir la planète, le jour et la phase de Lune d'une opération.", "Tu as calculé une heure planétaire à la main, au moins une fois."],
    duree:"Une semaine à noter chaque jour la Lune et la planète.",
    astuce:"L'ordre d'importance : toi, la Lune, le jour, l'heure.",
    trace:"Ton but et le moment choisi.", page:["Croître avec la Lune qui croît, finir avec celle qui décroît.", "Le jour de la planète, puis son heure.", "D'abord être reposé."],
    lec:["m3l2", "m15l5"], tools:["election"]};

  G.bougie = {t:"Une opération à la bougie", sous:"La magie de la cuisine", min:10, f:"roue", p:[5, 263],
    sens:["À côté de la magie des lettrés, il y a toujours eu celle des guérisseuses et des bergers : une bougie, une ficelle, trois herbes, la Lune. Pas de latin. La flamme est une opération complète : quelque chose se consume et se transforme sous tes yeux.",
      "La magie pousse ce qui peut arriver. Il faut donc un chemin : une candidature envoyée, un appel passé. Ton opération s'accompagne toujours d'un acte."],
    garde:"Une bougie allumée se surveille du début à la fin, sur un support qui ne brûle pas, loin des rideaux. Aucune plante toxique, jamais : on n'emploie que ce qu'on mettrait dans un plat.",
    etapes:[
      E("Le tirage", "Trois cartes : « Que se passera-t-il si je fais cette opération ? » Franchement mauvais : on s'arrête là.", 0, "talis"),
      E("Graver", "Une petite bougie neuve, de la couleur de la planète, ou blanche. À la pointe, un mot-clé ou ton sigil.", 0, "etoile7"),
      E("Oindre", "Un peu d'huile d'olive. Des bouts vers le centre pour attirer, du centre vers les bouts pour écarter. Pense au but pendant ce geste.", 60, ""),
      E("Allumer", "Le pentagramme, puis la flamme. Dis ton intention.", 0, "cercle"),
      E("Regarder", "Regarde la flamme. Vois la chose déjà faite, sens la joie de l'avoir.", 180, "asana"),
      E("Laisser", "Jusqu'au bout sous surveillance, ou éteinte avec un éteignoir et rallumée chaque jour.", 0, ""),
      E("Agir", "Dans les vingt-quatre heures, un pas concret vers le même but. Lequel ?", 0, "geste5")],
    epreuve:["Tu as fait une opération avec un but, une échéance et un résultat noté.", "Tu as accompli la démarche concrète qui allait avec."],
    duree:"Un soir. Puis recommence pour un autre but avec un sachet : trois plantes de cuisine, une pincée de sel, ton intention sur un papier.",
    astuce:"Trois questions avant toute opération. Le dirais-je devant quelqu'un que je respecte ? Qui d'autre est touché ? Si ça réussit exactement comme je le demande, en serai-je content dans un an ?",
    trace:"Le but, l'échéance, l'acte prévu.", page:["Tirer, graver, oindre, allumer, regarder, agir.", "Vers le centre pour attirer, vers les bouts pour écarter.", "Il faut toujours un chemin."],
    lec:["m18l1", "m18l2", "m17l1"], tools:["composer"]};

  G.talisman = {t:"Consacrer un talisman", sous:"Un rituel qui dure", min:30, f:"projection", p:[5, 259],
    sens:["Un talisman est un rituel que l'on porte sur soi : une force précise, pour un but précis, fixée dans un objet. Il dit trois choses : quelle force, au nom de qui, pour quoi.",
      "Exemple pour un emploi : un carré de carton bleu, Jupiter et son carré magique d'un côté, ton sigil et quatre étoiles de l'autre. Tout pointe dans la même direction."],
    etapes:[
      E("Dessiner", "Les jours d'avant. Face 1 : le signe de la planète, son carré, les noms. Face 2 : ton sigil, ton nom ou ta devise. L'outil « Les pentacles » t'y aide.", 0, "talis"),
      E("Préparer", "Lune croissante, jour de la planète. Nappe et bougie à sa couleur, le talisman dans son tissu, sur le pentacle.", 0, "autel"),
      E("Ouvrir", "Lampe, pentagramme, eau, fumée.", 0, "cercle", {dire:"J'ouvre ce temple pour consacrer ce talisman, afin de…"}),
      E("Invoquer le plus haut", "Le Pilier du Milieu et la circulation.", 0, "centre5"),
      E("Invoquer la planète", "Trace son signe devant toi. Vibre le nom divin de sa sphère autant de fois que son nombre. Vois sa couleur emplir le cercle.", 120, "entrant1-4"),
      E("Charger", "Découvre le talisman. L'eau, la fumée. Dis ton intention autant de fois que le nombre, de plus en plus fort. Au sommet, un pas en arrière, et projette tout vers lui.", 90, "projection", {dire:"C'est fait."}),
      E("Envelopper", "Aussitôt, dans une pochette de sa couleur.", 20, "silence1-2"),
      E("Remercier et fermer", "Remercie, donne congé. Le pentagramme, sans viser le talisman.", 0, "trace1-6", {dire:"Ce temple est clos."}),
      E("Revenir", "Un repas. Note l'échéance. Demain, une première démarche.", 0, "geste5")],
    epreuve:["Tu as dessiné, consacré et porté un talisman.", "Tu l'as remercié et défait à son terme."],
    duree:"Deux semaines pour le dessiner, un soir pour le consacrer, trois mois au plus pour le porter.",
    astuce:"Ne le couve pas. Tu sais qu'il est là ; tu n'y penses pas. À l'échéance, réussite ou non, passe-le sous l'eau et rends-le à la terre.",
    trace:"La planète, la phrase, l'échéance.", page:["Une force, un nom, un but.", "Charger au sommet, envelopper avant de fermer.", "Un talisman a toujours une fin."],
    lec:["m4l2", "m4l1", "m4l3", "m15l6"], tools:["pentacles", "sceau", "election"]};

  /* ---------- VI · EXPLORER ---------- */
  G.reve = {t:"Le rêve lucide", sous:"Savoir que l'on rêve", min:4, f:"salut4", p:[6, 294],
    sens:["Il existe une porte naturelle vers l'autre côté, et celle-là est établie en laboratoire : depuis les années 1980, des dormeurs entraînés envoient des signaux convenus depuis leur rêve.",
      "On s'y prépare le jour. Dix fois, on se demande sérieusement si l'on rêve. L'habitude finit par passer dans le sommeil."],
    garde:"Te réveiller sans pouvoir bouger, avec une impression de présence, est un phénomène bénin et connu, la paralysie du sommeil. Respire, remue un doigt, elle passe. Et on ne rogne jamais sur ses nuits.",
    etapes:[
      E("Le test", "Est-ce que je rêve ? Regarde tes mains. Lis une phrase, détourne les yeux, relis-la : en rêve, elle change.", 40, ""),
      E("Se souvenir", "Reprends un rêve récent, même un lambeau. Qu'y avait-il d'étrange ? C'est ton signe de rêve.", 60, "asana"),
      E("Le rejouer", "Revis-le. Cette fois, tu remarques le signe, et tu comprends que tu rêves.", 60, "asana"),
      E("L'intention", "En t'endormant, répète.", 45, "salut4", {dire:"Cette nuit, je me rends compte que je rêve."}),
      E("Si ça arrive", "Reste calme : l'excitation réveille. Frotte tes mains, regarde le sol. Puis demande au rêve de te montrer ce que tu as besoin de voir.", 20, "double")],
    epreuve:["Tu notes tes rêves au moins quatre matins par semaine.", "Tu as eu au moins un instant de lucidité, même bref."],
    duree:"En continu, pendant tout ce degré. Certains y arrivent en une semaine, d'autres en trois mois.",
    astuce:"Le carnet près du lit. Note avant de bouger, avant le téléphone.",
    trace:"Le rêve de cette nuit, en trois mots.", page:["Dix fois par jour : est-ce que je rêve ?", "Mes signes de rêve.", "Lucide : calme, frotter les mains, regarder le sol."],
    lec:["m19l3", "m19l2", "m19l1"], tools:[]};

  G.eprouver = {t:"Éprouver ce que tu vois", sous:"Le geste le plus important du degré", min:5, f:"projeter", ecrit:true, p:[6, 300],
    sens:["Le monde des visions donne forme à ce que tu espères et à ce que tu redoutes. Ton désir d'être quelqu'un d'exceptionnel est un excellent ventriloque. Les magiciens de la Golden Dawn éprouvaient donc toute figure, sans exception.",
      "Apprends ces épreuves avant d'aller voir. La règle de travail : agir comme si ce que tu rencontres était réel, juger comme si c'était une part de toi."],
    garde:"Écarte sans discussion tout « message » qui te flatte, t'effraie, exige l'obéissance ou l'urgence, te demande de rompre avec tes proches, de nuire à quelqu'un ou à toi-même, ou de dépenser de l'argent. Et parle à un médecin sans attendre si tu entends des voix en dehors des séances, si tu te sens surveillé ou si tu ne dors plus.",
    etapes:[
      E("Le nom", "Dans la vision, demande son nom, et de l'épeler. Un refus, un flou : méfiance.", 25, "double"),
      E("Le signe", "Trace devant la figure le pentagramme, ou la lettre du lieu. Une forme juste s'éclaire ; une forme fausse se trouble.", 25, "projeter"),
      E("L'accord", "Compare avec les correspondances. Un ange de Mars vêtu de bleu pâle : tu n'es pas où tu crois.", 25, "etoile7"),
      E("Sortir", "Au moindre malaise, bannis et reviens. Tu ne dois rien à une vision.", 25, "projeter"),
      E("Le lendemain", "Relis à froid. Est-ce banal ? Flatteur ? Est-ce ce que tu voulais entendre ?", 25, ""),
      E("Trois jours", "Aucune décision importante dans les trois jours. Ce qui est vrai le sera encore la semaine prochaine.", 25, "")],
    epreuve:["Tu récites par cœur les épreuves, pendant et après.", "Tu ne prends aucune décision sur la seule foi d'une vision."],
    duree:"Apprends-le en deux jours. Applique-le toujours.",
    astuce:"Exerce-toi sur un rêve de la semaine : passe-le aux cinq questions.",
    trace:"Un rêve ou une image, passée à l'épreuve.", page:["Pendant : le nom, le signe, l'accord, la sortie.", "Après : relire à froid, vérifier les faits, attendre trois jours.", "Ce qui flatte, effraie ou presse : dehors."],
    lec:["m8l3", "m8l2"], tools:[]};

  G.miroir = {t:"Le miroir noir", sous:"Laisser venir les images", min:15, f:"miroir", assis:true, p:[6, 288],
    sens:["Tu sais construire une image et tu sais faire le vide. La voyance réunit les deux : on prend une surface sombre, on se tait, et on laisse venir. Toute la difficulté est de ne pas intervenir.",
      "Les images se forment dans l'esprit pendant que les yeux reposent sur la surface. Certains voient, d'autres ont des mots ou des certitudes soudaines. Chacun a son canal."],
    garde:"Quinze minutes, pas plus. Pas pendant un deuil récent, ni quand tu vas mal. Si tu te sens agité ou « à moitié là » ensuite, arrête une semaine et reviens aux gestes du premier degré.",
    etapes:[
      E("Le miroir", "Le verre d'un cadre photo, peint en noir mat d'un côté, remonté face peinte derrière. Ou un bol d'eau teintée d'encre.", 0, "miroir"),
      E("Installer", "Pièce sombre, deux bougies hors du reflet. Le miroir incliné pour ne montrer ni ton visage ni une lumière. L'intention : « voir ce qui se présente ».", 0, "miroir"),
      E("Ouvrir", "Le pentagramme.", 0, "cercle", {dire:"Que je voie vrai, et que je ne voie rien qui me nuise."}),
      E("Poser les yeux", "Souffle lent. Regarde à travers la surface, comme au loin. Cligne quand il faut. Ne cherche rien.", 180, "miroir"),
      E("Laisser venir", "Une brume, des couleurs, des formes. Accueille sans saisir. Décris à mi-voix ce que tu perçois, au présent.", 420, "miroir"),
      E("Clore", "Remercie, couvre le miroir. Le pentagramme.", 0, "trace1-6"),
      E("Revenir", "Les pieds au sol, de l'eau. Note tout, y compris « rien ».", 30, "geste5")],
    epreuve:["Tu as fait dix séances.", "Tu connais ton canal : images, mots ou impressions."],
    duree:"Trois séances par semaine. Compte une à trois semaines avant les premières images nettes.",
    astuce:"Dès que tu penses « ça marche ! », tout disparaît. Souris et recommence.",
    trace:"Ce qui est venu, tel quel.", page:["Pièce sombre, aucune lumière dans le reflet.", "Regarder au loin, à travers.", "Quinze minutes, puis couvrir le miroir."],
    lec:["m19l4"], tools:[]};

  G.porte = {t:"La porte des tattvas", sous:"Entrer dans un symbole", min:12, f:"tattvas", assis:true, p:[6, 289],
    sens:["Un symbole peut servir de porte. La Golden Dawn employait cinq formes venues de l'Inde : carré jaune pour la Terre, croissant d'argent pour l'Eau, triangle rouge pour le Feu, cercle bleu pour l'Air, ovale sombre pour l'Esprit.",
      "Tu fixes la forme, tu fermes les yeux, elle reste imprimée dans sa couleur inverse. C'est un simple effet de l'œil. C'est aussi ta porte."],
    etapes:[
      E("La carte", "Découpe le symbole dans un papier vif et colle-le sur un carton blanc. Commence par la Terre, le carré jaune.", 0, "tattvas"),
      E("Ouvrir", "Le pentagramme. Puis assis, la carte bien éclairée devant toi.", 0, "cercle"),
      E("Fixer", "Regarde sans ciller.", 45, "tattvas"),
      E("La trace", "Ferme les yeux. La forme apparaît, dans une autre couleur. Fais-la grandir jusqu'à la taille d'une porte.", 45, "asana"),
      E("Passer", "Lève-toi en pensée et franchis-la. Arrête-toi. Quel paysage ? Quel temps ? Décris à mi-voix.", 240, "double"),
      E("Éprouver", "Vibre le nom de l'élément. Le paysage doit s'accorder : roches et grottes pour la Terre. S'il se brouille, reviens.", 40, "projeter", {dire:"ADONAÏ"}),
      E("Revenir", "Exactement par le même chemin. Remercie, repasse la porte, vois-la rétrécir et s'effacer. Sens ton corps.", 60, "asana"),
      E("Clore", "Le pentagramme, les pieds au sol, le carnet.", 0, "trace1-6")],
    epreuve:["Tu as franchi les cinq portes.", "Tu en es revenu proprement à chaque fois."],
    duree:"Cinq semaines : Terre, Eau, Air, Feu, Esprit.",
    astuce:"Un arcane du tarot fait aussi une très bonne porte : on entre dans la carte.",
    trace:"La porte, le paysage, qui s'y trouvait.", page:["Fixer, fermer les yeux, agrandir, passer.", "Éprouver par le nom de l'élément.", "Revenir par le même chemin, toujours."],
    lec:["m19l4", "m5l3"], tools:[]};

  G.sentier = {t:"Le trente-deuxième sentier", sous:"De Malkouth à Yesod", min:20, f:"sentier", assis:true, p:[6, 297],
    sens:["Au deuxième degré, l'Arbre était une carte. Tu vas t'y promener. On part du temple d'une sphère, on emprunte un chemin, on arrive au temple suivant, et l'on revient.",
      "Le premier chemin quitte le monde visible pour ce qui le soutient. Sa lettre est Tav, son astre Saturne, son arcane Le Monde. Les deux temples sont fixes : tu les construis. Entre les deux, tu laisses venir."],
    garde:"Un sentier remue des souvenirs et des émotions. Espace les voyages. S'il te laisse abattu ou agité plus de quelques jours, n'enchaîne pas, et parles-en à quelqu'un si ce qui remonte est lourd.",
    etapes:[
      E("Ouvrir", "Le pentagramme. Assis, détendu, les yeux fermés.", 0, "cercle"),
      E("Le temple de Malkouth", "Une salle carrée, un sol dallé de noir et de blanc, un autel noir et sa flamme. Salue Sandalphon, grand et sombre, qui garde ton départ.", 90, "autel", {dire:"ADONAÏ HA-ARETS"}),
      E("La porte", "Dans le mur de l'est, trois portes. Celle du milieu porte la lettre Tav. Devant elle pend l'arcane du Monde, comme une tenture. Contemple-le, puis traverse.", 60, "sentier"),
      E("Le chemin", "Un sentier s'enfonce dans une lumière indigo. Avance sans hâte. Le paysage, ce que tu croises, ce que tu ressens.", 240, "double"),
      E("La rencontre", "Si une figure se présente, salue-la, demande son nom, trace Tav devant elle.", 90, "projeter", {dire:"Qu'ai-je à apprendre ici ?"}),
      E("Le temple de Yesod", "Une salle à neuf côtés, violette et argent, où brille un croissant de lune. Demeure un moment.", 90, "sentier", {dire:"SHADDAÏ EL HAÏ"}),
      E("Le retour", "Remercie. Le sentier en sens inverse, la porte, le temple de Malkouth. Reviens dans ton corps, sens ton poids.", 90, "asana"),
      E("Clore", "Le pentagramme. Note tout de suite, en détail.", 0, "trace1-6")],
    epreuve:["Tu l'as parcouru trois fois.", "Tu sais dire ce qui venait du cadre et ce qui est venu tout seul."],
    duree:"Trois fois, à une semaine d'intervalle. C'est souvent à la troisième que le sentier se met à parler.",
    astuce:"Ensuite, un sentier par mois en montant : 31, 30, 29, 28, 27, 25.",
    trace:"Ce que tu as croisé entre les deux temples.", page:["Malkouth : dalles noires et blanches, Sandalphon.", "La porte du milieu : Tav, Le Monde, lumière indigo.", "Yesod : neuf côtés, violet et argent, Gabriel."],
    lec:["m5l3", "m19l4"], tools:["arbre"]};

  /* ---------- VII · CRÉER ---------- */
  G.volonte = {t:"L'enquête sur ta volonté", sous:"Ce qui revient toujours", min:15, f:"oeuvres", ecrit:true, p:[7, 330],
    sens:["« Fais ce que tu veux » : on a lu cette phrase comme une permission. Crowley voulait dire l'inverse. Sous les envies et les ambitions empruntées, chacun a une direction propre, aussi nette que l'orbite d'une étoile. La trouver, et ne faire que cela.",
      "Personne ne la découvre en un soir. Mais elle laisse des traces, et on peut enquêter."],
    garde:"« C'est ma vraie volonté » est l'excuse favorite de ceux qui veulent tout plaquer sur un coup de tête. Ce que tu écris ici est une hypothèse. Laisse-la mûrir.",
    etapes:[
      E("La ligne de vie", "Une longue feuille, ta vie année par année. Marque les moments où tu étais pleinement à ta place. Qu'ont-ils en commun ?", 0, "oeuvres"),
      E("Ce qui revient", "Qu'as-tu toujours fait, même quand rien ne t'y obligeait ? Vers quoi reviens-tu après chaque détour ?", 0, ""),
      E("Ce qui ne coûte pas", "Dans quelle activité le temps disparaît-il ? Qu'est-ce qui te fatigue sans t'épuiser ?", 0, ""),
      E("Les volontés d'emprunt", "Tes buts actuels, un par un. Si tu l'atteignais et que personne ne le sache jamais, le voudrais-tu encore ?", 0, ""),
      E("L'essai", "Une phrase. Un verbe plutôt qu'un métier : transmettre, construire, soigner, faire rire, relier, embellir.", 0, "salut1", {dire:"Ma volonté est de…"})],
    epreuve:["Tu as une phrase, datée.", "Elle te donne de l'énergie quand tu la relis une semaine plus tard."],
    duree:"Quatre semaines, une question par semaine.",
    astuce:"Relis ton carnet. Ce qui a réussi sans effort et ce qui a échoué obstinément en disent long.",
    trace:"« Ma volonté est de… »", page:["Ce qui revient, ce qui ne coûte pas.", "Ce que je voudrais même si personne ne le savait.", "Un verbe, daté, à corriger."],
    lec:["m13l3", "m1l1"], tools:[]};

  G.carte = {t:"Dessiner ta carte", sous:"Ton monde en cinq à neuf cases", min:20, f:"roue", ecrit:true, p:[8, 18],
    sens:["Tous les systèmes ont été inventés par quelqu'un, à partir de ce qu'il avait sous la main. La boussole de la Golden Dawn a été dessinée par des Londoniens : elle décrit leur horizon. La tienne peut décrire le tien.",
      "Une carte découpe le monde en cases. Cinq à neuf : ce qu'une main peut compter, une mémoire peut le porter. Et si ta carte ne fait pas mieux que les quatre éléments, garde les quatre éléments."],
    etapes:[
      E("L'horizon", "Dehors, là où tu vis. Qu'y a-t-il vraiment à l'est, au sud, à l'ouest, au nord ? D'où viennent la pluie, le vent, la lumière du matin ?", 0, "temple"),
      E("Les étages", "Qu'y a-t-il au-dessus ? Au-dessous : les caves, les racines, les morts ? Combien d'étages a ton monde ?", 0, ""),
      E("Les forces", "Tout ce que tu peux vouloir et tout ce qui peut t'arriver : amour, travail, jeu, savoir, protection, fin. Regroupe jusqu'à obtenir cinq à neuf familles.", 0, ""),
      E("L'accord", "Chaque famille sur une direction. Ce qui commence vers le levant, ce qui finit vers le couchant. Chaque force a son contraire en face.", 0, "roue"),
      E("Un signe par case", "Trois à cinq traits, que tu puisses tracer dans l'air d'un geste. Une couleur, une odeur, une musique : seulement ce qui te fait quelque chose.", 0, "sigil"),
      E("Au propre", "Sur une page. Si elle ne tient pas sur une page, elle est trop grosse.", 0, "roue")],
    epreuve:["Tu la récites et la dessines en une minute.", "Pendant un mois, chaque événement de la journée a trouvé sa case."],
    duree:"Deux semaines pour la dessiner, un mois pour l'éprouver.",
    astuce:"Ton art ou ton métier peut être ta carte. Un acteur peut prendre sept masques, avec un témoin au centre qui les regarde tous.",
    trace:"Tes cases, dans l'ordre.", page:["Cinq à neuf cases, un centre, des contraires.", "Un signe et une couleur par case.", "Une seule page."],
    lec:["m2l3", "m14l2"], tools:["toile", "roues"]};

  G.rituel = {t:"Écrire ton rituel", sous:"Garder le squelette, changer la chair", min:20, f:"cercle", ecrit:true, p:[8, 29],
    sens:["Un rituel se définit par ce qu'il fait. Celui du pentagramme centre, nettoie, délimite, équilibre et relie. Peter Carroll l'a réécrit avec cinq voyelles, sans un seul nom divin : même structure, habits neufs.",
      "Écris le tien, celui de tous les jours. Un geste par fonction, peu de mots, aucun objet indispensable."],
    etapes:[
      E("Les fonctions", "En verbes : centrer, nettoyer, délimiter, saluer, sceller. Rien d'autre.", 0, "cercle"),
      E("Le plan", "Traduis chaque verbe dans ta carte. « Délimiter » : je me tourne vers mes directions. « Nettoyer » : j'y trace mon signe.", 0, "roue"),
      E("Les gestes", "Un par fonction, ample, simple, que le corps retienne.", 0, "homme"),
      E("Les paroles", "Peu. Lis à voix haute et coupe tout ce qui sonne faux.", 0, "", {dire:"Je suis au centre…"}),
      E("La symétrie", "Il finit comme il commence. Et il sait fermer : remercier, défaire, revenir.", 0, "croix5"),
      E("Le premier essai", "Fais-le une fois, maintenant.", 0, "geste5")],
    epreuve:["Tu peux justifier chaque geste et chaque mot.", "Il se referme, et tu peux le faire sans aucun objet."],
    duree:"Une semaine d'écriture.",
    astuce:"Un rituel dit une seule chose. Si tu ne peux pas la résumer en une phrase, il n'est pas mûr.",
    trace:"Ton rituel, version 1.", page:["Centrer, nettoyer, délimiter, saluer, sceller.", "Un geste par verbe.", "Il finit comme il commence."],
    lec:["m6l1", "m7l2"], tools:["composer"]};

  G.charte = {t:"Ta charte", sous:"Tes règles, écrites avant d'en avoir besoin", min:12, f:"serment", ecrit:true, p:[8, 33],
    sens:["On raisonne très mal sur ce qu'on a le droit de faire le soir où l'on est en colère. Les règles s'écrivent donc à froid.",
      "Tu es libre de presque tout dans ton système, sauf des garde-fous : toutes les traditions qui ont duré les ont, parce que celles qui ne les avaient pas ont abîmé leurs pratiquants."],
    etapes:[
      E("À quoi il sert", "Une phrase. En dernière analyse, à quoi sert ton système ?", 0, ""),
      E("Ce que tu ne feras jamais", "Forcer la volonté de quelqu'un, nuire, opérer pour autrui sans son accord, remplacer un soin, faire payer la peur. Reprends, complète.", 0, ""),
      E("Les garde-fous", "Fermer. Revenir. S'adosser au plus haut. Équilibrer. Éprouver. Noter. Borner. S'arrêter. Dissoudre. Rester relié aux autres. Écris comment tu assures chacun.", 0, "cercle"),
      E("Les signaux d'arrêt", "Insomnie, exaltation, impression d'être persécuté, proches inquiets : tout suspendre, vie ordinaire, médecin. Écris le nom d'une personne qui a le droit de te dire que tu déraisonnes.", 0, ""),
      E("Signer", "Signe et date. Cette page compte autant que la carte.", 0, "serment")],
    epreuve:["Ta charte est écrite, signée et datée.", "La personne de confiance sait qu'elle l'est."],
    duree:"Une soirée. Relis-la chaque saison.",
    astuce:"Une bonne question à ajouter : qu'est-ce qui me ferait abandonner ce système ?",
    trace:"La phrase la plus importante de ta charte.", page:["Fermer, revenir, s'adosser, équilibrer, éprouver,", "noter, borner, s'arrêter, dissoudre, rester relié.", "Une personne a le droit de me dire non."],
    lec:["m8l3"], tools:[]};

  G.essai = {t:"Trente jours d'essai", sous:"Mettre ton système à l'épreuve", min:10, f:"circuit1", p:[8, 37],
    sens:["Un système que personne n'a éprouvé est une œuvre d'imagination. Pendant trente jours, tu fais ton rituel sans y toucher, en plus de l'ancien, et tu notes ton état avant et après.",
      "On est toujours indulgent envers ce qu'on a fabriqué, et la nouveauté fait souvent illusion trois semaines. Les chiffres te diront ce que ton enthousiasme ne peut pas te dire."],
    etapes:[
      E("Avant", "Ton état, de un à dix. Écris-le.", 15, "asana"),
      E("Ton rituel", "Celui que tu as écrit, tel quel, sans rien changer.", 0, "cercle"),
      E("Le silence", "Reste au centre de ta carte.", 90, "geste5"),
      E("Après", "Ton état, de un à dix.", 15, "asana"),
      E("Au trentième jour", "Garder, modifier une chose, ou jeter. Les pièces jetées sont le signe d'un atelier qui travaille.", 0, "roue")],
    epreuve:["Trente jours, trente paires de chiffres.", "Tu as décidé : garder, modifier ou jeter.", "Ta vie concrète va au moins aussi bien qu'avant."],
    duree:"Un mois par version. La première ne se retouche pas avant la fin.",
    astuce:"Si ta pièce ne fait pas mieux que la pièce classique, la classique reste. Beaucoup de systèmes très personnels contiennent le pentagramme tel quel.",
    trace:"Jour …, avant … / après …", page:["Trente jours sans y toucher.", "Avant, après : deux chiffres.", "Garder, modifier, jeter."],
    lec:["m8l1", "m8l2"], tools:[]};

  const DEGRES = [
    {n:1, r:"I", t:"Se poser", but:"Le corps, le souffle, l'attention, l'image, puis ton premier rituel.", f:"asana", col:"#8a5f0a", g:["detente", "souffle", "pensee", "image", "croix"], tome:1, temps:"huit semaines",
      cases:["Mon carnet a une entrée presque chaque jour depuis un mois.", "Je me détends complètement en cinq minutes ou moins.", "Je tiens dix minutes immobile.", "Je tiens cinq minutes de souffle carré sans perdre le compte.", "Je fais la Croix de mémoire, et je l'ai pratiquée au moins dix jours."], faut:4},
    {n:2, r:"II", t:"Lire le monde", but:"Les éléments, les planètes et l'Arbre, jusqu'au rituel du pentagramme.", f:"trace3", col:"#2c6a47", g:["elements", "miroirs", "planete", "arbre", "pentagramme"], tome:2, temps:"dix semaines",
      cases:["Je sais lequel de mes éléments domine et lequel manque.", "Je donne pour chaque planète son domaine, son jour, sa couleur et son nombre.", "Je dessine l'Arbre de mémoire.", "Je fais le pentagramme sans notes.", "Je l'ai pratiqué chaque jour pendant trois semaines."], faut:4},
    {n:3, r:"III", t:"Allumer", but:"Sentir la force, l'allumer, la faire circuler, puis appeler un élément.", f:"centre4", col:"#a34e12", g:["boule", "pilier", "circulation", "respirer", "appeler"], tome:3, temps:"dix semaines", avant:"Le pentagramme doit être devenu une habitude avant de commencer.",
      cases:["Je fais le Pilier et la circulation sans notes.", "Je fais venir la chaleur, la légèreté, la fraîcheur et le poids, et je sais les rendre.", "J'ai invoqué puis renvoyé chacun des quatre éléments.", "Je dors bien, et mon humeur est stable."], faut:4},
    {n:4, r:"IV", t:"S'équiper", but:"Un lieu, des outils faits de ta main, et un serment.", f:"serment", col:"#3f3d63", g:["temple", "eau", "pentacle", "consacrer", "dedicace"], tome:4, temps:"deux à trois mois",
      cases:["J'ai un lieu fixe, orienté, avec un autel et une lampe.", "Je possède au moins deux outils finis de ma main et consacrés.", "Je récite les quatre gestes d'une consécration et les huit temps d'un rituel.", "J'ai accompli la dédicace."], faut:3},
    {n:5, r:"V", t:"Agir", but:"Interroger, choisir le moment, agir, et tenir honnêtement ses comptes.", f:"projection", col:"#9b2c1c", g:["cartes", "sigil", "moment", "bougie", "talisman"], tome:5, temps:"trois mois",
      cases:["Je tire les cartes avant chaque opération.", "J'ai lancé dix sigils et relevé leurs résultats.", "J'ai porté un talisman, puis je l'ai défait à son terme.", "Mon carnet compte quinze opérations avec leur résultat.", "J'ai refusé au moins une opération."], faut:4},
    {n:6, r:"VI", t:"Explorer", but:"Le rêve, le miroir, la porte et le sentier, avec de quoi vérifier ce que tu vois.", f:"double", col:"#2a4f8f", g:["reve", "eprouver", "miroir", "porte", "sentier"], tome:6, temps:"trois mois",
      avant:"Ce degré demande un sommeil et un moral solides. En cas de fragilité psychique, reste aux gestes calmes, avec l'accord d'un professionnel. Le livre parle aussi de l'évocation des esprits et de la Goétie : ici, ça reste de la lecture.",
      cases:["Je récite les épreuves par cœur et je les applique.", "Je connais mon canal.", "J'ai franchi les cinq portes et j'en suis revenu proprement.", "J'ai parcouru trois fois le trente-deuxième sentier.", "Je n'ai pris aucune décision sur la seule foi d'une vision."], faut:4, oblige:[0, 4]},
    {n:7, r:"VII", t:"Créer", but:"Ta volonté, ta carte, ton rituel, tes règles : ton propre système.", f:"salut1", col:"#595e7c", g:["volonte", "carte", "rituel", "charte", "essai"], tome:8, temps:"six mois, puis toute la vie",
      cases:["J'ai une phrase pour ma volonté, et elle tient.", "Je récite ma carte et la dessine en une minute.", "Mon rituel remplit ses cinq fonctions et se referme.", "Ma charte est signée.", "J'ai des chiffres sur trente jours.", "Ma vie concrète va au moins aussi bien qu'avant."], faut:6}
  ];
  DEGRES.forEach(d => d.g.forEach((id, i) => { G[id].id = id; G[id].d = d.n; G[id].i = i; }));

  /* les livres : page de début de chaque tome dans le PDF complet */
  const DEB = {1:1, 2:64, 3:136, 4:181, 5:224, 6:276, 7:323};
  const LIVRES = [
    {k:1, t:"Les fondations", x:"Se détendre, respirer, se concentrer, imaginer. La Croix kabbalistique."},
    {k:2, t:"La carte du monde magique", x:"Éléments, planètes, Arbre de vie, noms divins. Le rituel du pentagramme."},
    {k:3, t:"L'entraînement du magicien", x:"Le Pilier du Milieu, Bardon, le yoga de Crowley, la gnose, l'invocation."},
    {k:4, t:"Le temple et les outils", x:"L'autel, l'encens, la robe, les quatre outils, la consécration."},
    {k:5, t:"La magie pratique", x:"Tarot, sigils, talismans, magie naturelle, stratégie et éthique."},
    {k:6, t:"Les esprits et les autres mondes", x:"Voyance, voyage, sentiers, évocation, Goétie. À lire avec ses précautions."},
    {k:7, t:"La voie", x:"Le Grand Œuvre, la vraie volonté, l'Ange, les pièges, la pratique d'une vie."}];
  const livre = p => p[0] === 8
    ? {url:`magie/livres/atelier-du-magicien.pdf#page=${p[1]}`, nom:"L'Atelier du magicien", page:p[1]}
    : {url:`magie/livres/art-magique-tome-${p[0]}.pdf#page=${p[1] - DEB[p[0]] + 1}`, nom:`L'Art magique, tome ${p[0]}`, page:p[1] - DEB[p[0]] + 1};
  /* espaces insécables devant la ponctuation double et dans les guillemets */
  const ins = x => typeof x === "string" ? x.replace(/ ([:;?!»…])/g, "\u00a0$1").replace(/« /g, "«\u00a0") : Array.isArray(x) ? x.map(ins) : x && typeof x === "object" ? (Object.keys(x).forEach(k => { if(!["f", "id", "lec", "tools", "g", "col"].includes(k)) x[k] = ins(x[k]); }), x) : x;
  ins(G); ins(DEGRES); ins(LIVRES);
  return {G, DEGRES, LIVRES, livre};
})();
