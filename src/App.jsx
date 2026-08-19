import { useState, useEffect, useRef } from 'react'

// ---------------------------------------------------------------------------
// WMO weather codes -> human label + simple condition group.
// Open-Meteo returns a numeric "weathercode"; this table turns it into
// something we can show on screen and use to theme the background.
// Reference: https://open-meteo.com/en/docs
// ---------------------------------------------------------------------------
const WEATHER_CODES = {
  0: { label: 'Clear sky', group: 'clear' },
  1: { label: 'Mainly clear', group: 'clear' },
  2: { label: 'Partly cloudy', group: 'cloudy' },
  3: { label: 'Overcast', group: 'cloudy' },
  45: { label: 'Fog', group: 'fog' },
  48: { label: 'Depositing rime fog', group: 'fog' },
  51: { label: 'Light drizzle', group: 'rain' },
  53: { label: 'Moderate drizzle', group: 'rain' },
  55: { label: 'Dense drizzle', group: 'rain' },
  61: { label: 'Slight rain', group: 'rain' },
  63: { label: 'Moderate rain', group: 'rain' },
  65: { label: 'Heavy rain', group: 'rain' },
  71: { label: 'Slight snow', group: 'snow' },
  73: { label: 'Moderate snow', group: 'snow' },
  75: { label: 'Heavy snow', group: 'snow' },
  80: { label: 'Rain showers', group: 'rain' },
  81: { label: 'Moderate showers', group: 'rain' },
  82: { label: 'Violent showers', group: 'rain' },
  95: { label: 'Thunderstorm', group: 'storm' },
  96: { label: 'Thunderstorm, hail', group: 'storm' },
  99: { label: 'Thunderstorm, heavy hail', group: 'storm' },
}

function describeCode(code) {
  return WEATHER_CODES[code] ?? { label: 'Unknown', group: 'clear' }
}

// A handful of default cities so there's always something on screen
// before the person searches for their own city.
const DEFAULT_CITY = 'Indore'

export default function App() {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState(DEFAULT_CITY)
  const [weather, setWeather] = useState(null) // { name, country, temp, feelsLike, humidity, wind, code, isDay }
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState('')
  const searchInputRef = useRef(null)

  useEffect(() => {
    fetchWeatherForCity(city)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city])

  async function fetchWeatherForCity(cityName) {
    setStatus('loading')
    setErrorMessage('')
    try {
      // Step 1: turn the city name into coordinates (free, no API key).
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName
        )}&count=1&language=en&format=json`
      )
      const geoData = await geoRes.json()

      if (!geoData.results || geoData.results.length === 0) {
        setStatus('error')
        setErrorMessage(`Couldn't find "${cityName}". Check the spelling and try again.`)
        return
      }

      const place = geoData.results[0]

      // Step 2: fetch current weather for those coordinates.
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code,is_day&timezone=auto`
      )
      const weatherData = await weatherRes.json()
      const current = weatherData.current

      setWeather({
        name: place.name,
        country: place.country,
        temp: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        wind: Math.round(current.wind_speed_10m),
        code: current.weather_code,
        isDay: current.is_day === 1,
      })
      setStatus('ready')
    } catch (err) {
      setStatus('error')
      setErrorMessage('Something went wrong reaching the weather service. Try again in a moment.')
    }
  }

  function handleSearch(e) {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    setCity(trimmed)
    setQuery('')
  }

  const condition = weather ? describeCode(weather.code) : { label: '', group: 'clear' }
  const themeClass = `theme-${condition.group}${weather && !weather.isDay ? ' is-night' : ''}`

  return (
    <div className={`app ${themeClass}`}>
      <div className="sky" aria-hidden="true">
        <div className="sky-glow" />
        {/* drifting shapes — clouds for cloudy/rain/storm, nothing for clear */}
        <div className="drift drift-a" />
        <div className="drift drift-b" />
        <div className="drift drift-c" />
      </div>

      <main className="panel">
        <header className="masthead">
          <span className="eyebrow">SkyWatch</span>
          <h1>Weather, at a glance</h1>
        </header>

        <form className="search" onSubmit={handleSearch}>
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a city — try Mumbai, Tokyo, Lisbon…"
            aria-label="City name"
          />
          <button type="submit">Search</button>
        </form>

        {status === 'loading' && (
          <div className="state-message" role="status">
            Fetching the sky over {city}…
          </div>
        )}

        {status === 'error' && (
          <div className="state-message state-error" role="alert">
            {errorMessage}
          </div>
        )}

        {status === 'ready' && weather && (
          <section className="readout">
            <div className="location">
              <h2>
                {weather.name}
                {weather.country ? `, ${weather.country}` : ''}
              </h2>
              <p className="condition">{condition.label}</p>
            </div>

            <div className="temp-hero">
              <span className="temp-value">{weather.temp}</span>
              <span className="temp-unit">°C</span>
            </div>

            <dl className="instrument-grid">
              <div className="instrument">
                <dt>Feels like</dt>
                <dd>{weather.feelsLike}°C</dd>
              </div>
              <div className="instrument">
                <dt>Humidity</dt>
                <dd>{weather.humidity}%</dd>
              </div>
              <div className="instrument">
                <dt>Wind</dt>
                <dd>{weather.wind} km/h</dd>
              </div>
              <div className="instrument">
                <dt>Daylight</dt>
                <dd>{weather.isDay ? 'Day' : 'Night'}</dd>
              </div>
            </dl>
          </section>
        )}

        <footer className="credit">Data from Open-Meteo — no API key required.</footer>
      </main>
    </div>
  )
}
