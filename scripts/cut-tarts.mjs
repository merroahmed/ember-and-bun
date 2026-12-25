// Cuts the tarts out of source-photos/ and centres each one on a 1100px square.
import sharp from 'sharp'
import fs from 'node:fs'
import { load, outline, polygon, pathOf, maskFromSvg, withMask, toSharp, lum, sat } from './cutlib.mjs'

const SIZE = 1100, R = 530, out = 'public/menu/tarts/'
fs.mkdirSync(out, { recursive: true })

const tarts = [
  { id: 'peach', file: 'peach.png', cx: 256, cy: 391, rmin: 215, rmax: 252, is: (r, g, b) => sat(r, g, b) > 48 },
  { id: 'lemon', file: 'lemon.webp', cx: 339, cy: 909, rmin: 310, rmax: 332, ky: 0.875, is: (r, g, b) => sat(r, g, b) > 72 },
  { id: 'kiwi', file: 'kiwi.webp', cx: 510, cy: 868, rmin: 470, rmax: 523, ky: 1.035, is: (r, g, b) => (r - b > 38 && lum(r, g, b) < 185) || lum(r, g, b) < 75, heal: { from: 112, to: 226, turn: 118 } },
  { id: 'chocolate-berry', file: 'chocolate-berry.webp', cx: 505, cy: 660, rmin: 370, rmax: 401, ky: 1.055, is: (r, g, b) => lum(r, g, b) < 112 },
  { id: 'chocolate-kumquat', file: 'chocolate-kumquat.webp', cx: 362, cy: 540, rmin: 325, rmax: 357, is: (r, g, b) => lum(r, g, b) < 105 },
  { id: 'pistachio', file: 'pistachio.webp', cx: 590, cy: 893, rmin: 490, rmax: 560, limit: 7, is: (r, g, b) => lum(r, g, b) < 125 },
  { id: 'fig', file: 'fig.webp', cx: 488, cy: 590, rmin: 400, rmax: 450, is: (r, g, b) => sat(r, g, b) > 60 },
  { id: 'blood-orange', file: 'blood-orange.webp', cx: 573, cy: 670, rmin: 440, rmax: 515, is: (r, g, b) => r - b > 48 },
]

for (const t of tarts) {
  const img = await load(t.file, 1)
  const rs = outline(img, t)
  const mean = rs.reduce((a, b) => a + b) / rs.length
  const mask = await maskFromSvg(img.w, img.h, `<path d="${pathOf(polygon(rs, t))}" fill="#fff"/>`)
  const s = R / mean, ky = t.ky || 1
  const w = Math.round(img.w * s), h = Math.round((img.h * s) / ky)
  const x = Math.round(t.cx * s - SIZE / 2), y = Math.round((t.cy * s) / ky - SIZE / 2)
  const pad = 700
  const big = await toSharp(await withMask(t.file, mask)).resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer()
  const padded = await sharp(big).extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#0000' }).png().toBuffer()
  let cut = await sharp(padded).extract({ left: x + pad, top: y + pad, width: SIZE, height: SIZE }).png().toBuffer()
  if (t.heal) {
    // Part of this rim is outside the photo: fill it with a turned piece of the same tart.
    const { from, to, turn } = t.heal, c = SIZE / 2, p = (a) => `${c + 900 * Math.cos(a * Math.PI / 180)} ${c + 900 * Math.sin(a * Math.PI / 180)}`
    const wedge = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><defs><filter id="f"><feGaussianBlur stdDeviation="5"/></filter></defs><path filter="url(#f)" d="M${c - 300} ${c}L${p(from)}L${p((from + to) / 2)}L${p(to)}Z"/></svg>`)
    const turned = await sharp(cut).rotate(turn, { background: '#0000' }).png().toBuffer()
    const m = (await sharp(turned).metadata()).width, o = Math.round((m - SIZE) / 2)
    const piece = await sharp(await sharp(turned).extract({ left: o, top: o, width: SIZE, height: SIZE }).png().toBuffer()).composite([{ input: wedge, blend: 'dest-in' }]).png().toBuffer()
    const rest = await sharp(cut).composite([{ input: wedge, blend: 'dest-out' }]).png().toBuffer()
    cut = await sharp(rest).composite([{ input: piece, blend: 'add' }]).png().toBuffer()
  }
  await sharp(cut).webp({ quality: 88, alphaQuality: 95 }).toFile(`${out}${t.id}.webp`)
  await sharp(cut).resize(560).webp({ quality: 84 }).toFile(`${out}${t.id}-560.webp`)
  console.log(t.id, 'scale', s.toFixed(2), 'radius', Math.min(...rs).toFixed(), Math.max(...rs).toFixed())
}
