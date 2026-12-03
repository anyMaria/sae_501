import { useEffect, useRef, useState } from 'react'

export const base = (chemin: string) => `${import.meta.env.BASE_URL}${chemin}`.replace(/\/\.\//, '/')

export const reduireMouvement = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Petite vibration (tampon, lieu reconnu), quand le téléphone le permet. */
export function vibrer(ms: number | number[] = 12) {
  try { navigator.vibrate?.(ms) } catch { /* ignoré */ }
}

/** Générateur pseudo-aléatoire déterministe : même graine, même forme de papier. */
export function aleatoire(graine: number) {
  let s = graine * 2654435761 >>> 0
  return () => {
    s ^= s << 13; s >>>= 0
    s ^= s >>> 17
    s ^= s << 5; s >>>= 0
    return (s % 100000) / 100000
  }
}

/** Bord de papier irrégulier : polygone de clip-path qui « mange » un peu les bords. */
export function bordIrregulier(graine: number, amplitude = 1.4, pas = 3.2, creux: { haut?: boolean; bas?: boolean } = {}) {
  const r = aleatoire(graine + 7)
  const pts: string[] = []
  const j = () => r() * amplitude
  const n = Math.round(100 / pas)
  for (let i = 0; i <= n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${creux.haut ? j() * 1.6 : j()}%`)
  for (let i = 1; i <= n; i++) pts.push(`${(100 - j()).toFixed(2)}% ${((i / n) * 100).toFixed(2)}%`)
  for (let i = n - 1; i >= 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% ${(100 - (creux.bas ? j() * 1.6 : j())).toFixed(2)}%`)
  for (let i = n - 1; i >= 1; i--) pts.push(`${j().toFixed(2)}% ${((i / n) * 100).toFixed(2)}%`)
  return `polygon(${pts.join(',')})`
}

/** Bord déchiré en dents de scie (télégramme, tickets). */
export function barbes(graine: number, cote: 'bas' | 'haut' = 'bas', dents = 46, hauteur = 1.6) {
  const r = aleatoire(graine + 3)
  const h = (_x: number) => (r() * hauteur + 0.2).toFixed(2)
  const pts: string[] = []
  if (cote === 'bas') {
    pts.push('0% 0%', '100% 0%')
    for (let i = dents; i >= 0; i--) pts.push(`${((i / dents) * 100).toFixed(2)}% ${(100 - Number(h(i))).toFixed(2)}%`)
  } else {
    for (let i = 0; i <= dents; i++) pts.push(`${((i / dents) * 100).toFixed(2)}% ${h(i)}%`)
    pts.push('100% 100%', '0% 100%')
  }
  return `polygon(${pts.join(',')})`
}

/** Texte tapé à la machine (35 ms par caractère par défaut). */
export function useMachine(texte: string, actif = true, msParCar = 35, depart = 0) {
  const [n, setN] = useState(reduireMouvement() ? texte.length : 0)
  const ref = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (!actif) return
    if (reduireMouvement()) { setN(texte.length); return }
    setN(0)
    const t0 = performance.now() + depart
    const tick = (t: number) => {
      const k = Math.max(0, Math.floor((t - t0) / msParCar))
      setN(Math.min(texte.length, k))
      if (k < texte.length) ref.current = requestAnimationFrame(tick)
    }
    ref.current = requestAnimationFrame(tick)
    return () => { if (ref.current) cancelAnimationFrame(ref.current) }
  }, [texte, actif, msParCar, depart])
  return { texte: texte.slice(0, n), fini: n >= texte.length }
}

export function usePrecharge(urls: string[]) {
  const [pret, setPret] = useState(false)
  useEffect(() => {
    let restant = urls.length
    if (!restant) { setPret(true); return }
    urls.forEach((u) => {
      const i = new Image()
      const fin = () => { if (--restant === 0) setPret(true) }
      i.onload = i.onerror = fin
      i.src = base(u)
    })
  }, [urls.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  return pret
}

export const pad = (n: number) => String(n).padStart(2, '0')
