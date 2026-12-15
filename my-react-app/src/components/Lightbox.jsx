import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LightboxContext } from '../lib/lightbox-context'

/**
 * Full-size frame viewer built on the native <dialog> element.
 * showModal() provides focus trapping, Escape handling and ::backdrop natively.
 * Opened imperatively from anywhere via LightboxContext.open(item).
 */
export function LightboxProvider({ children }) {
  const [item, setItem] = useState(null)
  const dialogRef = useRef(null)

  const open = useCallback((next) => setItem(next ?? null), [])
  const close = useCallback(() => setItem(null), [])

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (item && !dlg.open) dlg.showModal()
    if (!item && dlg.open) dlg.close()
  }, [item])

  return (
    <LightboxContext.Provider value={{ open, close }}>
      {children}
      {createPortal(
        <dialog
          ref={dialogRef}
          className="lightbox"
          aria-label="Full-size frame"
          onClose={close}
          onClick={(e) => {
            // A click on the backdrop (the dialog itself, outside the figure) closes.
            if (e.target === dialogRef.current) close()
          }}
        >
          {item && (
            <figure className="lightbox-figure">
              <div className="lightbox-screen">
                {item.gif ? (
                  <img src={item.gif} alt={item.alt || item.title} />
                ) : (
                  <div className="lightbox-placeholder" aria-hidden="true">
                    <span>ADD PROJECT STILL</span>
                  </div>
                )}
              </div>
              <figcaption className="lightbox-caption">
                <strong>{item.title}</strong>
                {item.meta && <span>{item.meta}</span>}
              </figcaption>
              <button type="button" className="lightbox-close" onClick={close} aria-label="Close">
                ✕
              </button>
            </figure>
          )}
        </dialog>,
        document.body,
      )}
    </LightboxContext.Provider>
  )
}
