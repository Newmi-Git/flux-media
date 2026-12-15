import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { HelmetProvider } from 'react-helmet-async'
import Header from './components/Header'
import Footer from './components/Footer'
import { LightboxProvider } from './components/Lightbox'
import Intro from './components/Intro'
import { introShouldPlay } from './lib/intro'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import ProjectDetail from './pages/ProjectDetail'
import NotFound from './pages/NotFound'
import 'animate.css'
import './App.css'

/**
 * App shell: routes live inside <div id="app">, whose blur the intro
 * animates. <Outlet>-style page transitions come from AnimatePresence on
 * the Routes' location key.
 */
export default function App() {
  const [intro, setIntro] = useState(() => introShouldPlay())

  useEffect(() => {
    // If the intro is skipped for this visitor, ensure no blur lingers.
    if (!intro) document.getElementById('app')?.classList.remove('is-blurred')
  }, [intro])

  return (
    <HelmetProvider>
      <LightboxProvider>
        <BrowserRouter>
          <div id="app" className={intro ? 'is-blurred' : ''}>
            <Header />
            <AnimatedRoutes />
            <Footer />
          </div>
          {intro && (
            <Intro
              onReveal={() => document.getElementById('app')?.classList.remove('is-blurred')}
              onDone={() => setIntro(false)}
            />
          )}
        </BrowserRouter>
      </LightboxProvider>
    </HelmetProvider>
  )
}

/**
 * Routes + scroll/hash handling + page transitions.
 * - On path change: scroll to top (or to #hash), then animate pages.
 * - '/work' with no id stays on Home ('/' renders the archive).
 */
function AnimatedRoutes() {
  const location = useLocation()
  const reduce = useReducedMotion()

  // Scroll restoration (path changes, not hash changes).
  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1))
      if (el) {
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [location.pathname, location.hash, reduce])

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: reduce ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduce ? 0 : -8 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="route-main"
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/work/:id" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  )
}
