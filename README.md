# Ember & Bun

    npm install
    npm run dev       # work on the site
    npm run build     # final files, in dist/

## What to edit

| What | Where |
| --- | --- |
| Item names, descriptions, prices, ingredients | `src/data/menu.js` |
| Currency, address, hours, phone, email, social links | `src/data/site.js` |
| Colours and type | top of `src/styles.css` |

Prices are samples until you change them. Set `priceIsPlaceholder: false` on an item once its price is real and the "Sample price" note disappears.

## Adding a menu item

1. Put its photo in `public/menu/`.
2. Add an entry to `menu` in `src/data/menu.js` with `id`, `category`, `name`, `description`, `price`, `layout` ('wide' or 'tall'), `backdrop`, `photo`, `photoAlt` and `ingredients`.

An item needs a `layers` list to come apart when clicked. `scripts/cut-layers.mjs` cut the bacon cheeseburger out of its photograph; the outlines in it are specific to that photo. Items without layers show their photo and can still be ordered.

## Live site

https://merroahmed.github.io/ember-and-bun/ updates by itself a minute or so after each push to `main`.
