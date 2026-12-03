import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGame } from '../state/game'
import { useEncre } from '../components/Encre'
import { Bouton, BoutonRond, Fragment, Icone, NoteIndice, Photo, Tampon } from '../components/Papier'
import { Tele, COULEURS_TELE } from '../components/Tele'
import { LIEUX, NB_LIEUX, ORDRE, type Place } from '../data/content'
import { base, pad, reduireMouvement, useMachine, vibrer } from '../lib/utils'

/* ————————————————————————————— Fiche du lieu ————————————————————————————— */
export function Fiche() {
  const { lieu, go, saved } = useGame()
  const retrouve = saved.found.includes(lieu.id)
  return (
    <section className="ecran fiche">
      <header className="fiche-haut pad">
        <BoutonRond icone="retour" label="Retour" onClick={() => go(retrouve ? 'archives' : 'plan')} />
        <p className="label" style={{ color: 'var(--bleu)' }}>Fiche n° {pad(lieu.num)} / {pad(NB_LIEUX)}</p>
      </header>
      <div className="defile pad fiche-corps">
        <Photo src={lieu.photo} pos={lieu.photoPos} graine={lieu.num * 3} angle={-1.4} ratio="1.28 / 1" trombone alt={lieu.court}>
          <Tampon forme="rond" haut="BLOIS · ARCHIVES ·" centre={retrouve ? 'RETROUVÉ' : 'À DÉCOUVRIR'} bas={`N° ${pad(lieu.num)}`} angle={-12} taille={96} frappe className="fiche-tampon" style={{ right: -6, bottom: -26 }} />
        </Photo>
        <h1 className="titre-l grave fiche-titre">{lieu.titre[0]}<em>{lieu.titre[1]}</em></h1>
        <p className="donnee fiche-adresse">{lieu.adresse.toUpperCase()}</p>
        <ul className="mots">
          {lieu.motsCles.map((m) => <li key={m} className="label">{m}</li>)}
        </ul>
        {retrouve ? (
          <section className="fiche-bloc-oeuvre">
            <p className="label">L’œuvre retrouvée ici</p>
            <div className="fiche-bloc-oeuvre-haut">
              <img src={base(lieu.oeuvre.image)} alt={lieu.oeuvre.titre} />
              <div><h2 className="titre-m"><em>{lieu.oeuvre.titre}</em></h2><p className="donnee">{lieu.oeuvre.artiste}</p></div>
            </div>
            <p>{lieu.oeuvre.description}</p>
          </section>
        ) : (
          <section className="fiche-bloc-oeuvre cachee">
            <p className="label">L’œuvre cachée ici</p>
            <p className="fiche-oeuvre-q">?</p>
            <p className="donnee">Scannez le lieu pour la révéler.</p>
          </section>
        )}
        <hr className="filet" />
        <p className="fiche-histoire">{lieu.histoire}</p>
        <NoteIndice>{lieu.noteIndice}</NoteIndice>
      </div>
      <div className="bas pad">
        {retrouve
          ? <Bouton variante="encre" icone="rejouer" onClick={() => go('reveal', lieu.id)}>Revoir l’animation</Bouton>
          : <Bouton variante="encre" icone="scan" onClick={() => go('scan', lieu.id)}>Scanner le lieu</Bouton>}
      </div>
    </section>
  )
}

/* ————————————————————————————— Caméra ————————————————————————————— */
type EtatCamera = 'attente' | 'ok' | 'refusee' | 'indisponible'
function useCamera(actif: boolean) {
  const video = useRef<HTMLVideoElement>(null)
  const flux = useRef<MediaStream | null>(null)
  const [etat, setEtat] = useState<EtatCamera>('attente')
  const demander = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) { setEtat('indisponible'); return }
    setEtat('attente')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      flux.current = s
      if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => {}) }
      setEtat('ok')
    } catch (e) {
      const nom = (e as DOMException).name
      setEtat(nom === 'NotAllowedError' || nom === 'SecurityError' ? 'refusee' : 'indisponible')
    }
  }, [])
  useEffect(() => {
    if (!actif) return
    demander()
    return () => { flux.current?.getTracks().forEach((t) => t.stop()); flux.current = null }
  }, [actif, demander])
  return { video, etat, demander, setEtat }
}

/* ————————————————————————————— Scan du lieu ————————————————————————————— */
export function Scan() {
  const { lieu, go } = useGame()
  const encre = useEncre()
  const [sansCamera, setSansCamera] = useState(false)
  const cam = useCamera(!sansCamera)
  const [reconnu, setReconnu] = useState(false)
  const lance = useRef(false)

  const reconnaitre = useCallback(() => {
    if (lance.current) return
    lance.current = true
    setReconnu(true)
    vibrer([30, 40, 30])
    setTimeout(() => encre.jouer(() => go('reveal', lieu.id)), 850)
  }, [encre, go, lieu.id])

  // Faux AR : le lieu est « reconnu » après quelques secondes de cadrage
  useEffect(() => {
    if (cam.etat === 'refusee' || cam.etat === 'attente') return
    const t = setTimeout(reconnaitre, 4200)
    return () => clearTimeout(t)
  }, [cam.etat, reconnaitre])

  useEffect(() => () => { lance.current = false }, [])

  if (cam.etat === 'refusee' && !sansCamera) {
    return (
      <section className="ecran camera-refusee">
        <header className="fiche-haut pad"><BoutonRond icone="retour" label="Retour" onClick={() => go('fiche', lieu.id)} /></header>
        <div className="avis pad">
          <div className="avis-fiche">
            <p className="label" style={{ color: 'var(--bleu)' }}>Avis — accès à l’appareil photo</p>
            <svg className="avis-dessin" viewBox="0 0 120 80" aria-hidden>
              <g fill="none" stroke="#23211d" strokeWidth="1.3" strokeLinejoin="round">
                <rect x="16" y="26" width="52" height="34" rx="2" /><path d="M68 34 90 24v44L68 56" /><path d="M16 40 6 36M16 50 6 54" />
                <circle cx="42" cy="43" r="9" /><circle cx="42" cy="43" r="4" /><path d="M24 26v-6h14v6" />
                {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${70 + k * 3.3} ${34 - k * 1.6}v${24 + k * 3.2}`} strokeWidth=".8" />)}
              </g>
            </svg>
            <h1 className="titre-l grave">L’enquête a besoin de <em>vos yeux</em>.</h1>
            <p>Pour révéler les œuvres, l’appareil photo de votre téléphone est nécessaire. Rien n’est enregistré.</p>
            <p className="donnee">Sans caméra, le mode démo affiche la photo du lieu à la place.</p>
          </div>
        </div>
        <div className="bas pad avis-boutons">
          <Bouton variante="encre" icone="appareil" onClick={cam.demander}>Autoriser la caméra</Bouton>
          <Bouton variante="contour" onClick={() => setSansCamera(true)}>Continuer sans caméra</Bouton>
        </div>
      </section>
    )
  }

  const photoSeule = sansCamera || cam.etat === 'indisponible'
  return (
    <section className="ecran scan sans-anim" onClick={cam.etat !== 'attente' ? reconnaitre : undefined}>
      {photoSeule
        ? <img className="scan-fond" src={base(lieu.photo)} alt="" style={{ objectPosition: lieu.photoPos }} />
        : <video ref={cam.video} className="scan-fond" playsInline muted autoPlay />}
      <div className="scan-voile" />
      <header className="scan-haut">
        <BoutonRond icone="fermer" sombre label="Fermer" onClick={() => go('fiche', lieu.id)} />
        <p className="etiquette-papier label">Lieu n° {pad(lieu.num)} — {lieu.court}</p>
        <span style={{ width: 44 }} />
      </header>
      <div className={`viseur ${reconnu ? 'reconnu' : ''}`}>
        <i /><i /><i /><i />
        <span className="viseur-croix" />
        {!reconnu && <span className="viseur-ligne" />}
        <span className="label viseur-n">N° {pad(lieu.num)}</span>
        <span className="label viseur-scan">Scan</span>
      </div>
      <div className="ticket">
        <p className={`label ticket-statut ${reconnu ? 'ok' : ''}`}><b />{reconnu ? 'Lieu reconnu' : 'Recherche en cours'}</p>
        <h2 className="titre-m">{reconnu ? <>Ne bougez <em>plus</em></> : <><em>Cadrez</em> le lieu</>}</h2>
        <p className="donnee">
          {photoSeule && cam.etat !== 'attente'
            ? 'Mode démo : pas de caméra, la photo du lieu la remplace. Touchez l’écran pour continuer.'
            : 'Tenez le téléphone droit, à hauteur des yeux, face au lieu.'}
        </p>
      </div>
    </section>
  )
}

/* ————————————————————————————— Révélation de l'œuvre ————————————————————————————— */
function useVideoDispo(url: string) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let vivant = true
    setOk(false)
    fetch(base(url), { method: 'HEAD' })
      .then((r) => { if (vivant && r.ok && (r.headers.get('content-type') ?? '').startsWith('video')) setOk(true) })
      .catch(() => {})
    return () => { vivant = false }
  }, [url])
  return ok
}

export function Revelation() {
  const { lieu, go, saved } = useGame()
  const dejaTrouve = saved.found.includes(lieu.id)
  const dispo = useVideoDispo(lieu.oeuvre.video)
  const video = useRef<HTMLVideoElement>(null)
  const oeuvre = useRef<HTMLDivElement>(null)
  const [duree, setDuree] = useState(9)
  const [t, setT] = useState(0)
  const [fini, setFini] = useState(false)
  const [essai, setEssai] = useState(0)

  // Animation provisoire : la chronologie remplace la vidéo tant qu'elle n'existe pas
  useEffect(() => {
    if (dispo) return
    setFini(false); setT(0)
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(duree, (now - t0) / 1000)
      setT(k)
      if (k >= duree) { setFini(true); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dispo, duree, essai])

  useEffect(() => {
    if (!oeuvre.current || reduireMouvement()) return
    gsap.fromTo(oeuvre.current, { scale: 0.78, opacity: 0, rotate: -3 }, { scale: 1, opacity: 1, rotate: 0, duration: 0.9, ease: 'back.out(1.5)', delay: 0.2 })
  }, [essai])

  const rejouer = () => {
    setEssai((n) => n + 1)
    if (video.current) { video.current.currentTime = 0; video.current.play().catch(() => {}) }
  }
  const couleur = COULEURS_TELE[lieu.tv]
  const suite = () => (dejaTrouve ? go('archives') : go('found', lieu.id))
  return (
    <section className="ecran reveal sans-anim" style={{ ['--tv' as string]: couleur }}>
      <img className="scan-fond sepia-fond" src={base(lieu.photo)} alt="" style={{ objectPosition: lieu.photoPos }} />
      <div className="scan-voile fort" />
      <header className="scan-haut">
        <BoutonRond icone="retour" sombre label="Retour" onClick={() => go(dejaTrouve ? 'fiche' : 'scan', lieu.id)} />
        <span style={{ width: 44 }} />
        <BoutonRond icone="plein" sombre label="Plein écran" onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})} />
      </header>
      <div className="oeuvre-zone" ref={oeuvre} key={essai}>
        {dispo ? (
          <video
            ref={video} className="oeuvre-video" src={base(lieu.oeuvre.video)} playsInline autoPlay muted
            onLoadedMetadata={(e) => setDuree(e.currentTarget.duration || 9)}
            onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
            onEnded={() => setFini(true)}
          />
        ) : (
          <div className={`oeuvre-placeholder ${lieu.id}`}>
            <img src={base(lieu.oeuvre.image)} alt={`${lieu.oeuvre.titre}, ${lieu.oeuvre.artiste}`} />
            <span className="oeuvre-scan" />
            <p className="manuscrit annot">calque : animation à intégrer</p>
            {lieu.id === 'papin' && <PapinTeles />}
          </div>
        )}
      </div>
      <article className="cartel">
        <p className="label">{lieu.oeuvre.artiste}</p>
        <h2 className="titre-l">{lieu.oeuvre.titre}</h2>
        <p className="donnee">Collection Fondation du doute — escale n° {pad(lieu.num)}</p>
        <div className="reponse-enigme">
          <p className="label">Énigme n° {pad(lieu.num)} · la réponse</p>
          <p className="reponse-texte">{lieu.enigme.reponse}</p>
          <button className="lien-rejouer label" onClick={rejouer}><Icone nom="rejouer" taille={16} /> Revoir</button>
        </div>
        <Bouton variante="encre" disabled={!fini && t < 3} onClick={suite}>{dejaTrouve ? 'Fermer' : 'Classer la pièce au dossier'}</Bouton>
      </article>
    </section>
  )
}

/** Pythagoras : une composition de petites télés qui s'allument une à une (provisoire). */
function PapinTeles() {
  const couleurs = ['vert', 'bleu', 'rose', 'jaune', 'orange', 'violet'] as const
  return (
    <div className="papin-teles" aria-hidden>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.35}s`, ['--c' as string]: COULEURS_TELE[couleurs[i % couleurs.length]] }} />
      ))}
    </div>
  )
}

/* ————————————————————————————— Œuvre retrouvée ————————————————————————————— */
export function Trouve() {
  const { lieu, go, trouverLieu, trouves, saved, termine } = useGame()
  useEffect(() => { trouverLieu(lieu.id) }, [lieu.id, trouverLieu])
  const date = saved.dates[lieu.id] ?? ''
  const rang = Math.max(1, ORDRE.indexOf(lieu.id) + 1)
  const dernier = lieu.id === 'fondation'
  return (
    <section className="ecran trouve">
      <div className="defile pad trouve-corps">
        <p className="label" style={{ color: 'var(--bleu)' }}>Pièce n° {pad(lieu.num)} classée</p>
        <p className="titre-i trouve-phrase">Le fragment <em>{lieu.fragment}</em> rejoint votre carnet.</p>
        <article className="fiche-oeuvre">
          <p className="label coin">Fiche d’œuvre</p>
          <p className="label coin droit">{pad(rang)}/{pad(NB_LIEUX)}</p>
          <h1 className="titre-l grave">{lieu.oeuvre.titre}</h1>
          <div className="fiche-visuel"><img src={base(lieu.oeuvre.image)} alt={lieu.oeuvre.titre} /></div>
          <dl className="tableau">
            <div><dt className="label">Artiste</dt><dd>{lieu.oeuvre.artiste}</dd></div>
            <div><dt className="label">Lieu</dt><dd>{lieu.court}</dd></div>
            <div><dt className="label">Fonds</dt><dd>Fondation du doute</dd></div>
            <div><dt className="label">Retrouvée le</dt><dd>{date}</dd></div>
          </dl>
          <p className="fiche-oeuvre-texte">{lieu.oeuvre.description}</p>
          <svg className="signature-dessin" viewBox="0 0 140 40" aria-hidden><path d="M4 28c10-22 14-24 12-6-2 14 8 6 14-6 2 8 10 8 18-2-4 10 4 12 14 2l-2 8c10-8 16-10 22-8 8 4 18-8 30-10" fill="none" stroke="#23211d" strokeWidth="1.4" strokeLinecap="round" /></svg>
          <Tampon forme="rond" haut="BLOIS · ARCHIVES ·" centre="RETROUVÉE" bas={date} angle={9} taille={98} frappe delai={0.5} className="trouve-tampon" style={{ right: -10, bottom: -22 }} />
        </article>
        <Fragment mot={lieu.fragment} num={rang} angle={3} tombe className="trouve-fragment" />
      </div>
      <div className="bas pad trouve-boutons">
        {dernier || termine
          ? <Bouton variante="cire" onClick={() => go('final')}>Découvrir la phrase</Bouton>
          : <Bouton variante="encre" icone={lieu.id === 'papin' ? 'fleche' : 'lieu'} onClick={() => go(lieu.id === 'papin' ? 'tv' : 'plan')}>
              {lieu.id === 'papin' ? 'Voir la télé' : 'Retourner à Denis-Papin'}
            </Bouton>}
        <Bouton variante="contour" onClick={() => go('archives')}>Voir mes archives</Bouton>
        <span className="sr-only">{trouves} lieux retrouvés</span>
      </div>
    </section>
  )
}

/* ————————————————————————————— La télé de Papin : l'indice ————————————————————————————— */
type EtapeTele = 'allume' | 'zoom' | 'image' | 'question' | 'fige'

export function TeleIndice() {
  const { cible, trouves, go, voirTele } = useGame()
  const [etape, setEtape] = useState<EtapeTele>('allume')
  const tele = useRef<HTMLDivElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const prochain: Place = cible ?? LIEUX.fondation
  const couleur = COULEURS_TELE[prochain.tv]
  const { texte, fini } = useMachine(prochain.enigme.question, etape === 'question' || etape === 'fige', 38)

  const entrer = () => {
    if (etape !== 'allume') return
    vibrer(14)
    if (reduireMouvement() || !tele.current) { setEtape('image'); return }
    setEtape('zoom')
    gsap.to(tele.current, { scale: 5.2, x: -32, y: 10, duration: 0.95, ease: 'power3.in', onComplete: () => setEtape('image') })
  }

  // l'image du lieu suivant passe très vite, puis la question apparaît
  useEffect(() => {
    if (etape !== 'image') return
    vibrer([10, 30, 10])
    const f = flash.current
    if (f && !reduireMouvement()) {
      gsap.fromTo(f, { opacity: 0, x: -14, skewX: 8 }, { opacity: 1, x: 0, skewX: 0, duration: 0.14, ease: 'power4.out' })
      gsap.to(f, { x: 8, duration: 0.05, repeat: 5, yoyo: true, delay: 0.15, ease: 'none' })
    }
    const t = setTimeout(() => setEtape('question'), reduireMouvement() ? 500 : 950)
    return () => clearTimeout(t)
  }, [etape])
  useEffect(() => {
    if (etape === 'question' && fini) { const t = setTimeout(() => setEtape('fige'), 500); return () => clearTimeout(t) }
  }, [etape, fini])

  const surEcran = etape === 'image' || etape === 'question' || etape === 'fige'
  return (
    <section className="ecran tele-ecran sans-anim" style={{ ['--tv' as string]: couleur }}>
      {!surEcran && (
        <>
          <img className="scan-fond sepia-fond" src={base(LIEUX.papin.photo)} alt="" />
          <div className="scan-voile fort" />
          <header className="scan-haut">
            <BoutonRond icone="fermer" sombre label="Fermer" onClick={() => go('plan')} />
          </header>
          <p className="manuscrit annot-tele" style={{ opacity: etape === 'allume' ? 1 : 0 }}>un téléviseur s’allume</p>
          <div className="tele-centre" ref={tele} onClick={entrer} role="button" tabIndex={0} aria-label="Entrer dans l’image" onKeyDown={(e) => e.key === 'Enter' && entrer()}>
            <Tele couleur={prochain.tv} taille={330} />
          </div>
          <article className="cartel simple" style={{ opacity: etape === 'allume' ? 1 : 0 }}>
            <p className="label tele-lab"><b />Transmission</p>
            <h2 className="titre-m"><em>Approchez-vous</em> de l’écran</h2>
            <p className="donnee">Touchez l’écran pour entrer dans l’image : Denis Papin vous guidera vers la suite.</p>
          </article>
        </>
      )}
      {surEcran && (
        <>
          {etape === 'image' && (
            <div className="tv-image" ref={flash}>
              <img src={base(prochain.photo)} alt="" className="vif" style={{ objectPosition: prochain.photoPos }} />
            </div>
          )}
          <div className="tv-teinte" />
          <div className="tv-lignes" />
          <div className="tv-roulis" />
          <div className="tv-coins" />
          <header className="tv-haut">
            <span className="tv-pause">{etape === 'fige' ? '|| PAUSE' : '▶ LECTURE'}</span>
            <span className="tv-canal">CH {pad(trouves + 1)}</span>
          </header>
          {etape !== 'image' && (
            <div className="tv-indice">
              <p className="tv-titre">ÉNIGME N° {pad(prochain.num)}</p>
              <p className="tv-question">{texte}{!fini && <span className="curseur" />}</p>
              {fini && <p className="tv-aide manuscrit">{prochain.enigme.aide}</p>}
            </div>
          )}
          {etape === 'fige' && (
            <article className="cartel simple escale">
              <p className="label" style={{ color: 'var(--bleu)' }}>Prochaine escale</p>
              <h2 className="titre-l">Lieu à <em>identifier</em></h2>
              <p className="donnee">L’énigme est rangée dans l’onglet Énigmes.</p>
              <Bouton variante="encre" icone="fleche" onClick={() => { voirTele(); go('plan') }}>Prendre la route</Bouton>
            </article>
          )}
        </>
      )}
    </section>
  )
}
