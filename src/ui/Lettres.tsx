// Les mots sont faits de graines : ils quittent la tête de Pom et se posent en lettres. Quand on souffle, les lettres repartent en graines.
import { useEffect, useRef } from 'react'
import { reduced } from './Pom'
type From = { x: number; y: number; r: number }
type Api = { form: (el: HTMLElement, from: From, night: boolean) => void; scatter: (el: HTMLElement, night: boolean) => (p: number) => void }
let api: Api | null = null
/** Pose le texte de « el ». Rend le délai (ms) au bout duquel il faut le montrer pour de vrai. */
export const poser = (el: HTMLElement | null, from: From | undefined, night: boolean) => { if (!el || !from || !api || reduced()) return 0; api.form(el, from, night); return 900 }
/** Prépare l'envol. On lui donne ensuite l'avancée du souffle, de 0 à 1. */
export const envoler = (el: HTMLElement | null, night: boolean) => (el && api && !reduced() ? api.scatter(el, night) : () => {})
/** À quel moment du souffle part ce qui se trouve à (x, y), fractions du bloc : la gauche d'abord, le vent l'emporte. */
export const seuil = (x: number, y: number) => 0.06 + x * 0.6 + y * 0.12
const VS = `attribute vec2 o;attribute vec4 r;attribute float t0;uniform vec2 res;uniform float now,mode,dpr;uniform vec3 from;varying float a,c;
void main(){vec2 p;float s;
  if(mode<.5){float d=r.x*.26+r.y*.34,k=clamp((now-t0-d)/(.62+r.z*.3),0.,1.),e=1.-pow(1.-k,3.);float an=r.z*6.2832;
    vec2 st=from.xy+vec2(cos(an),sin(an))*from.z*sqrt(r.w),v=o-st;vec2 n=normalize(v+vec2(.001));p=mix(st,o,e)+vec2(-n.y,n.x)*sin(e*3.1416)*(r.y-.5)*150.;p.y-=sin(e*3.1416)*46.*r.x;
    a=smoothstep(0.,.1,k)*(1.-smoothstep(1.02,1.42,now-t0));c=smoothstep(.7,1.,k);s=mix(4.2,1.75,e)*(.8+.5*r.x);
  }else{if(t0<0.){gl_Position=vec4(2.,2.,0.,1.);gl_PointSize=0.;a=0.;c=0.;return;}
    float u=now-t0,q=clamp(u/(1.5+1.9*r.x),0.,1.),g=1.-exp(-u*2.);
    p=o+vec2(-1.,-.58)*(70.+260.*r.y*r.y)*g*u*.6+vec2(sin(u*(1.8+2.*r.z)+r.w*6.28),cos(u*(1.5+2.*r.w)+r.z*6.28))*(8.+30.*r.x)*g;
    a=1.-smoothstep(.5,1.,q);c=1.-smoothstep(0.,.2,u);s=mix(1.8,3.6,g)*(.7+.8*r.z);}
  gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);gl_PointSize=s*dpr;}`
const FS = `precision mediump float;varying float a,c;uniform vec3 ink,lum;void main(){float d=length(gl_PointCoord-.5)*2.,m=1.-smoothstep(.45,1.,d);gl_FragColor=vec4(mix(lum,ink,c),1.)*m*a;}`
const MAX = 3200
/** Lit la forme exacte du texte affiché, caractère par caractère, et y choisit des points au hasard. */
function points(el: HTMLElement, root: DOMRect, n: number) {
  const b = el.getBoundingClientRect(), k = 2, w = Math.ceil(b.width + 24), h = Math.ceil(b.height + 24); if (w < 8 || h < 8) return null; const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const g = cv.getContext('2d', { willReadFrequently: true })!; g.scale(k, k); g.fillStyle = '#000'; g.textBaseline = 'alphabetic'
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const rg = document.createRange()
  for (let t = walk.nextNode(); t; t = walk.nextNode()) { const cs = getComputedStyle(t.parentElement!); g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = g.measureText('x'), up = m.fontBoundingBoxAscent, all = up + m.fontBoundingBoxDescent; const s = t.textContent ?? ''; for (let i = 0; i < s.length; i++) { if (!s[i].trim()) continue; rg.setStart(t, i); rg.setEnd(t, i + 1); const q = rg.getBoundingClientRect(); if (!q.width) continue; g.fillText(s[i], q.left - b.left + 12, q.top - b.top + 12 + (q.height - all) / 2 + up) } }
  const d = g.getImageData(0, 0, w * k, h * k).data, ok: number[] = []; for (let i = 3, j = 0; i < d.length; i += 4, j++) if (d[i] > 120) ok.push(j); if (!ok.length) return null
  const N = Math.min(n, ok.length), o = new Float32Array(N * 2), f = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const j = ok[(Math.random() * ok.length) | 0], x = (j % (w * k)) / k - 12, y = ((j / (w * k)) | 0) / k - 12; o[i * 2] = b.left - root.left + x; o[i * 2 + 1] = b.top - root.top + y; f[i * 2] = x / b.width; f[i * 2 + 1] = y / b.height }
  return { N, o, f }
}
const rgb = (c: string): [number, number, number] => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [38, 26, 59]; return /srgb/.test(c) ? [m[0], m[1], m[2]] : [m[0] / 255, m[1] / 255, m[2] / 255] }
export function Lettres() {
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cv.current!; const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!gl) return
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x }; const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr)
    const U = (n: string) => gl.getUniformLocation(pr, n), A = (n: string) => gl.getAttribLocation(pr, n); const u = { res: U('res'), now: U('now'), mode: U('mode'), dpr: U('dpr'), from: U('from'), ink: U('ink'), lum: U('lum') }
    const bo = gl.createBuffer(), br = gl.createBuffer(), bt = gl.createBuffer(); const bind = (b: WebGLBuffer, n: string, k: number) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(A(n)); gl.vertexAttribPointer(A(n), k, gl.FLOAT, false, 0, 0) }
    const R = new Float32Array(MAX * 4).map(() => Math.random()); gl.bindBuffer(gl.ARRAY_BUFFER, br); gl.bufferData(gl.ARRAY_BUFFER, R, gl.STATIC_DRAW); bind(br, 'r', 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    let raf = 0, N = 0, until = 0; const t00 = performance.now(), T = () => (performance.now() - t00) / 1000
    const draw = () => { raf = 0; const now = T(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (now > until) { c.style.visibility = 'hidden'; return } gl.uniform1f(u.now, now); gl.drawArrays(gl.POINTS, 0, N); raf = requestAnimationFrame(draw) }
    const setup = (el: HTMLElement, night: boolean, n: number) => { const a = c.getBoundingClientRect(); const p = points(el, a, n); if (!p) return null; const d = Math.min(3, devicePixelRatio || 1), W = Math.round(a.width * d), H = Math.round(a.height * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H } gl.viewport(0, 0, W, H); gl.uniform2f(u.res, a.width, a.height); gl.uniform1f(u.dpr, d); gl.uniform3f(u.ink, ...rgb(getComputedStyle(el).color)); if (night) gl.uniform3f(u.lum, 1, 0.86, 0.56); else gl.uniform3f(u.lum, 1, 0.99, 0.95); N = p.N; gl.bindBuffer(gl.ARRAY_BUFFER, bo); gl.bufferData(gl.ARRAY_BUFFER, p.o, gl.DYNAMIC_DRAW); bind(bo, 'o', 2); return p }
    const times = (a: Float32Array) => { gl.bindBuffer(gl.ARRAY_BUFFER, bt); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); bind(bt, 't0', 1) }; const run = () => { c.style.visibility = 'visible'; if (!raf) raf = requestAnimationFrame(draw) }
    api = {
      form: (el, f, night) => { if (!setup(el, night, 2600)) return; const now = T(); times(new Float32Array(N).fill(now)); gl.uniform1f(u.mode, 0); gl.uniform3f(u.from, f.x, f.y, f.r); until = now + 1.6; run() },
      scatter: (el, night) => { const p = setup(el, night, MAX); if (!p) return () => {}; const t0 = new Float32Array(N).fill(-1), th = Float32Array.from({ length: N }, (_, i) => seuil(p.f[i * 2], p.f[i * 2 + 1]) + (Math.random() - 0.35) * 0.16); gl.uniform1f(u.mode, 1); let last = 0; return (q) => { if (q <= last) return; last = q; const now = T(); let ch = false; for (let i = 0; i < N; i++) if (t0[i] < 0 && th[i] < q) { t0[i] = now; ch = true } if (ch) { times(t0); gl.uniform1f(u.mode, 1); until = now + 3.6; run() } } },
    }
    return () => { api = null; cancelAnimationFrame(raf); gl.getExtension('WEBGL_lose_context')?.loseContext() }
  }, [])
  return <canvas ref={cv} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 35 }} />
}
