# Ember & Bun

    npm install
    npm run dev       # work on the site
    npm run build     # final files, in dist/

Four full-screen scenes (Main Dishes, Desserts, Drinks, Special Offers) and a scrolling "Our Story" page.
Each scene has its own address: `#main`, `#desserts`, `#drinks`, `#offers`, `#story`.

## What to edit

| What | Where |
| --- | --- |
| Item names, descriptions, prices, ingredients, scene colours | `src/data/menu.js` |
| Currency, address, hours, phone, email, social links | `src/data/site.js` |
| Shared colours and type | top of `src/styles.css` |
| Composition of each scene | `src/scenes.css` |
| Motion of each scene | `src/scenes/` |

Prices are samples until you change them. Set `priceIsPlaceholder: false` on an item once its price is real and the "Sample price" note disappears.

## Adding items

- **A tart:** put a round cut-out (1100 px square, transparent) and a 560 px copy in `public/menu/tarts/`, then add a `tart('name', {...})` entry.
- **A can:** add the photo to `source-photos/`, trace its outline in `scripts/cut-cans.mjs`, run `npm run cut-photos`, then add a `can('name', {...})` entry.
- **An offer:** add an entry with `includes` (what is in it) and `pieces` (how it stands on stage).

`source-photos/` holds the original photos; `npm run cut-photos` makes the cut-outs from them.
They stay on your computer (see `.gitignore`) because the repo is public.
