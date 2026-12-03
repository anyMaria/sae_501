import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PEvent } from 'react'
import { useGame } from '../state/game'
import { Bouton, EnTete, Etiquette, Fragment, Icone, Onglets, Provisoire, Ruban, Tampon, type Onglet } from '../components/Papier'
import { CHAPITRE_1, CITATION_HOUDIN, GEO, LIEUX, NB_LIEUX, ORDRE, TELEGRAMME, type Place } from '../data/content'
import { base, pad } from '../lib/utils'

function useOnglets() {
  const { go } = useGame()
  return (o: Onglet) => go(o)
}

/* ————————————————————————————— PLAN ————————————————————————————— */
const W = GEO.largeur, H = GEO.hauteur
const versPlan = (lat: number, lon: number): [number, number] => [
  W / 2 + (lon - GEO.centreLon) * Math.cos((GEO.centreLat * Math.PI) / 180) * 111320,
  H / 2 - (lat - GEO.centreLat) * 110574,
]
let geoDemandee = false

interface Vue { x: number; y: number; k: number }

export function Plan() {
  const { saved, trouves, destination, go, termine } = useGame()
  const choisir = useOnglets()
  const fenetre = useRef<HTMLDivElement>(null)
  const [vue, setVue] = useState<Vue>({ x: 0, y: 0, k: 0.4 })
  const [taille, setTaille] = useState({ w: 342, h: 360 })
  const [moi, setMoi] = useState<[number, number] | null>(null)
  const [choix, setChoix] = useState<Place | null>(null)
  const pointeurs = useRef(new Map<number, { x: number; y: number }>())
  const dernier = useRef<{ d?: number; cx?: number; cy?: number }>({})
  const depart = useMemo<Place>(() => {
    const trouvesIds = saved.found
    if (!trouvesIds.length) return LIEUX.papin
    return saved.phase === 'return' ? LIEUX[trouvesIds[trouvesIds.length - 1]] : LIEUX.papin
  }, [saved])

  const centrer = useCallback((w = taille.w, h = taille.h) => {
    const cibles: [number, number][] = []
    if (destination) cibles.push(destination.plan)
    if (destination && destination.id !== depart.id) cibles.push(depart.plan)
    if (!cibles.length) cibles.push(LIEUX.papin.plan)
    const xs = cibles.map((c) => c[0]), ys = cibles.map((c) => c[1])
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2
    const etendue = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * (w / h)) * 1.5 + 360
    const k = Math.min(1.2, Math.max(0.3, w / etendue))
    setVue({ k, x: w / 2 - cx * k, y: (h - 190) / 2 - cy * k })
  }, [destination, depart, taille.w, taille.h])

  useEffect(() => {
    const el = fenetre.current
    if (!el) return
    const mesurer = () => {
      const r = el.getBoundingClientRect()
      setTaille({ w: r.width, h: r.height })
    }
    mesurer()
    const ro = new ResizeObserver(mesurer)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => { centrer() }, [centrer])

  // Localisation : demandée une seule fois, le point bleu guide pendant la marche
  useEffect(() => {
    if (!navigator.geolocation || geoDemandee) return
    geoDemandee = true
    const id = navigator.geolocation.watchPosition(
      (p) => setMoi(versPlan(p.coords.latitude, p.coords.longitude)),
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    )
    return () => { navigator.geolocation.clearWatch(id); geoDemandee = false }
  }, [])
  const moiVisible = moi && moi[0] > -200 && moi[0] < W + 200 && moi[1] > -200 && moi[1] < H + 200

  /* Pan + pincement + molette */
  const zoomer = (facteur: number, cx: number, cy: number) =>
    setVue((v) => {
      const k = Math.min(2, Math.max(0.25, v.k * facteur))
      const f = k / v.k
      return { k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f }
    })
  const bas = (e: PEvent) => { fenetre.current?.setPointerCapture(e.pointerId); pointeurs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); dernier.current = {} }
  const bouge = (e: PEvent) => {
    const p = pointeurs.current
    if (!p.has(e.pointerId)) return
    const avant = p.get(e.pointerId)!
    p.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const r = fenetre.current!.getBoundingClientRect()
    if (p.size === 1) {
      setVue((v) => ({ ...v, x: v.x + e.clientX - avant.x, y: v.y + e.clientY - avant.y }))
    } else if (p.size === 2) {
      const [a, b] = [...p.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const cx = (a.x + b.x) / 2 - r.left, cy = (a.y + b.y) / 2 - r.top
      if (dernier.current.d) zoomer(d / dernier.current.d, cx, cy)
      dernier.current = { d }
    }
  }
  const haut = (e: PEvent) => { pointeurs.current.delete(e.pointerId); dernier.current = {} }

  const place = (x: number, y: number) => ({ left: x * vue.k + vue.x, top: y * vue.k + vue.y })
  const dest = destination
  const o = depart.plan
  const metres = dest && dest.id !== depart.id ? Math.hypot(dest.plan[0] - o[0], dest.plan[1] - o[1]) : 0
  const depuisMoi = dest && moiVisible ? Math.hypot(dest.plan[0] - moi![0], dest.plan[1] - moi![1]) : null
  const m = Math.round(depuisMoi ?? metres * 1.25)
  const minutes = Math.max(1, Math.round(m / 80))
  const retour = saved.phase === 'return'
  const premier = trouves === 0
  const titreDest = !dest ? '' : retour || premier ? dest.court : null

  const arriver = () => {
    if (!dest) return
    if (retour) go('tv')
    else go('fiche', dest.id)
  }

  return (
    <section className="ecran plan">
      <Onglets actif="plan" onChoisir={choisir} />
      <EnTete debut="Le " italique="parcours" trouves={trouves} />
      <div className="carte pad">
        <div className="carte-fenetre" ref={fenetre} onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut}
          onWheel={(e) => { const r = fenetre.current!.getBoundingClientRect(); zoomer(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - r.left, e.clientY - r.top) }}>
          <div className="carte-monde" style={{ width: W, height: H, transform: `translate(${vue.x}px, ${vue.y}px) scale(${vue.k})` }}>
            <img src={base('img/plan.svg')} alt="" draggable={false} />
          </div>
          <svg className="carte-calque" width={taille.w} height={taille.h} aria-hidden>
            {dest && metres > 0 && (
              <>
                <line x1={o[0] * vue.k + vue.x} y1={o[1] * vue.k + vue.y} x2={dest.plan[0] * vue.k + vue.x} y2={dest.plan[1] * vue.k + vue.y} className="guide" />
              </>
            )}
          </svg>
          <span className="carte-legende label">Plan de Blois · levé pour le dossier n° 501</span>
          {saved.found.map((id) => {
            const l = LIEUX[id]
            const actif = dest?.id === id
            return (
              <button key={id} className={`repere atteint ${actif ? 'actif' : ''}`} style={place(l.plan[0], l.plan[1])} onClick={(e) => { e.stopPropagation(); setChoix(l) }} aria-label={l.court}>
                <i className="pouls" /><b className="pastille">{pad(l.num)}</b><span className="nom">{l.court}</span>
              </button>
            )
          })}
          {dest && !saved.found.includes(dest.id) && (
            <div className="repere actif inconnu" style={place(dest.plan[0], dest.plan[1])}>
              <i className="pouls" /><b className="pastille"><span>?</span></b>
            </div>
          )}
          {moiVisible && <span className="moi" style={place(moi![0], moi![1])} aria-label="Votre position" />}
          <button className="carte-recentrer" onClick={(e) => { e.stopPropagation(); centrer() }} aria-label="Recentrer la carte"><Icone nom="boussole" /></button>
        </div>
        {!termine && dest && !choix && (
          <Etiquette className="carte-etiquette">
            <p className="label">{retour ? 'Retour à l’escale' : 'Prochaine escale'}</p>
            <h2 className="titre-l">{titreDest ?? <>Lieu à <em>identifier</em></>}</h2>
            <div className="etiquette-table">
              <div><span className="label">Départ</span><b>{depart.id === 'papin' ? 'Papin' : depart.court.replace('Maison de la ', '')}</b></div>
              <div><span className="label">Parcours</span><b>{m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} m`}</b></div>
              <div><span className="label">Durée</span><b>{minutes} min</b></div>
            </div>
            <Bouton variante="encre" onClick={arriver}>{premier ? 'Voir le lieu' : retour ? 'Je suis à Papin' : 'Je suis sur place'}</Bouton>
          </Etiquette>
        )}
        {termine && !choix && (
          <Etiquette className="carte-etiquette">
            <p className="label">Dossier complet</p>
            <h2 className="titre-l">Six lieux <em>retrouvés</em></h2>
            <Bouton variante="encre" onClick={() => go('final')}>Lire la phrase finale</Bouton>
          </Etiquette>
        )}
        {choix && (
          <div className="carte-fiche">
            <button className="carte-fiche-fermer" onClick={() => setChoix(null)} aria-label="Fermer"><Icone nom="fermer" taille={18} /></button>
            <p className="label" style={{ color: 'var(--bleu)' }}>Lieu n° {pad(choix.num)}</p>
            <h2 className="titre-m">{choix.titre[0]}<em>{choix.titre[1]}</em></h2>
            <p className="donnee">Objet Fluxus trouvé : <b>{choix.oeuvre.titre}</b>, {choix.oeuvre.artiste}</p>
            <p className="donnee">Fragment « {choix.fragment} »</p>
            <Bouton variante="contour" onClick={() => go('fiche', choix.id)}>Ouvrir la fiche</Bouton>
          </div>
        )}
      </div>
    </section>
  )
}

/* ————————————————————————————— ARCHIVES ————————————————————————————— */
const ANGLES = [-6, 5, -3, 7, -8, 4]
export function Archives() {
  const { saved, trouves, go } = useGame()
  const choisir = useOnglets()
  const lignes = useMemo(() => Object.values(LIEUX).sort((a, b) => a.num - b.num), [])
  return (
    <section className="ecran archives">
      <Onglets actif="archives" onChoisir={choisir} />
      <EnTete debut="Mes " italique="archives" trouves={trouves} />
      <div className="defile pad archives-corps">
        <article className="registre">
          <p className="manuscrit registre-titre">Parcours Blois</p>
          <div className="registre-tete label"><span>N°</span><span>Œuvre / Lieu</span><span>Retrouvée</span></div>
          {lignes.map((l, i) => {
            const ok = saved.found.includes(l.id)
            return (
              <button key={l.id} className={`registre-ligne ${ok ? 'ok' : ''}`} disabled={!ok} onClick={() => go('fiche', l.id)}>
                <span className="donnee num">{pad(l.num)}</span>
                <span className="registre-oeuvre">
                  <b>{ok ? l.oeuvre.titre : l.id === 'fondation' ? '?' : '—'}</b>
                  <small className="donnee">{ok ? l.court : 'Lieu à découvrir'}</small>
                </span>
                <span className="registre-date" style={{ transform: `rotate(${ANGLES[i % 6]}deg)` }}>{saved.dates[l.id] ?? ''}</span>
              </button>
            )
          })}
        </article>
        <section className="rangee">
          <p className="label">Tampons</p>
          <div className="tampons">
            {ORDRE.map((id, i) => saved.found.includes(id)
              ? <div key={id} className="tampon-case"><Tampon forme="rond" haut="BLOIS" centre={pad(LIEUX[id].num)} bas={saved.dates[id]} angle={ANGLES[i]} taille={62} frappe={false} style={{ position: 'relative' }} /></div>
              : <div key={id} className="tampon-case vide" />)}
          </div>
        </section>
        <section className="rangee">
          <div className="rangee-titre"><p className="label">Fragments</p><button className="lien-rouge label" onClick={() => go('decrypt')}>Voir le décryptage →</button></div>
          <div className="fragments-liste">
            {ORDRE.map((id, i) => saved.found.includes(id)
              ? <Fragment key={id} mot={LIEUX[id].fragment} num={LIEUX[id].num} angle={ANGLES[(i + 2) % 6] / 2} />
              : <Fragment key={id} inconnu num={LIEUX[id].num} angle={ANGLES[(i + 3) % 6] / 3} />)}
          </div>
        </section>
      </div>
    </section>
  )
}

/* ————————————————————————————— DÉCRYPTAGE ————————————————————————————— */
export function Decryptage() {
  const { saved, go } = useGame()
  const manque = NB_LIEUX - saved.found.length
  const pos = [[22, 20], [200, 6], [110, 118], [14, 218], [190, 196], [104, 316]] as const
  const centres = pos.map(([x, y]) => [x + 42, y + 30])
  const ficelle = centres.map(([x, y], i) => {
    if (i === 0) return `M${x} ${y}`
    const [px, py] = centres[i - 1]
    return `Q${(px + x) / 2 + (i % 2 ? 26 : -26)} ${(py + y) / 2 + 14} ${x} ${y}`
  }).join(' ')
  return (
    <section className="ecran decrypt">
      <div className="cuir" />
      <header className="fiche-haut pad"><button className="bouton-rond" onClick={() => go('archives')} aria-label="Retour"><Icone nom="retour" /></button></header>
      <div className="feuille">
        <p className="label" style={{ color: 'var(--bleu)' }}>Carnet d’enquête · La Dernière Illusion</p>
        <h1 className="titre-xl grave">Le <em>décryptage</em></h1>
        <div className="decrypt-zone">
          <svg className="ficelle" viewBox="0 0 342 400" preserveAspectRatio="none" aria-hidden>
            <path d={ficelle} />
          </svg>
          {ORDRE.map((id, i) => {
            const ok = saved.found.includes(id)
            return (
              <div key={id} className="slot" style={{ left: pos[i][0], top: pos[i][1] }}>
                {ok
                  ? <><Fragment mot={LIEUX[id].fragment} num={i + 1} angle={[-4, 3, -2, 5, -5, 2][i]} /><Ruban className="slot-ruban" /></>
                  : <Fragment inconnu num={i + 1} angle={[2, -3, 1, -2, 3, -1][i]} className="creux" />}
              </div>
            )
          })}
        </div>
        <p className="titre-i phrase">{ORDRE.map((id) => (saved.found.includes(id) ? LIEUX[id].fragment : '____')).join(' · ')}</p>
        <p className="manuscrit note-rouge">{manque > 0 ? `Il manque ${manque} fragment${manque > 1 ? 's' : ''}. La télé vous guidera.` : 'La phrase est complète.'}</p>
        <Provisoire>mécanique à caler avec Matis</Provisoire>
      </div>
      <div className="bas pad"><Bouton variante="papier" onClick={() => go('archives')}>Retour aux archives</Bouton></div>
    </section>
  )
}

/* ————————————————————————————— RÉCIT ————————————————————————————— */
const LUS = 'houdin-lus'
function lireLus(): string[] { try { return JSON.parse(localStorage.getItem(LUS) ?? '[]') } catch { return [] } }

export function Recit() {
  const { saved, trouves } = useGame()
  const choisir = useOnglets()
  const [ouvert, setOuvert] = useState<string | null>(null)
  const [lus, setLus] = useState<string[]>(lireLus)
  const chapitres = useMemo(() => [
    { id: 'tel', n: 'I', titre: CHAPITRE_1.titre, debloque: true, texte: TELEGRAMME.lignes.join(' ') },
    ...ORDRE.map((id, i) => ({ id, n: ['II', 'III', 'IV', 'V', 'VI', 'VII'][i], titre: LIEUX[id].chapitre.titre, debloque: saved.found.includes(id), texte: LIEUX[id].chapitre.texte })),
  ], [saved.found])
  const ouvrir = (id: string) => {
    setOuvert(ouvert === id ? null : id)
    if (!lus.includes(id)) { const n = [...lus, id]; setLus(n); try { localStorage.setItem(LUS, JSON.stringify(n)) } catch { /* ignoré */ } }
  }
  const style = (i: number): CSSProperties => ({ ['--rot' as string]: `${[-0.6, 0.5, -0.3, 0.7, -0.5, 0.4, -0.2][i]}deg` })
  return (
    <section className="ecran recit">
      <Onglets actif="recit" onChoisir={choisir} />
      <EnTete debut="Le " italique="récit" trouves={trouves} compteur={false} />
      <p className="donnee pad" style={{ marginTop: 8 }}>{trouves + 1} chapitres déclassifiés sur sept</p>
      <div className="defile pad recit-liste">
        {chapitres.map((c, i) => (
          <article key={c.id} className={`chapitre ${c.debloque ? '' : 'scelle'} ${ouvert === c.id ? 'ouvert' : ''}`} style={style(i)}>
            <button className="chapitre-tete" disabled={!c.debloque} onClick={() => ouvrir(c.id)}>
              <span className="chapitre-onglet label">Ch. {c.n}</span>
              <span className="titre-m">{c.debloque ? c.titre : 'Chapitre scellé'}</span>
              {c.debloque && !lus.includes(c.id) && <i className="nouveau" aria-label="Nouveau" />}
              {c.debloque && lus.includes(c.id) && <span className="lu label">Lu</span>}
              {!c.debloque && <span className="point-q">?</span>}
            </button>
            {ouvert === c.id && c.debloque && (
              <div className="chapitre-texte">
                <p className="telegraphique">{c.texte}</p>
                {c.id !== 'tel' && <p className="titre-i">{CITATION_HOUDIN}<br /><span className="donnee">Robert-Houdin</span></p>}
                {c.id !== 'tel' && <Provisoire />}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
