import { lazy, Suspense, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import SEO from '../components/SEO'
import { projects } from '../data/projects'

// The video player is the heaviest thing on the site; load it only here,
// and only after the visitor asks for playback (light preview first).
const ReactPlayer = lazy(() => import('react-player'))

/** Decorative backdrop for the light preview; the library paints its own
 *  play button on top of it (single play affordance, no double icon). */
function PreviewThumb({ title }) {
  return (
    <div className="player-preview" aria-hidden="true">
      <span className="player-preview-glow" />
      <span className="player-preview-title">{title}</span>
    </div>
  )
}

export default function ProjectDetail() {
  const { id } = useParams()
  const reduce = useReducedMotion()

  const index = useMemo(() => projects.findIndex((p) => p.id === id), [id])
  const project = projects[index]

  if (!project) {
    return (
      <div className="page">
        <SEO title="Not found" description="That project does not exist." path={`/work/${id}`} />
        <h1>Project not found</h1>
        <p>
          The project you were looking for is not in the archive.{' '}
          <Link to="/">Back to the work</Link>.
        </p>
      </div>
    )
  }

  const prev = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]

  const fade = {
    initial: { opacity: 0, y: reduce ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: 'easeOut' },
  }

  return (
    <div className="page project-page">
      <SEO
        title={project.title}
        description={project.description}
        path={`/work/${project.id}`}
      />
      <motion.header className="project-header" {...fade}>
        <p className="project-eyebrow">
          <Link to="/">Work</Link> / {project.category} / {project.year}
        </p>
        <h1>{project.title}</h1>
      </motion.header>

      <motion.div className="player-shell" {...fade}>
        {project.video ? (
          <Suspense fallback={<PreviewThumb title={project.title} />}>
            <ReactPlayer
              className="player"
              src={project.video}
              controls
              light={<PreviewThumb title={project.title} />}
              width="100%"
              height="100%"
            />
          </Suspense>
        ) : (
          <div className="player player-empty" role="img" aria-label="Video preview placeholder">
            <strong>VIDEO PREVIEW</strong>
            <span>Add the video URL in src/data/projects.js</span>
          </div>
        )}
      </motion.div>

      <motion.section className="project-body" {...fade}>
        <h2>Project description</h2>
        <p>{project.description}</p>
        <dl className="project-facts">
          <div><dt>Client</dt><dd>{project.client}</dd></div>
          <div><dt>Category</dt><dd>{project.category}</dd></div>
          <div><dt>Year</dt><dd>{project.year}</dd></div>
          <div><dt>Your role</dt><dd>{project.role}</dd></div>
        </dl>
      </motion.section>

      <nav className="project-pager" aria-label="Project navigation">
        <Link className="pager-link" to={`/work/${prev.id}`} rel="prev">
          <span className="pager-dir">← Previous</span>
          <span className="pager-title">{prev.title}</span>
        </Link>
        <Link className="pager-link" to={`/work/${next.id}`} rel="next">
          <span className="pager-dir">Next →</span>
          <span className="pager-title">{next.title}</span>
        </Link>
      </nav>
    </div>
  )
}
