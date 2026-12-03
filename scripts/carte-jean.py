"""
Construit public/carte/index.html à partir du prototype de Jean (carte-3d.html).

Tout le rendu 3D de Jean est conservé tel quel. Seuls changent :
- Three.js est servi en local (public/carte/three.module.min.js) ;
- le défilement ne pilote plus la caméra : l'état vient de l'application (postMessage) ;
- numéros et fragments suivent l'ordre de jeu (Papin = 01) ;
- les lieux non découverts s'appellent « ? » ;
- la position GPS du joueur remplace la plume rouge ;
- pincer / molette pour zoomer, glisser pour tourner (comme chez Jean).

Usage : python3 scripts/carte-jean.py chemin/vers/carte-3d.html
"""
import sys
from pathlib import Path

src = Path(sys.argv[1]).read_text(encoding="utf8")
out = Path(__file__).resolve().parent.parent / "public" / "carte" / "index.html"


def remplace(ancien, nouveau, compte=1):
    global src
    n = src.count(ancien)
    if n != compte:
        raise SystemExit(f"motif trouvé {n} fois (attendu {compte}) : {ancien[:80]!r}")
    src = src.replace(ancien, nouveau)


# Three.js en local
remplace('"three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"', '"three": "./three.module.min.js"')

# Pas de défilement : la carte occupe l'écran, on peut pincer pour zoomer
remplace("html { scroll-snap-type: y proximity; }", "html, body { height: 100%; overflow: hidden; overscroll-behavior: none; }")
remplace("touch-action: pan-y; }", "touch-action: none; }")
# Un « ? » reste un « ? » : plus de point d'interrogation retourné
remplace(".repere.finale .pastille span { display: block; transform: rotate(180deg) translateY(3px); }",
         ".repere.finale .pastille span { display: block; }")
# Les noms sont toujours visibles (« ? » tant que le lieu n'est pas découvert)
remplace(".repere.atteint .nom { opacity: 1; }", ".repere .nom { opacity: 1; } .repere:not(.atteint) .nom { font-size: 22px; color: var(--rouge); }")

STYLE_JEU = """
/* ——— Mode jeu (web app) ——— */
.intro, .outro, #ancres { display: none !important; }
.fiche { bottom: var(--bas, 32px); }
.fiche .ouvrir { margin-top: 12px; width: 100%; height: 44px; border: 1.5px solid var(--encre); background: transparent;
  font: 600 14px "Barlow Condensed", sans-serif; letter-spacing: .14em; text-transform: uppercase; color: var(--encre); cursor: pointer; }
.fiche .ouvrir:active { background: rgba(27, 26, 23, .08); }
.fiche .fermer { position: absolute; right: 8px; top: 8px; width: 32px; height: 32px; border: 0; background: none; font: 22px "Instrument Serif", serif; cursor: pointer; z-index: 2; }
.fiche.inconnue .photo img { filter: grayscale(1) blur(7px) contrast(.8); }
.plume { transition: opacity .4s; }
.plume::after { content: ""; position: absolute; inset: -9px; border-radius: 50%; border: 1.2px solid var(--rouge); animation: pouls 2s ease-out infinite; }
@media (max-width: 700px) { .fiche { bottom: var(--bas, 14px); } }
"""
remplace("@media (prefers-reduced-motion: reduce) {\n  .repere.actif", STYLE_JEU + "@media (prefers-reduced-motion: reduce) {\n  .repere.actif")

# Textes : numéros, fragments et fiches dans l'ordre de jeu de l'application
a = src.index("const LIEUX = [")
b = src.index("];", a) + 2
src = src[:a] + """const LIEUX = [
  { id: "gare", num: 2, nom: "Gare de <em>Blois</em>", court: "Gare de Blois", oeuvre: "Leonardo da Vinci", artiste: "Robert Watts", mot: "QUE VOUS", photo: "lieu-01-gare.jpg",
    texte: "La porte de la ville, sur la ligne Paris-Bordeaux. Près de deux millions de voyageurs y passent chaque année sans lever les yeux." },
  { id: "magie", num: 3, nom: "Maison de la <em>Magie</em>", court: "Maison de la Magie", oeuvre: "Deck", artiste: "George Brecht", mot: "CROYEZ", photo: "lieu-02-maison-magie.jpg",
    texte: "Face au château, la maison de Robert-Houdin, né à Blois en 1805. Toutes les demi-heures, un dragon à six têtes sort par les fenêtres." },
  { id: "bd", num: 4, nom: "Maison de la <em>BD</em>", court: "Maison de la BD", oeuvre: "The Mills Brothers", artiste: "Al Hansen", mot: "VOIR", photo: "lieu-03-maison-bd.jpg",
    texte: "Sous la halle Louis-XII depuis 2015, les personnages vivent dans des cases et ne parlent qu'en bulles." },
  { id: "eveche", num: 5, nom: "Jardin de l'<em>Évêché</em>", court: "Jardin de l'Évêché", oeuvre: "Tableaux-pièges", artiste: "Daniel Spoerri", mot: "N'EXISTE", photo: "lieu-04-jardin-eveche.jpg",
    texte: "Derrière la cathédrale Saint-Louis, les terrasses des évêques et leur roseraie regardent la Loire." },
  { id: "papin", num: 1, nom: "Escalier <em>Denis-Papin</em>", court: "Escalier Denis-Papin", oeuvre: "Pythagoras", artiste: "Nam June Paik", mot: "CE", photo: "lieu-05-escalier-papin.jpg",
    texte: "Cent vingt marches taillées dans le coteau entre 1862 et 1865. La télé de Papin vous donne chaque énigme." },
  { id: "fondation", num: 6, nom: "Fondation du <em>doute</em>", court: "Fondation du doute", oeuvre: "Art is easy", artiste: "Giuseppe Chiari", mot: "PAS", photo: "lieu-06-fondation-doute.jpg",
    texte: "La maison de Ben et de Fluxus. Son Mur des mots aligne 300 plaques émaillées : ici, on apprend à douter." },
];""" + src[b:]

# À partir des repères, le pilotage par défilement est remplacé par l'état du jeu
a = src.index("const reperes = DONNEES.stops.map(")
b = src.index("</script>", a)
m0 = src.index("function dessinerMemoire(", a)
memoire = src[m0:src.index("\n}\n", m0) + 3]
src = src[:a] + memoire + r"""// ——— Mode jeu : l'application envoie l'état (lieux trouvés, cible, position GPS, vue) ———
const PAPIN = LIEUX.findIndex((l) => l.id === "papin");
const ORDRE_JEU = LIEUX.map((l, i) => i).sort((a, b) => LIEUX[a].num - LIEUX[b].num);
const ETAT = { trouves: [], cible: -1, moi: null, vue: "ensemble", focus: -1, bas: 0 };
let fiche = -1, zoom = 1;
const parent_ = window.parent !== window ? window.parent : null;
const envoyer = (m) => parent_ && parent_.postMessage({ source: "carte-houdin", ...m }, location.origin);

const reperes = DONNEES.stops.map(([x, y], i) => {
  const el = document.createElement("div");
  el.className = "repere";
  el.innerHTML = `<div class="pouls"></div><div class="pastille">${pad(LIEUX[i].num)}</div><div class="nom">?</div>`;
  el.addEventListener("click", (e) => { e.stopPropagation(); ouvrirFiche(fiche === i ? -1 : i); });
  etiquettes.append(el);
  return { el, x, y, nom: el.querySelector(".nom") };
});
const halos = DONNEES.stops.map(([x, y]) => ({ x, y, v: 0 }));

$("#fragments").innerHTML = ORDRE_JEU.map((i) => `<span data-i="${i}">${LIEUX[i].mot}</span>`).join("");
const fragments = [...document.querySelectorAll("#fragments span")];

function distancePapin(i) {
  const [ax, ay] = DONNEES.stops[PAPIN], [bx, by] = DONNEES.stops[i];
  return Math.round(Math.hypot(ax - bx, ay - by) * 1.3 / 10) * 10;
}
function remplirFiche(i) {
  const l = LIEUX[i];
  const connu = ETAT.trouves.includes(i);
  const ficheEl = $("#fiche");
  ficheEl.classList.toggle("inconnue", !connu);
  ficheEl.dataset.onglet = `LIEU N° ${pad(l.num)} · ${connu ? "RETROUVÉ" : i === ETAT.cible ? "À TROUVER" : "À DÉCOUVRIR"}`;
  $("#fiche-photo").src = `assets/${l.photo}`;
  $("#fiche-titre").innerHTML = connu ? l.nom : "Lieu <em>inconnu</em>";
  $("#fiche-oeuvre").textContent = connu ? `${l.oeuvre} · ${l.artiste}` : "Objet Fluxus : ?";
  $("#fiche-texte").textContent = connu ? l.texte : i === ETAT.cible ? "La télé de Papin vous a donné une énigme. Le cercle rouge qui bat sur le plan vous montre la zone." : "Ce lieu n'a pas encore retrouvé sa mémoire.";
  $("#fiche-tampon").textContent = connu ? "RETROUVÉ" : "?";
  $("#fiche-trajet").textContent = i === PAPIN ? "Point de départ" : `env. ${distancePapin(i)} m depuis Papin`;
  $("#fiche-fragment").textContent = connu ? `Fragment « ${l.mot} »` : "Fragment « ? »";
  let bouton = ficheEl.querySelector(".ouvrir");
  if (!bouton) {
    bouton = Object.assign(document.createElement("button"), { className: "ouvrir" });
    bouton.addEventListener("click", () => envoyer({ type: "ouvrir", id: LIEUX[fiche].id }));
    ficheEl.append(bouton);
    const fermer = Object.assign(document.createElement("button"), { className: "fermer", textContent: "×", ariaLabel: "Fermer" });
    fermer.addEventListener("click", () => ouvrirFiche(-1));
    ficheEl.append(fermer);
  }
  bouton.textContent = "Ouvrir la fiche";
  bouton.style.display = connu ? "" : "none";
}
function ouvrirFiche(i) {
  fiche = i;
  $("#fiche").classList.toggle("visible", i >= 0);
  if (i >= 0) { remplirFiche(i); ETAT.vue = "lieu"; ETAT.focus = i; }
  envoyer({ type: "fiche", ouverte: i >= 0 });
}
toile.addEventListener("click", () => fiche >= 0 && ouvrirFiche(-1));

addEventListener("message", (e) => {
  if (e.origin !== location.origin || !e.data || e.data.source !== "app-houdin") return;
  const ids = LIEUX.map((l) => l.id);
  const m = e.data;
  if (m.trouves) ETAT.trouves = m.trouves.map((id) => ids.indexOf(id)).filter((i) => i >= 0);
  if ("cible" in m) ETAT.cible = m.cible ? ids.indexOf(m.cible) : -1;
  if ("moi" in m) ETAT.moi = m.moi;
  if ("bas" in m) document.body.style.setProperty("--bas", `${m.bas}px`);
  if (m.vue) {
    ETAT.vue = m.vue;
    ETAT.focus = m.focus ? ids.indexOf(m.focus) : ETAT.cible;
    if (m.vue !== "lieu" && fiche >= 0) ouvrirFiche(-1);
  }
  if (fiche >= 0) remplirFiche(fiche);
});

// Rotation au glisser (comme chez Jean), pincer ou molette pour zoomer
let capOffset = 0;
const doigts = new Map();
let ecartPrec = 0;
toile.addEventListener("pointerdown", (e) => { doigts.set(e.pointerId, e.clientX + "," + e.clientY); toile.classList.add("saisi"); toile.setPointerCapture(e.pointerId); ecartPrec = 0; });
toile.addEventListener("pointermove", (e) => {
  if (!doigts.has(e.pointerId)) return;
  const [px] = doigts.get(e.pointerId).split(",").map(Number);
  doigts.set(e.pointerId, e.clientX + "," + e.clientY);
  if (doigts.size === 1) { capOffset += (e.clientX - px) * .005; return; }
  const [a, b] = [...doigts.values()].map((v) => v.split(",").map(Number));
  const ecart = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (ecartPrec) zoom = borne(zoom * ecartPrec / ecart, .35, 2.6);
  ecartPrec = ecart;
});
const relacher = (e) => { doigts.delete(e.pointerId); ecartPrec = 0; if (!doigts.size) toile.classList.remove("saisi"); };
toile.addEventListener("pointerup", relacher);
toile.addEventListener("pointercancel", relacher);
toile.addEventListener("wheel", (e) => { e.preventDefault(); zoom = borne(zoom * (e.deltaY > 0 ? 1.1 : .91), .35, 2.6); }, { passive: false });

// Caméra : cible au sol, distance, inclinaison, cap
const FOV = THREE.MathUtils.degToRad(32);
const vise = { x: W / 2, y: H / 2, d: 4200, incl: 1.35, cap: 0 };
let premiereImage = true, vuePrec = "";

function plan(x, y, d, incl, cap, decaler) {
  if (!decaler) return { x, y, d, incl, cap };
  const mobile = innerWidth <= 700;
  const mpp = 2 * d * Math.tan(FOV / 2) / innerHeight;
  if (mobile) {
    const recul = innerHeight * .2 * mpp / Math.sin(incl);
    return { x: x + Math.sin(cap) * recul, y: y + Math.cos(cap) * recul, d, incl, cap };
  }
  const glisse = 195 * mpp;
  return { x: x - Math.cos(cap) * glisse, y: y + Math.sin(cap) * glisse, d, incl, cap };
}

function image() {
  const mobile = innerWidth <= 700;
  const vue = ETAT.vue + ETAT.focus;
  if (vue !== vuePrec) { vuePrec = vue; zoom = 1; }
  const cap = -.2 + capOffset;
  const dProche = (mobile ? 520 : 340) * zoom;
  let cible;
  if (ETAT.vue === "moi" && ETAT.moi) cible = plan(ETAT.moi[0], ETAT.moi[1], dProche * 1.5, .9, cap, fiche >= 0);
  else if (ETAT.vue === "lieu" && ETAT.focus >= 0) cible = plan(...DONNEES.stops[ETAT.focus], dProche, .82, cap, true);
  else {
    // vue d'ensemble : les six lieux tiennent dans l'écran, sans être coupés
    const xs = DONNEES.stops.map((p) => p[0]), ys = DONNEES.stops.map((p) => p[1]);
    const marge = 280, t = 2 * Math.tan(FOV / 2);
    const dW = (Math.max(...xs) - Math.min(...xs) + marge) / (t * innerWidth / innerHeight);
    const dH = (Math.max(...ys) - Math.min(...ys) + marge) * Math.sin(1.0) / t / .62;
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    cible = { x: cx, y: cy + 40, d: Math.max(dW, dH, mobile ? 1600 : 1200) * zoom, incl: 1.0, cap };
  }

  const lissage = premiereImage || mouvementReduit ? 1 : .08;
  premiereImage = false;
  for (const k in vise) vise[k] += (cible[k] - vise[k]) * lissage;

  const [tx, tz] = versMonde(vise.x, vise.y);
  const ty = altitude(vise.x, vise.y);
  const horiz = Math.cos(vise.incl) * vise.d;
  camera.position.set(tx + Math.sin(vise.cap) * horiz, ty + Math.sin(vise.incl) * vise.d, tz + Math.cos(vise.cap) * horiz);
  camera.lookAt(tx, ty, tz);

  // l'encre revient autour des lieux retrouvés ; l'itinéraire de Jean reste en pointillé
  halos.forEach((h, i) => { h.v += ((ETAT.trouves.includes(i) ? 1 : 0) - h.v) * (mouvementReduit ? 1 : .06); });
  dessinerMemoire(0, ETAT.trouves.length >= LIEUX.length ? .6 : 0);
  const mpp = 2 * vise.d * Math.tan(FOV / 2) / innerHeight;
  ruban.uniforms.uProgres.value = 0;
  ruban.uniforms.uLargeur.value = 3.2 * mpp;

  rendu.render(scene, camera);

  reperes.forEach((r, i) => {
    placer(r.el, r.x, r.y);
    const connu = ETAT.trouves.includes(i);
    r.el.classList.toggle("atteint", connu);
    r.el.classList.toggle("actif", i === ETAT.cible);
    const nom = connu ? LIEUX[i].court : "?";
    if (r.nom.textContent !== nom) r.nom.textContent = nom;
  });
  const plume = $("#plume");
  if (ETAT.moi) placer(plume, ETAT.moi[0], ETAT.moi[1], 1);
  plume.style.opacity = ETAT.moi && ETAT.moi[0] > -300 && ETAT.moi[0] < W + 300 && ETAT.moi[1] > -300 && ETAT.moi[1] < H + 300 ? 1 : 0;
  placer($("#legende-loire"), 1315, 1093);
  $("#legende-loire").style.rotate = `${-50 + THREE.MathUtils.radToDeg(vise.cap)}deg`;

  fragments.forEach((f) => f.classList.toggle("trouve", ETAT.trouves.includes(Number(f.dataset.i))));
  $("#compte").textContent = pad(ETAT.trouves.length);
  const metres = [500, 200, 100, 50].find((m) => m / mpp < 140) || 50;
  $("#barre").style.width = `${metres / mpp}px`;
  $("#echelle-m").textContent = metres;
  $("#rose").style.transform = `rotate(${THREE.MathUtils.radToDeg(vise.cap)}deg)`;

  requestAnimationFrame(image);
}
requestAnimationFrame(image);
envoyer({ type: "prete" });
""" + src[b:]

remplace('<div class="astuce">glisser pour tourner</div>', '<div class="astuce">glisser pour tourner · pincer pour zoomer</div>')
remplace("<title>Plan de Blois 3D · L'Affaire Houdin</title>", "<title>Plan de Blois · L'Affaire Houdin</title>")

out.write_text(src, encoding="utf8")
print("écrit", out, len(src) // 1024, "Ko")
