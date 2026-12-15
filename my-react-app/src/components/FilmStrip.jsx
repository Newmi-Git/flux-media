import { useMemo, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Frame from './Frame'
import { projects } from '../data/projects'

const DIRECTIONS = ['reverse', 'forward']
const SPEEDS = [42, 50]

export default function FilmStrip() {
  const reduce = useReducedMotion()
  const stageRef = useRef(null)
  const isInView = useInView(stageRef, { amount: 0.15 })
  const reels = useMemo(
    () =>
      DIRECTIONS.map((direction, index) => ({
        direction,
        duration: SPEEDS[index],
        delay: index * -6,
      })),
    [],
  )

  return (
    <section id="work" className="film-section" aria-labelledby="work-heading">
      <div className="film-section-heading">
        <div>
          <p className="section-kicker">Portfolio / 10 editable projects</p>
          <h2 id="work-heading">Video projects<span>.</span></h2>
        </div>
        <p className="film-section-note">Replace titles, clients, years, and stills.</p>
      </div>
      <div className={`film-stage${isInView ? ' is-active' : ''}`} ref={stageRef}>
        {reels.map((reel, row) => (
          <div
            className={`film-column film-column-${row + 1}`}
            key={row}
            role="group"
            aria-label={`Film reel ${row + 1}`}
          >
            <div
              className={`film-track film-track-${reel.direction}`}
              style={{
                animationDuration: `${reel.duration}s`,
                animationDelay: reduce ? '0s' : `${reel.delay}s`,
                animationPlayState: reduce || !isInView ? 'paused' : 'running',
              }}
            >
              {[0, 1].map((copy) => (
                <div
                  className="film-reel-set"
                  key={`${row}-${copy}`}
                  aria-hidden={copy > 0}
                >
                  {projects.map((project, index) => (
                    <Frame
                      key={`${row}-${copy}-${project.id}`}
                      project={project}
                      number={index + 1}
                      ghost={copy > 0 ? 'true' : undefined}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="film-endnote">
        <span>endnote.</span>
        <span>Project enquiries: <Link to="/contact">Contact me ↗</Link></span>
      </p>
    </section>
  )
}
