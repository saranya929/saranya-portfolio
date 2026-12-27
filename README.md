# Saranya Narayanam - Portfolio

React + Vite portfolio with an interactive animated character.

## Run

Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev       # development, http://localhost:5173
    npm run build     # production files in dist/
    npm run preview   # serve the production build
    npm run lint

## Edit

- Text, skills, projects and links: `src/data/profile.js`
- Animation behaviour (frame ranges, speed, zones): `src/components/CharacterHero.jsx`
- Styling: `src/App.css`
- Animation frames: `public/animations/` (40 WebP files in each of 5 folders)

## Behaviour

- Desktop: left 30% and right 30% of the hero play a look reaction (about 2.5 s); the middle plays the greeting and pointing.
- Screens up to 768px and touch devices: tap the character or "Say hello". Only the greeting frames are used there.
- The contact form opens a draft in the visitor's email app. There is no backend, and nothing is sent by the site.

## Notes

- "I'm Saranya" and the subtitle are part of the artwork in four of the animations.
- `src/cherry.css` is from the original project and is not imported.
- The floating developer-tools button in `npm run dev` comes from `devtools` in `vite.config.js`; it is not in the build.
