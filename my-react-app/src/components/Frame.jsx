import { Link } from 'react-router-dom'
import { useLightbox } from '../lib/lightbox-context'

/**
 * One frame of the film strip: an authentic film cell with its image
 * window, frame borders and the frame number. Clicking the image opens
 * the full-size view (native <dialog> lightbox); the title links to the
 * project page. `ghost` marks the loop's duplicate copy as decorative.
 */
export default function Frame({ project, number, ghost }) {
  const { title, category, year, gif } = project
  const lightbox = useLightbox()

  return (
    <article
      className={`frame${ghost ? ' frame-ghost' : ''}`}
      aria-hidden={ghost || undefined}
    >
      <button
        type="button"
        className="frame-screen"
        aria-label={`View ${title} full size`}
        tabIndex={ghost ? -1 : undefined}
        onClick={() =>
          lightbox.open({
            gif,
            title,
            meta: `${category}, ${year}`,
            alt: title,
          })
        }
      >
        {gif ? (
          <img src={gif} alt={title} loading="lazy" width="640" height="360" />
        ) : (
          <div className="frame-placeholder" data-scene={number % 5} aria-hidden="true">
            <small>ADD PROJECT STILL</small>
            <span>{category}</span>
          </div>
        )}
        <span className="frame-zoom" aria-hidden="true">⤢</span>
      </button>
      <div className="frame-caption">
        <Link
          className="frame-title"
          to={`/work/${project.id}`}
          tabIndex={ghost ? -1 : undefined}
        >
          {title}
        </Link>
        <span className="frame-meta">
          {category}, {year}
        </span>
      </div>
      <span className="frame-number" aria-hidden="true">
        {String(number).padStart(2, '0')}A
      </span>
    </article>
  )
}
