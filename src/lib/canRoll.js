import data from '../data/cans.shapes.json'

export const CAN = { w: data.w, h: data.h }
const { w: W, h: H, shapes } = data

// Top and bottom edge of a can at a given x, from the silhouettes measured when the photos were cut.
const edge = (list, x) => { const f = Math.min(39.999, Math.max(0, (x / W) * 40)), i = f | 0; return list[i] + (list[i + 1] - list[i]) * (f - i) }

const cache = {}
export const loadCan = (id) => (cache[id] ??= (async () => { const img = new Image(); img.src = `./menu/cans/${id}.webp`; await img.decode(); return img })())

// Rolls the label round the can. The next label follows the current one and both pass by behind the
// can's own outline, so at p = 0 you see a, at p = 1 you see b, and in between the seam goes past.
export const drawCan = (ctx, a, b, p, dir = 1) => {
  ctx.clearRect(0, 0, W, H)
  if (p <= 0 || p >= 1 || !b) { ctx.drawImage((p >= 1 && b ? b : a).img, 0, 0, W, H); return }
  // the metal rims look alike on every can, so they simply dissolve; the label is what turns
  ctx.drawImage(a.img, 0, 0, W, H)
  ctx.globalAlpha = p; ctx.drawImage(b.img, 0, 0, W, H); ctx.globalAlpha = 1
  const A = shapes[a.id], B = shapes[b.id], step = 2, M = 5 // M keeps clear of the soft edge of the cut-outs
  for (let x = 2; x < W - 2; x += step) {
    const s = x + dir * p * W, onB = s >= W || s < 0
    const side = onB ? b : a, S = onB ? B : A
    const sx = Math.min(W - M, Math.max(M, onB ? s - dir * W : s))
    const dt = edge(A.top, x) * (1 - p) + edge(B.top, x) * p + 5, db = edge(A.bottom, x) * (1 - p) + edge(B.bottom, x) * p - 5
    const strip = (from) => {
      const top = Math.max(edge(S.top, from) + 5, dt), bottom = Math.min(edge(S.bottom, from) - 5, db)
      if (bottom > top) ctx.drawImage(side.img, from, top, step, bottom - top, x, top, step + 0.6, bottom - top)
    }
    // near its edge a can is cut away at the shoulders, so the label just inside is mirrored into that corner first
    const inner = sx < W * 0.13 ? W * 0.26 - sx : sx > W * 0.87 ? W * 1.74 - sx : sx
    if (inner !== sx) strip(inner)
    strip(sx)
  }
  // the light stays where it is while the label moves, which is what makes it read as round
  const g = ctx.createLinearGradient(0, 0, W, 0), k = Math.sin(Math.PI * p) * 0.5
  g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(0.2, 'rgba(0,0,0,0)'); g.addColorStop(0.34, `rgba(255,255,255,${k * 0.4})`); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(0.76, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`)
  ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'
}
