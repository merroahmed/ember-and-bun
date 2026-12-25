// Cuts the bacon cheeseburger photograph into one transparent image per ingredient.
// Every visible pixel comes from the original photo. Only the small areas hidden behind
// another ingredient (e.g. patty behind a cheese drip) are filled, from neighbouring pixels.
// Run: npm run cut-layers
import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const SRC = '5bf04681968a24f3ef5dc7fa5521ac7b.jpg'
const OUT = 'public/menu/bacon-cheeseburger'
const K = 2 // work at 2x so the edges stay smooth
const W = 670 * K, H = 1200 * K, N = W * H

const { data: px } = await sharp(SRC).resize(W, H, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true })

/* ---------- helpers ---------- */
const spline = (pts) => {
  const n = pts.length, p = (i) => pts[(i + n) % n]
  let d = `M${p(0)}`
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    d += `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`
  }
  return d + 'Z'
}
const mask = async (...shapes) => {
  const d = shapes.map((s) => (typeof s === 'string' ? s : spline(s))).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 670 1200"><rect width="670" height="1200"/><path d="${d}" fill="#fff" fill-rule="evenodd"/></svg>`
  const b = await sharp(Buffer.from(svg)).removeAlpha().extractChannel(0).raw().toBuffer()
  return Float32Array.from(b, (v) => v / 255)
}
const poly = (pts) => 'M' + pts.join('L') + 'Z'
const blur = async (m, s) => {
  const b = await sharp(Buffer.from(Uint8Array.from(m, (v) => v * 255)), { raw: { width: W, height: H, channels: 1 } }).blur(s).extractChannel(0).raw().toBuffer()
  return Float32Array.from(b, (v) => v / 255)
}
const ss = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const map = (f) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = f(i, (i % W) / K, Math.floor(i / W) / K); return o }

/* ---------- backdrop model: smooth quadratic fit per channel ---------- */
const basis = (x, y) => { x = x / 335 - 1; y = y / 600 - 1; return [1, x, y, x * x, x * y, y * y, y * y * y] }
const samples = []
for (let y = 20; y < 1060; y += 12) for (const x of [12, 30, 48, 62, 612, 628, 645, 660]) samples.push([x, y])
for (let x = 80; x < 600; x += 14) for (const y of [20, 40, 60, 75]) samples.push([x, y])
const solve = (A, b) => {
  const n = b.length
  for (let i = 0; i < n; i++) {
    let m = i; for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r
    ;[A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]]
    for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i] }
  }
  return b.map((v, i) => v / A[i][i])
}
const coef = [0, 1, 2].map((ch) => {
  const A = Array.from({ length: 7 }, () => Array(7).fill(0)), b = Array(7).fill(0)
  for (const [x, y] of samples) { const B = basis(x, y), v = px[(y * K * W + x * K) * 3 + ch]; B.forEach((p, i) => { b[i] += p * v; B.forEach((q, j) => (A[i][j] += p * q)) }) }
  return solve(A, b)
})
const bgCalc = (i) => { const B = basis((i % W) / K, Math.floor(i / W) / K); return coef.map((c) => c.reduce((s, v, j) => s + v * B[j], 0)) }

const bgMap = new Float32Array(N * 3); for (let i = 0; i < N; i++) bgMap.set(bgCalc(i), i * 3)
const bgAt = (i) => [bgMap[i * 3], bgMap[i * 3 + 1], bgMap[i * 3 + 2]]

/* ---------- foreground: distance from backdrop, ignoring steam (which only shifts toward white) ---------- */
const fg = map((i) => {
  const b = bgAt(i), d = [0, 1, 2].map((c) => px[i * 3 + c] - b[c])
  const w = b.map((v) => 255 - v), L = Math.hypot(...w), t = Math.max(0, (d[0] * w[0] + d[1] * w[1] + d[2] * w[2]) / L)
  return ss(Math.hypot(...d.map((v, c) => v - (t * w[c]) / L)), 16, 44)
})
const R = (i) => px[i * 3], G = (i) => px[i * 3 + 1], B = (i) => px[i * 3 + 2]

// silhouette = drawn outline, trimmed by colour at the edge and solid inside
const cut = async (shape, inset = 5) => {
  const m = await mask(...shape), soft = await blur(m, inset * K * 0.6)
  return map((i) => Math.min(m[i], Math.max(fg[i], ss(soft[i], 0.8, 0.97))))
}
// flood fill: visit every connected region where test(i) is true, report its pixels
const queue = new Int32Array(N)
const regions = (test, visit) => {
  const seen = new Uint8Array(N)
  for (let s = 0; s < N; s++) {
    if (seen[s] || !test(s)) continue
    let head = 0, tail = 0
    const push = (j) => { if (!seen[j] && test(j)) { seen[j] = 1; queue[tail++] = j } }
    push(s)
    while (head < tail) { const i = queue[head++], x = i % W; if (i >= W) push(i - W); if (i < N - W) push(i + W); if (x) push(i - 1); if (x < W - 1) push(i + 1) }
    visit(tail)
  }
}
// fill enclosed holes (specular highlights read as backdrop)
const fillHoles = (a, max = 2600) => {
  const out = Float32Array.from(a)
  regions((i) => a[i] <= 0.6, (n) => { if (n < max) for (let q = 0; q < n; q++) out[queue[q]] = 1 })
  return out
}
// drop stray specks
const keepBig = (a, min = 900) => {
  const out = Float32Array.from(a)
  regions((i) => a[i] >= 0.08, (n) => { if (n < min) for (let q = 0; q < n; q++) out[queue[q]] = 0 })
  return out
}

/* ---------- ingredient outlines, in photo coordinates ---------- */
const box = (x0, y0, x1, y1) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])
const BUN_TOP = [[128,232],[128,215],[132,195],[143,175],[158,155],[178,137],[204,120],[235,107],[265,99],[300,93],[340,91],[375,93],[405,98],[438,109],[468,122],[490,137],[508,154],[522,174],[533,196],[541,219],[543,238],[537,252],[525,259],[500,266],[470,271],[430,276],[390,279],[340,279],[300,279],[250,275],[215,272],[180,267],[150,261],[135,257],[130,246]]
const BUN_BASE = [[131,985],[132,970],[137,961],[160,952],[200,945],[260,940],[340,938],[430,941],[500,950],[538,957],[545,966],[545,985],[544,1000],[539,1016],[530,1027],[515,1037],[490,1047],[460,1054],[430,1060],[395,1063],[360,1066],[340,1068],[320,1067],[290,1065],[250,1063],[232,1062],[200,1054],[170,1045],[152,1037],[141,1023],[135,1005]]
const PICKLES = [
  [[140,832],[141,818],[144,802],[152,795],[170,790],[200,787],[235,785],[262,785],[275,787],[279,792],[278,803],[270,814],[255,819],[235,824],[215,830],[195,834],[175,836],[155,834]],
  [[315,801],[316,790],[321,785],[340,784],[360,782],[378,779],[396,774],[415,774],[430,779],[442,789],[451,801],[451,815],[448,831],[440,838],[425,841],[405,839],[385,835],[365,828],[345,819],[325,810]],
  [[428,778],[450,775],[480,773],[510,773],[535,777],[547,786],[549,800],[548,816],[540,820],[520,820],[500,819],[475,817],[455,816],[447,800]],
]
const ONION_1 = [[[150,857],[152,866],[162,872],[185,874],[215,874],[250,871],[290,865],[330,857],[360,850],[380,843],[392,835],[385,826],[360,812],[340,804],[318,802],[290,804],[262,811],[235,819],[200,828],[170,838],[155,848]],
  [[165,851],[172,845],[190,838],[215,833],[250,827],[280,820],[305,815],[320,813],[342,817],[362,824],[368,831],[355,838],[330,844],[300,850],[265,855],[230,858],[195,858],[172,857]]]
const ONION_2 = [[[289,840],[290,847],[298,851],[318,860],[340,868],[365,875],[400,881],[440,885],[480,884],[510,879],[530,869],[541,856],[541,845],[531,835],[510,826],[480,819],[450,816],[400,813],[340,812],[310,815],[295,825]],
  [[302,837],[306,830],[318,825],[340,822],[360,821],[400,821],[450,826],[475,830],[500,836],[517,844],[522,852],[517,859],[500,865],[470,868],[430,867],[400,864],[370,861],[345,856],[318,848],[305,843]]]
const PATTY_FLOOR = [[180,686],[205,690],[225,692],[245,695],[262,694],[280,691],[300,691],[320,689],[340,689],[360,688],[380,687],[400,686],[420,685],[440,682],[452,679],[480,677],[510,672],[560,650]]

/* ---------- masks ---------- */
const a = {}
a.crown = await cut([BUN_TOP], 4)

const baconZone = await mask(poly([[80,282],[590,282],[590,428],[478,428],[476,411],[172,411],[170,428],[80,428]]))
a.bacon = keepBig(fillHoles(map((i) => baconZone[i] * fg[i]), 900))

const DRIPS = [
  [[196,500],[212,518],[224,530],[232,548],[239,565],[240,580],[236,590],[226,598],[221,610],[223,622],[232,629],[243,628],[252,620],[262,617],[269,609],[267,600],[260,592],[256,578],[256,560],[262,545],[272,530],[284,515],[296,500]],
  [[366,496],[374,510],[381,530],[383,550],[380,562],[380,575],[386,581],[394,582],[402,579],[404,570],[401,555],[398,540],[400,520],[412,498]],
  [[436,496],[442,508],[445,520],[447,540],[446,555],[443,570],[436,580],[440,586],[450,588],[457,585],[453,573],[450,560],[450,540],[450,520],[456,505],[466,494]],
]
const drips = map(((ms) => (i) => Math.max(...ms.map((m) => m[i])))(await Promise.all(DRIPS.map((d) => mask(d)))))
const cheeseZone = await mask(poly([[130,440],[250,410],[440,410],[560,440],[560,541],[492,541],[492,523],[178,523],[178,541],[130,541]]))
a.cheese = keepBig(fillHoles(map((i, x, y) => Math.max(cheeseZone[i] * fg[i], drips[i] * (y < 531 ? fg[i] : 1))), 3000))

const PATTY_TOP = [[110,600],[128,590],[150,578],[175,567],[200,560],[225,552],[262,543],[280,539],[300,541],[318,539],[330,533],[390,533],[410,536],[440,540],[480,540],[497,550],[522,555],[542,568],[556,583],[570,600]]
const pattyZone = await mask(poly([...PATTY_TOP, [570,650], ...[...PATTY_FLOOR].reverse(), [110,686]]))
const cheeseWide = await blur(map((i) => (a.cheese[i] > 0.15 ? 1 : 0)), 4)
const pattyHidden = map((i) => (cheeseWide[i] > 0.06 && pattyZone[i] > 0 ? 1 : 0))
a.patty = keepBig(fillHoles(map((i) => pattyZone[i] * Math.max(fg[i], pattyHidden[i])), 4000))

const pickleZone = await mask(PICKLES[1])
const tomatoZone = await mask(poly([...PATTY_FLOOR, [570,764], [446,766], [430,776], [380,784], [130,784], [120,686]]))
const tomatoHidden = await mask([[262,700],[290,690],[330,682],[380,677],[430,676],[470,677],[470,690],[380,695],[300,697]])
a.tomato = keepBig(fillHoles(map((i) => Math.max(tomatoZone[i] * (1 - pickleZone[i]) * fg[i], tomatoHidden[i])), 6000))

const p3 = await Promise.all(PICKLES.map((p) => cut([p], 3)))
a.pickles = map((i) => Math.max(...p3.map((p) => p[i])))
const pickWide = await blur(map((i) => (a.pickles[i] > 0.1 ? 1 : 0)), 4)

const on1 = await mask(...ONION_1), on2 = await mask(...ONION_2)
const onionAll = map((i) => Math.max(on1[i], on2[i]))
a.onion = onionAll

const lettuceZone = await mask(poly([[70,850],[78,862],[110,872],[165,878],[200,873],[230,868],[270,866],[320,862],[350,866],[393,857],[420,851],[440,856],[460,863],[488,861],[504,849],[522,855],[534,868],[548,872],[575,850],[620,838],[620,945],[560,948],[525,978],[330,996],[195,990],[150,968],[70,935]]))
const onWide = await blur(map((i) => (onionAll[i] > 0.1 ? 1 : 0)), 3)
const greenish = map((i, x, y) => (x > 544 && y < 946 ? 1 : ss(G(i) / (R(i) + 1), 0.8, 0.9) * ss(G(i) - B(i), 14, 34)))
const lettuceHidden = map((i, x, y) => (onWide[i] > 0.06 && lettuceZone[i] > 0 && x < 538 && y > 850 ? 1 : 0))
a.lettuce = keepBig(fillHoles(map((i, x, y) => {
  if (lettuceHidden[i]) return lettuceZone[i]
  const heart = y > 872 && y < 925 && x > 165 && x < 530 ? 1 : 0 // the pale middle of the leaf
  return lettuceZone[i] * fg[i] * Math.max(greenish[i], heart)
}), 2600), 1500)

const base = await cut([BUN_BASE], 4)
const letWide = await blur(map((i) => (a.lettuce[i] > 0.1 ? 1 : 0)), 5)
const baseHidden = map((i, x, y) => (letWide[i] > 0.05 ? 1 : 0))
const baseSolid = await mask(BUN_BASE)
a.base = map((i) => (baseHidden[i] ? baseSolid[i] : base[i]))

const hidden = { patty: pattyHidden, tomato: map((i, x, y) => (tomatoHidden[i] > 0 && tomatoZone[i] < 0.9 ? 1 : 0)), onion: map((i) => (pickWide[i] > 0.05 ? 1 : 0)), lettuce: lettuceHidden, base: baseHidden }

// where to borrow texture from for each hidden area (photo coordinates)
const fold = (v, n) => { v = ((v % (2 * n)) + 2 * n) % (2 * n); return v < n ? v : 2 * n - v }
const borrow = {
  patty: (x, y) => (x < 300 ? [x + 50, y + 3] : x < 420 ? [x - 34, y + 4] : [x + 27, y + 4]),
  lettuce: (x, y) => [x + 5, y + 23],
  base: (x, y) => [420 + fold(x * 0.93 + y * 0.6, 88), 967 + fold(y * 0.9 + x * 0.07, 15)],
}

/* ---------- colour: remove backdrop spill, fill hidden parts, write files ---------- */
await mkdir(OUT, { recursive: true })
const only = process.argv[2] // e.g. "npm run cut-layers base" redoes a single ingredient
const manifestFile = 'src/data/bacon-cheeseburger.layers.json'
const manifest = only ? JSON.parse(await readFile(manifestFile, 'utf8')) : {}
for (const [name, alpha0] of Object.entries(a)) {
  if (only && name !== only) continue
  const core = await blur(map((i) => (alpha0[i] > 0.5 ? 1 : 0)), 5)
  for (let i = 0; i < N; i++) if (core[i] > 0.93) alpha0[i] = 1
  const soft = await blur(alpha0, 0.9)
  const alpha = map((i) => ss(Math.min(alpha0[i], soft[i]), 0.18, 0.92)) // pull the edge in by a hair
  const rgb = new Float32Array(N * 3), h = hidden[name]
  let x0 = W, y0 = H, x1 = 0, y1 = 0
  for (let i = 0; i < N; i++) {
    if (alpha[i] < 0.01) continue
    const x = i % W, y = (i / W) | 0
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
    const f = Math.max(0.35, fg[i]), b = name !== 'onion' && fg[i] < 0.98 && core[i] < 0.93 ? bgAt(i) : null
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = b ? Math.min(255, Math.max(0, (px[i * 3 + c] - (1 - f) * b[c]) / f)) : px[i * 3 + c]
  }
  if (h) {
    // grow known pixels into the hidden area, copying texture from a few pixels further out
    const known = new Uint8Array(N); for (let i = 0; i < N; i++) known[i] = alpha[i] > 0.6 && !h[i] ? 1 : 0
    const from = borrow[name]
    if (from) for (let i = 0; i < N; i++) if (h[i] && alpha[i] > 0.01) { const [sx, sy] = from((i % W) / K, Math.floor(i / W) / K), j = Math.round(sy * K) * W + Math.round(sx * K); if (j >= 0 && j < N && alpha[j] > 0.9 && !h[j]) { const lift = name === 'base' ? 1.3 : 1; for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.min(255, rgb[j * 3 + c] * lift); known[i] = 1 } }
    let front = []; for (let i = 0; i < N; i++) if (h[i] && alpha[i] > 0.01 && !known[i]) front.push(i)
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]
    for (let pass = 0; front.length && pass < 400; pass++) {
      const next = [], done = []
      for (const i of front) {
        let s = [0, 0, 0], w = 0
        for (const [dx, dy] of dirs) { const j = i + dx + dy * W; if (j < 0 || j >= N || !known[j]) continue
          const reach = 6 + ((i * 7919) % 9), k = i + dx * reach + dy * W * reach, q = k >= 0 && k < N && known[k] ? k : j
          for (let c = 0; c < 3; c++) s[c] += rgb[j * 3 + c] * 0.55 + rgb[q * 3 + c] * 0.45; w++ }
        w ? done.push([i, s.map((v) => v / w)]) : next.push(i)
      }
      if (!done.length) break
      for (const [i, s] of done) { rgb.set(s, i * 3); known[i] = 1 }
      front = next
    }
  }
  if (name === 'base') {
    // The toasted face is mostly behind lettuce: rebuild its broad colour from the toast that
    // does show, then lay real toast grain on top.
    const face = (x, y) => y < 960 + 26 * Math.sqrt(Math.max(0, 1 - ((x - 338) / 205) ** 2))
    const shown = map((i, x, y) => (!h[i] && alpha[i] > 0.95 && face(x, y) && R(i) > 95 ? 1 : 0))
    const mean = (from, to) => { const t = [0, 0, 0]; let n = 0; for (let i = 0; i < N; i++) { const x = (i % W) / K; if (shown[i] && x >= from && x < to) { n++; for (let c = 0; c < 3; c++) t[c] += px[i * 3 + c] } } return t.map((v) => v / n) }
    const left = mean(140, 260), right = mean(380, 530)
    const edge = await blur(h, 20)
    for (let i = 0; i < N; i++) {
      const x = (i % W) / K, y = Math.floor(i / W) / K
      if (alpha[i] < 0.01 || edge[i] < 0.05 || !face(x, y)) continue
      const [sx, sy] = borrow.base(x, y), j = Math.round(sy * K) * W + Math.round(sx * K), m = h[i] ? 1 : ss(edge[i], 0.08, 0.5)
      const grain = Math.max(-34, Math.min(34, (R(j) + G(j)) / 2 - 108))
      for (let c = 0; c < 3; c++) { const v = left[c] + (right[c] - left[c]) * ss(x, 170, 460) + grain * 0.8 + (962 - y) * 0.9; rgb[i * 3 + c] = rgb[i * 3 + c] * (1 - m) + Math.min(255, Math.max(0, v)) * m }
    }
  }
  const w = x1 - x0 + 1, hh = y1 - y0 + 1, out = Buffer.alloc(w * hh * 4)
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = (y + y0) * W + x + x0, o = (y * w + x) * 4; for (let c = 0; c < 3; c++) out[o + c] = rgb[i * 3 + c]; out[o + 3] = alpha[i] * 255 }
  const file = `${OUT}/${name}.webp`
  const info = await sharp(out, { raw: { width: w, height: hh, channels: 4 } }).webp({ quality: 88, alphaQuality: 95, effort: 5 }).toFile(file)
  manifest[name] = { x: x0 / K, y: y0 / K, w: w / K, h: hh / K }
  console.log(name.padEnd(8), JSON.stringify(manifest[name]), (info.size / 1024).toFixed(0) + ' KB')
}
await sharp(SRC).webp({ quality: 90 }).toFile(`${OUT}/photo.webp`)
await writeFile(manifestFile, JSON.stringify(manifest, null, 2))
