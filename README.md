# WeatherHub

WeatherHub is a responsive React weather dashboard built with Vite. It connects to the OpenWeatherMap API to show live current conditions, short-range forecast cards, geolocation-based weather, and metric/imperial unit switching.

## Features

- Search weather by city name
- Detect weather from the browser's current location
- Switch between Celsius and Fahrenheit
- Show current temperature, feels-like temperature, wind, humidity, sunrise, sunset, pressure, visibility, cloud cover, and update time
- Display 3-hour forecast intervals from OpenWeatherMap
- Responsive animated interface for desktop and mobile

## Tech Stack

- React
- Vite
- OpenWeatherMap API
- ESLint

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Add your OpenWeatherMap API key:

```bash
VITE_OPENWEATHER_API_KEY=your_api_key_here
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

## Environment Variables

| Name | Description |
| --- | --- |
| `VITE_OPENWEATHER_API_KEY` | OpenWeatherMap API key used for live weather and forecast requests |

## Notes

The `.env` file is ignored so private API keys stay local. Use `.env.example` as the safe template when sharing or deploying the project.
