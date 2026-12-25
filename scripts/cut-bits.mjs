// Loose ingredients, all taken from the supplied photos.
import sharp from 'sharp'
import fs from 'node:fs'
import { SRC, load, blob, maskFromSvg, withMask, toSharp, lum, sat } from './cutlib.mjs'

const out = 'public/menu/bits/'
fs.mkdirSync(out, { recursive: true })
const ell = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="#fff"/>`
const poly = (p) => `<polygon points="${p}" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`
// Smooth closed curve through points traced on an enlarged crop: [originX, originY, zoom].
const trace = ([ox, oy, z], str) => {
  const p = str.split(' ').map((q) => q.split(',').map(Number)).map(([x, y]) => [ox + x / z, oy + y / z]), n = p.length
  return `<path fill="#fff" d="M${p[0]}${p.map((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], d = p[(i + 2) % n]; return `C${b[0] + (c[0] - a[0]) / 7} ${b[1] + (c[1] - a[1]) / 7} ${c[0] - (d[0] - b[0]) / 7} ${c[1] - (d[1] - b[1]) / 7} ${c}` }).join('')}Z"/>`
}
const vivid = (t) => (r, g, b) => sat(r, g, b) > t
const green = (r, g, b) => g > r + 2 && g > b + 14

const bits = [
  { id: 'strawberry-a', file: 'chocolate-berry.webp', svg: trace([80, 1060, 3.143], '145,44 178,85 190,115 250,87 310,107 345,160 368,220 383,290 392,340 386,374 330,382 250,374 190,352 142,313 120,270 118,235 56,273 54,262 110,215 135,185 72,173 52,140 62,122 110,130 150,155 165,130 137,90 132,60') },
  { id: 'strawberry-b', file: 'chocolate-berry.webp', svg: trace([380, 40, 3.667], '170,97 200,80 240,75 285,92 313,130 333,190 348,250 362,310 366,343 330,354 270,349 200,332 147,302 112,273 97,245 102,220 87,190 52,163 52,152 100,147 120,118 145,127') },
  { id: 'strawberry-c', file: 'chocolate-berry.webp', svg: trace([265, 90, 3.667], '67,57 80,57 130,105 150,123 162,87 177,75 236,76 233,97 278,127 308,180 328,245 347,310 352,352 310,369 230,369 150,352 92,317 62,285 58,255 77,215 47,185 43,158 60,153 110,167 125,140 77,90') },
  { id: 'raspberry', file: 'lemon.webp', svg: ell(66, 815.500, 32.500, 31) },
  { id: 'raspberry-b', file: 'lemon.webp', svg: trace([400, 960, 2], '306,46 321,23 345,20 370,37 394,52 410,80 417,105 406,126 370,139 330,137 302,114 294,85') },
  { id: 'lemon-half', file: 'lemon.webp', svg: trace([400, 960, 2], '40,60 60,50 110,44 180,57 240,87 290,127 326,175 322,190 260,202 172,210 165,180 110,171 66,184 50,165 40,115') },
  { id: 'daisy', file: 'lemon.webp', svg: ell(224.500, 785, 27, 27.500) },
  { id: 'viola', file: 'kiwi.webp', svg: trace([740, 150, 2.095], '32,190 47,125 67,77 105,67 140,77 165,42 215,27 260,25 300,42 333,77 353,120 348,150 383,167 397,205 387,283 350,297 300,287 268,332 225,342 207,310 177,265 130,238 85,252 57,215') },
  { id: 'petal-d', file: 'pistachio.webp', box: [612, 150, 682, 204], seed: [[648, 178]], is: vivid(60) },
  { id: 'lemon-slice', file: 'blood-orange.webp', svg: ell(819.500, 768, 73.500, 74.500) },
  { id: 'orange-slice', file: 'blood-orange.webp', svg: ell(652, 475, 95, 86, 22) },
  { id: 'orange-slice-warm', file: 'blood-orange.webp', svg: ell(652, 475, 95, 86, 22), hue: 13 },
  { id: 'blood-slice', file: 'blood-orange.webp', svg: ell(500, 800, 95.500, 93.500) },
  { id: 'kumquat-a', file: 'chocolate-kumquat.webp', svg: ell(656, 530, 40.500, 39.500) },
  { id: 'kumquat-b', file: 'chocolate-kumquat.webp', svg: ell(247, 275, 39.500, 38.500) },
  { id: 'kumquat-c', file: 'chocolate-kumquat.webp', svg: ell(586, 401, 43, 41.500) },
  { id: 'mint-a', file: 'chocolate-kumquat.webp', box: [592, 312, 684, 372], seed: [[640, 344]], is: green },
  { id: 'mint-b', file: 'chocolate-kumquat.webp', box: [526, 212, 574, 298], seed: [[550, 256]], is: green },
  { id: 'mint-c', file: 'kiwi.webp', box: [1055, 1145, 1185, 1225], seed: [[1100, 1185], [1150, 1200]], is: (r, g, b) => lum(r, g, b) < 118 },
  { id: 'leaf', file: 'kiwi.webp', box: [718, 1395, 885, 1530], seed: [[820, 1470]], is: (r, g, b) => lum(r, g, b) < 120 },
  { id: 'kiwi-slice', file: 'kiwi.webp', svg: poly('392,768 440,763 484,776 516,806 534,850 530,894 508,930 466,951 418,953 378,934 350,900 334,858 340,814 362,786') },
  { id: 'kiwi-slice-b', file: 'kiwi.webp', svg: poly('700,424 748,422 800,447 824,484 818,540 792,592 748,626 704,633 662,604 640,556 642,500 664,452') },
  { id: 'pistachio-a', file: 'pistachio.webp', box: [1100, 1180, 1195, 1250], seed: [[1148, 1216]], is: vivid(52) },
  { id: 'pistachio-b', file: 'pistachio.webp', box: [1074, 1264, 1168, 1348], seed: [[1118, 1306]], is: vivid(52) },
  { id: 'pistachio-c', file: 'pistachio.webp', box: [715, 1670, 792, 1765], seed: [[755, 1715]], is: vivid(52) },
  { id: 'petal-a', file: 'pistachio.webp', box: [456, 106, 532, 170], seed: [[492, 142]], is: vivid(60) },
  { id: 'petal-b', file: 'pistachio.webp', box: [538, 150, 610, 218], seed: [[572, 190]], is: vivid(60) },
  { id: 'petal-c', file: 'pistachio.webp', box: [408, 94, 466, 152], seed: [[436, 122]], is: vivid(60) },
  { id: 'fig-half', file: 'fig.webp', box: [828, 1026, 961, 1168], seed: [[890, 1100], [850, 1060], [930, 1130]], is: vivid(34) , cutleft: [[836, 1036], [961, 1036], [961, 1168], [905, 1168], [862, 1128], [832, 1062]] },
  { id: 'fig-whole', file: 'fig.webp', box: [700, 990, 866, 1188], seed: [[785, 1110], [828, 1020]], is: vivid(34), cutleft: [[700, 990], [850, 990], [838, 1036], [833, 1064], [862, 1128], [862, 1188], [700, 1188]] },
  { id: 'fig-slice', file: 'fig.webp', svg: poly('498,404 520,411 538,424 547,446 542,476 524,520 505,556 490,571 476,556 455,520 438,480 434,446 446,424 468,412') },
  { id: 'peach-slice', file: 'peach.png', svg: poly('262,186 284,180 304,184 322,196 333,216 331,240 318,262 300,280 290,284 272,262 258,234 254,206') },
  { id: 'blueberry-a', file: 'blueberries.png', svg: ell(275, 77, 31, 30.500) },
  { id: 'blueberry-b', file: 'blueberries.png', svg: ell(563, 227, 26, 26) },
]

const imgs = {}
for (const b of bits) {
  const img = imgs[b.file] ??= await load(b.file, 0.6)
  let mask = b.svg ? await maskFromSvg(img.w, img.h, b.svg, 0.9) : await blob(img, b)
  if (b.cutleft) { const p = await maskFromSvg(img.w, img.h, poly(b.cutleft.map((v) => v.join()).join(' '))); mask = mask.map((v, i) => Math.min(v, p[i])) }
  const png = await toSharp(await withMask(b.file, mask)).png().toBuffer()
  const t = await sharp(png).trim({ background: '#0000', threshold: 20 }).png().toBuffer(), m = await sharp(t).metadata()
  const s = Math.min(2.2, 260 / Math.max(m.width, m.height))
  await sharp(t).modulate({ hue: b.hue || 0 }).resize(Math.round(m.width * s), null, { kernel: 'lanczos3' }).webp({ quality: 88 }).toFile(`${out}${b.id}.webp`)
  console.log(b.id, m.width, m.height)
}

// The splash is translucent, so its painted checkerboard has to be divided back out of the liquid.
{
  const { data, info: { width: w, height: h } } = await sharp(SRC + 'splash.webp').removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const o = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]
    const a0 = 1 - g / 247, chroma = (Math.max(r, b) - g) / 255
    const k = Math.min(1, Math.max(0, (chroma - 0.02) / 0.05 + Math.max(0, a0 - 0.14) * 6))
    const a = Math.min(1, Math.max(0, a0 * 1.12)) * k
    const un = (c) => a > 0.01 ? Math.min(255, Math.max(0, (c - (1 - a) * 247) / a)) : 0
    o[i * 4] = un(r); o[i * 4 + 1] = un(g); o[i * 4 + 2] = un(b); o[i * 4 + 3] = a * 255
  }
  await sharp(o, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86 }).toFile(out + 'splash.webp')
}
