import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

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

export default defineConfig({ plugins: [react(), inlineCss()], base: './' })
