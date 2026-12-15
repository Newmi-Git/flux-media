import { Helmet } from 'react-helmet-async'
import { SITE } from '../data/site'

const BASE = SITE.url

/**
 * Per-page SEO via react-helmet-async.
 * Renders title/description/OG/Twitter/canonical into <head>.
 */
export default function SEO({ title, description, path = '', image }) {
  const fullTitle = title ? `${title} — ${SITE.name}` : SITE.title
  const desc = description || SITE.description
  const url = `${BASE}${path}`

  return (
    <Helmet prioritizeTags>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      {image ? <meta property="og:image" content={image} /> : null}
    </Helmet>
  )
}
