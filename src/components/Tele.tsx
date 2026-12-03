import type { CSSProperties } from 'react'
import type { TvColor } from '../data/content'

export const COULEURS_TELE: Record<TvColor, string> = {
  vert: '#3ed59a', bleu: '#4a8fe0', rose: '#f2679a', jaune: '#f2c230', orange: '#f08a3c', violet: '#8c6ae0', rouge: '#e0483c',
}

/** Le téléviseur (clin d'œil à Pythagoras de Nam June Paik) : une couleur par lieu. */
export function Tele({ couleur, taille = 260, allumee = true, className = '', style }: { couleur: TvColor; taille?: number; allumee?: boolean; className?: string; style?: CSSProperties }) {
  const c = COULEURS_TELE[couleur]
  return (
    <svg className={`tele ${allumee ? 'allumee' : ''} ${className}`} style={{ ...style, ['--tv' as string]: c }} viewBox="0 0 300 240" width={taille} height={(taille * 240) / 300} aria-hidden>
      <defs>
        <radialGradient id={`ec-${couleur}`} cx="50%" cy="50%" r="65%">
          <stop offset="0" stopColor={allumee ? c : '#1c1d1b'} stopOpacity={allumee ? 0.95 : 1} />
          <stop offset="0.6" stopColor={allumee ? '#0d2a20' : '#111211'} />
          <stop offset="1" stopColor="#060807" />
        </radialGradient>
        <filter id={`lueur-${couleur}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
        <clipPath id={`ecran-${couleur}`}><rect x="30" y="38" width="170" height="146" rx="34" /></clipPath>
      </defs>
      {allumee && <ellipse cx="115" cy="112" rx="120" ry="104" fill={c} opacity="0.28" filter={`url(#lueur-${couleur})`} />}
      <rect x="10" y="22" width="280" height="188" rx="30" fill={c} />
      <rect x="10" y="22" width="280" height="188" rx="30" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="2" />
      <rect x="22" y="30" width="256" height="16" rx="8" fill="rgba(255,255,255,.22)" />
      <rect x="20" y="30" width="190" height="168" rx="42" fill="#0a0c0b" />
      <rect x="30" y="38" width="170" height="146" rx="34" fill={`url(#ec-${couleur})`} />
      <g clipPath={`url(#ecran-${couleur})`} className="tele-lignes">
        {Array.from({ length: 19 }, (_, i) => <rect key={i} x="30" y={40 + i * 7.8} width="170" height="1.6" fill="rgba(0,0,0,.35)" />)}
        <path d="M44 56 Q60 44 120 44" stroke="rgba(255,255,255,.28)" strokeWidth="6" strokeLinecap="round" fill="none" />
      </g>
      <circle cx="244" cy="76" r="14" fill="#0a0c0b" /><circle cx="244" cy="76" r="8" fill="#e9e5da" />
      <circle cx="244" cy="116" r="14" fill="#0a0c0b" /><circle cx="244" cy="116" r="8" fill="#e9e5da" />
      {[152, 162, 172, 182].map((y) => <rect key={y} x="228" y={y} width="32" height="3.6" rx="1.8" fill="#0a0c0b" opacity=".85" />)}
      <rect x="48" y="208" width="30" height="14" rx="3" fill="#161715" />
      <rect x="222" y="208" width="30" height="14" rx="3" fill="#161715" />
    </svg>
  )
}
