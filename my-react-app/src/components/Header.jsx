import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Work', end: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="header">
      <Link className="logo" to="/" onClick={close}>
        <span className="logo-mark" aria-hidden="true">F</span>
        <span className="logo-wordmark">
          <strong>Flux Media</strong>
          <small>Videographer portfolio</small>
        </span>
      </Link>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="nav-toggle-bar" />
        <span className="nav-toggle-bar" />
      </button>
      <nav id="site-nav" className={open ? 'is-open' : ''}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} onClick={close}>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <Link className="header-cta" to="/contact" onClick={close}>
        Start a project <span aria-hidden="true">↗</span>
      </Link>
    </header>
  )
}
