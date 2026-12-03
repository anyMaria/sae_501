/**
 * TOUT LE CONTENU DE L'APP EST ICI.
 * Pour remplacer un Lorem ipsum, une question, un indice ou une œuvre,
 * il suffit de modifier ce fichier : aucun autre code à toucher.
 * Les textes marqués « provisoire » sont à valider avec l'équipe (Jean, Matis).
 */

export type PlaceId = 'papin' | 'gare' | 'magie' | 'bd' | 'eveche' | 'fondation'
export type TvColor = 'vert' | 'bleu' | 'rose' | 'jaune' | 'orange' | 'violet' | 'rouge'

export interface Place {
  id: PlaceId
  /** numéro affiché partout (fiche n° 05 / 06 …), comme dans la maquette Figma */
  num: number
  /** [début du titre, mot en italique] */
  titre: [string, string]
  court: string
  adresse: string // provisoire
  motsCles: string[] // provisoire
  histoire: string // provisoire
  photo: string
  /** cadrage de la photo (object-position) */
  photoPos?: string
  noteIndice: string // provisoire : note rose sur la fiche du lieu
  oeuvre: { titre: string; artiste: string; image: string; video: string }
  /** fragment gagné quand l'œuvre est retrouvée (dans l'ordre de la phrase finale) */
  fragment: string
  tv: TvColor
  /** Indice affiché par la télé de Papin pour aller jusqu'à CE lieu (provisoire, Lorem ipsum) */
  indice: { question: string; aide: string }
  /** position sur le plan gravé de Jean (1 pixel = 1 mètre) */
  plan: [number, number]
  /** chapitre du récit débloqué quand ce lieu est retrouvé (provisoire) */
  chapitre: { titre: string; texte: string }
}

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Texte historique à reprendre de l’étape 3 du dossier.'

/** Ordre de jeu : on commence et on revient toujours à Denis-Papin. */
export const ORDRE: PlaceId[] = ['papin', 'gare', 'magie', 'bd', 'eveche', 'fondation']

export const LIEUX: Record<PlaceId, Place> = {
  papin: {
    id: 'papin',
    num: 5,
    titre: ['Escalier ', 'Denis-Papin'],
    court: 'Escalier Denis-Papin',
    adresse: 'Rue Denis-Papin',
    motsCles: ['Denis Papin', 'vapeur', 'ascension', 'point de vue', 'Loire'],
    histoire: LOREM,
    photo: 'img/lieux/papin.jpg',
    noteIndice: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    oeuvre: {
      titre: 'Pythagoras',
      artiste: 'Nam June Paik',
      image: 'img/oeuvres/pythagoras.jpg',
      video: 'video/papin.mp4',
    },
    fragment: 'CE',
    tv: 'vert',
    indice: { question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit ?', aide: 'Lorem ipsum : sed do eiusmod tempor.' },
    plan: [1081.9, 630.4],
    chapitre: { titre: 'Les écrans de Papin', texte: 'LOREM IPSUM DOLOR SIT AMET, CONSECTETUR ADIPISCING ELIT. SED DO EIUSMOD TEMPOR INCIDIDUNT UT LABORE.' },
  },
  gare: {
    id: 'gare',
    num: 1,
    titre: ['Gare de ', 'Blois'],
    court: 'Gare de Blois',
    adresse: 'Adresse à compléter',
    motsCles: ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'],
    histoire: LOREM,
    photo: 'img/lieux/gare.jpg',
    noteIndice: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    oeuvre: {
      titre: 'Leonardo da Vinci',
      artiste: 'Robert Watts',
      image: 'img/oeuvres/leonardo.jpg',
      video: 'video/gare.mp4',
    },
    fragment: 'QUE VOUS',
    tv: 'bleu',
    indice: { question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit ?', aide: 'Lorem ipsum : sed do eiusmod tempor.' },
    plan: [334.6, 895.0],
    chapitre: { titre: 'Le néon de la gare', texte: 'LOREM IPSUM DOLOR SIT AMET, CONSECTETUR ADIPISCING ELIT. SED DO EIUSMOD TEMPOR INCIDIDUNT UT LABORE.' },
  },
  magie: {
    id: 'magie',
    num: 2,
    titre: ['Maison de la ', 'Magie'],
    court: 'Maison de la Magie',
    adresse: 'Adresse à compléter',
    motsCles: ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'],
    histoire: LOREM,
    photo: 'img/lieux/magie.jpg',
    photoPos: '50% 40%',
    noteIndice: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    oeuvre: {
      titre: 'Deck',
      artiste: 'George Brecht',
      image: 'img/oeuvres/deck.jpg',
      video: 'video/magie.mp4',
    },
    fragment: 'CROYEZ',
    tv: 'rose',
    indice: { question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit ?', aide: 'Lorem ipsum : sed do eiusmod tempor.' },
    plan: [1068.2, 780.7],
    chapitre: { titre: 'Le tour de cartes', texte: 'LOREM IPSUM DOLOR SIT AMET, CONSECTETUR ADIPISCING ELIT. SED DO EIUSMOD TEMPOR INCIDIDUNT UT LABORE.' },
  },
  bd: {
    id: 'bd',
    num: 3,
    titre: ['Maison de la ', 'BD'],
    court: 'Maison de la BD',
    adresse: 'Adresse à compléter',
    motsCles: ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'],
    histoire: LOREM,
    photo: 'img/lieux/bd.jpg',
    noteIndice: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    oeuvre: {
      titre: 'The Mills Brothers',
      artiste: 'Al Hansen',
      image: 'img/oeuvres/mills.jpg',
      video: 'video/bd.mp4',
    },
    fragment: 'VOIR',
    tv: 'jaune',
    indice: { question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit ?', aide: 'Lorem ipsum : sed do eiusmod tempor.' },
    plan: [1059.1, 985.8],
    chapitre: { titre: 'Les silhouettes de papier', texte: 'LOREM IPSUM DOLOR SIT AMET, CONSECTETUR ADIPISCING ELIT. SED DO EIUSMOD TEMPOR INCIDIDUNT UT LABORE.' },
  },
  eveche: {
    id: 'eveche',
    num: 4,
    titre: ['Jardin de l’', 'Évêché'],
    court: 'Jardin de l’Évêché',
    adresse: 'Adresse à compléter',
    motsCles: ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'],
    histoire: LOREM,
    photo: 'img/lieux/eveche.jpg',
    noteIndice: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    oeuvre: {
      titre: 'Tableaux-pièges',
      artiste: 'Daniel Spoerri',
      image: 'img/oeuvres/pieges.jpg',
      video: 'video/eveche.mp4',
    },
    fragment: 'N’EXISTE',
    tv: 'orange',
    indice: { question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit ?', aide: 'Lorem ipsum : sed do eiusmod tempor.' },
    plan: [1444.8, 470.4],
    chapitre: { titre: 'Le repas figé', texte: 'LOREM IPSUM DOLOR SIT AMET, CONSECTETUR ADIPISCING ELIT. SED DO EIUSMOD TEMPOR INCIDIDUNT UT LABORE.' },
  },
  fondation: {
    id: 'fondation',
    num: 6,
    titre: ['Fondation du ', 'doute'],
    court: 'Fondation du doute',
    adresse: 'Rue Franciade',
    motsCles: ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'],
    histoire: LOREM,
    photo: 'img/lieux/fondation.jpg',
    noteIndice: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    oeuvre: {
      titre: 'Art is easy',
      artiste: 'Giuseppe Chiari',
      image: 'img/oeuvres/art-is-easy.jpg',
      video: 'video/fondation.mp4',
    },
    fragment: 'PAS',
    tv: 'violet',
    indice: { question: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit ?', aide: 'Lorem ipsum : sed do eiusmod tempor.' },
    plan: [749.5, 458.4],
    chapitre: { titre: 'La Dernière Illusion', texte: 'LOREM IPSUM DOLOR SIT AMET, CONSECTETUR ADIPISCING ELIT. SED DO EIUSMOD TEMPOR INCIDIDUNT UT LABORE.' },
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
  depose: '13 NOV. 1905 – 9 H 41',
  lignes: [
    'DOSSIER HOUDIN ROUVERT STOP',
    'LA DERNIÈRE ILLUSION N’A JAMAIS ÉTÉ PRÉSENTÉE STOP',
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
 * Calage GPS du plan gravé (approximatif, à régler sur place).
 * Le plan fait 1802 × 1447 mètres ; (lat, lon) du centre du plan.
 */
export const GEO = { centreLat: 47.5865, centreLon: 1.3345, largeur: 1802, hauteur: 1447 }

export const CHAPITRE_1 = { titre: 'Le télégramme' }
