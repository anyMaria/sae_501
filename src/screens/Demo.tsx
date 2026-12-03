import { useEffect, useState } from 'react'
import { useGame, type Screen } from '../state/game'

/** Panneau de démonstration : touche D (ordinateur), ?demo dans l'adresse, ou le petit D en bas à gauche. */
export function Demo() {
  const { demo, setDemo, go, sauter, reset } = useGame()
  const [ouvert, setOuvert] = useState(false)
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey) { setDemo(true); setOuvert((o) => !o) } }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [setDemo])
  if (!demo) return null
  const aller = (s: Screen) => () => { go(s); setOuvert(false) }
  const progression = (n: number, phase: 'quest' | 'return' = 'quest', s: Screen = 'plan') => () => { sauter(n, phase); go(s); setOuvert(false) }
  return (
    <>
      <button className="demo-bouton" onClick={() => setOuvert(!ouvert)} aria-label="Démonstration">D</button>
      {ouvert && (
        <div className="demo-panneau">
          <h3>Démonstration</h3>
          <div className="demo-grille">
            <button onClick={aller('loading')}>Chargement</button>
            <button onClick={aller('telegram')}>Télégramme</button>
            <button onClick={aller('dossier')}>Dossier</button>
            <button onClick={aller('tuto')}>Tuto</button>
          </div>
          <h3>Progression</h3>
          <div className="demo-grille">
            <button onClick={progression(0)}>0 lieu · début</button>
            <button onClick={progression(1, 'quest', 'tv')}>Papin fait · télé</button>
            <button onClick={progression(2, 'return', 'plan')}>2 faits · retour</button>
            <button onClick={progression(3, 'return', 'archives')}>3 faits · archives</button>
            <button onClick={progression(5, 'return', 'decrypt')}>5 faits · décryptage</button>
            <button onClick={progression(6, 'quest', 'final')}>Final</button>
          </div>
          <div className="demo-grille">
            <button onClick={() => { reset(); try { localStorage.removeItem('houdin-lus') } catch { /* */ } go('loading'); setOuvert(false) }}>Tout réinitialiser</button>
            <button onClick={() => { setDemo(false); setOuvert(false) }}>Masquer</button>
          </div>
        </div>
      )}
    </>
  )
}
