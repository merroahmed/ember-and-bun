// Cuts the four cans out, stands them upright and records each one's silhouette,
// so the label roll in the Drinks scene can wrap one can onto another.
import sharp from 'sharp'
import fs from 'node:fs'
import { SRC, maskFromSvg, withMask, toSharp } from './cutlib.mjs'

const W = 560, H = 1040, out = 'public/menu/cans/'
fs.mkdirSync(out, { recursive: true })

// Outlines traced by hand on the originals (the photos have checkerboards or ragged edges baked in).
const cans = [
  { id: 'grape', file: 'can-grape.webp', d: 'M297 76 Q300 66 330 65 L672 65 Q702 67 705 78 L703 92 Q700 98 703 108 L724 160 Q733 178 733 200 L733 872 Q732 888 716 892 L704 903 Q700 930 640 934 L360 934 Q304 930 299 904 L284 890 Q269 884 269 868 L269 200 Q269 178 278 160 L299 108 Q302 98 298 92 Z' },
  { id: 'berry', file: 'can-berry.webp', d: 'M390 612 Q400 605 440 604 L690 604 Q733 606 738 613 L738 627 Q738 634 744 642 L778 700 Q784 712 784 728 L784 1398 Q783 1412 774 1420 L742 1458 Q734 1478 690 1483 L440 1485 Q392 1480 384 1458 L352 1422 Q342 1412 342 1396 L342 728 Q343 712 350 700 L383 642 Q389 634 389 627 Z' },
  { id: 'lemon', file: 'can-lemon.webp', d: 'M347 158 Q350 127 492 126 Q634 127 637 160 L632 176 Q631 186 642 206 L658 246 Q662 258 662 280 L657 700 Q655 716 642 722 L612 744 Q600 774 490 778 Q376 774 366 744 L340 722 Q325 712 325 694 L320 268 Q321 250 328 236 L352 190 Q354 178 349 170 Z' },
  { id: 'orange', file: 'can-orange.webp', turn: -7.6, d: 'M455 545 Q470 524 560 525 Q760 532 818 580 L818 598 Q816 612 822 630 L836 690 Q838 700 836 716 L752 1376 Q750 1398 736 1412 L700 1440 Q680 1468 600 1472 Q400 1462 345 1412 L306 1372 Q293 1356 294 1336 L380 690 Q382 672 390 654 L440 588 Q450 574 449 562 Z' },
]
const shapes = {}
for (const c of cans) {
  const m = await sharp(SRC + c.file).metadata()
  const mask = await maskFromSvg(m.width, m.height, `<path d="${c.d}" fill="#fff"/>`, 0.7)
  const px = await withMask(c.file, mask)
  if (c.id === 'berry') { // green screen left on the shoulders and base
    const d = px.data, hit = Buffer.alloc(px.w * px.h, 255)
    for (let i = 0; i < px.w * px.h; i++) { const y = (i / px.w) | 0, [r, g, b] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]; if ((y < 735 || y > 1395) && g > Math.max(r, b) + 12) hit[i] = 0 }
    const soft = await sharp(hit, { raw: { width: px.w, height: px.h, channels: 1 } }).blur(1.6).extractChannel(0).raw().toBuffer()
    for (let i = 0; i < px.w * px.h; i++) d[i * 4 + 3] = Math.min(d[i * 4 + 3], Math.max(0, (soft[i] - 150) * 2.43))
  }
  let img = toSharp(px).png()
  if (c.turn) img = sharp(await img.toBuffer()).rotate(c.turn, { background: '#0000' })
  const trimmed = await sharp(await img.png().toBuffer()).trim({ background: '#0000', threshold: 20 }).png().toBuffer()
  const { data, info } = await sharp(trimmed).resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const top = [], bottom = []
  for (let k = 0; k <= 40; k++) {
    const x = Math.min(W - 3, Math.max(2, Math.round((k / 40) * W))); let a = 0, b = H - 1
    while (a < H && data[(a * W + x) * 4 + 3] < 128) a++
    while (b > 0 && data[(b * W + x) * 4 + 3] < 128) b--
    top.push(a); bottom.push(b)
  }
  shapes[c.id] = { top, bottom }
  await sharp(data, { raw: info }).webp({ quality: 90, alphaQuality: 96 }).toFile(`${out}${c.id}.webp`)
  const t = await sharp(trimmed).metadata(); console.log(c.id, t.width, t.height, (t.height / t.width).toFixed(3))
}
fs.writeFileSync('src/data/cans.shapes.json', JSON.stringify({ w: W, h: H, shapes }))
