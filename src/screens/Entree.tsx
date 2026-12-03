import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGame } from '../state/game'
import { useEncre } from '../components/Encre'
import { Bouton, Cachet, Fragment, Icone, Tampon, briserCachet } from '../components/Papier'
import { Tele } from '../components/Tele'
import { LIEUX, ORDRE, TELEGRAMME, TUTO } from '../data/content'
import { barbes, base, reduireMouvement, useMachine, usePrecharge, vibrer } from '../lib/utils'

/** 1. Chargement : le monogramme s'imprime, la barre se remplit d'encre. */
export function Chargement() {
  const { go, saved, termine } = useGame()
  const images = [
    'img/logo-grand.jpg',
    ...ORDRE.flatMap((id) => [LIEUX[id].photo, LIEUX[id].oeuvre.image]),
  ]
  const pret = usePrecharge(images)
  const [minimum, setMinimum] = useState(false)
  useEffect(() => { const t = setTimeout(() => setMinimum(true), reduireMouvement() ? 300 : 2500); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (pret && minimum) go(!saved.introDone ? 'telegram' : termine ? 'archives' : 'plan')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pret, minimum])
  return (
    <section className="ecran chargement sans-anim">
      <div className="chargement-centre">
        <img className="chargement-logo" src={base('img/logo.svg')} alt="L’Affaire Houdin" />
        <p className="titre-m grave">L’AFFAIRE <em>Houdin</em></p>
        <p className="titre-i" style={{ color: 'var(--encre-douce)' }}>la dernière illusion</p>
      </div>
      <div className="chargement-bas pad">
        <p className="donnee">Ouverture du dossier…</p>
        <div className="chargement-barre"><span /></div>
        <p className="donnee petit">Une enquête dans les collections de la Fondation du doute</p>
      </div>
    </section>
  )
}

/** 2. Télégramme : tapé à la machine, bandes collées, cachet qui se brise. */
export function Telegramme() {
  const { go } = useGame()
  const encre = useEncre()
  const cachet = useRef<SVGSVGElement>(null)
  const [casse, setCasse] = useState(false)
  const tout = TELEGRAMME.lignes.join('\n')
  const { texte, fini } = useMachine(tout, true, 32, 700)
  const lignes = texte.split('\n')
  const clip = barbes(11, 'bas', 52, 1.2)
  return (
    <section className="ecran telegramme-ecran">
      <div className="telegramme" style={{ clipPath: clip }}>
        <p className="label telegramme-poste">Postes et télégraphes</p>
        <h1 className="telegramme-titre grave">TÉLÉGRAMME</h1>
        <div className="telegramme-cases donnee">
          <div><span className="label">Origine</span><b>{TELEGRAMME.origine}</b></div>
          <div><span className="label">N°</span><b>{TELEGRAMME.numero}</b></div>
          <div><span className="label">Mots</span><b>{TELEGRAMME.mots}</b></div>
          <div className="large"><span className="label">Déposé le</span><b>{TELEGRAMME.depose}</b></div>
        </div>
        <div className="telegramme-corps">
          {TELEGRAMME.lignes.map((_, i) => (
            <p key={i} className="bande" style={{ transform: `rotate(${[-0.4, 0.3, -0.2, 0.45, -0.3][i % 5]}deg)`, opacity: lignes[i] ? 1 : 0, marginLeft: [0, 6, 2, 10, 4][i % 5] }}>
              {lignes[i] ?? ''}
              {!fini && i === lignes.length - 1 && <span className="curseur" />}
            </p>
          ))}
        </div>
        <p className="manuscrit signature-tel" style={{ opacity: fini ? 1 : 0 }}>{TELEGRAMME.signature}</p>
        <div className="pliure" />
        <p className="donnee petit telegramme-pied">Réponse payée : néant · Remis le 13 nov.</p>
        <Cachet reference={cachet} brise={casse} taille={78} className="telegramme-cachet" />
      </div>
      <div className="bas pad">
        <Bouton
          variante="cire"
          disabled={!fini}
          onClick={() => { setCasse(true); setTimeout(() => briserCachet(cachet.current, () => setTimeout(() => encre.jouer(() => go('dossier')), 250)), 30) }}
        >
          Accepter la mission
        </Bouton>
      </div>
    </section>
  )
}

/** 3. Ouverture du dossier : enveloppe ouverte, fiche « Date de retour ». */
export function Dossier() {
  const { go } = useGame()
  const encre = useEncre()
  const fiche = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!fiche.current || reduireMouvement()) return
    gsap.fromTo(fiche.current, { y: 70, opacity: 0, rotate: -6 }, { y: 0, opacity: 1, rotate: -2.5, duration: 0.9, delay: 0.35, ease: 'power3.out' })
  }, [])
  return (
    <section className="ecran dossier">
      <div className="dossier-plaque">
        <img src={base('img/logo-grand.jpg')} alt="L’Affaire Houdin — la dernière illusion" />
      </div>
      <Tampon forme="rond" haut="FONDS N°501 · BLOIS · ARCHIVES" centre="FONDS" bas="N°501" angle={-14} taille={84} couleur="rgba(248,244,234,.6)" className="dossier-tampon-1" style={{ mixBlendMode: 'normal' }} />
      <Tampon forme="rect" centre="ARCHIVES" angle={9} taille={80} couleur="rgba(248,244,234,.55)" className="dossier-tampon-2" style={{ mixBlendMode: 'normal' }} />
      <div className="enveloppe">
        <div className="enveloppe-fond" />
        <div className="fiche-retour" ref={fiche}>
          <p className="label">Date de retour</p>
          <ul>
            <li><span>12/03/62</span></li>
            <li><span>04/07/87</span><em className="manuscrit">plus personne depuis…</em></li>
            <li><span>— — —</span></li>
          </ul>
        </div>
        <div className="enveloppe-devant" />
      </div>
      <div className="dossier-textes pad">
        <p className="donnee gras">Fonds n°501 — Blois</p>
        <h1 className="titre-xl dossier-titre">La ville de Blois<br />a <em>été oubliée</em>.</h1>
        <p className="titre-l dossier-phrase">Six lieux ont perdu <em>leur mémoire</em>.</p>
      </div>
      <div className="bas pad">
        <Bouton variante="papier" onClick={() => encre.jouer(() => go('tuto'), [0.5, 0.9])}>Ouvrir les archives</Bouton>
      </div>
    </section>
  )
}

/** 4. Tuto : trois cartes, à faire glisser ou à feuilleter. */
export function Tuto() {
  const { go } = useGame()
  const [i, setI] = useState(0)
  const debut = useRef<number | null>(null)
  const suite = () => { if (i < TUTO.length - 1) setI(i + 1); else go('fiche', 'papin') }
  const t = TUTO[i]
  return (
    <section
      className="ecran tuto"
      onPointerDown={(e) => { debut.current = e.clientX }}
      onPointerUp={(e) => {
        if (debut.current === null) return
        const dx = e.clientX - debut.current
        debut.current = null
        if (dx < -50 && i < TUTO.length - 1) setI(i + 1)
        if (dx > 50 && i > 0) setI(i - 1)
      }}
    >
      <div className="tuto-haut pad">
        <p className="label">Mode d’emploi · {i + 1} / {TUTO.length}</p>
        <button className="label lien" onClick={() => go('fiche', 'papin')}>Passer</button>
      </div>
      <div className="tuto-carte" key={i}>
        <div className="tuto-image">
          {i === 0 && <Tele couleur="vert" taille={190} allumee />}
          {i === 1 && (
            <div className="tuto-viseur"><span /><span /><span /><span /><Icone nom="appareil" taille={54} trait={1.2} /></div>
          )}
          {i === 2 && <div className="tuto-fragments"><Fragment num={5} mot="CE" angle={-5} /><Fragment num={1} mot="QUE VOUS" angle={4} /><Fragment num={6} inconnu angle={-2} /></div>}
        </div>
        <h2 className="titre-l grave">{t.titre[0]}<em>{t.titre[1]}</em></h2>
        <p>{t.texte}</p>
      </div>
      <div className="tuto-points">
        {TUTO.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}
      </div>
      <div className="bas pad">
        <Bouton variante="encre" icone={i === TUTO.length - 1 ? 'lieu' : 'fleche'} onClick={() => { vibrer(6); suite() }}>
          {i === TUTO.length - 1 ? 'Commencer à Denis-Papin' : 'Suivant'}
        </Bouton>
      </div>
    </section>
  )
}
