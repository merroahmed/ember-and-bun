import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { signature } from '../data/menu.js'
import { site } from '../data/site.js'

gsap.registerPlugin(ScrollTrigger)
const part = (id) => signature.layers.find((l) => l.id === id).src

// The tagline, served in a bun.
export default function Closing() {
  const root = useRef(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const st = { trigger: root.current, start: 'top 75%', end: 'center center', scrub: 0.6 }
      gsap.from('.closing__crown', { yPercent: -55, ease: 'power1.out', scrollTrigger: st })
      gsap.from('.closing__base', { yPercent: 55, ease: 'power1.out', scrollTrigger: { ...st } })
    })
    return () => mm.revert()
  }, [])
  return (
    <section className="closing" data-tone="dark" ref={root}>
      <img className="closing__crown" src={part('crown')} alt="" loading="lazy" decoding="async" />
      <h2>{site.tagline[0]}<br />{site.tagline[1]}</h2>
      <img className="closing__base" src={part('base')} alt="" loading="lazy" decoding="async" />
      <a className="btn btn--fire" href="#main">Explore the menu</a>
    </section>
  )
}
