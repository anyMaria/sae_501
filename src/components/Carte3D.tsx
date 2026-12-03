import { useEffect, useRef } from 'react'
import { useGame } from '../state/game'
import { LIEUX, versPlan, type PlaceId } from '../data/content'
import { base } from '../lib/utils'

/**
 * La carte 3D de Jean (public/carte/index.html) dans un cadre plein écran.
 * Elle reste chargée une fois ouverte (le relief de Blois met quelques secondes à se graver),
 * et l'application lui envoie l'état du jeu : lieux trouvés, cible, position GPS, vue.
 */
type Message = Record<string, unknown>
let cadre: HTMLIFrameElement | null = null
let dernierEtat: Message = {}
let moi: [number, number] | null = null

export function envoyerCarte(m: Message) {
  dernierEtat = { ...dernierEtat, ...m }
  cadre?.contentWindow?.postMessage({ source: 'app-houdin', ...m }, location.origin)
}
export const positionJoueur = () => moi

export function Carte3D() {
  const { screen, saved, cible, destination, go } = useGame()
  const ref = useRef<HTMLIFrameElement>(null)
  const visible = screen === 'plan'
  // Préchargement : la carte se grave en arrière-plan dès la fin de l'introduction,
  // pour être prête quand on ouvre le plan.
  const ouverte = useRef(false)
  if (visible || saved.introDone || !['loading', 'telegram', 'dossier', 'tuto'].includes(screen)) ouverte.current = true

  // Messages venant de la carte
  useEffect(() => {
    const ecoute = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.source !== 'carte-houdin') return
      if (e.data.type === 'prete') envoyerCarte(dernierEtat)
      if (e.data.type === 'ouvrir') go('fiche', e.data.id as PlaceId)
      if (e.data.type === 'fiche') dispatchEvent(new CustomEvent('carte-fiche', { detail: e.data.ouverte }))
    }
    addEventListener('message', ecoute)
    return () => removeEventListener('message', ecoute)
  }, [go])

  // État du jeu → carte
  useEffect(() => {
    const id = destination && !saved.found.includes(destination.id) ? destination.id : saved.phase === 'return' ? 'papin' : cible?.id ?? null
    envoyerCarte({ trouves: saved.found, cible: id })
  }, [saved, cible, destination])

  // Géolocalisation pendant que la carte est affichée
  useEffect(() => {
    if (!visible || !navigator.geolocation) return
    const id = navigator.geolocation.watchPosition(
      (p) => {
        moi = versPlan(p.coords.latitude, p.coords.longitude)
        envoyerCarte({ moi })
        dispatchEvent(new CustomEvent('carte-moi'))
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [visible])

  useEffect(() => { cadre = ref.current })
  // cachée : elle ne calcule plus rien
  useEffect(() => { envoyerCarte({ pause: !visible }) }, [visible])

  if (!ouverte.current) return null
  return (
    <iframe
      ref={ref}
      className="carte3d"
      src={base('carte/index.html')}
      title="Plan de Blois en relief"
      style={visible ? undefined : { visibility: 'hidden', pointerEvents: 'none', zIndex: -1 }}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      allow="fullscreen"
    />
  )
}

/** Centre de la carte sur un lieu, sur le joueur ou sur l'ensemble. */
export function viserCarte(vue: 'lieu' | 'moi' | 'ensemble', focus?: PlaceId) {
  envoyerCarte({ vue, focus: focus ?? null })
}

export const distance = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const planDe = (id: PlaceId) => LIEUX[id].plan
