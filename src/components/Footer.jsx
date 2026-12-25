import { site } from '../data/site.js'
import Logo from './Logo.jsx'

const Field = ({ k, href }) => {
  const v = site.contact[k]
  if (!v) return <li className="todo">{site.placeholders[k]}</li>
  return <li>{href ? <a href={href + v.replace(/\s/g, '')}>{v}</a> : v}</li>
}

export default function Footer() {
  return (
    <footer className="footer" data-tone="dark">
      <a href="#home" className="footer__logo" aria-label="Back to top"><Logo /></a>
      <ul><Field k="address" /><Field k="hours" /></ul>
      <ul><Field k="phone" href="tel:" /><Field k="email" href="mailto:" /></ul>
      <ul>{site.social.map((s) => (s.url ? <li key={s.label}><a href={s.url} rel="noreferrer" target="_blank">{s.label}</a></li> : <li key={s.label} className="todo">{s.label}</li>))}</ul>
      <p>&copy; {new Date().getFullYear()} {site.name}</p>
    </footer>
  )
}
