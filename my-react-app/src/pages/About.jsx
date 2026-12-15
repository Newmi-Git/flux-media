import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO'

export default function About() {
  const reduce = useReducedMotion()
  const fade = {
    initial: { opacity: 0, y: reduce ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: 'easeOut' },
  }

  return (
    <div className="page about-page">
      <SEO
        title="About"
        description="Videographer profile. Replace the name, biography, location, and services with your own details."
        path="/about"
      />
      <motion.header className="about-header" {...fade}>
        <p className="section-kicker">About / Videographer profile</p>
        <h1>[Your name]</h1>
        <p>
          Replace this with a short bio: what you film, how you approach a
          project, and the kind of people you work with.
        </p>
      </motion.header>

      <motion.section className="about-body" {...fade}>
        <h2>Profile details</h2>
        <dl className="project-facts about-facts">
          <div><dt>Based in</dt><dd>Cape Town, South Africa</dd></div>
          <div><dt>Available for</dt><dd>[Local / travel / remote]</dd></div>
          <div><dt>Services</dt><dd>[Filming / editing / colour]</dd></div>
        </dl>
        <h2>Specialties</h2>
        <p>
          [Commercials] / [Music videos] / [Documentaries] / [Events] /
          [Other]
        </p>
        <p>
          Replace the bracketed fields with your details.{' '}
          <Link to="/contact">Send a project enquiry.</Link>
        </p>
      </motion.section>
    </div>
  )
}
