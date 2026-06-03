import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const OPENWEATHER_BASE = 'https://api.openweathermap.org/data/2.5'

const formatDegrees = (value) => `${Math.round(value)}°`
const formatWind = (speed, units) =>
  units === 'imperial' ? `${speed.toFixed(1)} mph` : `${(speed * 3.6).toFixed(1)} km/h`
const formatTime = (timestamp, timezone) =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC'
  }).format(new Date((timestamp + timezone) * 1000))

function App() {
  const [city, setCity] = useState('New York')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [units, setUnits] = useState('metric')
  const [status, setStatus] = useState('Enter a city or use location detection.')

  const theme = useMemo(() => {
    if (!weather) return 'clear'
    const icon = weather.weather?.[0]?.icon || ''
    if (icon.endsWith('n')) return 'night'
    if (weather.weather?.[0]?.main.toLowerCase().includes('rain')) return 'storm'
    if (weather.weather?.[0]?.main.toLowerCase().includes('snow')) return 'frost'
    return 'day'
  }, [weather])

  const prepareWeather = (data, forecastData) => {
    setWeather(data)
    setForecast(forecastData?.list?.slice(0, 8) || [])
    setStatus('Live weather synced.')
  }

  const loadWeather = async (query) => {
    if (!API_KEY) {
      setStatus('Add VITE_OPENWEATHER_API_KEY to .env to enable live weather.')
      return
    }

    try {
      setStatus('Fetching premium weather data...')
      const currentRes = await fetch(
        `${OPENWEATHER_BASE}/weather?q=${encodeURIComponent(query)}&units=${units}&appid=${API_KEY}`
      )
      if (!currentRes.ok) throw new Error('Location not found or invalid API key.')

      const current = await currentRes.json()
      const forecastRes = await fetch(
        `${OPENWEATHER_BASE}/forecast?lat=${current.coord.lat}&lon=${current.coord.lon}&units=${units}&appid=${API_KEY}`
      )
      const forecastData = await forecastRes.json()
      prepareWeather(current, forecastData)
      setCity(current.name)
    } catch (error) {
      setWeather(null)
      setForecast([])
      setStatus(error.message)
    }
  }

  const loadWeatherByCoords = async (lat, lon) => {
    if (!API_KEY) {
      setStatus('Add VITE_OPENWEATHER_API_KEY to .env to enable live weather.')
      return
    }

    try {
      setStatus('Detecting location and syncing weather...')
      const currentRes = await fetch(
        `${OPENWEATHER_BASE}/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`
      )
      if (!currentRes.ok) throw new Error('Unable to resolve weather for your location.')

      const current = await currentRes.json()
      const forecastRes = await fetch(
        `${OPENWEATHER_BASE}/forecast?lat=${lat}&lon=${lon}&units=${units}&appid=${API_KEY}`
      )
      const forecastData = await forecastRes.json()
      prepareWeather(current, forecastData)
      setCity(current.name)
    } catch (error) {
      setWeather(null)
      setForecast([])
      setStatus(error.message)
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadWeather(city)
    }, 0)

    return () => window.clearTimeout(timeoutId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [units])

  const handleLocation = () => {
    if (!navigator.geolocation) {
      setStatus('Geolocation is unavailable in this browser.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        loadWeatherByCoords(position.coords.latitude, position.coords.longitude)
      },
      (error) => {
        setStatus(error.message || 'Location permission denied.')
      },
      { enableHighAccuracy: true, timeout: 12000 }
    )
  }

  const iconCode = weather?.weather?.[0]?.icon
  const iconUrl = iconCode
    ? `https://openweathermap.org/img/wn/${iconCode}@4x.png`
    : ''

  return (
    <div className={`app-shell ${theme}`}>
      <div className="sky-visual" aria-hidden="true">
        <span className="cloud cloud-1"></span>
        <span className="cloud cloud-2"></span>
        <span className="cloud cloud-3"></span>
        <span className="flare"></span>
      </div>

      <main className="weather-shell">
        <section className="hero-panel">
          <div>
            <div className="logo">
              <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="weatherGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="1" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="1" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="45" r="30" fill="none" stroke="url(#weatherGradient)" strokeWidth="3"/>
                <circle cx="50" cy="25" r="7" fill="url(#weatherGradient)"/>
                <path d="M 70 60 Q 78 52 85 58" fill="none" stroke="url(#weatherGradient)" strokeWidth="2" strokeLinecap="round"/>
                <path d="M 30 60 Q 22 52 15 58" fill="none" stroke="url(#weatherGradient)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <div>
                <span>WeatherHub</span>
              </div>
              <p className="eyebrow">WeatherHub • Ultimate Forecast</p>
            </div>
            <h1>Animated weather intelligence, live and luxurious.</h1>
            <p className="hero-copy">
              Track real conditions with high-detail forecasts, premium metrics, and modern animated UI for desktop and mobile.
            </p>
          </div>

          <div className="hero-actions">
            <button className="pill-button" type="button" onClick={handleLocation}>
              Use my location
            </button>
            <div className="status-card">
              <span className="status-title">Status</span>
              <p>{status}</p>
            </div>
          </div>
        </section>

        <section className="control-panel">
          <form
            className="search-form"
            onSubmit={(event) => {
              event.preventDefault()
              loadWeather(city)
            }}
          >
            <label className="input-group">
              <span>City</span>
              <input
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="Search city, e.g. Tokyo"
              />
            </label>
            <div className="search-actions">
              <button type="submit" className="primary-button">
                Search
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setUnits(units === 'metric' ? 'imperial' : 'metric')}
              >
                Switch to {units === 'metric' ? '°F' : '°C'}
              </button>
            </div>
          </form>

          <article className="weather-panel">
            <div className="weather-card">
              <div className="weather-card-top">
                <div>
                  <span className="weather-label">Current weather</span>
                  <h2>{weather ? `${weather.name}, ${weather.sys.country}` : 'Waiting for live data'}</h2>
                  <p>{weather ? weather.weather[0].description : 'Search a city to unlock premium conditions.'}</p>
                </div>
                {iconUrl && <img src={iconUrl} alt={weather.weather[0].description} className="weather-icon" />}
              </div>

              <div className="weather-main">
                <div className="temperature">
                  <strong>{weather ? formatDegrees(weather.main.temp) : '--'}</strong>
                  <span>{weather ? `Feels like ${formatDegrees(weather.main.feels_like)}` : 'Live forecast unavailable'}</span>
                </div>
                <div className="detail-grid">
                  <div>
                    <span>Wind</span>
                    <strong>{weather ? formatWind(weather.wind.speed, units) : '--'}</strong>
                  </div>
                  <div>
                    <span>Humidity</span>
                    <strong>{weather ? `${weather.main.humidity}%` : '--'}</strong>
                  </div>
                  <div>
                    <span>Sunrise</span>
                    <strong>{weather ? formatTime(weather.sys.sunrise, weather.timezone) : '--'}</strong>
                  </div>
                  <div>
                    <span>Sunset</span>
                    <strong>{weather ? formatTime(weather.sys.sunset, weather.timezone) : '--'}</strong>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </section>

        <section className="forecast-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Forecast stream</p>
              <div className="header-row">
                <span className="forecast-chip">Live model confidence</span>
                <h2>3-hour forecast intervals</h2>
              </div>
            </div>
          </div>

          <div className="forecast-strip">
            {forecast.length ? (
              forecast.map((item) => {
                const forecastTime = new Date(item.dt * 1000)
                return (
                  <article className="forecast-card" key={item.dt}>
                    <span>{forecastTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
                    <img
                      src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                      alt={item.weather[0].description}
                    />
                    <strong>{Math.round(item.main.temp)}°</strong>
                    <small>{item.weather[0].main}</small>
                  </article>
                )
              })
            ) : (
              <div className="empty-forecast">Search a city to load the forecast strip.</div>
            )}
          </div>
        </section>

        <section className="insight-panel">
          <div className="insight-card">
            <span className="weather-label">Instant metrics</span>
            <div className="insight-grid">
              <div>
                <span>Pressure</span>
                <strong>{weather ? `${weather.main.pressure} hPa` : '--'}</strong>
              </div>
              <div>
                <span>Visibility</span>
                <strong>{weather ? `${weather.visibility / 1000} km` : '--'}</strong>
              </div>
              <div>
                <span>Cloud cover</span>
                <strong>{weather ? `${weather.clouds.all}%` : '--'}</strong>
              </div>
              <div>
                <span>Updated</span>
                <strong>{weather ? new Date(weather.dt * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '--'}</strong>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="footer-left">© {new Date().getFullYear()} WeatherHub</div>
        <div className="footer-links">
          <a
            className="social-link"
            href="https://github.com/ragul-dev005"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M12 0.297C5.373 0.297 0 5.67 0 12.297c0 5.292 3.438 9.787 8.207 11.387.6.113.82-.26.82-.577 0-.285-.01-1.04-.016-2.04-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.744.083-.729.083-.729 1.205.085 1.84 1.238 1.84 1.238 1.07 1.834 2.809 1.304 3.495.997.108-.775.418-1.305.762-1.605-2.665-.305-5.467-1.332-5.467-5.93 0-1.31.468-2.381 1.235-3.221-.123-.303-.535-1.525.117-3.176 0 0 1.008-.322 3.301 1.23.958-.266 1.983-.399 3.003-.404 1.02.005 2.045.138 3.004.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.651.241 2.873.118 3.176.77.84 1.233 1.911 1.233 3.221 0 4.61-2.807 5.622-5.479 5.921.43.372.814 1.103.814 2.222 0 1.604-.015 2.896-.015 3.293 0 .32.216.694.825.576C20.565 22.08 24 17.587 24 12.297 24 5.67 18.627.297 12 .297z" />
            </svg>
            <span>GitHub</span>
          </a>

          <a
            className="social-link"
            href="https://www.linkedin.com/in/ragul-dev/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.025-3.036-1.849-3.036-1.851 0-2.134 1.445-2.134 2.939v5.666H9.354V9h3.414v1.561h.049c.476-.9 1.637-1.849 3.369-1.849 3.602 0 4.268 2.371 4.268 5.456v6.284zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM6.957 20.452H3.719V9h3.238v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.73v20.54C0 23.226.792 24 1.771 24h20.451C23.2 24 24 23.226 24 22.27V1.73C24 .774 23.2 0 22.225 0z" />
            </svg>
            <span>LinkedIn</span>
          </a>
        </div>
      </footer>
    </div>
  )
}

export default App
