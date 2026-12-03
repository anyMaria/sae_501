import { useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import gsap from 'gsap'
import { barbes, bordIrregulier, pad, reduireMouvement, vibrer, base } from '../lib/utils'
import { NB_LIEUX } from '../data/content'

/* ———————————————————— Icônes (trait 1,5 — style Lucide) ———————————————————— */
const ICONES: Record<string, ReactNode> = {
  scan: <><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" /><path d="M8 12h8" /></>,
  retour: <path d="M19 12H5M11 6l-6 6 6 6" />,
  fermer: <path d="M6 6l12 12M18 6L6 18" />,
  plan: <><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" /><path d="M9 4v14M15 6v14" /></>,
  archives: <><path d="M4 7h16v3H4zM5 10h14v9H5z" /><path d="M10 14h4" /></>,
  recit: <><path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" /><path d="M8 8h6M8 12h6" /></>,
  son: <><path d="M4 10v4h3l5 4V6L7 10H4Z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /></>,
  muet: <><path d="M4 10v4h3l5 4V6L7 10H4Z" /><path d="m16 9 5 6M21 9l-5 6" /></>,
  rejouer: <><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 4v4.5h4.5" /></>,
  fleche: <path d="M5 12h14M13 6l6 6-6 6" />,
  plein: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  lieu: <><path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></>,
  boussole: <><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
  appareil: <><path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" /><circle cx="12" cy="13.5" r="3.3" /></>,
}
export function Icone({ nom, taille = 22, trait = 1.5 }: { nom: string; taille?: number; trait?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={trait} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONES[nom]}
    </svg>
  )
}

/* ———————————————————— Boutons ———————————————————— */
interface BoutonProps {
  variante?: 'encre' | 'contour' | 'papier' | 'cire' | 'clair'
  icone?: string
  onClick?: () => void
  disabled?: boolean
  children: ReactNode
  className?: string
  style?: CSSProperties
}
export function Bouton({ variante = 'encre', icone, onClick, disabled, children, className = '', style }: BoutonProps) {
  return (
    <button
      className={`bouton bouton-${variante} ${className}`}
      style={style}
      disabled={disabled}
      onClick={() => { vibrer(8); onClick?.() }}
    >
      {variante === 'cire' && <Cachet taille={30} className="bouton-cachet" simple />}
      {icone && <Icone nom={icone} taille={20} />}
      <span className="grave">{children}</span>
    </button>
  )
}

export function BoutonRond({ icone, onClick, sombre, label, className = '' }: { icone: string; onClick?: () => void; sombre?: boolean; label: string; className?: string }) {
  return (
    <button className={`bouton-rond ${sombre ? 'sombre' : ''} ${className}`} onClick={() => { vibrer(6); onClick?.() }} aria-label={label}>
      <Icone nom={icone} />
    </button>
  )
}

/* ———————————————————— Cachet de cire ———————————————————— */
function blobCire(r = 40, lobes = 8, graine = 3) {
  const pts: [number, number][] = []
  const n = lobes * 3
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const coulee = i % 3 === 0 ? 1.1 : 0.96
    const hasard = 0.94 + (((i * 7919 + graine * 104729) % 100) / 100) * 0.1
    pts.push([50 + Math.cos(a) * r * coulee * hasard, 50 + Math.sin(a) * r * coulee * hasard])
  }
  let d = ''
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
    if (i === 0) d += `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d + 'Z'
}
const BLOB = blobCire()

export function Cachet({ taille = 72, brise = false, className = '', style, simple = false, reference }: { taille?: number; brise?: boolean; className?: string; style?: CSSProperties; simple?: boolean; reference?: React.Ref<SVGSVGElement> }) {
  const id = useId().replace(/:/g, '')
  const sceau = (clip?: string) => (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      <path d={BLOB} fill={`url(#cire${id})`} filter={`url(#ombre${id})`} />
      <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(0,0,0,.28)" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="1" transform="translate(.8 .8)" />
      {!simple && (
        <text x="50" y="60" textAnchor="middle" fontFamily="Instrument Serif, serif" fontSize="32" fill="rgba(70,15,10,.55)" stroke="rgba(255,255,255,.25)" strokeWidth=".5">
          RH
        </text>
      )}
    </g>
  )
  return (
    <svg ref={reference} viewBox="0 0 100 100" width={taille} height={taille} className={`cachet ${className}`} style={style} aria-hidden>
      <defs>
        <radialGradient id={`cire${id}`} cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#d9584a" />
          <stop offset=".55" stopColor="#c0392b" />
          <stop offset="1" stopColor="#8e2a20" />
        </radialGradient>
        <filter id={`ombre${id}`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2.4" stdDeviation="2.6" floodColor="#2a0a05" floodOpacity=".4" />
        </filter>
        <clipPath id={`g${id}`}><polygon points="0,0 52,0 46,34 54,58 44,100 0,100" /></clipPath>
        <clipPath id={`d${id}`}><polygon points="52,0 100,0 100,100 44,100 54,58 46,34" /></clipPath>
      </defs>
      {brise ? (
        <>
          <g className="moitie-g">{sceau(`g${id}`)}</g>
          <g className="moitie-d">{sceau(`d${id}`)}</g>
        </>
      ) : sceau()}
    </svg>
  )
}

/** Brise le cachet (deux moitiés qui s'écartent) puis appelle `fin`. */
export function briserCachet(svg: SVGSVGElement | null, fin: () => void) {
  if (!svg || reduireMouvement()) { fin(); return }
  const tl = gsap.timeline({ onComplete: fin })
  tl.set(svg.querySelectorAll('.moitie-g, .moitie-d'), { transformOrigin: '50% 50%' })
  vibrer([20, 40, 20])
  tl.to(svg.querySelector('.moitie-g'), { x: -9, rotate: -10, duration: 0.35, ease: 'power3.out' }, 0)
  tl.to(svg.querySelector('.moitie-d'), { x: 9, rotate: 8, y: 3, duration: 0.35, ease: 'power3.out' }, 0)
}

/* ———————————————————— Tampon caoutchouc ———————————————————— */
interface TamponProps {
  haut?: string
  centre: string
  bas?: string
  forme?: 'rond' | 'rect'
  angle?: number
  taille?: number
  frappe?: boolean
  delai?: number
  className?: string
  style?: CSSProperties
  couleur?: string
}
export function Tampon({ haut, centre, bas, forme = 'rond', angle = -8, taille = 92, frappe = false, delai = 0, className = '', style, couleur = 'var(--rouge)' }: TamponProps) {
  const id = useId().replace(/:/g, '')
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!frappe || !ref.current) return
    if (reduireMouvement()) return
    const el = ref.current
    gsap.fromTo(el, { scale: 1.55, rotate: angle + 10, opacity: 0 }, {
      scale: 1, rotate: angle, opacity: 0.88, duration: 0.26, ease: 'power3.in', delay: delai,
      onComplete: () => { vibrer(24); gsap.fromTo(el, { y: -1 }, { y: 0, duration: 0.2, ease: 'bounce.out' }) },
    })
  }, [frappe, angle, delai])
  return (
    <div ref={ref} className={`tampon ${className}`} style={{ width: forme === 'rond' ? taille : taille * 1.55, height: forme === 'rond' ? taille : taille * 0.62, transform: `rotate(${angle}deg)`, color: couleur, ...style }} aria-hidden>
      {forme === 'rond' ? (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <defs><path id={`arc${id}`} d="M 50 50 m -36 0 a 36 36 0 1 1 72 0 a 36 36 0 1 1 -72 0" /></defs>
          <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="1" />
          {haut && (
            <text fontFamily="Barlow Condensed" fontWeight="700" fontSize="9" letterSpacing="1.6" fill="currentColor">
              <textPath href={`#arc${id}`} startOffset="25%" textAnchor="middle">{haut}</textPath>
            </text>
          )}
          <text x="50" y={bas ? 53 : 57} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="700" fontSize={centre.length > 8 ? 14 : 18} textLength={Math.min(64, centre.length * 8.6)} lengthAdjust="spacingAndGlyphs" fill="currentColor">{centre}</text>
          {bas && <text x="50" y="68" textAnchor="middle" fontFamily="Courier Prime" fontWeight="700" fontSize="8.5" fill="currentColor">{bas}</text>}
        </svg>
      ) : (
        <svg viewBox="0 0 155 62" width="100%" height="100%">
          <rect x="2" y="2" width="151" height="58" rx="3" fill="none" stroke="currentColor" strokeWidth="2.6" />
          <rect x="6" y="6" width="143" height="50" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <text x="77.5" y={bas ? 31 : 38} textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="700" fontSize="22" letterSpacing="3" fill="currentColor">{centre}</text>
          {bas && <text x="77.5" y="47" textAnchor="middle" fontFamily="Courier Prime" fontWeight="700" fontSize="9.5" fill="currentColor">{bas}</text>}
        </svg>
      )}
    </div>
  )
}

/* ———————————————————— Photo agrafée, bords de papier irréguliers ———————————————————— */
interface PhotoProps {
  src: string
  alt?: string
  graine?: number
  sepia?: boolean
  angle?: number
  ratio?: string
  pos?: string
  trombone?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
}
export function Photo({ src, alt = '', graine = 1, sepia = true, angle = -1.5, ratio = '4 / 3', pos = '50% 50%', trombone = false, className = '', style, children }: PhotoProps) {
  const ext = useMemo(() => bordIrregulier(graine, 1.5), [graine])
  const int = useMemo(() => bordIrregulier(graine + 40, 0.7), [graine])
  return (
    <div className={`photo ${className}`} style={{ transform: `rotate(${angle}deg)`, ...style }}>
      <div className="photo-ombre">
        <div className="photo-papier" style={{ clipPath: ext, aspectRatio: ratio }}>
          <div className="photo-image" style={{ clipPath: int }}>
            <img src={base(src)} alt={alt} style={{ objectPosition: pos }} className={sepia ? 'sepia' : ''} draggable={false} />
          </div>
        </div>
      </div>
      {trombone && <Trombone />}
      {children}
    </div>
  )
}

export function Trombone({ className = '' }: { className?: string }) {
  return (
    <svg className={`trombone ${className}`} viewBox="0 0 22 60" width="22" height="60" aria-hidden>
      <path d="M7 40V12a5 5 0 0 1 10 0v34a8 8 0 0 1-16 0V16" fill="none" stroke="#8a8579" strokeWidth="1.6" strokeLinecap="round" transform="translate(2 2)" />
      <path d="M7 40V12a5 5 0 0 1 10 0v34a8 8 0 0 1-16 0V16" fill="none" stroke="#d7d2c4" strokeWidth=".7" strokeLinecap="round" transform="translate(1.6 1.6)" />
    </svg>
  )
}

export function Ruban({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <div className={`ruban ${className}`} style={style} aria-hidden />
}

/* ———————————————————— Onglets en haut d'écran ———————————————————— */
export type Onglet = 'plan' | 'archives' | 'enigmes'
const ONGLETS: { id: Onglet; num: string; nom: string }[] = [
  { id: 'plan', num: '01', nom: 'PLAN' },
  { id: 'archives', num: '02', nom: 'ARCHIVES' },
  { id: 'enigmes', num: '03', nom: 'ÉNIGMES' },
]
export function Onglets({ actif, onChoisir }: { actif: Onglet; onChoisir: (o: Onglet) => void }) {
  return (
    <nav className="onglets" aria-label="Navigation">
      <div className="onglets-base" />
      {ONGLETS.map((o) => (
        <button key={o.id} className={`onglet ${o.id === actif ? 'actif' : ''}`} onClick={() => o.id !== actif && onChoisir(o.id)} aria-current={o.id === actif ? 'page' : undefined}>
          <svg viewBox="0 0 118 46" preserveAspectRatio="none" aria-hidden>
            <path d="M1 45 L9.5 6 Q10.5 2 14.5 2 H103.5 Q107.5 2 108.5 6 L117 45" />
          </svg>
          <span className="label grave">{o.num} {o.nom}</span>
        </button>
      ))}
    </nav>
  )
}

/* ———————————————————— Avancement + en-tête d'écran ———————————————————— */
export function Avancement({ trouves }: { trouves: number }) {
  return (
    <div className="avancement" aria-label={`${trouves} lieux retrouvés sur ${NB_LIEUX}`}>
      {Array.from({ length: NB_LIEUX }, (_, i) => (
        <span key={i} className={`case ${i < trouves ? 'cochee' : ''}`}>
          {i < trouves && (
            <svg viewBox="0 0 16 16" aria-hidden><path d="M2.5 9 6 13 13.5 2.5" /></svg>
          )}
        </span>
      ))}
    </div>
  )
}

export function EnTete({ debut, italique, trouves, compteur = true }: { debut: string; italique: string; trouves: number; compteur?: boolean }) {
  return (
    <header className="entete pad">
      <h1 className="titre-xl grave">{debut}<em>{italique}</em></h1>
      <Avancement trouves={trouves} />
      {compteur && <p className="donnee">{pad(trouves)} / {pad(NB_LIEUX)} lieux retrouvés</p>}
    </header>
  )
}

/* ———————————————————— Fragment (mot de la phrase finale) ———————————————————— */
export function Fragment({ mot, num, inconnu = false, angle = 0, className = '', style, tombe = false }: { mot?: string; num: number; inconnu?: boolean; angle?: number; className?: string; style?: CSSProperties; tombe?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!tombe || !ref.current || reduireMouvement()) return
    gsap.fromTo(ref.current, { y: -140, rotate: angle - 14, opacity: 0 }, { y: 0, rotate: angle, opacity: 1, duration: 0.7, ease: 'bounce.out', delay: 0.5, onStart: () => vibrer(10) })
  }, [tombe, angle])
  return (
    <div ref={ref} className={`fragment ${inconnu ? 'inconnu' : ''} ${className}`} style={{ transform: `rotate(${angle}deg)`, ...style }}>
      <span className="label fragment-num">N° {pad(num)}</span>
      {inconnu ? <span className="fragment-mot inverse">?</span> : <span className="fragment-mot">{mot}</span>}
    </div>
  )
}

/* ———————————————————— Etiquette de bagage ———————————————————— */
export function Etiquette({ children, className = '' }: { children: ReactNode; className?: string }) {
  const clip = useMemo(() => barbes(5, 'bas', 40, 0.7), [])
  return (
    <div className={`etiquette ${className}`}>
      <div className="etiquette-corps" style={{ clipPath: clip }}>
        <span className="etiquette-oeillet" />
        <span className="etiquette-ficelle" />
        {children}
      </div>
    </div>
  )
}

/* ———————————————————— Note d'indice (papier rose + ruban) ———————————————————— */
export function NoteIndice({ titre = 'Indice', children, angle = -1.6 }: { titre?: string; children: ReactNode; angle?: number }) {
  return (
    <aside className="note-indice" style={{ transform: `rotate(${angle}deg)` }}>
      <Ruban className="note-ruban" />
      <p className="label">{titre}</p>
      <p className="manuscrit">{children}</p>
    </aside>
  )
}

/* ———————————————————— Défilement doux des images d'œuvre ———————————————————— */
export function Provisoire({ children = 'provisoire' }: { children?: ReactNode }) {
  return <span className="provisoire label">{children}</span>
}
