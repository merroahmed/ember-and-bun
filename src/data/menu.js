import { burgerLayers, dir } from './burger.js'

/*
  THE MENU. Edit names, descriptions, prices and ingredients here.

  category            'main', 'desserts', 'drinks' or 'offers'
  price               number in the currency set in site.js
  priceIsPlaceholder  true shows a "sample price" note; set to false once the price is real
  bg, ink             the scene's colour while this item is on stage, and the text colour on it
  photo               cut-out in /public/menu
  short               the name written on the ring around the tart, or in the drinks list
  word, wordInk       the giant word behind the can, and its colour (drinks)
  bits                loose ingredients around the product: [file, x%, y%, size, turn, blur]
  includes, pieces    what an offer contains, and how it is arranged on stage
*/

const sample = { priceIsPlaceholder: true }
const tart = (id, data) => ({ id: `${id}-tart`, category: 'desserts', price: 24, ...sample, ink: '#fff4e2', photo: `./menu/tarts/${id}.webp`, photoSmall: `./menu/tarts/${id}-560.webp`, ...data })
const can = (id, data) => ({ id: `fanta-${id}`, category: 'drinks', price: 3, ...sample, can: id, photo: `./menu/cans/${id}.webp`, photoSmall: `./menu/cans/${id}.webp`, ...data })

export const categories = [
  { id: 'main', name: 'Main Dishes', short: 'Mains' },
  { id: 'desserts', name: 'Desserts', short: 'Desserts' },
  { id: 'drinks', name: 'Drinks', short: 'Drinks' },
  { id: 'offers', name: 'Special Offers', short: 'Offers' },
]

export const menu = [
  /* ---------- main dishes ---------- */
  {
    id: 'bacon-cheeseburger', category: 'main', name: 'Bacon Cheeseburger', price: 10, ...sample,
    description: 'Charred beef under cheese that has given up holding its shape, two rashers of bacon, and everything cold and sharp underneath.',
    bg: '#16110e', ink: '#f3e6d3', backdrop: '#dfb68e',
    photo: `${dir}/photo.webp`,
    photoAlt: 'Bacon cheeseburger photographed in mid-air, every ingredient floating apart',
    layers: burgerLayers,
  },

  /* ---------- desserts ---------- */
  tart('fig', {
    name: 'Fig Tart', short: 'Fig', bg: '#6b1d38',
    description: 'Ripe figs cut into hearts and laid in rings over dark amber jam.',
    ingredients: ['Fresh figs', 'Amber jam', 'Golden butter crust'],
    bits: [['fig-whole', 8, 26, 25, -24], ['fig-slice', 20, 44, 13, 38], ['fig-slice', 92, 29, 24, -32], ['fig-half', 82, 45, 14, 70], ['fig-slice', 25, 15, 8, 100, 2]],
  }),
  tart('lemon', {
    name: 'Lemon Tart', short: 'Lemon', bg: '#f3b30c', ink: '#3b2203',
    description: 'Sharp lemon custard, curls of fresh lemon, raspberries and camomile flowers.',
    ingredients: ['Lemon custard', 'Fresh lemon', 'Raspberries', 'Camomile flowers', 'Shortcrust'],
    bits: [['lemon-slice', 8, 27, 26, -14], ['raspberry', 21, 42, 10, 20], ['mint-a', 18, 15, 9, -40], ['lemon-slice', 94, 26, 32, 30], ['raspberry-b', 83, 43, 11, -20], ['mint-b', 80, 17, 8, 50, 1]],
  }),
  tart('kiwi', {
    name: 'Kiwi Tart', short: 'Kiwi', bg: '#5d8420',
    description: 'A full spiral of kiwi over white cream, in a dark toasted crust.',
    ingredients: ['Kiwi', 'White cream', 'Fresh mint', 'Toasted crust'],
    bits: [['kiwi-slice', 8, 26, 26, -20], ['leaf', 21, 40, 13, 10], ['viola', 24, 15, 9, 0, 1], ['kiwi-slice-b', 94, 27, 30, 24], ['viola', 81, 42, 12, 40], ['mint-c', 79, 16, 11, 20]],
  }),
  tart('chocolate-berry', {
    name: 'Chocolate Berry Tart', short: 'Chocolate', bg: '#b0122b',
    description: 'Glossy dark chocolate, whipped cream flowers, raspberries, blueberries and broken chocolate.',
    ingredients: ['Dark chocolate', 'Raspberries', 'Blueberries', 'Whipped cream', 'Cocoa crust'],
    bits: [['strawberry-a', 9, 26, 27, -18], ['blueberry-a', 21, 44, 9, 0], ['strawberry-c', 24, 15, 11, 60, 2], ['strawberry-a', 93, 28, 25, 95], ['raspberry-b', 82, 44, 11, 0], ['blueberry-b', 80, 17, 7, 30, 1]],
  }),
  tart('chocolate-kumquat', {
    name: 'Chocolate Kumquat Tart', short: 'Kumquat', bg: '#dc6a0a',
    description: 'A slow swirl of chocolate cream inside a ring of candied kumquats.',
    ingredients: ['Chocolate cream', 'Candied kumquats', 'Fresh mint', 'Dark cocoa crust'],
    bits: [['kumquat-a', 7, 25, 24, 0], ['kumquat-c', 20, 42, 13, 40], ['mint-b', 21, 17, 11, -50], ['kumquat-b', 94, 27, 26, 90], ['mint-a', 82, 44, 13, 24], ['kumquat-c', 80, 16, 9, 10, 2]],
  }),
  tart('pistachio', {
    name: 'Pistachio Rose Tart', short: 'Pistachio', bg: '#a53a5f',
    description: 'Pistachio cream, a loose nest of dark and white chocolate, whole pistachios and dried rose petals.',
    ingredients: ['Pistachio cream', 'Whole pistachios', 'Dried rose petals', 'Dark and white chocolate', 'Cocoa crust'],
    bits: [['pistachio-a', 8, 25, 18, -30], ['petal-b', 20, 41, 12, 20], ['pistachio-c', 22, 16, 9, 60, 1], ['petal-d', 93, 27, 18, 10], ['pistachio-a', 83, 43, 13, 80], ['petal-a', 80, 16, 9, -30, 1]],
  }),
  tart('peach', {
    name: 'Peach Tart', short: 'Peach', bg: '#c9452f',
    description: 'Thick slices of ripe peach, glazed and piled high in a fluted crust.',
    ingredients: ['Ripe peaches', 'Peach glaze', 'Fluted butter crust'],
    bits: [['peach-slice', 8, 26, 25, -60], ['mint-a', 20, 40, 11, 20], ['peach-slice', 23, 15, 10, 40, 2], ['peach-slice', 94, 27, 28, 120], ['mint-b', 81, 42, 12, 60], ['leaf', 79, 16, 9, 160, 1]],
  }),
  tart('blood-orange', {
    name: 'Blood Orange Tart', short: 'Blood orange', bg: '#1f5a4c',
    description: 'Silky pink curd with blood orange, a sprig of rosemary and a rough golden crust.',
    ingredients: ['Blood orange', 'Pink citrus curd', 'Rosemary', 'White chocolate', 'Rustic crust'],
    bits: [['blood-slice', 8, 26, 27, 0], ['orange-slice', 21, 44, 14, 30], ['mint-c', 23, 15, 9, 0, 1], ['orange-slice', 94, 27, 31, -20], ['blood-slice', 82, 45, 13, 60], ['leaf', 80, 16, 10, 30, 1]],
  }),

  /* ---------- drinks ---------- */
  can('grape', {
    name: 'Fanta Grape', short: 'Grape', word: 'Grape', bg: '#dcc6f4', ink: '#35104a', wordInk: '#7b2a96',
    description: 'Dark, sweet and fizzy. Best when the can is still sweating.',
    splash: true, bits: [],
  }),
  can('orange', {
    name: 'Fanta Orange', short: 'Orange', word: 'Orange', bg: '#ffd7a3', ink: '#4a1c02', wordInk: '#ee6a10',
    description: 'The bright one. Orange, bubbles, ice cold.',
    bits: [['kumquat-a', 31, 23, 17, -20], ['orange-slice-warm', 69, 27, 21, 20], ['orange-slice-warm', 7, 66, 32, -40], ['kumquat-c', 92, 68, 28, 30]],
  }),
  can('lemon', {
    name: 'Fanta Lemon', short: 'Lemon', word: 'Lemon', bg: '#fff0a8', ink: '#3b2d00', wordInk: '#ecb10a',
    description: 'Sharper than the orange, and very good next to anything with bacon.',
    bits: [['lemon-half', 31, 23, 20, -30], ['lemon-slice', 69, 28, 20, 16], ['lemon-slice', 7, 66, 32, -24], ['lemon-half', 91, 69, 34, 170]],
  }),
  can('berry', {
    name: 'Fanta Berry', short: 'Berry', word: 'Berry', bg: '#c3ddff', ink: '#06245c', wordInk: '#0d5fd3',
    description: 'Blueberry and raspberry in one loud blue can.',
    bits: [['blueberry-b', 32, 22, 14, 0], ['raspberry', 69, 26, 17, 30], ['strawberry-a', 8, 66, 30, 10], ['blueberry-a', 92, 68, 26, -20]],
  }),

  /* ---------- special offers ---------- */
  {
    id: 'burger-and-can', category: 'offers', name: 'Burger & a can', price: 12, ...sample, bg: '#cf3f1b', ink: '#fff0dc',
    description: 'The bacon cheeseburger with a cold orange Fanta. Lunch, solved.',
    includes: [['bacon-cheeseburger', 1], ['fanta-orange', 1]],
    pieces: [{ burger: true, x: 38, h: 56, from: -1 }, { can: 'orange', x: 80, h: 54, from: 1 }],
  },
  {
    id: 'full-table', category: 'offers', name: 'The full table', price: 42, ...sample, bg: '#f0ae2a', ink: '#33170a',
    description: 'Two burgers, two cans and a whole chocolate berry tart in the middle.',
    includes: [['bacon-cheeseburger', 2], ['fanta-grape', 1], ['fanta-berry', 1], ['chocolate-berry-tart', 1]],
    pieces: [{ tart: 'chocolate-berry', x: 52, h: 74, from: 0 }, { can: 'grape', x: 15, h: 46, from: -1 }, { can: 'berry', x: 87, h: 46, from: 1 }, { burger: true, x: 52, h: 44, from: 0 }],
  },
  {
    id: 'four-cans', category: 'offers', name: 'All four cans', price: 10, ...sample, bg: '#17357a', ink: '#f4f0ff',
    description: 'One of each: grape, orange, lemon and berry.',
    includes: [['fanta-grape', 1], ['fanta-orange', 1], ['fanta-lemon', 1], ['fanta-berry', 1]],
    pieces: [{ can: 'grape', x: 12, h: 48, from: -1 }, { can: 'berry', x: 88, h: 48, from: 1 }, { can: 'orange', x: 37, h: 57, from: -1 }, { can: 'lemon', x: 63, h: 57, from: 1 }],
  },
]

export const signature = menu.find((m) => m.id === 'bacon-cheeseburger')
export const findItem = (id) => menu.find((m) => m.id === id)
export const inCategory = (id) => menu.filter((m) => m.category === id)
export const separately = (offer) => offer.includes.reduce((sum, [id, n]) => sum + findItem(id).price * n, 0)
