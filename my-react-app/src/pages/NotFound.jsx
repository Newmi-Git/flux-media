import { Link } from 'react-router-dom'
import SEO from '../components/SEO'

export default function NotFound() {
  return (
    <div className="page notfound">
      <SEO title="Not found" description="Page not found." path="/404" />
      <h1>Frame not found</h1>
      <p>
        The page you were looking for never made the cut.{' '}
        <Link to="/">Back to the work</Link>.
      </p>
    </div>
  )
}
