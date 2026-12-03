import { useEffect, useRef } from 'react'
import { GameProvider, useGame } from './state/game'
import { EncreProvider } from './components/Encre'
import { Chargement, Dossier, Telegramme, Tuto } from './screens/Entree'
import { Fiche, Revelation, Scan, TeleIndice, Trouve } from './screens/Quete'
import { Archives, Decryptage, Enigmes, Plan } from './screens/Carnet'
import { Final } from './screens/Final'
import { Demo } from './screens/Demo'
import { Carte3D } from './components/Carte3D'

/** Filtres SVG partagés : tampon caoutchouc (encre irrégulière). */
function Filtres() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <filter id="tampon-rugueux" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="onde" />
          <feDisplacementMap in="SourceGraphic" in2="onde" scale="2.2" result="bouge" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.2 0 0 0 2.25" result="trous" />
          <feComposite in="bouge" in2="trous" operator="in" />
        </filter>
      </defs>
    </svg>
  )
}

/** Texture papier : plus discrète sur les écrans de lecture et absente sur la carte. */
function Matiere() {
  const { screen } = useGame()
  const lecture = screen === 'archives' || screen === 'decrypt' || screen === 'enigmes' || screen === 'fiche' || screen === 'found'
  if (screen === 'plan') return null
  return <div className={`matiere ${lecture ? 'legere' : ''}`} />
}

function Ecrans() {
  const { screen } = useGame()
  switch (screen) {
    case 'loading': return <Chargement />
    case 'telegram': return <Telegramme />
    case 'dossier': return <Dossier />
    case 'tuto': return <Tuto />
    case 'plan': return <Plan />
    case 'archives': return <Archives />
    case 'decrypt': return <Decryptage />
    case 'enigmes': return <Enigmes />
    case 'fiche': return <Fiche />
    case 'scan': return <Scan />
    case 'reveal': return <Revelation />
    case 'found': return <Trouve />
    case 'tv': return <TeleIndice />
    case 'final': return <Final />
  }
}

export default function App() {
  const appareil = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = appareil.current
    if (!el) return
    const regler = () => {
      // Sur ordinateur, le « téléphone » est réduit pour tenir en hauteur dans la fenêtre
      el.style.setProperty('--echelle', String(Math.max(0.45, Math.min(1, (innerHeight - 40) / 844))))
      // Écrans dessinés dans Figma (390 × 844) : la planche s'adapte à l'écran réel
      el.style.setProperty('--k', String(Math.min(el.clientWidth / 390, el.clientHeight / 844)))
    }
    regler()
    const ro = new ResizeObserver(regler)
    ro.observe(el)
    addEventListener('resize', regler)
    return () => { ro.disconnect(); removeEventListener('resize', regler) }
  }, [])
  return (
    <GameProvider>
      <div className="appareil" ref={appareil}>
        <Filtres />
        <Carte3D />
        <EncreProvider>
          <Ecrans />
        </EncreProvider>
        <Matiere />
        <Demo />
      </div>
    </GameProvider>
  )
}
