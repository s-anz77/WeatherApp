# WeatherApp

WeatherApp is a responsive web application for viewing current weather and forecasts for a selected city. Search for a city, choose one from the carousel, or use your browser's location.

## Features

- City search with suggestions.
- Daily forecast with high and low temperatures, humidity, wind, precipitation probability, and weather conditions.
- Hourly temperature chart and daylight timeline showing sunrise, sunset, and the current time.
- Temperature units: °C and °F. Wind speed units: km/h and mph.
- Carousel featuring 50 capital cities and Pyatigorsk, with automatic scrolling, drag support, and clickable cards.
- Browser geolocation with reverse lookup of the city name.
- Favorite locations saved in the browser.
- Russian and English interface; the selected language is saved between visits.
- City photos used as the weather card background when available.
- Moscow is displayed by default when the app is first opened.

## Technology and data sources

- React and Create React App
- i18next and react-i18next
- CSS
- Open-Meteo for weather data and city search
- OpenStreetMap Nominatim for reverse geocoding
- Wikimedia Commons for city photos

The current API integrations do not require API keys. The user must grant the browser permission to access their location. Geolocation requires HTTPS on deployed websites.

## Run locally

You need Node.js and npm.

```bash
git clone <repository-url>
cd <project-folder>
npm install
npm start
```

The app will be available at `http://localhost:3000`. The development server reloads the page when source files change.

## Build

```bash
npm run build
```

Create React App generates the production build in the `build/` directory.

## Deploy to Railway

1. Push the project to GitHub and create a Railway project from that repository.
2. In the service settings, set:

   - **Build Command:** `npm run build`
   - **Start Command:** `npm run start:prod`

3. After the first successful deployment, open **Settings → Networking → Generate Domain** to get a public URL.

The `start:prod` script serves the `build/` directory with `serve -s build -l $PORT`. The `.npmrc` file enables `legacy-peer-deps` to work around the conflict between optional TypeScript peer dependencies declared by `react-scripts@5` and current i18next versions. This project itself is written in JavaScript.

## npm scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the development server |
| `npm run build` | Create a production build in `build/` |
| `npm run start:prod` | Serve the production build on the port provided by `PORT` |
| `npm test` | Run Create React App tests in interactive mode |
