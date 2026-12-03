import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useGame } from '../state/game'
import { useEncre } from '../components/Encre'
import { Bouton, Fragment, Icone } from '../components/Papier'
import { Tele } from '../components/Tele'
import { LIEUX, ORDRE, TELEGRAMME, TUTO } from '../data/content'
import { base, reduireMouvement, usePrecharge, vibrer } from '../lib/utils'

/** Un écran Figma : le fond remplit l'écran, la planche 390 × 844 garde les cotes de la maquette. */
function EcranFigma({ classe, children }: { classe: string; children: ReactNode }) {
  return (
    <section className={`figma-ecran ${classe}`}>
      <div className="planche">{children}</div>
    </section>
  )
}

/** 1. Chargement (maquette Figma). */
export function Chargement() {
  const { go, saved, termine } = useGame()
  const images = ORDRE.flatMap((id) => [LIEUX[id].photo, LIEUX[id].oeuvre.image])
  const pret = usePrecharge(images)
  const [minimum, setMinimum] = useState(false)
  useEffect(() => { const t = setTimeout(() => setMinimum(true), reduireMouvement() ? 300 : 2500); return () => clearTimeout(t) }, [])
  useEffect(() => {
    if (pret && minimum) go(!saved.introDone ? 'telegram' : termine ? 'archives' : 'plan')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pret, minimum])
  return (
    <EcranFigma classe="fg-chargement fondu-entree">
      <img className="fg-chargement-logo" src={base('img/figma/logo-chargement.svg')} alt="Monogramme RH ?" />
      <h1 className="fg-chargement-titre">L’AFFAIRE HOUDIN</h1>
      <p className="fg-chargement-sous">la dernière illusion</p>
      <div className="fg-chargement-etat">
        <p>Ouverture du dossier…</p>
        <div className="fg-chargement-piste"><span /></div>
      </div>
      <p className="fg-chargement-note">Une enquête dans les collections de la Fondation du doute</p>
    </EcranFigma>
  )
}

/** 2. Télégramme (maquette Figma) : les bandes se collent une à une ; au clic, le cachet RH tombe et se pose. */
export function Telegramme() {
  const { go } = useGame()
  const encre = useEncre()
  const [pose, setPose] = useState(false)
  const accepter = () => {
    if (pose) return
    setPose(true)
    setTimeout(() => vibrer([12, 40, 24]), reduireMouvement() ? 0 : 560)
    setTimeout(() => encre.jouer(() => go('dossier')), reduireMouvement() ? 300 : 1500)
  }
  return (
    <EcranFigma classe="fg-telegramme-ecran fondu-entree">
      <article className="fg-telegramme">
        <p className="fg-telegramme-kicker">Postes et télégraphes</p>
        <h1>TÉLÉGRAMME</h1>
        <div className="fg-filet filet-haut" />
        <div className="fg-telegramme-cases">
          <div><span>Origine</span><b>{TELEGRAMME.origine}</b></div>
          <div><span>N°</span><b>{TELEGRAMME.numero}</b></div>
          <div><span>Mots</span><b>{TELEGRAMME.mots}</b></div>
          <div><span>Déposé le</span><b>{TELEGRAMME.depose}</b></div>
        </div>
        <div className="fg-telegramme-message">
          {TELEGRAMME.lignes.map((ligne, i) => (
            <p key={ligne} style={{ ['--r' as string]: `${[0, -0.6, 0.4, 0, -0.6, 0.4][i % 6]}deg`, animationDelay: `${0.35 + i * 0.22}s` }}>{ligne}</p>
          ))}
        </div>
        <p className="fg-telegramme-signature">{TELEGRAMME.signature}</p>
        <div className="fg-filet filet-bas" />
        <p className="fg-telegramme-pied">Réponse payée : néant · Remis le 13 nov. 1905</p>
        {pose && <img className="fg-cachet pose" src={base('img/figma/cachet-rh.svg')} alt="Cachet de cire Houdin" />}
      </article>
      <button className="fg-bouton sombre" onClick={accepter} disabled={pose}>Accepter la mission</button>
    </EcranFigma>
  )
}

/** 3. Dossier d'archives (maquette Figma) : la fiche de prêt sort de l'enveloppe. */
export function Dossier() {
  const { go } = useGame()
  return (
    <EcranFigma classe="fg-dossier">
      <img className="fg-filigrane" src={base('img/figma/filigrane.svg')} alt="" />
      <div className="fg-tampon-rond" aria-hidden><span>Fonds n°501</span><b>BLOIS</b><span>Blois</span></div>
      <div className="fg-tampon-archives" aria-hidden>ARCHIVES</div>
      <section className="fg-enveloppe">
        <div className="fg-fiche-pret">
          <b>Date de retour</b>
          <div className="regle" /><div className="lignes" /><div className="colonne" />
          <span className="date d1">12/03/62</span>
          <span className="date d2">04/07/87</span>
          <span className="date d3">— — —</span>
          <span className="note">plus personne<br />depuis...</span>
        </div>
        <img className="fg-enveloppe-corps" src={base('img/figma/enveloppe.svg')} alt="" />
        <img className="fg-enveloppe-rabat" src={base('img/figma/rabat.svg')} alt="" />
        <h2>Fonds n°501 — Blois</h2>
        <p className="fg-enveloppe-message">La ville de Blois<br /><i>a été oubliée.</i></p>
      </section>
      <p className="fg-intro">Six lieux ont perdu<br /><i>leur mémoire.</i></p>
      <section className="fg-etiquette-logo">
        <img src={base('img/figma/monogramme.svg')} alt="Monogramme RH ?" />
        <span className="regle" />
        <div><b>L’AFFAIRE<br />HOUDIN</b><i>la dernière illusion</i></div>
      </section>
      <button className="fg-bouton clair" onClick={() => { vibrer(6); go('tuto') }}>Ouvrir les archives</button>
    </EcranFigma>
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
        <h1 className="tuto-entete grave">Tutoriel <span className="label">{i + 1} / {TUTO.length}</span></h1>
        <button className="label lien" onClick={() => go('fiche', 'papin')}>Passer</button>
      </div>
      <div className="tuto-carte" key={i}>
        <div className="tuto-image">
          {i === 0 && <Tele couleur="vert" taille={190} allumee />}
          {i === 1 && (
            <div className="tuto-viseur"><span /><span /><span /><span /><Icone nom="appareil" taille={54} trait={1.2} /></div>
          )}
          {i === 2 && <div className="tuto-fragments"><Fragment num={1} inconnu angle={-5} /><Fragment num={2} inconnu angle={4} /><Fragment num={3} inconnu angle={-2} /></div>}
        </div>
        <h2 className="tuto-titre grave">{t.titre[0]}<em>{t.titre[1]}</em></h2>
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
