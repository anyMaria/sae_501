import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useGame } from '../state/game'
import { Bouton, EnTete, Etiquette, Fragment, Icone, Onglets, Ruban, Tampon, type Onglet } from '../components/Papier'
import { LIEUX, NB_LIEUX, ORDRE } from '../data/content'
import { distance, envoyerCarte, positionJoueur, viserCarte } from '../components/Carte3D'
import { pad } from '../lib/utils'

function useOnglets() {
  const { go } = useGame()
  return (o: Onglet) => go(o)
}

/* ————————————————————————————— PLAN : la carte 3D de Jean, plein écran ————————————————————————————— */
export function Plan() {
  const { saved, trouves, destination, go, termine } = useGame()
  const [ficheOuverte, setFicheOuverte] = useState(false)
  const [plein, setPlein] = useState(false)
  const [, setTic] = useState(0)
  const etiquette = useRef<HTMLDivElement>(null)
  const retour = saved.phase === 'return'
  const premier = trouves === 0
  const dest = destination

  useEffect(() => {
    const f = (e: Event) => setFicheOuverte(Boolean((e as CustomEvent).detail))
    const m = () => setTic((n) => n + 1)
    addEventListener('carte-fiche', f)
    addEventListener('carte-moi', m)
    return () => { removeEventListener('carte-fiche', f); removeEventListener('carte-moi', m) }
  }, [])
  // à l'ouverture : toute la carte, la prochaine destination bat en rouge
  useEffect(() => { viserCarte('ensemble') }, [dest])
  // la fiche de Jean se pose au-dessus de l'étiquette
  useEffect(() => {
    const h = etiquette.current?.offsetHeight ?? 0
    envoyerCarte({ bas: h + 10 })
  })

  const moi = positionJoueur()
  const depart = retour && saved.found.length ? LIEUX[saved.found[saved.found.length - 1]] : LIEUX.papin
  const m = dest ? Math.round((moi ? distance(moi, dest.plan) : distance(depart.plan, dest.plan)) * 1.25 / 10) * 10 : 0
  const minutes = Math.max(1, Math.round(m / 80))
  const connu = dest && (saved.found.includes(dest.id) || retour || premier)
  const arriver = () => {
    if (!dest) return
    if (retour) go('tv')
    else go('fiche', dest.id)
  }
  // Plein écran : toute l'interface disparaît, la carte occupe tout l'espace
  const pleinEcran = (oui: boolean) => {
    setPlein(oui)
    envoyerCarte({ plein: oui })
    if (oui) document.documentElement.requestFullscreen?.().catch(() => {})
    else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
  }
  useEffect(() => () => { envoyerCarte({ plein: false }) }, [])
  useEffect(() => {
    const f = () => { if (!document.fullscreenElement && plein) { setPlein(false); envoyerCarte({ plein: false }) } }
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [plein])

  if (plein) {
    return (
      <section className="ecran plan-3d sans-anim">
        <button className="plan-quitter-plein" onClick={() => pleinEcran(false)} aria-label="Quitter le plein écran"><Icone nom="fermer" taille={20} /></button>
      </section>
    )
  }

  return (
    <section className="ecran plan-3d sans-anim">
      <div className="plan-bas" ref={etiquette}>
      <div className="plan-outils">
        <button className="outil-carnet" onClick={() => go('archives')}><Icone nom="recit" taille={22} /><span>Carnet</span></button>
        <span className="plan-outils-groupe">
          <button className="outil" onClick={() => viserCarte('ensemble')}><Icone nom="boussole" taille={20} /><span className="label">Tout voir</span></button>
          <button className="outil" onClick={() => viserCarte('moi')} disabled={!moi}><Icone nom="lieu" taille={20} /><span className="label">Moi</span></button>
          <button className="outil" onClick={() => pleinEcran(true)}><Icone nom="plein" taille={20} /><span className="label">Plein écran</span></button>
        </span>
      </div>
      {!ficheOuverte && (
        <div className="plan-etiquette">
          {termine ? (
            <Etiquette>
              <p className="label">Dossier complet</p>
              <h2 className="titre-l">Six lieux <em>retrouvés</em></h2>
              <Bouton variante="encre" onClick={() => go('final')}>Lire la phrase finale</Bouton>
            </Etiquette>
          ) : dest && (
            <Etiquette>
              <button className="etiquette-viser" onClick={() => viserCarte('lieu', dest.id)}>
                <p className="label">{retour ? 'Retour à Denis-Papin' : premier ? 'Point de départ' : 'Prochaine escale'}</p>
                <h2 className="titre-l">{connu ? <>{dest.titre[0]}<em>{dest.titre[1]}</em></> : <>Lieu n° {pad(dest.num)} : <em>?</em></>}</h2>
              </button>
              <div className="etiquette-table">
                <div><span className="label">{moi ? 'Depuis vous' : 'Depuis'}</span><b>{moi ? 'GPS' : depart.id === 'papin' ? 'Papin' : depart.court}</b></div>
                <div><span className="label">Distance</span><b>{m >= 1000 ? `${(m / 1000).toFixed(1).replace('.', ',')} km` : `${m} m`}</b></div>
                <div><span className="label">À pied</span><b>{minutes} min</b></div>
              </div>
              {!connu && <Bouton variante="contour" icone="recit" onClick={() => go('enigmes')}>Relire l’énigme</Bouton>}
              <Bouton variante="encre" onClick={arriver}>{premier ? 'Je suis à Papin' : retour ? 'Je suis à Papin' : 'Je suis sur place'}</Bouton>
            </Etiquette>
          )}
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
      <EnTete debut="Archives" italique="" trouves={trouves} />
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
                  <b>{ok ? l.oeuvre.titre : '?'}</b>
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
              ? <div key={id} className="tampon-case"><Tampon forme="rond" haut="BLOIS" centre={pad(LIEUX[id].num)} bas={saved.dates[id]} angle={ANGLES[i]} taille={86} frappe={false} style={{ position: 'relative' }} /></div>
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
        <p className="manuscrit note-rouge">{manque > 0 ? `Il manque ${manque} fragment${manque > 1 ? 's' : ''}. Denis Papin vous guidera.` : 'La phrase est complète.'}</p>
      </div>
      <div className="bas pad"><Bouton variante="papier" onClick={() => go('archives')}>Retour aux archives</Bouton></div>
    </section>
  )
}

/* ————————————————————————————— ÉNIGMES ————————————————————————————— */
/** Les sept premiers mots, pour donner envie d'ouvrir la fiche. */
const septMots = (t: string) => { const m = t.split(/\s+/); return m.length > 7 ? m.slice(0, 7).join(' ').replace(/[,.;:]$/, '') + '…' : t }

export function Enigmes() {
  const { saved, trouves, cible, go } = useGame()
  const choisir = useOnglets()
  const liste = ORDRE.map((id) => {
    const l = LIEUX[id]
    const resolue = saved.found.includes(id)
    const recue = resolue || id === 'papin' || (cible?.id === id && saved.phase === 'quest')
    return { l, resolue, recue }
  })
  const style = (i: number): CSSProperties => ({ ['--rot' as string]: `${[-0.6, 0.5, -0.3, 0.7, -0.5, 0.4][i]}deg` })
  return (
    <section className="ecran enigmes">
      <Onglets actif="enigmes" onChoisir={choisir} />
      <EnTete debut="Énigmes" italique="" trouves={trouves} />
      <div className="defile pad enigmes-liste">
        {liste.map(({ l, resolue, recue }, i) => (
          <article key={l.id} className={`enigme ${recue ? '' : 'scellee'} ${resolue ? 'resolue' : ''}`} style={style(i)}>
            <header className="enigme-tete">
              <span className="label">Énigme n° {pad(l.num)}</span>
              {resolue && <span className="enigme-statut label">Résolue · {saved.dates[l.id]}</span>}
              {recue && !resolue && <span className="enigme-statut label en-cours">En cours</span>}
            </header>
            {recue ? (
              <>
                <p className="enigme-question">{l.enigme.question}</p>
                <p className="manuscrit enigme-aide">{l.enigme.aide}</p>
                {resolue ? (
                  <button className="enigme-reponse" onClick={() => go('fiche', l.id)}>
                    <p className="label">Réponse</p>
                    <p className="enigme-reponse-titre">{l.titre[0]}<em>{l.titre[1]}</em></p>
                    <p className="enigme-reponse-oeuvre">Œuvre : <b>{l.oeuvre.titre}</b>, {l.oeuvre.artiste}</p>
                    <p>{septMots(l.enigme.reponse)}</p>
                    <span className="lien-rouge label">Lire la fiche →</span>
                  </button>
                ) : (
                  <p className="enigme-attente">?</p>
                )}
              </>
            ) : (
              <div className="enigme-scellee"><span className="point-q">?</span><p>Denis Papin vous guidera.</p></div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
