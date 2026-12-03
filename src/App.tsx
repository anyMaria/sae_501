import { useEffect, useRef } from 'react'
import { GameProvider, useGame } from './state/game'
import { EncreProvider } from './components/Encre'
import { Chargement, Dossier, Telegramme, Tuto } from './screens/Entree'
import { Fiche, Revelation, Scan, TeleIndice, Trouve } from './screens/Quete'
import { Archives, Decryptage, Plan, Recit } from './screens/Carnet'
import { Final } from './screens/Final'
import { Demo } from './screens/Demo'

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
    case 'recit': return <Recit />
    case 'fiche': return <Fiche />
    case 'scan': return <Scan />
    case 'reveal': return <Revelation />
    case 'found': return <Trouve />
    case 'tv': return <TeleIndice />
    case 'final': return <Final />
  }
}

export default function App() {
  const sombre = false
  const appareil = useRef<HTMLDivElement>(null)
  // Sur ordinateur, le « téléphone » est réduit pour tenir en hauteur dans la fenêtre
  useEffect(() => {
    const regler = () => {
      const s = Math.min(1, (innerHeight - 40) / 844)
      appareil.current?.style.setProperty('--echelle', String(Math.max(0.45, s)))
    }
    regler()
    addEventListener('resize', regler)
    return () => removeEventListener('resize', regler)
  }, [])
  return (
    <GameProvider>
      <div className="appareil" ref={appareil}>
        <Filtres />
        <EncreProvider>
          <Ecrans />
        </EncreProvider>
        <div className={`matiere ${sombre ? 'sombre' : ''}`} />
        <Demo />
      </div>
    </GameProvider>
  )
}
