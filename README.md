# SkyWatch — React Weather App

A small React project that shows live weather for any city, with a
background that shifts to match the actual conditions (clear, cloudy,
rain, snow, fog, storm) and time of day.

## Tech

- **React 18** + **Vite** (fast dev server, no config needed)
- **Open-Meteo API** — free, no signup or API key required
- Plain CSS (no framework), so every style rule is easy to trace

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

## How it's built (for your own learning / interview prep)

- **`src/App.jsx`** — the whole app is one component, kept simple on purpose:
  - `useState` holds the search box text, the selected city, the fetched
    weather data, and a `status` flag (`loading` / `ready` / `error`).
  - `useEffect` runs `fetchWeatherForCity` whenever `city` changes — so
    typing a new city and hitting Search re-triggers the fetch.
  - The fetch itself is two calls: one to turn a city name into
    coordinates (geocoding), one to get the current weather for those
    coordinates. Both are plain `fetch()` + `async/await`, no library.
  - The weather "code" Open-Meteo returns is just a number, so
    `WEATHER_CODES` translates it into a label and a `group`
    (clear/cloudy/rain/snow/fog/storm) used to pick the background theme.
- **`src/App.css`** — one `.theme-*` class per weather group controls the
  gradient background; `.is-night` darkens it further. This is the
  project's one distinctive visual idea, everything else stays quiet.

## Ideas to extend it (good for a resume bullet or portfolio write-up)

- Add a 5-day forecast strip using Open-Meteo's `daily` parameters
- Remember the last searched city with `localStorage`
- Add unit toggle (°C / °F)
- Debounce the search input and show autocomplete suggestions from the
  geocoding endpoint's multiple results
- Write a couple of component tests with Jest + React Testing Library
  (good since that's on your skill-gap list)

## Deploying

Works as-is on Vercel or Netlify: connect the GitHub repo, build command
`npm run build`, output directory `dist`.
