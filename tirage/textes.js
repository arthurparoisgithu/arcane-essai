/* Les textes du jeu : une entrée par carte. 0 = à l'endroit, 1 = à l'envers. */
export const CARTES={
 ermite:{n:"L'Ermite",num:"IX",
  lieu:[["Le froid d'abord. Puis le silence. Tu es sur la montagne de L'Ermite.","Un seul chemin, qui monte. Tout en haut, une carte t'attend, retournée."],["La montagne de L'Ermite, la nuit. La neige efface tes pas derrière toi.","Personne ne sait que tu es ici. Tout en haut, une carte t'attend."]],
  epr:[["Trois lanternes éteintes. L'Ermite les a laissées là.","Elles n'aiment pas les gens pressés. Approche-toi d'une lanterne, et ne bouge plus."],["Trois lanternes éteintes. Celles-ci sont timides.","Elles ne s'allument que si on ne les regarde pas. Approche-toi, tourne-leur le dos, et ne bouge plus."]],
  but:["Allume les trois lanternes : approche, puis reste immobile.","Allume les trois lanternes : approche, tourne-leur le dos, reste immobile."],
  ok:["Trois lumières, et tu n'as rien fait d'autre qu'attendre.","Elles brillaient quand tu ne demandais rien."],
  geste:["L'attention","Assieds-toi devant une bougie. Regarde la flamme sans bouger pendant trois minutes. Quand ton esprit part, ramène-le à la flamme, sans te fâcher."],
  voix:["Tu m'as cherché longtemps. Ma lampe n'éclaire qu'un pas à la fois. C'est assez pour arriver.","Tu es monté si haut que plus personne ne te voit. Redescends. Une lampe qu'on garde pour soi finit par s'éteindre."],
  lec:[["Tu pars d'un moment de retrait : tu as pris de la hauteur, et c'était nécessaire.","Tu pars d'un isolement : tu t'es éloigné, peut-être plus que tu ne le voulais."],["Ce qui te travaille, c'est la patience. La réponse vient quand tu arrêtes de courir après.","Ce qui te travaille, c'est la peur d'être vu pendant que tu cherches encore."],["Cela mène à une clarté modeste : le prochain pas, pas toute la route.","Cela mène à un retour : partager ce que tu as compris, au lieu de le garder."]]},
 papesse:{n:"La Grande Prêtresse",num:"II",
  lieu:[["L'eau ne fait aucun bruit. Tu es dans le temple de La Grande Prêtresse.","Une colonne noire, une colonne blanche. Le chemin passe toujours entre les deux."],["La lune est noire, et l'eau aussi. Le temple de La Grande Prêtresse s'est tu.","Entre les colonnes, une carte t'attend, retournée."]],
  epr:[["Un voile descend devant toi. Quatre signes vont y passer, une seule fois.","Garde-les pour toi. Puis touche les pierres dans le même ordre."],["Un voile descend devant toi. Quatre signes vont y passer.","Ici, on se souvient à rebours : touche les pierres en partant du dernier signe."]],
  but:["Touche les quatre signes dans l'ordre où ils sont apparus.","Touche les quatre signes à l'envers, du dernier au premier."],
  ok:["Tu le savais déjà. Il fallait seulement te taire assez longtemps.","En remontant le fil, tu as retrouvé le début."],
  geste:["Le silence","Regarde un symbole simple pendant une minute. Ferme les yeux et retrouve-le, trait par trait. Ne raconte à personne ce que tu as vu avant demain."],
  voix:["Tu voudrais que je parle. Écoute plutôt ce que tu sais déjà. Ce voile n'est pas une porte. C'est un miroir.","Tu as trop demandé aux autres. Leurs réponses font du bruit. Tais-toi un soir, et recommence."],
  lec:[["Tu pars d'une chose que tu sais sans l'avoir encore dite.","Tu pars d'un secret qui pèse, ou d'une intuition que tu n'as pas écoutée."],["Ce qui te travaille, c'est le silence. Tout n'a pas besoin d'être expliqué maintenant.","Ce qui te travaille, c'est le bruit des avis des autres, plus fort que le tien."],["Cela mène à une intuition juste. Tu la reconnaîtras parce qu'elle sera calme.","Cela mène à une question à reposer, mais seul, et à voix basse."]]},
 soleil:{n:"Le Soleil",num:"XIX",
  lieu:[["La chaleur te tombe dessus comme une main. Tu es dans le jardin du Soleil.","Les tournesols dépassent du mur. Ils te regardent passer."],["Le jardin du Soleil, un jour d'éclipse. Les tournesols cherchent, la tête basse.","Il fait chaud quand même. Au bout, une carte t'attend."]],
  epr:[["Sept pierres, sept ombres. Une ombre fuit toujours le soleil.","Trois d'entre elles mentent : elles vont vers lui. Touche-les."],["Sept pierres, sept ombres. Une ombre fuit toujours le soleil.","Aujourd'hui, presque toutes mentent. Trois seulement disent vrai. Touche celles-là."]],
  but:["Touche les trois pierres dont l'ombre va vers le soleil.","Touche les trois pierres dont l'ombre fuit bien le soleil."],
  ok:["En pleine lumière, un mensonge se voit tout de suite.","Il restait du vrai. Il fallait juste compter dans l'autre sens."],
  geste:["La clarté","Écris une chose que tu crois sur toi. Dessous, écris ce qui la prouve. S'il n'y a rien dessous, barre-la."],
  voix:["Rien n'est caché ici. Regarde-toi en pleine lumière. Tu n'as plus besoin de l'ombre pour exister.","Je suis toujours là, derrière le nuage. Ta joie aussi. Elle est en retard, pas perdue."],
  lec:[["Tu pars d'une vraie force : quelque chose, en ce moment, est simple et te fait du bien.","Tu pars d'une joie voilée : elle est là, mais tu ne t'y autorises pas tout à fait."],["Ce qui te travaille, c'est la vérité : voir ce qui est, même quand c'est agréable.","Ce qui te travaille, c'est un doute qui te fait voir des ombres partout."],["Cela mène à la clarté. Ce que tu montres sera bien reçu.","Cela mène à la joie aussi, plus tard que prévu."]]},
 mage:{n:"Le Magicien",num:"I",
  lieu:[["Ça sent la rose. Tu es sous la tonnelle du Magicien.","Tout pousse très vite ici. Tout au bout, une carte t'attend, retournée."],["La tonnelle du Magicien, après la fête. Les roses ont noirci sur leurs tiges.","Les pétales remontent vers le ciel. Au bout, une carte t'attend."]],
  epr:[["Une table, quatre outils : le bâton, la coupe, l'épée, le denier.","Chacun a son élément. Porte-les sur les quatre pierres. Le feu veut le bâton, l'eau veut la coupe. À toi de finir."],["Une table, quatre outils : le bâton, la coupe, l'épée, le denier.","Ici tout est à l'envers. Donne à chaque pierre l'outil de son contraire : le feu et l'eau s'échangent, l'air et la terre aussi."]],
  but:["Porte chaque outil à son élément.","Porte chaque outil à l'élément contraire."],
  ok:["Quatre outils, quatre places. C'est tout ce qu'il faut pour commencer.","Même à l'envers, tu as remis de l'ordre."],
  geste:["La volonté","Choisis une seule petite chose à faire aujourd'hui. Dis-la à voix haute, une main levée, une main vers le sol. Puis fais-la dans l'heure."],
  voix:["Une main vers le ciel, une main vers la terre. Ce que tu veux en haut, fais-le en bas. Maintenant.","J'ai tous les outils, et je ne fais que des tours. Choisis-en un. Un seul. Et va jusqu'au bout."],
  lec:[["Tu pars avec tout ce qu'il faut déjà sur la table.","Tu pars avec du talent, mais éparpillé."],["Ce qui te travaille, c'est de passer de l'idée au geste.","Ce qui te travaille, c'est la tentation de faire semblant d'avancer."],["Cela mène à un acte : petit, concret, et de toi.","Cela mène à un choix : poser trois outils pour en garder un."]]}
};
/* ce que la deuxième carte change dans le monde de la première */
export const LIENS={
 "ermite>papesse":"Dans la neige, deux colonnes. Le silence de la montagne a quelque chose à te montrer.",
 "ermite>soleil":"Un visage se lève derrière le col. Pour la première fois, la neige a des ombres.",
 "ermite>mage":"Une table, en pleine montagne, comme si quelqu'un venait juste de partir.",
 "papesse>ermite":"Au milieu du temple, trois lanternes. Quelqu'un a attendu ici avant toi.",
 "papesse>soleil":"Le jour entre d'un coup dans le temple. L'eau n'a plus rien à cacher.",
 "papesse>mage":"Entre les colonnes, une table. Savoir ne suffit plus : il faut faire.",
 "soleil>ermite":"La lumière baisse. Dans ce jardin trop clair, trois lanternes attendent la nuit.",
 "soleil>papesse":"Un voile tombe au milieu du jardin. Tout n'était donc pas visible.",
 "soleil>mage":"Une table rouge, au soleil. Tout est prêt. Il ne manque que toi.",
 "mage>ermite":"Les roses se taisent. Trois lanternes : ici, il faudrait ne rien faire.",
 "mage>papesse":"Un voile, entre les roses. Le Magicien n'a pas tous les secrets.",
 "mage>soleil":"Un visage perce les feuilles. Plus moyen de tricher."
};
/* ce que la troisième carte répond à la deuxième, dans la lecture finale */
export const REPONSES={
 "ermite>papesse":"Tu attends, et ce que tu sais remonte.","ermite>soleil":"Au bout de l'attente, il fait jour.","ermite>mage":"Tu as assez réfléchi : agis.",
 "papesse>ermite":"Garde ton secret, mais avance avec.","papesse>soleil":"Ce que tu taisais peut se dire.","papesse>mage":"Tu sais. Maintenant, fais.",
 "soleil>ermite":"Tu as vu clair : prends le temps d'y penser.","soleil>papesse":"Tout voir n'oblige pas à tout dire.","soleil>mage":"C'est clair, donc c'est faisable.",
 "mage>ermite":"Tu as agi. Laisse reposer.","mage>papesse":"Fais le geste, et n'en parle pas encore.","mage>soleil":"Ce que tu fais finira par se voir."
};
