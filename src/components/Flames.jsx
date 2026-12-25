import { useEffect, useRef } from 'react'

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'
const FRAG = `
precision highp float;
uniform vec2 res; uniform float time; uniform float heat; uniform vec2 reach;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 r = mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ v += a*noise(p); p = r*p*2.03; a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  float side = step(.5, uv.x);
  float d = mix(uv.x, 1. - uv.x, side) * res.x / res.y;  // distance from the nearest side, in screen heights
  float y = uv.y, t = time * .55 + side * 37.;
  float glow = heat * .16 * exp(-d*4.5) * exp(-y*1.6);     // light thrown on the room
  if (d > reach.x * 1.15 + .12 || y > reach.y * 1.35) { gl_FragColor = vec4(vec3(1.,.36,.08)*glow, glow*.4); return; }
  // slow sideways sway, stronger higher up
  float sway = (fbm(vec2(y*1.6 - t*.7, t*.2)) - .5) * (.04 + y*.26);
  float dx = d + sway;
  // tongues: noise stretched upwards, dragged by a second layer of noise
  vec2 q = vec2(dx * 10., y * 2.6 - t * 1.5);
  vec2 warp = vec2(fbm(q + vec2(1.7, -t*.4)), fbm(q*1.4 + vec2(5.2, -t*.6))) - .5;
  float n = fbm(q + warp * 2.6);
  float lick = pow(1. - abs(2. * fbm(q * vec2(1.1, .8) + warp * 1.6 + 9.) - 1.), 2.2);  // bright filaments
  float width = reach.x * (1. - .5 * y / reach.y);
  float body = clamp(1. - dx / width, 0., 1.);
  float top = reach.y * (.4 + 1.1 * fbm(vec2(d*6. - 3., t*.5 + side*4.)));
  float fall = clamp(1. - y / top, 0., 1.);
  float f = pow(body, .75) * pow(fall, .7) * 1.25 + (n - .5) * 1.25 - .34;
  f = clamp(f, 0., 1.) * (.42 + .75 * lick) * heat;
  vec3 c = mix(vec3(.22,.02,.0), vec3(.86,.20,.02), smoothstep(.02,.34,f));
  c = mix(c, vec3(1.,.52,.10), smoothstep(.3,.6,f));
  c = mix(c, vec3(1.,.86,.52), smoothstep(.6,.95,f));
  float a = smoothstep(.0,.42,f);
  gl_FragColor = vec4(c*a + vec3(1.,.36,.08)*glow, a*.92 + glow*.4);
}`

// Procedural fire on both edges of the stage. `heat.current` (0 to 1) is driven by scroll;
// nothing is drawn while it is 0 or the stage is off screen.
export default function Flames({ heat }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
    if (!gl) return
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s }
    const pr = gl.createProgram()
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0)
    const u = Object.fromEntries(['res', 'time', 'heat', 'reach'].map((n) => [n, gl.getUniformLocation(pr, n)]))
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, visible = false, blank = true, last = 0

    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(0.5, 320 / h) // fire is soft: a small buffer is plenty
      cv.width = Math.max(1, w * k); cv.height = Math.max(1, h * k)
      gl.viewport(0, 0, cv.width, cv.height)
      gl.uniform2f(u.res, cv.width, cv.height)
      const aspect = w / h
      gl.uniform2f(u.reach, aspect < 0.9 ? aspect * 0.3 : Math.min(0.3, aspect * 0.145), aspect < 0.9 ? 0.3 : 0.86)
    }
    const draw = (now) => {
      raf = visible ? requestAnimationFrame(draw) : 0
      if (now - last < 38) return // about 25 fps is enough for fire
      last = now
      const h = heat.current
      if (h < 0.01) { if (!blank) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); blank = true; cv.style.visibility = 'hidden' } return }
      if (blank) { blank = false; cv.style.visibility = 'visible' }
      gl.uniform1f(u.time, still ? 12 : (now / 1000) % 600); gl.uniform1f(u.heat, h)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw) }); io.observe(cv)
    return () => { visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
  }, [heat])
  return <canvas ref={ref} className="flames" aria-hidden="true" />
}
