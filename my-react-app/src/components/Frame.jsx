export default function Frame({ project, number }) {
  const { title, category, year, gif } = project
  return (
    <figure className="frame">
      <div className="frame-screen">
        {gif ? (
          <img src={gif} alt={title} loading="lazy" />
        ) : (
          <div className="frame-placeholder" aria-hidden="true" />
        )}
      </div>
      <figcaption>
        <span className="frame-number">{String(number).padStart(2, '0')}A</span>
        <span className="frame-title">{title}</span>
        <span className="frame-meta">{category}, {year}</span>
      </figcaption>
    </figure>
  )
}
