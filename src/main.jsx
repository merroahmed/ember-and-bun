import { createRoot } from 'react-dom/client'
import '@fontsource/libre-caslon-condensed/latin-400.css'
import '@fontsource/libre-caslon-condensed/latin-400-italic.css'
import '@fontsource-variable/sofia-sans-condensed/wght.css'
import '@fontsource-variable/league-spartan/wght.css'
import './styles.css'
import './scenes.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(<App />)

// Handy when testing in a background tab, where GSAP would otherwise slow itself down.
if (import.meta.env.DEV) import('gsap').then(({ gsap }) => { window.gsap = gsap })
