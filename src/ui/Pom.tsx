// Pom, animé en direct : une image déformée par une maille (respiration, balancement, vent), une houppe qui grandit ou s'envole,
// et un visage dessiné par-dessus (yeux et bouche) qui suit exactement la déformation.
import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from 'react'
export type Mood = 'calm' | 'happy' | 'joy' | 'wow' | 'squeeze' | 'sleep' | 'breathe' | 'flat' | 'tense'
export type PomHandle = { box: () => DOMRect | undefined; poke: () => void }
type Props = { mood?: Mood; puff?: number; gone?: number; wind?: number; night?: boolean; breath?: number | null; follow?: boolean; shadow?: boolean; zoom?: number; className?: string; label?: string; ref?: Ref<PomHandle> }
const base = import.meta.env.BASE_URL
const VS = `attribute vec2 p;attribute vec2 u;varying vec2 v;void main(){v=u;gl_Position=vec4(p*2.-1.,0.,1.);}`
const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float t,k,g,w,n;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 c=vec2(.497,.535),d=v-c;float r=length(d*vec2(1.,1.22));float ang=atan(d.x,-d.y);
  float side=1.-smoothstep(2.05,2.6,abs(ang)); // rien sous le menton
  float rf=.152;float th=max(r-rf,0.);
  float kk=mix(1.,k,side);float src=r>rf?rf+th/kk:r;
  // les filaments frémissent, davantage au bord et quand il y a du vent
  float e=smoothstep(.02,.24,th)*side;vec2 fl=vec2(sin(v.y*46.+t*2.1+sin(v.x*31.)),cos(v.x*43.+t*1.7))*(.0012+.0065*w)*e;
  vec2 uv=c+d*(src/max(r,1e-4))+fl;
  vec4 a=texture2D(A,uv);if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)a=vec4(0.);
  vec4 b=texture2D(B,v);
  // envol : la houppe part touffe par touffe (cellules), les plus hautes d'abord ; le reste du corps ne fait que fondre
  if(g<=.001){vec4 o=a;o.rgb=mix(o.rgb,o.rgb*vec3(.80,.83,1.02),n);gl_FragColor=o;return;}
  vec2 q0=v*21.;vec2 ip=floor(q0),fp=fract(q0);float qh=0.,lm=0.;float head=smoothstep(.0,.03,th)*side;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o2=vec2(float(i),float(j)),id=ip+o2;vec2 pt=o2+.2+.6*vec2(h(id),h(id+7.3))-fp;
    float m=h(id+3.1)*.62+(id.y/21.)*.5,lo=clamp((g-m*.78)/.24,0.,1.),r0=1.5*(1.-lo),di=1.-smoothstep(r0*.45,r0,length(pt));if(di>qh){qh=di;lm=lo;}}
  float q=mix(1.-smoothstep(.35,.9,g),min(1.,qh*1.6),head);
  if(g>=.999)q=0.;
  float glow=q*lm*head;
  vec4 o=mix(b,a,q);o.rgb+=vec3(.16,.13,.09)*glow*a.a;
  o.rgb=mix(o.rgb,o.rgb*vec3(.80,.83,1.02),n);
  gl_FragColor=o;}`
const G = 26
/** Déplace un point de l'image (0..1, y vers le bas). */
function warp(x: number, y: number, s: { sway: number; br: number; tilt: number; hop: number; sq: number }) {
  const h = Math.max(0, Math.min(1, (0.905 - y) / 0.82)); const c = Math.min(1, Math.max(0, (0.70 - y) / 0.12)); const cs = c * c * (3 - 2 * c)
  let X = 0.5 + (x - 0.5) * (1 - s.sq * 0.6 + s.br * 0.006), Y = 0.905 - (0.905 - y) * (1 + s.sq + s.br * 0.02)
  if (cs > 0) { const a = s.tilt * cs, px = 0.5, py = 0.665, dx = X - px, dy = Y - py; X = px + dx * Math.cos(a) - dy * Math.sin(a); Y = py + dx * Math.sin(a) + dy * Math.cos(a) }
  return [X + s.sway * h * Math.sqrt(h), Y - s.hop] as const
}
const FX = 508.8 / 1024, FY = 559 / 1024
let imgs: Promise<HTMLImageElement[]> | null = null
/** Les deux images de Pom, chargées une seule fois. */
export const load = () => (imgs ??= Promise.all(['full', 'bald'].map((n) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `${base}pom/${n}.webp` }))))
export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function Pom({ mood = 'calm', puff = 1, gone = 0, wind = 0, night = false, breath = null, follow = false, shadow = false, zoom = 1, className = '', label, ref }: Props) {
  const wrap = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), face = useRef<SVGGElement>(null), eyes = useRef<SVGGElement>(null)
  const P = useRef({ mood, puff, gone, wind, night, breath, follow, zoom }); P.current = { mood, puff, gone, wind, night, breath, follow, zoom }
  const poke = useRef(0); const [ok, setOk] = useState(true), [la, setLa] = useState(false)
  useImperativeHandle(ref, () => ({ box: () => wrap.current?.getBoundingClientRect(), poke: () => { poke.current = performance.now() } }))
  useEffect(() => {
    const c = cv.current!; const op = { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' as const }; const gl = (c.getContext('webgl2', op) ?? c.getContext('webgl', op)) as WebGLRenderingContext | null
    if (!gl) { setOk(false); return }
    let dead = false, raf = 0, prog: WebGLProgram; const still = reduced()
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x }
    prog = gl.createProgram()!; gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setOk(false); return }
    gl.useProgram(prog); const U = (n: string) => gl.getUniformLocation(prog, n); const u = { t: U('t'), k: U('k'), g: U('g'), w: U('w'), n: U('n') }
    const uv = new Float32Array((G + 1) * (G + 1) * 2), pos = new Float32Array(uv.length); const ix: number[] = []
    for (let j = 0, q = 0; j <= G; j++) for (let i = 0; i <= G; i++, q += 2) { uv[q] = i / G; uv[q + 1] = j / G }
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = j * (G + 1) + i; ix.push(a, a + 1, a + G + 1, a + 1, a + G + 2, a + G + 1) }
    const bp = gl.createBuffer(), bu = gl.createBuffer(), bi = gl.createBuffer(); const lp = gl.getAttribLocation(prog, 'p'), lu = gl.getAttribLocation(prog, 'u')
    gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const S = { k: 0.5 + 0.5 * puff, g: gone, w: wind, look: [0, 0], n: night ? 1 : 0 }; let target = [0, 0]; const t0 = performance.now()
    const mv = (e: PointerEvent) => { const b = c.getBoundingClientRect(); target = [Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / (b.width * 0.8))), Math.max(-1, Math.min(1, (e.clientY - b.top - b.height * 0.55) / (b.height * 0.8)))] }
    window.addEventListener('pointermove', mv, { passive: true }); window.addEventListener('pointerdown', mv, { passive: true })
    let vis = true; const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf && !dead) raf = requestAnimationFrame(draw) }); io.observe(c)
    const size = () => { const b = c.clientWidth * Math.max(0.2, P.current.zoom), d = Math.min(3, devicePixelRatio || 1); const s = Math.max(96, Math.ceil(Math.min(1440, b * d) / 48) * 48); if (c.width !== s) { c.width = c.height = s; gl.viewport(0, 0, s, s) } }
    let ready = false
    const draw = (now: number) => {
      raf = 0; if (dead) return; if (!ready || !vis || document.hidden) { if (vis) raf = requestAnimationFrame(draw); return }
      const t = still ? 1.2 : (now - t0) / 1000, q = P.current; size()
      const ease = (a: number, b: number, k: number) => (still ? b : a + (b - a) * k)
      S.k = ease(S.k, 0.5 + 0.5 * q.puff, 0.045); S.g = ease(S.g, q.gone, 0.16); S.w = ease(S.w, q.wind, 0.14); S.n = ease(S.n, q.night ? 1 : 0, 0.06)
      const lk = q.follow ? target : [Math.sin(t * 0.37) * 0.35, Math.sin(t * 0.23) * 0.2]; S.look[0] += (lk[0] - S.look[0]) * 0.07; S.look[1] += (lk[1] - S.look[1]) * 0.07
      const pk = still ? 9 : (now - poke.current) / 1000; const jig = pk < 0.9 ? Math.exp(-pk * 4.6) * Math.sin(pk * 21) : 0
      const joy = q.mood === 'joy' && !still ? Math.abs(Math.sin(t * 4.4)) : 0
      const br = q.breath != null ? q.breath * 2.6 - 1.3 : Math.sin(t * (q.mood === 'sleep' ? 1.15 : 1.75))
      const s = { sway: still ? 0 : Math.sin(t * 0.83) * 0.009 + Math.sin(t * 9 + 1) * 0.006 * S.w - S.w * 0.05, br, tilt: (still ? 0 : Math.sin(t * 0.61 + 1) * 0.024) + S.look[0] * 0.035 - S.w * 0.075 + jig * 0.05 + (q.mood === 'sleep' ? 0.1 : q.mood === 'flat' ? 0.05 : 0) + (q.mood === 'tense' && !still ? Math.sin(t * 34) * 0.0035 : 0), hop: joy * 0.045, sq: jig * 0.055 + (joy ? (joy - 0.5) * 0.045 : 0) + (q.mood === 'squeeze' || q.mood === 'tense' ? -0.022 : q.mood === 'flat' ? -0.03 : 0) }
      for (let j = 0, p = 0; j <= G; j++) for (let i = 0; i <= G; i++, p += 2) { const [x, y] = warp(i / G, j / G, s); pos[p] = x; pos[p + 1] = 1 - y }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0)
      gl.uniform1f(u.t, t); gl.uniform1f(u.k, S.k); gl.uniform1f(u.g, S.g); gl.uniform1f(u.w, S.w); gl.uniform1f(u.n, S.n); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0)
      // le visage suit
      const [a, b] = warp(FX, FY, s), [a2, b2] = warp(FX + 0.08, FY, s), [, b3] = warp(FX, FY - 0.05, s); const rot = Math.atan2(b2 - b, a2 - a), sx = Math.hypot(a2 - a, b2 - b) / 0.08, sy = Math.abs(b - b3) / 0.05
      face.current?.setAttribute('transform', `translate(${(a * 1024).toFixed(2)} ${(b * 1024).toFixed(2)}) rotate(${((rot * 180) / Math.PI).toFixed(2)}) scale(${sx.toFixed(4)} ${Math.max(0.9, Math.min(1.1, sy)).toFixed(4)})`)
      const bl = still ? 1 : blink(t); eyes.current?.setAttribute('transform', `translate(${(S.look[0] * 7).toFixed(2)} ${(S.look[1] * 5).toFixed(2)})`); eyes.current?.style.setProperty('--b', String(bl))
      raf = still ? 0 : requestAnimationFrame(draw); if (still) setTimeout(() => { if (!dead && !raf) raf = requestAnimationFrame(draw) }, 200)
    }
    void load().then((L) => { if (dead) return; L.forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.uniform1i(U(i ? 'B' : 'A'), i) }); ready = true; setLa(true); c.dataset.ready = '1'; if (!raf) raf = requestAnimationFrame(draw) }).catch(() => setOk(false))
    raf = requestAnimationFrame(draw)
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerdown', mv); gl.getExtension('WEBGL_lose_context')?.loseContext() }
  }, [])
  return (
    <div ref={wrap} className={`relative aspect-square ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {shadow && <><span className="absolute bottom-[5.4%] left-1/2 h-[7.5%] w-[38%] -translate-x-1/2 rounded-full blur-[14px]" style={{ background: night ? 'rgba(4,8,34,.5)' : 'rgba(24,48,20,.38)' }} /><span className="absolute bottom-[7.6%] left-1/2 h-[3.2%] w-[21%] -translate-x-1/2 rounded-full blur-[5px]" style={{ background: night ? 'rgba(4,8,34,.6)' : 'rgba(20,42,16,.5)' }} /></>}
      {ok ? <canvas ref={cv} className="absolute inset-0 h-full w-full" /> : <img src={`${base}pom/${gone > 0.5 ? 'bald' : 'calm'}.webp`} alt="" className="absolute inset-0 h-full w-full" />}
      {((ok && la) || (!ok && gone > 0.5)) && <svg viewBox="0 0 1024 1024" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" style={night ? { filter: 'brightness(.94)' } : undefined}><g ref={face} transform="translate(508.8 559)"><Face mood={mood} eyesRef={eyes} /></g></svg>}
    </div>
  )
}
const blink = (t: number) => { const c = t % 4.7, d = (t + 1.9) % 11.3; const f = (x: number) => (x < 0.16 ? Math.abs(x / 0.08 - 1) : 1); return Math.max(0.06, Math.min(f(c), f(d))) }

/** Le visage seul (repère : milieu entre les deux yeux). Sert aussi pour les humeurs du journal. */
export function Face({ mood, eyesRef }: { mood: Mood; eyesRef?: Ref<SVGGElement> }) {
  const ink = '#43203f'; const L = -86.9, R = 86.9
  const open = mood === 'calm' || mood === 'happy' || mood === 'wow'; const id = useId()
  const line = { fill: 'none', stroke: ink, strokeWidth: 8.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <>
      <defs><radialGradient id="pe" cx=".5" cy=".62" r=".62"><stop offset="0" stopColor="#7d4a72" /><stop offset=".55" stopColor="#4d2646" /><stop offset="1" stopColor="#2f1530" /></radialGradient></defs>
      <g ref={eyesRef}>
        {[L, R].map((x) => <g key={x} transform={`translate(${x} ${x < 0 ? 1.5 : -1.5})`}>
          {open && <g style={{ transform: 'scaleY(var(--b,1))', transformBox: 'fill-box', transformOrigin: '50% 60%' }}><ellipse rx={mood === 'wow' ? 28 : 25} ry={mood === 'wow' ? 38 : 34.5} fill="url(#pe)" /><ellipse cx="6" cy="-15" rx={mood === 'wow' ? 9 : 7.5} ry={mood === 'wow' ? 11 : 9.5} fill="#fff" /><ellipse cx="-7" cy="16" rx="5" ry="4" fill="#fff" opacity=".22" /></g>}
          {mood === 'joy' && <path d="M-26 8 Q0 -26 26 8" {...line} strokeWidth="9.5" />}
          {(mood === 'sleep' || mood === 'breathe') && <path d="M-25 -2 Q0 18 25 -2" {...line} />}
          {mood === 'flat' && <g transform={x > 0 ? 'scale(-1 1)' : undefined}><clipPath id={`${id}${x}`}><path d="M-34 12 Q-8 -4 34 -9 L34 46 L-34 46Z" /></clipPath><g clipPath={`url(#${id}${x})`}><ellipse cy="4" rx="25" ry="31" fill="url(#pe)" /><ellipse cx={x > 0 ? -5 : 6} cy="7" rx="6" ry="6.5" fill="#fff" opacity=".9" /></g><path d="M-29 10 Q-6 -5 27 -8" {...line} /></g>}
          {(mood === 'squeeze' || mood === 'tense') && <path d={x < 0 ? 'M-20 -17 L15 1 L-20 18' : 'M20 -17 L-15 1 L20 18'} {...line} strokeWidth="9.5" />}
        </g>)}
      </g>
      <g transform="translate(0 28)">
        {(mood === 'calm') && <path d="M-22 -3 Q0 16 22 -3" {...line} strokeWidth="6.5" />}
        {(mood === 'happy') && <path d="M-27 -5 Q0 27 27 -5 Z" fill="#8c2f3d" stroke={ink} strokeWidth="6" strokeLinejoin="round" />}
        {(mood === 'joy') && <><path d="M-36 -8 Q0 -2 36 -8 Q32 40 0 40 Q-32 40 -36 -8Z" fill="#8c2f3d" stroke={ink} strokeWidth="6" strokeLinejoin="round" /><path d="M-19 30 Q0 14 19 30 Q9 38 0 38 Q-9 38 -19 30Z" fill="#ff8a86" /></>}
        {(mood === 'wow') && <ellipse cy="8" rx="11" ry="14" fill="#8c2f3d" stroke={ink} strokeWidth="6" />}
        {(mood === 'sleep') && <path d="M-10 4 Q0 11 10 4" {...line} strokeWidth="6" />}
        {(mood === 'breathe') && <path d="M-17 0 Q0 13 17 0" {...line} strokeWidth="6.5" />}
        {(mood === 'flat') && <path d="M-13 9 Q0 3 13 9" {...line} strokeWidth="6.5" />}
        {(mood === 'tense') && <path d="M-20 7 Q-12 -4 -4 5 Q4 14 12 4 Q16 -1 20 3" {...line} strokeWidth="6.5" />}
        {(mood === 'squeeze') && <path d="M-17 8 Q-8 -2 0 6 Q8 14 17 4" {...line} strokeWidth="6.5" />}
      </g>
    </>
  )
}
