import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LIEUX, NB_LIEUX, ORDRE, type Place, type PlaceId } from '../data/content'

/** Tous les écrans de l'app. */
export type Screen =
  | 'loading' | 'telegram' | 'dossier' | 'tuto'
  | 'plan' | 'archives' | 'decrypt' | 'enigmes'
  | 'fiche' | 'scan' | 'reveal' | 'found' | 'tv' | 'final'

interface Saved {
  introDone: boolean
  found: PlaceId[]
  dates: Partial<Record<PlaceId, string>>
  /** 'quest' : on va vers le lieu suivant · 'return' : on doit revenir à Papin voir la télé */
  phase: 'quest' | 'return'
}

const KEY = 'houdin-v1'
const VIDE: Saved = { introDone: false, found: [], dates: {}, phase: 'quest' }

function lire(): Saved {
  try {
    const brut = localStorage.getItem(KEY)
    if (brut) return { ...VIDE, ...JSON.parse(brut) }
  } catch { /* stockage indisponible : on repart de zéro */ }
  return VIDE
}

function aujourdhui() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`
}

interface Ctx {
  saved: Saved
  screen: Screen
  /** lieu sur lequel on travaille (fiche, scan, révélation, trouvé) */
  lieu: Place
  /** prochain lieu à atteindre (null quand tout est trouvé) */
  cible: Place | null
  /** lieu vers lequel le plan guide : Papin en phase de retour, sinon la cible */
  destination: Place | null
  trouves: number
  termine: boolean
  go: (s: Screen, lieu?: PlaceId) => void
  trouverLieu: (id: PlaceId) => void
  introTerminee: () => void
  voirTele: () => void
  reset: () => void
  /** outils de démonstration */
  sauter: (nbTrouves: number, phase?: 'quest' | 'return') => void
  demo: boolean
  setDemo: (b: boolean) => void
}

const GameContext = createContext<Ctx>(null as never)
export const useGame = () => useContext(GameContext)

export function GameProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(lire)
  const [screen, setScreen] = useState<Screen>('loading')
  const [lieuId, setLieuId] = useState<PlaceId>('papin')
  const [demo, setDemo] = useState(() => new URLSearchParams(location.search).has('demo'))

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* ignoré */ }
  }, [saved])

  const trouves = saved.found.length
  const termine = trouves >= NB_LIEUX
  const cible = termine ? null : LIEUX[ORDRE[trouves]]
  const destination = termine ? null : saved.phase === 'return' ? LIEUX.papin : cible

  const go = useCallback((s: Screen, id?: PlaceId) => {
    if (id) setLieuId(id)
    setScreen(s)
  }, [])

  const trouverLieu = useCallback((id: PlaceId) => {
    setSaved((s) =>
      s.found.includes(id)
        ? s
        : { ...s, found: [...s.found, id], dates: { ...s.dates, [id]: aujourdhui() }, phase: id === 'papin' ? 'quest' : 'return' },
    )
  }, [])

  const introTerminee = useCallback(() => setSaved((s) => ({ ...s, introDone: true })), [])
  // Après la télé : on repart vers le prochain lieu
  const voirTele = useCallback(() => setSaved((s) => ({ ...s, phase: 'quest' })), [])
  const reset = useCallback(() => setSaved(VIDE), [])
  const sauter = useCallback((n: number, phase: 'quest' | 'return' = 'quest') => {
    const found = ORDRE.slice(0, n)
    const dates: Saved['dates'] = {}
    found.forEach((id) => (dates[id] = aujourdhui()))
    setSaved({ introDone: true, found, dates, phase })
  }, [])

  const value = useMemo<Ctx>(
    () => ({
      saved, screen, lieu: LIEUX[lieuId], cible, destination, trouves, termine,
      go, trouverLieu, introTerminee, voirTele, reset, sauter, demo, setDemo,
    }),
    [saved, screen, lieuId, cible, destination, trouves, termine, go, trouverLieu, introTerminee, voirTele, reset, sauter, demo],
  )
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}
