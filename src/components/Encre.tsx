import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { reduireMouvement, vibrer } from '../lib/utils'

/**
 * Transition « encre qui sèche » : une nappe d'encre organique recouvre l'écran
 * (la tache part d'un point), on change d'écran sous l'encre, puis elle se retire
 * en laissant une auréole brune qui sèche.
 * Dessinée par un shader WebGL (bruit fractal + seuil). Repli en fondu si WebGL manque.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uP; uniform float uSeed; uniform vec2 uO; uniform float uMode;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 asp = vec2(uRes.x / uRes.y, 1.);
  float d = distance(uv * asp, uO * asp);
  float lobes = fbm(uv * asp * 2.4 + uSeed);
  float detail = fbm(uv * asp * 11. + uSeed * 3.1);
  float field = d * 0.85 + lobes * 0.75 + detail * 0.07;
  float t = uP * 2.15 - 0.18;
  float e = t - field;
  float ink = smoothstep(0., 0.012, e);
  // bord ronge par le grain du papier
  float ronge = smoothstep(0.15, 0.7, detail + e * 7.);
  float a = ink * mix(1., ronge, smoothstep(0.09, 0., e));
  vec3 noir = vec3(0.105, 0.075, 0.05);
  vec3 bord = vec3(0.30, 0.20, 0.11);
  vec3 col = mix(bord, noir, smoothstep(0.0, 0.10, e));
  col += (detail - 0.5) * 0.035;
  vec4 outc = vec4(col * a, a);
  if (uMode > 0.5) {
    // retrait : l'encre sèche et laisse une auréole sépia derrière le front
    float s = smoothstep(-0.22, 0.0, e) * (1. - ink);
    float tache = s * (0.30 + 0.25 * detail) * smoothstep(0.0, 0.5, uP + 0.25);
    vec3 sepia = vec3(0.45, 0.30, 0.15);
    outc += vec4(sepia * tache, tache) * (1. - outc.a);
  }
  gl_FragColor = outc;
}`

interface Moteur {
  gl: WebGLRenderingContext
  prog: WebGLProgram
  loc: Record<string, WebGLUniformLocation | null>
}

function creerMoteur(canvas: HTMLCanvasElement): Moteur | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src); gl.compileShader(s)
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
  }
  const v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG)
  if (!v || !f) return null
  const prog = gl.createProgram()!
  gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
  const loc: Moteur['loc'] = {}
  for (const u of ['uRes', 'uP', 'uSeed', 'uO', 'uMode']) loc[u] = gl.getUniformLocation(prog, u)
  return { gl, prog, loc }
}

interface EncreCtx {
  /** Lance la transition : `changer` est appelé quand l'écran est entièrement sous l'encre. */
  jouer: (changer: () => void, origine?: [number, number]) => Promise<void>
}
const Ctx = createContext<EncreCtx>({ jouer: async (c) => c() })
export const useEncre = () => useContext(Ctx)

export function EncreProvider({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const moteur = useRef<Moteur | null>(null)
  const [actif, setActif] = useState(false)
  const [repli, setRepli] = useState(false)
  const occupe = useRef(false)
  const etat = useRef({ p: 0, mode: 0, seed: 1, o: [0.5, 0.5] as [number, number] })

  const dessiner = useCallback(() => {
    const m = moteur.current, c = canvas.current
    if (!m || !c) return
    const { gl, loc } = m
    gl.viewport(0, 0, c.width, c.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(loc.uRes, c.width, c.height)
    gl.uniform1f(loc.uP, etat.current.p)
    gl.uniform1f(loc.uSeed, etat.current.seed)
    gl.uniform2f(loc.uO, etat.current.o[0], etat.current.o[1])
    gl.uniform1f(loc.uMode, etat.current.mode)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }, [])

  useEffect(() => {
    if (!canvas.current) return
    moteur.current = creerMoteur(canvas.current)
    if (!moteur.current) setRepli(true)
  }, [])

  const jouer = useCallback<EncreCtx['jouer']>(async (changer, origine) => {
    if (occupe.current) { changer(); return }
    occupe.current = true
    const c = canvas.current
    if (reduireMouvement() || repli || !moteur.current || !c) {
      changer(); occupe.current = false; return
    }
    const r = c.parentElement!.getBoundingClientRect()
    const dpr = Math.min(devicePixelRatio || 1, 1.5)
    c.width = Math.round(r.width * dpr)
    c.height = Math.round(r.height * dpr)
    etat.current.seed = Math.random() * 40
    etat.current.o = origine ?? [0.3 + Math.random() * 0.4, 0.25 + Math.random() * 0.3]
    etat.current.mode = 0
    etat.current.p = 0
    setActif(true)
    dessiner()
    vibrer(18)
    await new Promise<void>((fin) => {
      gsap.to(etat.current, { p: 1, duration: 0.78, ease: 'power2.in', onUpdate: dessiner, onComplete: fin })
    })
    changer()
    // le nouvel écran se monte sous l'encre, puis elle se retire en séchant
    await new Promise((r2) => setTimeout(r2, 140))
    etat.current.mode = 1
    etat.current.o = [1 - etat.current.o[0], 1 - etat.current.o[1] * 0.6]
    etat.current.seed += 7.3
    await new Promise<void>((fin) => {
      etat.current.p = 1
      gsap.to(etat.current, { p: 0, duration: 1.25, ease: 'power1.inOut', onUpdate: dessiner, onComplete: fin })
    })
    setActif(false)
    occupe.current = false
  }, [dessiner, repli])

  const valeur = useMemo(() => ({ jouer }), [jouer])
  return (
    <Ctx.Provider value={valeur}>
      {children}
      <canvas ref={canvas} className="encre" style={{ display: actif ? 'block' : 'none' }} aria-hidden />
    </Ctx.Provider>
  )
}
