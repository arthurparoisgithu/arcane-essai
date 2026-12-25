# Le chemin des arcanes · La Brume et ses six lieux

Fiche technique pour construire en parallèle, avec des sous-agents.
Base : dépôt `arthurparoisgithu/arcane-essai`, branche `essai`, dossier `chemin-des-arcanes/` (état du 24 décembre 2026, commit `d91f14b`).

## 0. Pour lancer

1. Ouvrir un terminal dans le dossier du dépôt `arcane-essai`, puis lancer Claude Code. Pas besoin du mode administrateur.
2. Vérifier que Higgsfield est connecté.
3. Récupérer la dernière version de la branche `essai` (`git pull`).
4. Coller ce message :

> Lis `chemin-des-arcanes/fiche/FICHE-BRUME.md` en entier, puis `moteur/ombres.js` et `niveaux/marais.js`, qui servent de modèle. L'étape 1 est faite et j'ai validé le combat. Lance l'étape 2 : un sous-agent par lieu, en parallèle, chacun dans son worktree, en respectant la propriété des fichiers. Ne dépasse pas les budgets de crédits de la section 9.

**État au 25 décembre 2026 :** l'étape 1 est construite et Arthur a validé le combat (`chemin-des-arcanes/?niveau=marais`). L'étape 2 part en vagues de trois lieux, chacun sur sa branche `brume/<id>` : d'abord Brume, Éleusis et Ishtar, puis Babylone, Égypte et Prague, puis le château.

**Règle d'or :** un sous-agent ne modifie que ses fichiers. S'il lui manque quelque chose dans le moteur, il le demande au chef d'orchestre. Il ne le bricole pas.

## 1. L'idée en une page

Après avoir récolté la flamme, la coupe, la dague et le scarabée, le joueur entre dans **le monde des idées** : une nappe de brouillard immense, d'où émergent des bâtiments colossaux. Chaque bâtiment est un niveau, tiré d'une vraie tradition ésotérique. Le ciel dessine ce que le brouillard cache.

**Le secret de la carte.** Les cinq lieux sont posés aux cinq pointes d'un pentagramme, avec les éléments à la place que leur donne la Golden Dawn. Le château est au centre. Le joueur ne le découvre qu'à la fin, quand la brume se lève.

| Pointe | Angle depuis le nord | Élément | Lieu | Pouvoir au centre du niveau |
|---|---|---|---|---|
| Haut | 0° | Esprit | La descente d'Ishtar | Aucun : on les perd tous |
| Haut droite | 72° | Eau | Éleusis | La coupe |
| Bas droite | 144° | Feu | La nuit égyptienne | La flamme |
| Bas gauche | 216° | Terre | Prague | Le scarabée |
| Haut gauche | 288° | Air | Babylone | La dague |
| Centre | | Les cinq réunis | Le château du gouffre | Tous |

**Ordre de jeu :** les cinq lieux dans l'ordre que l'on veut. Le château s'ouvre quand les cinq sont finis.

**La règle qui tient tout :** on n'extermine personne. Les ombres sont des êtres perdus. On les attire, on les arrête, on les libère.

## 2. La direction artistique

Référence obligatoire : `da-reference.jpg`, captures des quatre niveaux existants. Un nouveau niveau posé à côté doit avoir l'air du même jeu.

### Ce qui fait le style, et qu'on ne touche pas
- **Rendu en basse définition** : 270 lignes sur ordinateur, 240 sur téléphone, agrandi sans lissage. Tramage 4 × 4, 11 niveaux par couleur, vignette, léger grain. Tout est dans `PP` : ne pas le recopier, ne pas le modifier.
- **Lumière en paliers** (`BANDS`) : tout matériau éclairé passe par `worldMat` ou `lamUV2`.
- **Le noir est une couleur.** Entre un tiers et la moitié de l'image reste presque noire. La lumière vient de sources visibles : flamme, torche, fenêtre, astre.
- **Une seule couleur dominante par lieu**, plus un accent rare.
- **De grandes formes simples.** L'effet vient de l'échelle et de la silhouette, pas des petits détails.
- **Les mains dessinées** actuelles : mêmes fichiers, même taille.
- **Personnages en 2D** dans le monde 3D, dessinés plus nets que le décor.

### Ce qu'il faut corriger
Les quatre niveaux existants sont presque tous orange et rouge. Les six nouveaux doivent s'en écarter franchement, sinon ils se confondront.

| Lieu | Dominante | Accent rare | Ciel |
|---|---|---|---|
| La Brume | Gris cendre `#76706a` | Or pâle des tracés | Constellations en traits d'or |
| Ishtar | Gris poussière `#4a4744` | Bleu lapis `#1f3f8f` | Aucun : un plafond de terre |
| Éleusis | Bleu nuit `#141c2a` | Orange des torches, puis or du blé | Étoiles, épi de Déméter |
| Nuit égyptienne | Noir et or `#c8902c` | Turquoise `#2f8f86` | Voûte étoilée peinte |
| Prague | Vert bronze `#3c4a3a`, neige sale | Ambre des fenêtres `#e8a040` | Nuages bas, lune voilée |
| Babylone | Brique `#8a5a3c`, nuit bleu-vert | Rouge cuivré de l'éclipse | Vrai ciel étoilé, net |
| Château | Rouge sang en haut, or chaud en bas | La couleur de l'autre monde | Ciel rouge, et son reflet |

### Interdits
- Pas de violet dominant ni de néon.
- Pas d'image générée collée telle quelle sur un mur.
- Pas de texte ni de faux signes dans les textures. Un symbole est **vrai et sourcé**, ou il est absent.
- Pas de personnage à l'air « IA » : visage lisse, armure générique, détails sans logique. Modèles à suivre : Rider-Waite, gravure ancienne, relief antique.
- Aucun nom, visage ou décor pris à une œuvre protégée.

## 3. Les textures

### Format
- 96 × 96 pixels, raccord parfait sur les quatre bords, 28 à 40 couleurs, PNG. C'est le format des textures existantes `wall`, `stone` et `floor`.
- Pas de lumière peinte dedans : ni ombre portée, ni reflet. L'éclairage vient du moteur.
- Affichage au plus proche voisin, répétition entre 2,5 et 5 mètres.

### Fabrication
1. Générer la matière en 1024 × 1024 avec Higgsfield, vue de face, éclairage plat, sans objet ni texte.
2. Rendre les bords raccords, réduire à 96 × 96, limiter la palette avec les couleurs du lieu.
3. Contrôler sur une planche répétée 4 × 4 : aucun motif ne doit sauter aux yeux.
4. Regarder la texture **dans le jeu**, à la flamme. C'est là qu'on juge, pas sur le PNG.

L'étape 1 du chantier crée `outils/matiere.py`, qui fait les points 2 et 3 d'un coup.

### Les signes ésotériques
Ils se dessinent **en code** (`pxCanvas`), jamais à l'image générée, parce qu'une image générée invente des signes faux. On les pose en frises, en incrustations ou en gravures au sol, à hauteur de regard, là où la flamme les révèle.

## 4. Le socle technique (étape 1)

### Ce qui existe déjà
- Un niveau est un objet `DREAMS.xxx` avec `title, bg, dens, fog, spawn, floorY, danger, build(D), tick(D,t,dt)`, et en option `clamp, gy, col, ints, sky, tap, shotHit, onDie, hand, noPortal, once, intro`.
- `enterDream` et `hopDream` font les transitions.
- `TRACE` permet de dessiner un signe à la dague. `fireball`, `blast`, `FX` et `SMK` font les effets.

### Ce que l'étape 1 a ajouté
- **Un niveau par fichier.** `niveaux/<id>.js` exporte `default K => ({ title, bg, dens, fog, spawn, torche, build(D) {…} })`. Il se charge seulement quand on y entre. `torche` règle la force de la flamme (1 = normal). Modèle à copier : `niveaux/marais.js`.
- **Déclarer un lieu :** une ligne dans `NIVEAUX`, dans `index.html`. C'est le chef d'orchestre qui l'ajoute. Le lieu apparaît alors dans « Passages » et s'ouvre avec `?niveau=<id>`.
- **La trousse `K`** contient tout ce qu'un niveau a le droit d'utiliser. Si une fonction manque, on demande au chef d'orchestre de l'y ajouter. Un niveau ne lit jamais `index.html`.
- **Les ombres :** `K.ombres(D, options)`, dans `moteur/ombres.js`. Tous les réglages et les états sont en tête du fichier. `options.dessin` remplace la silhouette par celle du lieu, `options.reg` change les réglages.
- **Fin d'un lieu :** `K.page({k, t, html, atteste:[…], invente:[…]})`, puis `K.finir(id, résultat)`, qui note le lieu et ramène à la Brume.
- **Sauvegarde à part :** `arcanes-brume-v1`, dans `K.brume`, écrite par `K.sauve()`. La partie du chemin n'est jamais touchée.
- **Bruit :** `options.surBruit(quoi, force)` prévient quand le joueur frappe ou lance. Prévu pour Éleusis.

- **Pouvoirs :** `K.pouvoirs({flame:false, sword:false…})` les coupe ou les rend. Ils reviennent tous à l'entrée du lieu suivant.
- **Image :** `K.gris(0 à 1)` retire la couleur. `D.scene.fog.density` règle la brume en direct. `D.allure` règle la vitesse de marche (1 = normal). `D.sky` : une seconde scène, dessinée nette, pour un vrai ciel.
- **Interface :** `K.interface({objectif:false, pouvoirs:false})`.
- **Son :** `K.musique(volume, secondes)` joue `niveaux/<id>.mp3` en boucle. `D.mix = {music, air, drone, bell}` règle les nappes communes. `K.volume(0, 2)` fait le silence. `K.son3d({x, y, z, ref, max})` donne un point dans l'espace où brancher un son.
- **Images du lieu :** `async prepare(D){ D.tx = await K.pack('<id>') }`, puis `build(D)` utilise `D.tx.nom`.
- **Entrée et sortie :** `entree(D)` après l'introduction, `quitte(D)` en partant. Un lieu est reconstruit à neuf à chaque visite. `K.vient` dit d'où l'on arrive.
- **Registre :** les sept lieux sont déjà déclarés. Un lieu s'ouvre avec `?niveau=<id>` dès que son fichier existe, et n'apparaît dans « Passages » qu'une fois ajouté à `LIVRES`, à la fusion.

### Les outils
- `python3 outils/empaquette.py <id>` : range `sources/<id>/final/*` dans `niveaux/<id>.pack.json`.
- `node outils/capture.js <id> [secondes] [dossier] [--tel]` : cinq vues, les mesures, les erreurs.
- `node outils/essai-marais.js [--tel] [--lent]` : un robot joue la salle d'essai du début à la fin. À copier pour chaque lieu.
- `node outils/essai-regles.js` : vérifie les règles des ombres une par une.
- `python3 outils/matiere.py source.png tex/nom.png --teinte "#4a4744"` : raccord, réduction, palette et planche de contrôle.

### Limites à respecter

| | Mesuré aujourd'hui | Limite par nouveau lieu |
|---|---|---|
| Appels de dessin | 168 à 357 | 300 |
| Triangles affichés | 3 000 à 359 000 | 150 000 |
| Lumières ponctuelles | | 6 actives |
| Poids d'un lieu | Le jeu entier pèse 15 Mo | 2,5 Mo, musique comprise |

**Attention à la page épinglée « Arcanes App » :** elle contient 508 fichiers, et la limite est de 511. Chaque lieu doit donc tenir en **trois fichiers** : `niveaux/<id>.js`, `niveaux/<id>.pack.json` (images) et `niveaux/<id>.mp3`. Il faudra aussi regrouper d'anciennes images avant la mise en ligne.

## 5. Les quatre pouvoirs et les ombres

| Pouvoir | Geste | Effet sur les ombres | D'où vient l'idée |
|---|---|---|---|
| **Flamme** | Appui : allumer ou éteindre. Maintien : boule de feu | Allumée, elle attire les ombres à 24 m et les tient à 3,9 m. Éteinte, elles ne voient plus à plus de 3 m. La boule de feu repousse un groupe et l'étourdit moins de 2 s, recharge 4 s | Inventé pour le jeu |
| **Dague** | Appui : trait. Maintien : cercle au sol | Le cercle, rayon 3,2 m, retient **deux ombres** pendant 6 s, recharge 11 s. Un trait au moment où elle va bondir l'étourdit 3 s, sinon il la repousse | Ulysse tient les morts à distance avec son épée, *Odyssée*, chant XI |
| **Scarabée** | Appui | Devant une ombre arrêtée ou étourdie : l'obole, qui la libère. Sinon : un leurre qui attire les autres 5 s, recharge 8 s | L'obole déposée avec les morts pour payer Charon |
| **Coupe** | Appui | Rend la vie et montre le visage des ombres pendant 8 s | Le kykéon d'Éleusis pour la vision |

**Enchaînement de base :** attirer, arrêter, libérer. Il y a trois façons d'arrêter (cercle, parade, boule de feu) et une seule de libérer (l'obole).

**Les ombres attaquent** par bonds : bras levés et yeux blancs pendant 0,8 s, puis un élan qui coûte 16 points de vie. Deux attaquent en même temps au maximum. Les autres tournent autour de la flamme.

**Une ombre libérée** retrouve un visage, s'incline et part en lumière. Jamais de sang. Si le joueur tombe, elle reste libérée.

**Le test qui compte :** si attirer, arrêter et libérer n'est pas amusant dans la salle grise, on change les règles avant de construire les décors.

## 6. La Brume, le monde central

**Identifiant :** `brume`

**Le lieu.** Un disque de 180 m de rayon, presque plat, sol de cendre humide. Bâtiments à 150 m du centre, hauts de 60 à 120 m. Il y a environ 175 m entre deux voisins, soit 38 secondes de marche.

**Le brouillard.** Densité de base 0,02 : on distingue à 40 m, plus rien à 100 m.
- Flamme allumée : le brouillard s'écarte autour de soi, mais les lueurs lointaines disparaissent.
- Flamme éteinte : on ne voit pas ses pieds, mais les lueurs des bâtiments percent.

**Le ciel est la carte.** Un tracé d'or au-dessus de chaque bâtiment, visible à travers la brume : l'étoile à huit branches (Ishtar), l'épi (Éleusis), la barque (Égypte), l'horloge (Prague), le croissant (Babylone). On lève la tête pour se diriger.

**Le solide du ciel.** Un dodécaèdre de lumière tourne lentement au centre. Platon l'associe au Tout. Chaque lieu fini allume deux faces, le château les deux dernières.

**Le son.** Chaque bâtiment a le sien, spatialisé : battement de cœur, chœur, rames, cloche, vent.

**Le chevalier.** Assis près de sa torche, au point d'arrivée, entre le feu et la terre. Point de retour. À chaque lieu fini, il ajoute une phrase à son histoire : il est allé jusqu'à la porte d'Éleusis et n'a pas osé entrer.

**Les scènes sur le chemin**, une toutes les 20 à 30 secondes au plus, chacune une seule fois :
1. Une procession de silhouettes traverse le joueur sans le voir.
2. On croit longer un mur : c'est une main de géant, et elle bouge.
3. On croise quelqu'un avec une flamme : c'est soi, quelques minutes plus tôt (trajet enregistré).
4. Une porte debout, seule. Elle ne mène nulle part, sauf après le quatrième lieu.
5. Le mot « ombre » flotte. On l'approche, il devient la silhouette du joueur et le suit.
6. Tous les sons s'arrêtent. Un pas, un seul, juste derrière.

**La fin.** Les cinq lieux finis, la brume se retire en une minute. On monte, on voit la figure, et le château se dessine au centre.

**Risque :** marcher dans du gris. Aucun trajet ne dure plus de 30 secondes sans qu'il se passe quelque chose.

## 7. Les six lieux

Chaque lieu dure 15 à 20 minutes, a **une règle qui n'existe nulle part ailleurs**, et finit par la page « attesté, inventé ».

### 7.1 Éleusis · l'Eau · `eleusis`
**En une phrase :** apprendre à se servir de ses pouvoirs, puis à s'en passer.
**La règle propre :** le silence. Courir, frapper ou lancer fait du bruit. Trop de bruit, et les torches de la procession s'éteignent.
**Carte associée :** la Mort (XIII).
**Matières :** dalle de marbre usée, terre de la voie, boue du marais, colonne cannelée, bronze de porte, toison, blé.
**Personnages :** initié voilé, moqueur masqué, hiérophante, ombre de la boue (deux états), Cerbère.

1. **La Voie sacrée.** 120 m derrière une file de torches. On apprend le silence.
2. **Le pont.** Des gens masqués insultent le joueur, et ils sont drôles. Répondre ou avancer la dague fait reculer de dix pas.
3. **Le marais.** Les ombres sortent de la boue. Premier vrai combat.
4. **Cerbère.** Trois têtes, une seule éveillée à la fois : l'une réagit à la lumière, l'autre au bruit, la dernière au mouvement.
5. **La coupe.** On boit, et les ombres libérées ont des visages.
6. **Le Télestérion.** Une forêt de 42 colonnes, noir total. On reprend tous les pouvoirs. Les ombres approchent. On gagne en ne faisant rien pendant vingt secondes.
7. **La lumière.** Un éclat, le silence, un épi de blé coupé.

**Attesté :** la marche depuis Athènes, les insultes rituelles au pont, le kykéon, le secret sous peine de mort, la recherche de Koré aux torches. L'épi montré en silence vient d'Hippolyte, un auteur chrétien hostile aux Mystères. Les non-initiés couchés dans la boue viennent de Platon, *Phédon* 69c.
**Inventé :** le combat, Cerbère à cet endroit, l'éclat final tel qu'on le montre.

### 7.2 La descente d'Ishtar · l'Esprit · `ishtar`
**En une phrase :** sept portes, et chacune te prend quelque chose.
**La règle propre :** on s'affaiblit au lieu de progresser.
**Carte associée :** l'Étoile (XVII).
**Matières :** brique crue, brique à glaçure lapis, poussière, argile craquelée, plume, bitume, verrou de bronze.
**Personnages :** le portier, morts vêtus de plumes, Ereshkigal, Namtar.

| Porte | Ce qu'Ishtar perd dans le poème | Ce que perd le joueur |
|---|---|---|
| 1 | La grande tiare | Le nom du lieu et l'objectif à l'écran |
| 2 | Les boucles d'oreilles | La musique |
| 3 | Le collier | Le scarabée |
| 4 | Les ornements de poitrine | La dague |
| 5 | La ceinture | La coupe |
| 6 | Les anneaux des mains et des pieds | La course |
| 7 | Le vêtement | La flamme, puis la couleur |

À chaque perte, le portier répond la même phrase : ce sont les règles de la maîtresse d'en bas. Les morts sont plus nombreux à chaque étage, et il faut chaque fois une ruse nouvelle avec ce qui reste. En bas, mains vides, on meurt devant Ereshkigal. Écran noir, dix secondes. Puis l'eau de vie, et la remontée : une porte après l'autre, tout revient, et on court.

**Attesté :** les sept portes, les objets retirés, les morts vêtus de plumes qui mangent de l'argile, la poussière sur le verrou, l'eau de vie.
**À ne pas affirmer :** le lien entre les sept portes et les sept planètes. C'est une lecture moderne.

### 7.3 Babylone · l'Air · `babylone`
**En une phrase :** la Lune s'éteint, on te couronne, et personne ne te dit que tu vas mourir.
**La règle propre :** aucun combat. On lit le ciel et les gens.
**Carte associée :** la Justice (XI dans le Rider-Waite).
**Matières :** brique cuite, glaçure bleue, tablette d'argile, bois de cèdre, natte, feuillage de jardin, plâtre peint.
**Personnages :** l'astrologue, le Fermier, la reine de remplacement, le scribe, un garde.
**Plan :** palais, jardin, salle des tablettes, ziggourat avec observatoire. Petite carte, très soignée.

Cinq nuits. Le jour, on juge trois affaires, et le palais change selon les verdicts. La nuit, on monte observer le ciel net du désert de l'éclipse, dont on réutilise le code. Quatre sorties :
- **Dague :** prouver que Jupiter brillait pendant l'éclipse. D'après les présages, le roi est alors sauf.
- **Scarabée :** falsifier la tablette.
- **Coupe :** gagner l'amitié du Fermier, qui est le vrai roi caché.
- **Flamme :** refuser de rendre le trône.

**Attesté :** le roi de substitution, jusqu'à cent jours, puis sa mise à mort. Le présage de Jupiter. Le jardinier Enlil-bani resté roi à Isin, d'après la tradition. Le vrai roi appelé « le Fermier » pendant le rituel.
**Précaution :** la mise à mort reste hors champ.

### 7.4 La nuit égyptienne · le Feu · `egypte`
**En une phrase :** douze heures sous la terre, et le Soleil, c'est ta flamme.
**La règle propre :** la barque avance toute seule. La flamme est sa seule lumière, et elle s'use.
**Carte associée :** le Jugement (XX).
**Matières :** granit noir, or battu, plafond étoilé peint, eau noire, lin, roseau, fresque.
**Personnages :** rameurs, Anubis, Thot, Apophis, Osiris, silhouettes des heures.

Quatre tableaux, à raison de trois heures chacun :
1. **Heures 1 à 3.** L'eau, les rives, les saluts. On apprend à entretenir la flamme.
2. **Heures 4 à 6.** Le désert de Sokar, le noir presque complet, puis la rencontre avec Osiris.
3. **Heures 7 à 9.** Apophis avale le fleuve. On ne le tue pas : on l'arrête au cercle, et on passe.
4. **Heures 10 à 12.** La pesée du cœur, puis l'aube. Le scarabée du joueur devient Khépri et pousse le soleil dehors.

La pesée tient compte de **toute la partie** : ombres libérées, mensonges à Babylone, torches éteintes à Éleusis. Elle ne punit pas, elle raconte.

**Attesté :** les douze heures de l'Amdouat, l'union avec Osiris à la sixième, Apophis à la septième, Khépri à la douzième. La pesée vient d'un autre texte, le *Livre des morts* : le dire.
**À éviter :** refaire le temple sous les dunes. Ici, on est sur l'eau, et tout est vu depuis la barque.

### 7.5 Prague · la Terre · `prague`
**En une phrase :** tu donnes des ordres à un géant d'argile, et il les prend au pied de la lettre.
**La règle propre :** on commande un allié au lieu d'agir soi-même.
**Carte associée :** la Tempérance (XIV).
**Matières :** pavé mouillé, crépi écaillé, tuile, laiton d'horloge, argile fraîche, verre d'alambic, neige sale.
**Personnages :** l'alchimiste de cour, la veuve du verrier, l'empereur Rodolphe, le veilleur, le golem.

Les ordres se composent avec deux jetons, un verbe et un objet : porter, garder, ouvrir, suivre, et pont, porte, feu, moi. Le golem obéit exactement. « Garder la porte » : il la garde aussi contre toi. « Porter l'eau » : il ne s'arrête plus.

1. La ruelle, et le premier ordre raté.
2. L'horloge astronomique, avec le golem comme contrepoids.
3. Le laboratoire : noir, blanc, rouge, trois états d'une même matière.
4. L'inondation causée par l'ordre du joueur.
5. Le dernier ordre : lui dire de s'arrêter, et comprendre ce que ça veut dire.

**Attesté :** la cour de Rodolphe II, ses alchimistes, l'horloge. La légende relie le golem au rabbin Loew, mais elle a été écrite bien après sa mort.
**Précautions :** le golem est un allié protecteur, jamais un monstre à abattre. Le judaïsme est une tradition vivante : pas de nom divin transformé en pouvoir, pas de caricature. Le rabbin Loew est cité, pas joué.

### 7.6 Le château du gouffre · le Centre · `chateau`
**En une phrase :** ce qui est en haut est comme ce qui est en bas.
**La règle propre :** deux châteaux, l'un sous l'autre à l'envers. Un geste dans l'un change l'autre.
**Carte associée :** le Monde (XXI).
**Matières :** pierre de château fort, ardoise, mousse, vitrail, bois brûlé, eau noire, la même pierre neuve et dorée pour le bas.
**Personnages :** le chevalier, le double du joueur, les figures libérées des cinq lieux.

On pousse la porte, et au lieu d'une cour, un puits colossal. En haut, la ruine, sous le ciel rouge. Au fond, l'eau, et dans le reflet, toutes les fenêtres allumées. On plonge, et on ressort dans l'autre, habité.

Cinq salles, une par élément. Chacune reprend la règle d'un lieu et la retourne : parler à Éleusis, tout reprendre chez Ishtar, se laisser juger à Babylone, éteindre la flamme sur la barque, obéir au golem.

**La fin.** Le double attend au milieu. On peut le combattre : il connaît chaque geste. Ou lui tendre les quatre objets. Le dodécaèdre descend, on entre dedans, et la Brume devient un jardin.

**Attesté :** la formule vient de la *Table d'émeraude*. Le château est entièrement inventé.

## 8. L'organisation des sous-agents

### Étape 1 · Le socle
Fait le 25 décembre. **Arrêt : Arthur joue et valide le combat.** C'est la seule pause obligatoire avant le grand lancement.

### Étape 2 · Tous les lieux en même temps

| Agent | Ses fichiers, et eux seuls |
|---|---|
| Brume | `niveaux/brume.*`, `sources/brume/` |
| Éleusis | `niveaux/eleusis.*`, `sources/eleusis/` |
| Ishtar | `niveaux/ishtar.*`, `sources/ishtar/` |
| Babylone | `niveaux/babylone.*`, `sources/babylone/` |
| Égypte | `niveaux/egypte.*`, `sources/egypte/` |
| Prague | `niveaux/prague.*`, `sources/prague/` |
| Château | `niveaux/chateau.*`, `sources/chateau/` |

Le chef d'orchestre garde `index.html`, `outils/`, `fiche/` et la fusion. Chaque agent travaille dans sa propre copie du dépôt (worktree) et livre une branche `brume/<id>`.

**Combien à la fois :** jusqu'à sept sur un PC avec carte graphique, trois dans un espace cloud à deux cœurs, parce que les captures 3D y saturent la machine. Sept agents consomment aussi l'abonnement beaucoup plus vite qu'un seul. Si la limite approche, commencer par Brume, Éleusis et Ishtar.

### Dans chaque lieu, le même ordre
1. **Gris.** Tout le niveau jouable du début à la fin, en blocs, avec la règle propre.
2. **Matières et lumière.** Textures, signes, brouillard, sources de lumière.
3. **Personnages et mises en scène.**
4. **Son.** Une musique, les ambiances, les silences.
5. **Contrôle** avec la liste ci-dessous, puis livraison.

### Étape 3 · Le regard neuf
Un agent qui n'a rien construit joue les sept branches, compare les captures à `da-reference.jpg` et note ce qui jure. Chaque agent corrige son lieu.

### Étape 4 · La fusion
Une branche à la fois, partie complète rejouée après chacune. Mise en ligne sur le site d'essai, puis sur la page épinglée.

### Consigne à donner à chaque agent
> Tu construis le lieu `<id>`. Lis la fiche : sections 2 à 5, puis ta section 7, et celle de la Brume pour l'entrée et la sortie. Tu ne modifies que tes fichiers. Commence par le niveau gris jouable et vérifie-le avant toute texture. Utilise les skills Higgsfield pour les images. Regarde toi-même chaque capture avant de dire que c'est fini. À la fin, donne : cinq captures, les mesures, les crédits dépensés, ce qui est attesté ou inventé, et ce que tu n'as pas pu vérifier.

### Un lieu est fini quand
- [ ] On le finit du début à la fin au clavier **et** avec les commandes tactiles.
- [ ] On ne peut rester coincé nulle part, et mourir ramène à moins d'une minute en arrière.
- [ ] La règle propre se comprend sans texte d'explication.
- [ ] Il se passe quelque chose toutes les 30 secondes au plus.
- [ ] Les limites de la section 4 sont respectées, sans erreur dans la console.
- [ ] Les captures tiennent à côté de la référence, avec une dominante différente.
- [ ] Chaque signe est vrai et sa source est notée.
- [ ] Les textes sont courts, en français, relus.
- [ ] La page « attesté, inventé » est écrite.

## 9. Les crédits Higgsfield

Solde vérifié le 25 décembre : **2 860 crédits**. Prix relevés le même jour :

| Élément | Prix unitaire | Prévu par lieu | Total |
|---|---|---|---|
| Matière (image 1K) | 0,5 | 16, essais compris | 8 |
| Personnage détouré | 1 | 12, essais compris | 12 |
| Image d'ambiance | 0,5 | 4 | 2 |
| Musique, 90 secondes | 13,1 | 1, plus un essai | 26 |
| Modèle 3D léger | 19,75 | 1, seulement si le code ne suffit pas | 20 |
| **Par lieu** | | | **environ 70** |

**Pour les sept : environ 480 crédits. Plafond ferme : 90 par lieu, 630 au total.** Un agent qui atteint son plafond s'arrête et demande. Les voix ne sont pas comprises.

Le jeu lui-même ne dépense aucun crédit quand on y joue.

## 10. Ce qui reste à décider par Arthur

1. **Le combat test** : amusant ou non, trop facile ou trop dur.
2. **Les voix :** les siennes, des voix générées, ou aucune. Par défaut : texte seul, avec l'emplacement des voix prévu.
3. **Les cartes associées** aux lieux : proposées ici, faciles à changer.

## Sources

- Éleusis : [Dickerson, Stockton University](https://stockton.edu/hellenic-studies/documents/chs-summaries/dickerson93.pdf) · [World History Encyclopedia](https://www.worldhistory.org/article/32/the-eleusinian-mysteries-the-rites-of-demeter/)
- Ishtar : [poème lu et traduit, SOAS](https://www.soas.ac.uk/baplar/recordings/itars-descent-to-the-netherworld-lines-1-125-read-by-martin-west.html) · [CDLI](https://cdli.ox.ac.uk/wiki/descent_ishtar_netherworld)
- Babylone : [The Metropolitan Museum of Art](https://www.metmuseum.org/articles/solar-eclipse-substitute-king) · [Substitute king ritual](https://en.wikipedia.org/wiki/Substitute_king_ritual)
- Égypte : [septième heure, Royal Collection Trust](https://www.rct.uk/collection/exhibitions/cairo-to-constantinople/the-queens-gallery-buckingham-palace/section-of-the-papyrus-belonging-to-nesmin-with-the-seventh-hour-of-the-amduat) · [Amduat](https://en.wikipedia.org/wiki/Amduat)
- Prague : [Musée juif de Berlin](https://www.jmberlin.de/en/node/4698) · [Musée juif de Prague](https://www.jewishmuseum.cz/novinka/the-golem-of-prague-the-legend-of-rabbi-loew-s-creation)

Cités de mémoire, à vérifier par l'agent du lieu avant d'écrire la page « attesté » : *Odyssée* XI, *Phédon* 69c, le témoignage d'Hippolyte, les 42 colonnes du Télestérion, l'attribution des éléments au pentagramme par la Golden Dawn, le dodécaèdre chez Platon.
