import Header from './components/Header'
import FilmStrip from './components/FilmStrip'
import Footer from './components/Footer'
import { projects } from './data/projects'
import './App.css'

export default function App() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <h1>Stories in motion.</h1>
          <p>A selection of recent work from Flux Media.</p>
        </section>

        <section id="work">
          <FilmStrip projects={projects} />
        </section>

        {/* Future sections go here: about, services, contact form, etc. */}
        <section id="about" className="open-section" />
      </main>
      <Footer />
    </>
  )
}
