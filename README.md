# Our Forever — Sievmey ❤️ Sovann (since 22 Oct 2025)

React + Vite frontend, Node/Express backend, SQLite database. Photos and songs are stored in `uploads/`, their details in `love.db`, so every device sees the same album.

## Project structure
```
server/            index.js (app) · routes.js (REST API + uploads) · db.js (SQLite schema)
src/
  config.js        couple names, start date, messages (fixed)
  api.js           fetch helpers
  utils.js         dates, albums
  hooks/           useList · useClock · usePlayer
  components/      Hearts · Loader · Welcome · Typing · Counter · Nav · MiniPlayer · PhotoCard · PhotoViewer
  pages/           Home · Story · Album · Songs · Letters · Dates · Surprise
  styles/          base · components · pages · responsive
```

## Run locally
1. Install Node.js 22+.
2. `npm install`
3. `npm run dev`, then open http://localhost:5173

## Deploy
`npm run build && npm start` serves site and API on port 3001 (set PORT to change).
Use a host with a persistent disk (Render, Railway, Fly.io, VPS). Static-only hosts cannot run SQLite.

## Back up
Copy `love.db` and the `uploads/` folder.
