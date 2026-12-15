import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-grid">
        <div className="footer-brand">
          <p className="footer-title">Flux Media</p>
          <p className="footer-tagline">Videographer / [Your location]</p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <Link to="/">Work</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </div>
      <p className="footer-legal">
        © {new Date().getFullYear()} Flux Media. Replace this brand name before launch.
      </p>
    </footer>
  )
}
