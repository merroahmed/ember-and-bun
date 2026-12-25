import sharp from 'sharp'

export const SRC = 'source-photos/'
export const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b
export const sat = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b)

export const load = async (file, blur = 0) => {
  let s = sharp(SRC + file).removeAlpha()
  if (blur) s = s.blur(blur)
  const { data, info } = await s.raw().toBuffer({ resolveWithObject: true })
  return { data, w: info.width, h: info.height, at: (x, y) => { const i = (Math.min(info.height - 1, Math.max(0, y | 0)) * info.width + Math.min(info.width - 1, Math.max(0, x | 0))) * 3; return [data[i], data[i + 1], data[i + 2]] } }
}

const median = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1]

// Walk inwards from outside the object, one ray per angle, until the predicate says "object".
export const outline = (img, { cx, cy, rmin, rmax, ky = 1, is, run = 6, smooth = 9, limit = 0 }) => {
  const N = 1080, rs = []
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2; let r = rmax, streak = 0
    for (; r > rmin; r -= 0.5) {
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * ky
      if (x < 0 || y < 0 || x >= img.w || y >= img.h) { streak = 0; continue }
      if (is(...img.at(x, y))) { if (++streak >= run * 2) break } else streak = 0
    }
    rs.push(r + run)
  }
  if (limit) { // drop anything that sticks out past the rim: shadows, props behind the plate
    const wave = (list) => { const c = Array.from({ length: 7 }, () => 0); list.forEach(([a, r]) => [1, Math.cos(a), Math.sin(a), Math.cos(2 * a), Math.sin(2 * a), Math.cos(3 * a), Math.sin(3 * a)].forEach((b, j) => { c[j] += (r * b * (j ? 2 : 1)) / list.length })); return (a) => c[0] + c[1] * Math.cos(a) + c[2] * Math.sin(a) + c[3] * Math.cos(2 * a) + c[4] * Math.sin(2 * a) + c[5] * Math.cos(3 * a) + c[6] * Math.sin(3 * a) }
    for (let n = 0; n < 12; n++) { const f = wave(rs.map((r, k) => [(k / N) * Math.PI * 2, r])); for (let k = 0; k < N; k++) rs[k] = Math.min(rs[k], f((k / N) * Math.PI * 2) + limit) }
  }
  const half = smooth >> 1
  const med = rs.map((_, k) => median(Array.from({ length: smooth }, (_, j) => rs[(k + j - half + N) % N])))
  return med.map((_, k) => (med[(k + N - 1) % N] + med[k] * 2 + med[(k + 1) % N]) / 4)
}

export const polygon = (rs, { cx, cy, ky = 1, inset = 1.2 }) => rs.map((r, k) => { const a = (k / rs.length) * Math.PI * 2; return [cx + Math.cos(a) * (r - inset), cy + Math.sin(a) * (r - inset) * ky] })
export const pathOf = (pts) => 'M' + pts.map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z'

export const maskFromSvg = (w, h, inner, blur = 0.6) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/>${inner}</svg>`)).removeAlpha().blur(blur).extractChannel(0).raw().toBuffer()

export const withMask = async (file, mask) => {
  const { data, info } = await sharp(SRC + file).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const out = Buffer.alloc(info.width * info.height * 4)
  for (let i = 0; i < info.width * info.height; i++) { out[i * 4] = data[i * 3]; out[i * 4 + 1] = data[i * 3 + 1]; out[i * 4 + 2] = data[i * 3 + 2]; out[i * 4 + 3] = mask[i] }
  return { data: out, w: info.width, h: info.height }
}
export const toSharp = ({ data, w, h }) => sharp(data, { raw: { width: w, height: h, channels: 4 } })

// Flood fill from a seed inside a box, then close the holes.
export const blob = (img, { box: [x0, y0, x1, y1], seed, is, erode = 1 }) => {
  const w = x1 - x0, h = y1 - y0, m = new Uint8Array(w * h), on = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) on[y * w + x] = is(...img.at(x + x0, y + y0), x + x0, y + y0) ? 1 : 0
  const fill = (starts, test, mark) => { const q = starts.slice(); while (q.length) { const i = q.pop(); if (i < 0 || i >= w * h || !test(i)) continue; mark(i); const x = i % w; if (x) q.push(i - 1); if (x < w - 1) q.push(i + 1); q.push(i - w, i + w) } }
  fill(seed.map(([x, y]) => (y - y0) * w + x - x0), (i) => on[i] && !m[i], (i) => { m[i] = 1 })
  const edge = []; for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1)
  const outside = new Uint8Array(w * h)
  fill(edge, (i) => !m[i] && !outside[i], (i) => { outside[i] = 1 })
  let cur = outside.map((v) => 1 - v)
  for (let n = 0; n < erode; n++) cur = cur.map((v, i) => (v && cur[i - 1] && cur[i + 1] && cur[i - w] && cur[i + w] ? 1 : 0))
  const full = Buffer.alloc(img.w * img.h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cur[y * w + x]) full[(y + y0) * img.w + x + x0] = 255
  return sharp(full, { raw: { width: img.w, height: img.h, channels: 1 } }).blur(0.8).extractChannel(0).raw().toBuffer()
}
