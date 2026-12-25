import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { signature } from './src/data/menu.js'
import { money } from './src/lib/money.js'

// Fills the first screen in index.html from the menu, so a changed price can never differ from the site.
const firstDish = () => ({
  name: 'first-dish',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/%dish\.(\w+)%/g, (_, key) => (key === 'price' ? money(signature.price) : signature[key])) },
})

// Puts the stylesheet inside index.html, so the first screen needs a single request.
const inlineCss = () => ({
  name: 'inline-css',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html']
    for (const [file, asset] of Object.entries(bundle)) {
      if (!file.endsWith('.css')) continue
      const tag = new RegExp(`<link rel="stylesheet"[^>]*${file.split('/').pop()}"[^>]*>`)
      if (!tag.test(html.source)) continue
      const css = String(asset.source).replace(/url\((["']?)\.\//g, 'url($1./assets/')
      html.source = html.source.replace(tag, () => `<style>${css}</style>`)
      delete bundle[file]
    }
  },
})

export default defineConfig({ plugins: [react(), firstDish(), inlineCss()], base: './' })
