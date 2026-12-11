import { useRef } from 'react'
import Frame from './Frame'

export default function FilmStrip({ projects }) {
  const track = useRef(null)

  const scrollBy = (dir) => {
    const el = track.current
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <div className="strip-wrap">
      <div className="strip" ref={track}>
        {projects.map((p, i) => (
          <Frame key={p.id} project={p} number={i + 1} />
        ))}
      </div>
      <div className="strip-controls">
        <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous frames">Back</button>
        <button type="button" onClick={() => scrollBy(1)} aria-label="Next frames">Next</button>
      </div>
    </div>
  )
}
