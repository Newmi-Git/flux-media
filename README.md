# flux-media

Flux Media — filmmaker portfolio. React + Vite.

## Features

- **Cinematic intro**: on each full page load, the site starts
  blurred behind the 1280x720 camera-shutter overlay. Its green screen is
  chroma-keyed in WebGL (2D-canvas fallback); the blur drops as the shutter
  closes, then the shutter opens onto the focused site. Skipped for users
  who prefer reduced motion, and not replayed for in-app route changes;
  skippable by button or Escape. Shutter audio is synchronized to the intro;
  if autoplay blocks sound, an enable-sound button appears.
- **Horizontal film strips**: two tilted, opposing, infinitely scrolling
  reels show ten clearly labeled project placeholders, doubled for a seamless
  loop. The sprocket holes and film frames use CSS; Framer Motion handles
  route and hero transitions.
- **Portfolio placeholders**: the home and About pages identify the fields
  to replace. The hero uses a locally stored Canon EOS R5 image credited to
  Robin McSkelly / Unsplash; site typography uses system fonts without remote font
  requests.
- **Routing** (`react-router-dom`): `/` (work archive), `/work/:id` (project
  page with lazy-loaded `react-player` for YouTube/Vimeo, light preview
  before playback), `/about`, `/contact`, and a 404 catch-all.
- **Lightbox** via native `<dialog>` (focus trapping, Esc, backdrop click).
- **SEO** via `react-helmet-async` (titles, descriptions, canonical, OG,
  Twitter cards per page).
- **Contact form** via Formspree — no backend needed.
- Performance: lazy-loaded player, `lazy` images, no full-length videos on
  load, reduced-motion support, no layout shift by design (fixed aspect
  ratios everywhere).

## Getting started

```bash
cd my-react-app
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
npm run preview  # serve the build
```

## Configuring the contact form

1. Create a form at <https://formspree.io> (free tier is fine).
2. Copy its endpoint (looks like `https://formspree.io/f/abcdwxyz`).
3. Paste it as `FORMSPREE_ENDPOINT` in `src/data/site.js`.

While it is unset the form runs in demo mode and says so in the UI —
nothing is silently lost.

## Adding a project

Edit `src/data/projects.js`: the ten entries are starter placeholders for
the film strips and project pages. Replace each `title`, `category`, `year`,
`client`, `role`, and `description`. `gif` can point at a looping still in
`public/gifs/` (for example `/gifs/project-still.gif`); `video` accepts an
embeddable YouTube/Vimeo URL for the project page. Add or remove entries to
change the number of projects.

Replace the name, specialty, location, and introductory copy in
`src/pages/Home.jsx` and `src/pages/About.jsx`. Update the brand, canonical
URL, and contact form endpoint in `src/data/site.js`.

## Tech

React 19, Vite 8, react-router-dom, framer-motion, react-player (v3, lazy),
react-helmet-async, animate.css. No Bootstrap — the design system is
hand-rolled and tiny on purpose.
