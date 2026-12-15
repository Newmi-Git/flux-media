import { createContext, useContext } from 'react'

// Context + hook live here (not in the component file) so that
// Lightbox.jsx exports only components (react fast refresh).
export const LightboxContext = createContext(null)

export const useLightbox = () => useContext(LightboxContext)
