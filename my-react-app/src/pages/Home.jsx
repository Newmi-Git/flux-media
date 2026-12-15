import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'
import FilmStrip from '../components/FilmStrip'

export default function Home() {
  const reduce = useReducedMotion()
  const fade = {
    initial: { opacity: 0, y: reduce ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: 'easeOut' },
  }

  return (
    <>
      <SEO path="/" />
      <motion.section className="hero" {...fade}>
        <motion.img
          className="hero-camera"
          src="/images/canon-camera.jpg"
          alt="Canon EOS R5 camera with its lens lit in blue and red"
          width="1400"
          height="1100"
          fetchPriority="high"
          initial={reduce ? false : { scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        <div className="hero-kicker animate__animated animate__fadeInDown">
          Videographer / Director / Editor
        </div>
        <h1 className="hero-title animate__animated animate__fadeInDown">
          Yasser Abdul
          <br />
          <span>Videographer.</span>
        </h1>
        <div className="hero-bottom">
          <p>
            intro
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">
              Browse projects <span aria-hidden="true">↓</span>
            </a>
            <Link className="button button-quiet" to="/contact">
              Project enquiries <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
        <div className="hero-index" aria-hidden="true">
          <span>CAPE TOWN, SOUTH AFRICA</span>
          <span>PROJECTS 01 — 10</span>
        </div>
        <a
          className="hero-image-credit"
          href="https://unsplash.com/@robinmcskelly"
          target="_blank"
          rel="noreferrer"
        >
          Photo: Robin McSkelly / Unsplash
        </a>
      </motion.section>
      <FilmStrip />
    </>
  )
}
