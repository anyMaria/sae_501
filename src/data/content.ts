/**
 * TOUT LE CONTENU DE L'APP EST ICI.
 * Pour remplacer un Lorem ipsum, une question, un indice ou une œuvre,
 * il suffit de modifier ce fichier : aucun autre code à toucher.
 * Les textes marqués « provisoire » sont à valider avec l'équipe (Jean, Matis).
 */

export type PlaceId = 'papin' | 'gare' | 'magie' | 'bd' | 'eveche' | 'fondation'
export type TvColor = 'vert' | 'bleu' | 'rose' | 'jaune' | 'orange' | 'violet' | 'rouge'

export interface Enigme {
  /** posée par la télé de Papin (ou par le télégramme pour Papin) */
  question: string
  /** petit coup de pouce écrit à la main sous la question */
  aide: string
  /** réponse écrite, affichée une fois le lieu retrouvé */
  reponse: string
}

export interface Place {
  id: PlaceId
  /** numéro affiché partout (fiche n° 01 …) = ordre de jeu */
  num: number
  /** [début du titre, mot en italique] */
  titre: [string, string]
  court: string
  adresse: string
  motsCles: string[]
  histoire: string
  photo: string
  /** cadrage de la photo (object-position) */
  photoPos?: string
  /** note rose de la fiche : ce qu'il faut cadrer sur place */
  noteIndice: string
  oeuvre: { titre: string; artiste: string; image: string; video: string; description: string }
  /** fragment gagné quand l'œuvre est retrouvée (dans l'ordre de la phrase finale) */
  fragment: string
  tv: TvColor
  enigme: Enigme
  /** position sur le plan gravé de Jean (1 pixel = 1 mètre) */
  plan: [number, number]
}

/** Ordre de jeu : on commence et on revient toujours à Denis-Papin. */
export const ORDRE: PlaceId[] = ['papin', 'gare', 'magie', 'bd', 'eveche', 'fondation']

export const LIEUX: Record<PlaceId, Place> = {
  papin: {
    id: 'papin',
    num: 1,
    titre: ['Escalier ', 'Denis-Papin'],
    court: 'Escalier Denis-Papin',
    adresse: 'Rue Denis-Papin',
    motsCles: ['1862-1865', '120 marches', 'Denis Papin', 'vapeur', 'point de vue'],
    histoire:
      'Escalier monumental taillé dans le coteau entre 1862 et 1865, il relie la ville basse à la ville haute. En haut, la statue de Denis Papin, l’inventeur blésois de la machine à vapeur, regarde la Loire.',
    photo: 'img/lieux/papin.jpg',
    noteIndice: 'Placez-vous en bas des marches et cadrez la statue tout en haut.',
    oeuvre: {
      titre: 'Pythagoras',
      artiste: 'Nam June Paik',
      image: 'img/oeuvres/pythagoras.jpg',
      video: 'video/papin.mp4',
      description:
        'Un escalier de petits téléviseurs, encadré de néons rouges, bleus et verts qui dessinent des carrés : comme si le théorème de Pythagore devenait une sculpture qui clignote. Nam June Paik, pionnier de l’art vidéo, a fait de la télévision un matériau d’artiste. L’œuvre, datée de 1989, est présentée dans les collections de la Fondation du doute.',
    },
    fragment: 'CE',
    tv: 'vert',
    enigme: {
      question: 'Cent vingt marches, un savant de bronze au sommet, et la Loire derrière vous. Le télégramme vous donne rendez-vous ici.',
      aide: 'Relisez la dernière ligne du télégramme.',
      reponse: 'L’escalier Denis-Papin, construit de 1862 à 1865. La statue de l’inventeur de la machine à vapeur le domine depuis 1880.',
    },
    plan: [1081.9, 630.4],
  },
  gare: {
    id: 'gare',
    num: 2,
    titre: ['Gare de ', 'Blois'],
    court: 'Gare de Blois',
    adresse: '70 boulevard Daniel-Dupuis',
    motsCles: ['Paris-Bordeaux', 'voyageurs', 'quais', 'passerelle', 'arrivées'],
    histoire:
      'Sur la ligne Paris-Bordeaux, la gare de Blois-Chambord voit passer près de deux millions de voyageurs par an.',
    photo: 'img/lieux/gare.jpg',
    noteIndice: 'Mettez-vous face au bâtiment des voyageurs et cadrez la façade.',
    oeuvre: {
      titre: 'Leonardo da Vinci',
      artiste: 'Robert Watts',
      image: 'img/oeuvres/leonardo.jpg',
      video: 'video/gare.mp4',
      description:
        'Le nom du plus célèbre des peintres, écrit en néons de couleur comme l’enseigne d’un magasin. Robert Watts (1923-1988), membre de Fluxus, aimait détourner les objets du quotidien : ici, un génie de la Renaissance devient une simple lumière qui clignote.',
    },
    fragment: 'QUE VOUS',
    tv: 'bleu',
    enigme: {
      question: 'On m’arrive dessus, on me quitte sans un regard. Mes horloges ne mentent jamais et mes rails filent jusqu’à Paris. Où suis-je ?',
      aide: 'Descendez vers l’ouest et suivez les voies.',
      reponse: 'La gare de Blois-Chambord, sur la ligne Paris-Bordeaux. Près de deux millions de voyageurs y passent chaque année.',
    },
    plan: [334.6, 895.0],
  },
  magie: {
    id: 'magie',
    num: 3,
    titre: ['Maison de la ', 'Magie'],
    court: 'Maison de la Magie',
    adresse: '1 bis place du Château',
    motsCles: ['Robert-Houdin', '1805', 'illusion', 'dragon', 'automates'],
    histoire:
      'Face au château, la maison de Robert-Houdin, né à Blois en 1805, ouverte au public en 1998. Toutes les demi-heures, un dragon à six têtes sort de ses fenêtres.',
    photo: 'img/lieux/magie.jpg',
    photoPos: '50% 40%',
    noteIndice: 'Cadrez les fenêtres de la façade, côté place du Château.',
    oeuvre: {
      titre: 'Deck',
      artiste: 'George Brecht',
      image: 'img/oeuvres/deck.jpg',
      video: 'video/magie.mp4',
      description:
        'Une petite boîte, et dedans un jeu de 60 cartes : chacune montre une image différente d’un côté et la même image de cheveux de l’autre. Avec ce « Flux Game », George Brecht glisse l’art dans un objet qu’on prend en main et qu’on manipule, comme un tour de cartes.',
    },
    fragment: 'CROYEZ',
    tv: 'rose',
    enigme: {
      question: 'Face au roi, un illusionniste a gardé sa maison. Toutes les demi-heures, six têtes en sortent par les fenêtres. Allez les voir.',
      aide: 'Le château n’est pas loin.',
      reponse: 'La Maison de la Magie Robert-Houdin, ouverte en 1998 face au château. Son dragon à six têtes sort des fenêtres toutes les demi-heures.',
    },
    plan: [1068.2, 780.7],
  },
  bd: {
    id: 'bd',
    num: 4,
    titre: ['Maison de la ', 'BD'],
    court: 'Maison de la BD',
    adresse: '3 rue des Jacobins',
    motsCles: ['bd BOUM', 'cases', 'bulles', 'halle Louis-XII', '2015'],
    histoire:
      'Ouverte en 2015 sous la halle Louis-XII, la Maison de la BD est animée par bd BOUM, l’association du festival de bande dessinée de Blois.',
    photo: 'img/lieux/bd.jpg',
    noteIndice: 'Cadrez l’entrée, rue des Jacobins.',
    oeuvre: {
      titre: 'The Mills Brothers',
      artiste: 'Al Hansen',
      image: 'img/oeuvres/mills.jpg',
      video: 'video/bd.mp4',
      description:
        'Vingt-cinq silhouettes de femmes découpées dans du papier de couleur, rangées comme les cases d’une planche. Al Hansen (1927-1995), membre de Fluxus et élève de John Cage, a décliné toute sa vie la figure de la Vénus de Willendorf. Le titre fait un clin d’œil aux Mills Brothers, quatuor vocal américain.',
    },
    fragment: 'VOIR',
    tv: 'jaune',
    enigme: {
      question: 'Ici, on vit enfermé dans des cases et on parle dans des bulles. Une vieille halle royale les abrite depuis 2015.',
      aide: 'Cherchez du côté de la rue des Jacobins.',
      reponse: 'La Maison de la BD, sous la halle Louis-XII, 3 rue des Jacobins. Elle est animée par bd BOUM, l’association du festival de BD de Blois.',
    },
    plan: [1059.1, 985.8],
  },
  eveche: {
    id: 'eveche',
    num: 5,
    titre: ['Jardin de l’', 'Évêché'],
    court: 'Jardin de l’Évêché',
    adresse: 'Accès par la place de l’Hôtel-de-Ville',
    motsCles: ['terrasses', 'roseraie', 'cathédrale', 'XVIIIe siècle', 'Loire'],
    histoire:
      'Derrière la cathédrale Saint-Louis, les anciennes terrasses des évêques et leur roseraie dominent la Loire.',
    photo: 'img/lieux/eveche.jpg',
    noteIndice: 'Montez sur la terrasse et cadrez la balustrade face à la Loire.',
    oeuvre: {
      titre: 'Tableaux-pièges',
      artiste: 'Daniel Spoerri',
      image: 'img/oeuvres/pieges.jpg',
      video: 'video/eveche.mp4',
      description:
        'Les restes d’un vrai repas, assiettes, verres, couverts et miettes, collés sur la table, puis la table accrochée au mur. Depuis 1960, Daniel Spoerri (1930-2024) « piège » ainsi un instant éphémère pour en faire un tableau.',
    },
    fragment: 'N’EXISTE',
    tv: 'orange',
    enigme: {
      question: 'Derrière la cathédrale, les évêques avaient leur jardin. Montez là où les roses regardent la Loire.',
      aide: 'Passez par la place de l’Hôtel-de-Ville.',
      reponse: 'Le jardin de l’Évêché, aménagé en terrasses derrière la cathédrale Saint-Louis. Sa roseraie domine la Loire.',
    },
    plan: [1444.8, 470.4],
  },
  fondation: {
    id: 'fondation',
    num: 6,
    titre: ['Fondation du ', 'doute'],
    court: 'Fondation du doute',
    adresse: '14 rue de la Paix',
    motsCles: ['Ben', 'Fluxus', 'Mur des mots', '300 œuvres', 'le doute'],
    histoire:
      'Imaginée par l’artiste Ben, la Fondation du doute réunit plus de 300 œuvres liées au mouvement Fluxus. Sur sa façade, le Mur des mots aligne 300 plaques émaillées.',
    photo: 'img/lieux/fondation.jpg',
    noteIndice: 'Cadrez le Mur des mots, dans la cour.',
    oeuvre: {
      titre: 'Art is easy',
      artiste: 'Giuseppe Chiari',
      image: 'img/oeuvres/art-is-easy.jpg',
      video: 'video/fondation.mp4',
      description:
        'Trois mots en capitales dans un cadre, comme une pancarte de manifestation. Giuseppe Chiari (1926-2007), musicien florentin entré dans Fluxus en 1962, voulait sortir l’art des musées : pour lui, tout le monde peut en faire.',
    },
    fragment: 'PAS',
    tv: 'violet',
    enigme: {
      question: 'Trois cents plaques émaillées couvrent un mur de mots. Ici, on ne vous demande pas de croire : on vous apprend à douter.',
      aide: 'Rue de la Paix.',
      reponse: 'La Fondation du doute, 14 rue de la Paix, imaginée par l’artiste Ben. Son Mur des mots compte 300 plaques émaillées.',
    },
    plan: [749.5, 458.4],
  },
}

export const NB_LIEUX = ORDRE.length

/** Phrase finale = les fragments dans l'ordre de jeu. */
export const PHRASE_FINALE = 'Ce que vous croyez voir n’existe pas.'

export const CITATION_HOUDIN = '« Le magicien est un acteur qui joue le rôle d’un magicien. »'

export const TELEGRAMME = {
  origine: 'BLOIS',
  numero: '501',
  mots: '31',
  depose: '13 NOV. 1905 — 9 H 41',
  lignes: [
    'DOSSIER HOUDIN ROUVERT STOP',
    'LA DERNIÈRE ILLUSION N’A JAMAIS',
    'ÉTÉ PRÉSENTÉE STOP',
    'SIX FRAGMENTS DISPERSÉS DANS BLOIS STOP',
    'VOTRE CONCOURS EST REQUIS STOP',
    'RENDEZ-VOUS ESCALIER DENIS-PAPIN STOP',
  ],
  signature: 'Le Bureau des archives — Blois',
}

export const TUTO = [
  {
    titre: ['La télé de ', 'Papin'],
    texte: 'À l’escalier Denis-Papin, une télé s’allume. Elle vous donne un indice pour trouver le lieu suivant.',
  },
  {
    titre: ['Scanner le ', 'lieu'],
    texte: 'Sur place, cadrez le lieu avec l’appareil photo de votre téléphone : l’œuvre cachée se révèle.',
  },
  {
    titre: ['Le ', 'carnet'],
    texte: 'Chaque œuvre retrouvée vous donne un fragment. Six fragments forment la phrase finale.',
  },
]

export const FINAL = {
  etiquette: 'La Dernière Illusion',
  texte:
    'Robert-Houdin n’a rien caché dans Blois. Sa dernière illusion, c’est le doute : la preuve qu’on peut tout faire voir. Un siècle plus tard, Ben et Fluxus en ont fait un art.',
  /** À confirmer avec l'équipe (site de la Fondation). */
  urlFondation: 'https://fondationdudoute.fr',
}

/**
 * Calage GPS du plan de Jean (1 pixel = 1 mètre, nord en haut).
 * Calé sur les coordonnées publiées de la gare, de l'escalier, du jardin et de la Fondation
 * (écart de 10 à 40 m) : à vérifier sur place.
 */
export const GEO = { lon0: 1.319225, lat0: 47.593509, mParDegLon: 75023, mParDegLat: 111200 }
export const versPlan = (lat: number, lon: number): [number, number] => [
  (lon - GEO.lon0) * GEO.mParDegLon,
  (GEO.lat0 - lat) * GEO.mParDegLat,
]
