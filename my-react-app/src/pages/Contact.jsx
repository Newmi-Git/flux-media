import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import SEO from '../components/SEO'
import { SITE } from '../data/site'

const STATUS = { idle: 'idle', sending: 'sending', ok: 'ok', error: 'error' }

export default function Contact() {
  const reduce = useReducedMotion()
  const [status, setStatus] = useState(STATUS.idle)
  const [note, setNote] = useState('')
  const live = Boolean(SITE.FORMSPREE_ENDPOINT)
  const fade = {
    initial: { opacity: 0, y: reduce ? 0 : 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: 'easeOut' },
  }

  async function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    setStatus(STATUS.sending)
    setNote('')
    if (!live) {
      // Demo mode: show exactly what would have been sent, but be explicit
      // that nothing was delivered.
      await new Promise((r) => setTimeout(r, 600))
      setStatus(STATUS.ok)
      setNote(
        'Demo mode: no messages are sent. Add your Formspree endpoint in src/data/site.js to make this form live.',
      )
      form.reset()
      return
    }
    try {
      const res = await fetch(SITE.FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        setStatus(STATUS.ok)
        setNote('Thanks — your message is on its way. We read every one.')
        form.reset()
      } else {
        setStatus(STATUS.error)
        setNote('Something went wrong sending the message. Please try again.')
      }
    } catch {
      setStatus(STATUS.error)
      setNote('Network error. Please try again in a moment.')
    }
  }

  return (
    <div className="page contact-page">
      <SEO
        title="Contact"
        description="Contact the videographer about a new video project."
        path="/contact"
      />
      <motion.header className="contact-header" {...fade}>
        <p className="section-kicker">Contact / Project enquiry</p>
        <h1>Tell me about your project</h1>
        <p>
          Share the project type, location, timing, and what you need filmed.
          Add your real response time and contact details before publishing.
        </p>
      </motion.header>

      <motion.form
        className="contact-form"
        onSubmit={onSubmit}
        {...fade}
      >
        <label>
          Name
          <input name="name" type="text" required autoComplete="name" placeholder="Your name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        </label>
        <label>
          Message
          <textarea
            name="message"
            rows="5"
            required
            minLength="10"
            placeholder="What are we making?"
          />
        </label>
        <button
          type="submit"
          className="contact-submit"
          disabled={status === STATUS.sending}
        >
          {status === STATUS.sending ? 'Sending…' : 'Send message'}
        </button>
        {note && (
          <p
            className={`contact-note ${
              status === STATUS.error ? 'is-error' : status === STATUS.ok ? 'is-ok' : ''
            }`}
            role="status"
          >
            {note}
          </p>
        )}
        {!live && (
          <p className="contact-demo-hint">
            This form is in demo mode — submissions are not delivered.
          </p>
        )}
      </motion.form>
    </div>
  )
}
