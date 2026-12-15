import { useEffect, useRef, useState } from 'react'
import { createKeyRenderer } from '../lib/chroma'
import shutterVideo from '../assets/camera-shutter-720p.mp4'

// Timeline of the 1280x720 shutter video (~4.87s):
//   0.00 - 1.67  full green   -> blurred site shows through the key
//   1.67 - 2.33  iris blades closing
//   2.33 - 2.83  fully closed (site hidden behind the blades)
//   2.83 - 3.33  blades opening
//   3.33 - 4.87  full green until the end
const T_REVEAL = 2.28 // un-blur while the shutter hides the site
const T_FADE = 3.30   // begin fading the canvas overlay (blades open)
const T_END = 4.82    // drop the overlay before the last green frames

/**
 * Cinematic intro overlay.
 *
 * A fixed, full-viewport canvas plays the camera-shutter video with the
 * green pixels chroma-keyed out, so the blurred page shows through the
 * transparent areas. When the iris blades fully close (~2.5s), the page
 * underneath is un-blurred; as the blades reopen the overlay fades away.
 * The intro runs on page load, then stays gone during in-app navigation.
 * Escape and the skip button also end it.
 *
 * Callbacks (each fired at most once):
 *   onReveal() — blades closed; the page should drop its blur now
 *   onDone()   — the overlay is gone; normal browsing resumes
 */
export default function Intro({ onReveal, onDone }) {
  const [fading, setFading] = useState(false)
  const [gone, setGone] = useState(false)
  const [soundBlocked, setSoundBlocked] = useState(false)
  const root = useRef(null)
  const canvasRef = useRef(null)
  const videoRef = useRef(null)
  const soundRef = useRef(null)
  const skipRef = useRef(null)
  const doneRef = useRef(false)
  const fadeTimerRef = useRef(0)
  const cbReveal = useRef(onReveal)
  const cbDone = useRef(onDone)

  useEffect(() => {
    cbReveal.current = onReveal
    cbDone.current = onDone
  }, [onReveal, onDone])

  const end = () => {
    if (doneRef.current) return
    doneRef.current = true
    soundRef.current?.pause()
    setGone(true)
    cbDone.current()
  }

  const enableSound = () => {
    const video = videoRef.current
    const sound = soundRef.current
    if (!video || !sound) return
    if (sound.readyState > 0) sound.currentTime = video.currentTime
    sound
      .play()
      .then(() => setSoundBlocked(false))
      .catch(() => setSoundBlocked(true))
  }

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const sound = soundRef.current
    const rootEl = root.current
    if (!video || !canvas || !sound || gone) return

    let renderer = null
    let raf = 0
    let finished = false
    let revealed = false
    let fadeStarted = false

    // Every path funnels into finish(); end() runs at most once.
    const finish = () => {
      if (finished) return
      finished = true
      cancelAnimationFrame(raf)
      try {
        video.pause()
      } catch {
        /* already detached */
      }
      if (!fadeStarted) {
        end()
      } else {
        // Give the CSS fade a moment to land even if transitionend
        // never fires (reduced-motion switched mid-play, old browsers).
        fadeTimerRef.current = setTimeout(end, 700)
      }
    }

    const skip = () => {
      if (!revealed) {
        revealed = true
        cbReveal.current()
      }
      finish()
    }
    skipRef.current = skip

    const tick = () => {
      if (finished) return
      const t = video.currentTime
      if (t >= T_REVEAL && !revealed) {
        revealed = true
        cbReveal.current()
      }
      if (t >= T_FADE && !fadeStarted) {
        fadeStarted = true
        setFading(true)
      }
      if (renderer) renderer.draw()
      if (t < T_END) {
        raf = requestAnimationFrame(tick)
      } else {
        finish()
      }
    }

    const start = () => {
      try {
        renderer = createKeyRenderer(canvas, video)
      } catch {
        renderer = null
      }
      if (!renderer) {
        // Renderer unavailable — no point holding the page hostage.
        skip()
        return
      }
      video
        .play()
        .then(() => {
          if (sound.readyState > 0) sound.currentTime = video.currentTime
          sound
            .play()
            .then(() => setSoundBlocked(false))
            .catch(() => setSoundBlocked(true))
          raf = requestAnimationFrame(tick)
        })
        .catch(() => skip()) // autoplay blocked — show the site directly
    }

    const onEnded = () => finish()
    const onError = () => skip()
    const onKey = (e) => {
      if (e.key === 'Escape') skip()
    }

    video.addEventListener('ended', onEnded)
    video.addEventListener('error', onError)
    rootEl?.addEventListener('keydown', onKey)
    if (video.readyState >= 2) start()
    else video.addEventListener('loadeddata', start, { once: true })

    return () => {
      finished = true // silence stray callbacks during teardown
      clearTimeout(fadeTimerRef.current)
      cancelAnimationFrame(raf)
      sound.pause()
      video.removeEventListener('ended', onEnded)
      video.removeEventListener('error', onError)
      rootEl?.removeEventListener('keydown', onKey)
      renderer?.destroy()
    }
  }, [gone])

  if (gone) return null

  return (
    <div
      ref={root}
      className={`intro${fading ? ' is-fading' : ''}`}
      onTransitionEnd={(e) => {
        // The opacity fade completed — the overlay is invisible. End now
        // (the fallback timer in finish() covers the no-transition case).
        if (fading && e.target === root.current && e.propertyName === 'opacity') {
          clearTimeout(fadeTimerRef.current)
          end()
        }
      }}
    >
      <canvas ref={canvasRef} />
      <video
        ref={videoRef}
        src={shutterVideo}
        muted
        playsInline
        preload="auto"
        tabIndex={-1}
        aria-hidden="true"
      />
      <audio
        ref={soundRef}
        src="/audio/camera-shutter.mp3"
        preload="auto"
        aria-hidden="true"
      />
      {soundBlocked && (
        <button type="button" className="intro-sound" onClick={enableSound}>
          Enable shutter sound
        </button>
      )}
      <button
        type="button"
        className="intro-skip"
        onClick={() => skipRef.current?.()}
      >
        Skip intro
      </button>
    </div>
  )
}
