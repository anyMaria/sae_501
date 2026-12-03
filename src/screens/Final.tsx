import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGame } from '../state/game'
import { Bouton, Cachet, briserCachet } from '../components/Papier'
import { FINAL, LIEUX, ORDRE, PHRASE_FINALE } from '../data/content'
import { barbes, base, reduireMouvement, vibrer } from '../lib/utils'

/** Final à la Fondation du doute : les fragments s'assemblent, la phrase se dit. */
export function Final() {
  const { go, saved } = useGame()
  const racine = useRef<HTMLElement>(null)
  const cachet = useRef<SVGSVGElement>(null)
  const clip = barbes(21, 'haut', 40, 1.4)

  useEffect(() => {
    if (reduireMouvement() || !racine.current) return
    const r = racine.current
    const ctx = gsap.context(() => {
    const tl = gsap.timeline({ delay: 0.5 })
    tl.from(r.querySelectorAll('.f-mot'), { y: -60, opacity: 0, rotate: () => gsap.utils.random(-14, 14), stagger: 0.32, duration: 0.55, ease: 'bounce.out', onStart: () => vibrer(8) })
    tl.from(r.querySelector('.final-phrase'), { opacity: 0, y: 14, duration: 0.7 }, '+=0.1')
    tl.add(() => briserCachet(cachet.current, () => {}), '-=0.2')
    }, r)
    return () => ctx.revert()
  }, [])

  const partager = async () => {
    const url = location.href.split('?')[0]
    try {
      if (navigator.share) await navigator.share({ title: 'L’Affaire Houdin', text: PHRASE_FINALE, url })
      else await navigator.clipboard.writeText(url)
    } catch { /* annulé */ }
  }

  return (
    <section ref={racine} className="ecran final">
      <div className="final-photo">
        <img src={base(LIEUX.fondation.photo)} alt="La cour de la Fondation du doute" />
        <div className="final-oeuvre">
          <img src={base(LIEUX.fondation.oeuvre.image)} alt="Art is easy, Giuseppe Chiari" />
        </div>
      </div>
      <div className="final-papier" style={{ clipPath: clip }}>
        <div className="defile pad final-corps">
          <p className="label" style={{ color: 'var(--rouge)' }}>{FINAL.etiquette}</p>
          <h1 className="titre-xl final-phrase grave">Ce que vous croyez voir <em>n’existe pas.</em></h1>
          <Cachet reference={cachet} brise taille={64} className="final-cachet" />
          <p className="final-texte">{FINAL.texte}</p>
          <p className="donnee">Le dossier est clos. La Fondation vous attend.</p>
          <div className="final-fragments">
            {ORDRE.map((id) => <span key={id} className="f-mot label">{LIEUX[id].fragment}</span>)}
          </div>
          <div className="final-boutons">
            <Bouton variante="encre" onClick={() => window.open(FINAL.urlFondation, '_blank', 'noopener')}>Entrer dans la Fondation</Bouton>
            <Bouton variante="contour" onClick={partager}>Partager mon dossier</Bouton>
            <button className="label lien" onClick={() => go('archives')}>Rouvrir mes archives ({saved.found.length} / {ORDRE.length})</button>
          </div>
        </div>
      </div>
    </section>
  )
}
