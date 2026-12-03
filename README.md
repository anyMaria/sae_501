# L'Affaire Houdin — web app

Web app mobile du parcours en réalité augmentée à Blois (SAE 501, Fondation du doute).
Interface en français (vouvoiement), esthétique « dossier d'archives » Belle Époque.

## Lancer le projet

```bash
npm install
npm run dev        # http://localhost:5173 (aussi accessible depuis un téléphone sur le même Wi-Fi)
npm run build      # version de production dans dist/
```

Sur ordinateur, l'app s'affiche dans un cadre de téléphone (390 × 844). La webcam remplace la caméra arrière ;
sans webcam, la photo du lieu est utilisée.

## Parcours (6 lieux)

Denis-Papin (départ et point central) → Gare → Maison de la Magie → Maison de la BD → Jardin de l'Évêché → Fondation du doute.

1. Chargement, télégramme, ouverture du dossier (les trois écrans reprennent la maquette Figma au pixel près, `src/styles/figma.css`), tutoriel.
2. **Papin** : fiche du lieu → scan → animation de l'œuvre (*Pythagoras*) → œuvre retrouvée + fragment → **la télé**.
3. **La télé** (à chaque retour à Papin) : zoom dans l'écran, l'image du lieu suivant passe très vite, puis une question s'écrit.
4. On suit le plan, on arrive sur place → fiche → scan (« reconnu » après ~4 s) → encre → animation → fragment → retour à Papin.
5. Après le sixième lieu : la phrase finale à la Fondation du doute.

Numérotation = ordre de jeu : Papin 01, Gare 02, Magie 03, BD 04, Évêché 05, Fondation 06.

Onglets : **Plan** (la carte 3D de Jean en plein écran, noms « ? » tant que le lieu n'est pas trouvé, position GPS en rouge),
**Archives** (registre, tampons, fragments → décryptage), **Énigmes** (l'énigme de chaque lieu, puis sa réponse une fois le lieu trouvé).

La transition d'encre ne joue qu'à l'entrée dans le dossier et à chaque œuvre découverte ; ailleurs, simple fondu.

## Modifier le contenu

Tout est dans `src/data/content.ts` : lieux, énigmes (question, coup de pouce, réponse), notes d'indice, mots-clés,
textes historiques, fragments, texte du télégramme, tutoriel, calage GPS.

## Carte 3D de Jean

`public/carte/index.html` est généré depuis le prototype de Jean (`carte-3d.html`) par `scripts/carte-jean.py` :
tout son rendu est conservé, seuls changent le pilotage (l'app envoie l'état du jeu au lieu du défilement), la numérotation,
les noms « ? » et la position GPS. Pour régénérer : `python3 scripts/carte-jean.py chemin/vers/carte-3d.html`.

## Animations de l'équipe (MP4)

Déposer les fichiers dans `public/video/` (noms dans `public/video/LISEZMOI.txt`). Sans fichier, une animation provisoire est jouée.

## Mode démonstration

Ajouter `?demo` à l'adresse (ou appuyer sur la touche **D** sur ordinateur) : un panneau permet de sauter à n'importe quel écran
ou état de progression, et de tout réinitialiser. La progression est enregistrée dans le navigateur (`localStorage`).

## Mise en ligne

Le workflow `.github/workflows/deploy.yml` publie `dist/` sur GitHub Pages à chaque push sur `main` (et sur la branche de travail `claude/project-thread-ne2n1a`)
(réglage à faire une fois : *Settings → Pages → Source : GitHub Actions*). La caméra et la géolocalisation exigent HTTPS, ce que Pages fournit.

## Technique

Vite + React + TypeScript, GSAP pour les animations, shader WebGL pour la transition « encre qui sèche »
(`src/components/Encre.tsx`, repli en simple fondu si WebGL manque ou si « réduire les animations » est activé).
Polices installées via `@fontsource` (fonctionne hors ligne). La carte de Jean (Three.js, OpenStreetMap, IGN) est à 1 pixel = 1 mètre ;
le calage GPS (`GEO` dans `content.ts`) est fait sur quatre lieux, à vérifier sur place.

## Vercel

Importer le dépôt sur vercel.com/new : Vite est détecté tout seul, aucun réglage à changer.
