import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { signature } from '../data/menu.js'

gsap.registerPlugin(ScrollTrigger)

const reasons = [
  ['Bacon goes under the crown', 'So it is the first thing you hear.'],
  ['Cheese goes straight on the beef', 'The grill has done the hard part. The heat does the rest.'],
  ['Tomato, pickle, onion', 'Cool, sour and sharp, right after the smoke.'],
  ['Lettuce goes at the bottom', 'It keeps the base bun dry, so the last bite holds up as well as the first.'],
]

export default function Story() {
  const root = useRef(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.story__photo img', { yPercent: -5 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.story__photo', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.story__reasons li', { opacity: 0, y: 22, duration: 0.8, stagger: 0.1, ease: 'power2.out', scrollTrigger: { trigger: '.story__reasons', start: 'top 80%', once: true } })
    })
    return () => mm.revert()
  }, [])
  return (
    <section className="story" id="reasons" data-tone="dark" aria-labelledby="story-title" ref={root}>
      <h2 id="story-title">There&rsquo;s a reason for the order.</h2>
      <figure className="story__photo"><img src={signature.photo} alt={signature.photoAlt} width="670" height="1200" loading="lazy" decoding="async" /></figure>
      <div className="story__text">
        <p className="story__lead">We cook over fire because nothing else tastes like it. Then we stack with a bit of thought, because a burger is eaten top to bottom, all at once, usually with cheese on your wrist.</p>
        <ul className="story__reasons">
          {reasons.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}
        </ul>
      </div>
    </section>
  )
}
