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

1. Chargement, télégramme, ouverture du dossier, mode d'emploi.
2. **Papin** : fiche du lieu → scan → animation de l'œuvre (*Pythagoras*) → œuvre retrouvée + fragment → **la télé**.
3. **La télé** (à chaque retour à Papin) : zoom dans l'écran, l'image du lieu suivant passe très vite, puis une question s'écrit.
4. On suit le plan, on arrive sur place → fiche → scan (« reconnu » après ~4 s) → encre → animation → fragment → retour à Papin.
5. Après le sixième lieu : la phrase finale à la Fondation du doute.

Onglets : **Plan** (plan gravé de Jean, noms et numéros masqués tant que le lieu n'est pas trouvé, point bleu de géolocalisation),
**Archives** (registre, tampons, fragments → décryptage), **Récit** (chapitres débloqués au fil de l'enquête).

## Modifier le contenu

Tout est dans `src/data/content.ts` : lieux, questions de la télé, notes d'indice, mots-clés, textes historiques, chapitres,
fragments, texte du télégramme, mode d'emploi. Les Lorem ipsum y sont marqués « provisoire ».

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
Polices installées via `@fontsource` (fonctionne hors ligne). Le plan (`public/img/plan.svg`) vient de la carte de Jean
(OpenStreetMap, IGN), 1 pixel = 1 mètre.
