import boxes from './bacon-cheeseburger.layers.json'

/*
  THE MENU. Edit names, descriptions, prices and ingredients here.

  price               number in the currency set in site.js
  priceIsPlaceholder  true shows a "sample price" note; set to false once the price is real
  layout              'feature' (full-width spread), 'wide' or 'tall'
  backdrop            background colour of the photo, so the page can blend into it
  photo               image in /public/menu (shown as is when an item has no layers)
  layers              optional; top to bottom. Items without layers show their photo only.

  Each layer: `box` is where the cut-out sits in the original photograph,
  `closed` is how far it drops (and how much it squashes) when the burger is assembled,
  `z` is the stacking order, `side` and `pin` place its label.
*/

const dir = './menu/bacon-cheeseburger'
const layer = (id, data) => ({ id, src: `${dir}/${id}.webp`, box: boxes[id], ...data })

export const categories = [
  { id: 'signature', name: 'Signature burger' },
  { id: 'classics', name: 'Classic burgers' },
  { id: 'combos', name: 'Meals & combos' },
  { id: 'sides', name: 'Sides' },
  { id: 'drinks', name: 'Drinks' },
] // a category only appears when it has items

export const menu = [
  {
    id: 'bacon-cheeseburger',
    category: 'signature',
    name: 'Bacon Cheeseburger',
    description: 'Charred beef under cheese that has given up holding its shape, two rashers of bacon, and everything cold and sharp underneath.',
    price: 10,
    priceIsPlaceholder: true,
    layout: 'feature',
    backdrop: '#dfb68e',
    photo: `${dir}/photo.webp`,
    photoAlt: 'Bacon cheeseburger photographed in mid-air, every ingredient floating apart',
    layers: [
      layer('crown', { name: 'Sesame bun', note: 'Glossy on top, toasted underneath.', closed: { y: 410, s: 0.95 }, z: 8, side: 'left', pin: [131, 215] }),
      layer('bacon', { name: 'Bacon', note: 'Two rashers. The crunch you hear first.', closed: { y: 318, s: 0.52 }, z: 9, side: 'right', pin: [572, 385] }),
      layer('cheese', { name: 'Melted cheese', note: 'Runs down the sides, as it should.', closed: { y: 236, s: 0.86 }, z: 7, side: 'left', pin: [139, 480] }),
      layer('patty', { name: 'Flame-grilled beef', note: 'Dark at the edges, juicy in the middle.', closed: { y: 172, s: 0.92 }, z: 6, side: 'right', pin: [553, 612] }),
      layer('tomato', { name: 'Tomato', note: 'Thick slices, cool against the heat.', closed: { y: 146, s: 0.84 }, z: 5, side: 'left', pin: [135, 738] }),
      layer('pickles', { name: 'Pickles', note: 'A sour little wake-up call.', closed: { y: 108, s: 0.8 }, z: 4, side: 'right', pin: [549, 797] }),
      layer('onion', { name: 'Red onion', note: 'Raw, sweet and a bit loud.', closed: { y: 74, s: 0.8 }, z: 3, side: 'left', pin: [151, 855] }),
      layer('lettuce', { name: 'Green lettuce', note: 'Crisp, and keeps the base dry.', closed: { y: 24, s: 0.88 }, z: 2, side: 'right', pin: [594, 890] }),
      layer('base', { name: 'Toasted base', note: 'Holds the whole story together.', closed: { y: 0, s: 1 }, z: 1, side: 'left', pin: [133, 1010] }),
    ],
  },
]

export const signature = menu.find((m) => m.id === 'bacon-cheeseburger')
export const findItem = (id) => menu.find((m) => m.id === id)
