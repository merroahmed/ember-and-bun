export default function Arrows({ onStep, what }) {
  return (
    <>
      <button className="arrow arrow--prev" onClick={() => onStep(-1)} aria-label={`Previous ${what}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 5-7 7 7 7" /></svg></button>
      <button className="arrow arrow--next" onClick={() => onStep(1)} aria-label={`Next ${what}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 5 7 7-7 7" /></svg></button>
    </>
  )
}
