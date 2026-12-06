import { useEffect, useState } from "react";
import "./App.css";

interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    wind_speed_10m: number;
    dew_point_2m: number;
    weather_code: number;
  };
  current_units: {
    temperature_2m: string;
    relative_humidity_2m: string;
    apparent_temperature: string;
    wind_speed_10m: string;
    dew_point_2m: string;
  };
}

interface LocationData {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

function getWeatherDescription(code: number) {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mostly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Foggy";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code === 85 || code === 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "Current conditions";
}

function WeatherMark() {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="31" cy="16" r="9" fill="currentColor" />
      <path
        d="M13.5 36h20a8.5 8.5 0 0 0 .4-17 11.5 11.5 0 0 0-22.1 3.2A7 7 0 0 0 13.5 36Z"
        fill="currentColor"
        stroke="currentColor"
        strokeLinejoin="round"
      />
      <path
        d="M16 36h17.5a8.5 8.5 0 0 0 .4-17"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function App() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [cityName, setCityName] = useState("");
  const [selectedLocation, setSelectedLocation] =
    useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function getCityCoordinates(city: string) {
    if (!city.trim()) {
      setError("Enter a city to see its weather.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
      );

      if (!response.ok) {
        throw new Error("Could not search for this city.");
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
      }

      const location: LocationData = data.results[0];
      await fetchWeatherInformation(location.latitude, location.longitude);
      setSelectedLocation(location);
      setCityName("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchWeatherInformation(latitude: number, longitude: number) {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,dew_point_2m,weather_code`,
    );

    if (!response.ok) {
      throw new Error("Could not fetch weather information.");
    }

    const data: WeatherData = await response.json();
    setWeatherData(data);
  }

  useEffect(() => {
    void getCityCoordinates("Lagos");
  }, []);

  const currentDate = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <main className="weather-app">
      <div className="weather-shell">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Atmos home">
            <span className="brand-mark">
              <WeatherMark />
            </span>
            <span className="brand-name">atmos<span>.</span></span>
          </a>

          <form
            className="search-box"
            onSubmit={(event) => {
              event.preventDefault();
              void getCityCoordinates(cityName);
            }}
          >
            <SearchIcon />
            <input
              type="search"
              placeholder="Search any city..."
              aria-label="Search any city"
              value={cityName}
              onChange={(event) => setCityName(event.target.value)}
            />
            <button type="submit" disabled={isLoading} aria-label="Search city">
              Search
            </button>
          </form>

          <div className="topbar-date">
            <span className="date-dot" />
            <span>{currentDate}</span>
          </div>
        </header>

        <section className="page-intro">
          <div>
            <p className="eyebrow">Your daily forecast</p>
            <h1>Weather, at a glance.</h1>
          </div>
          <button
            className="refresh-button"
            type="button"
            onClick={() =>
              selectedLocation && void getCityCoordinates(selectedLocation.name)
            }
            disabled={isLoading || !selectedLocation}
            aria-label="Refresh weather"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M16.4 8A6.6 6.6 0 0 0 4.8 5.5L3.2 7.2M3.2 7.2V3.8M3.2 7.2h3.5M3.6 12a6.6 6.6 0 0 0 11.6 2.5l1.6-1.7m0 0v3.4m0-3.4h-3.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{isLoading ? "Updating" : "Refresh"}</span>
          </button>
        </section>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {isLoading && !weatherData && (
          <p className="loading-message" role="status">
            Getting the latest weather...
          </p>
        )}

        {weatherData && (
          <>
            <section className="weather-hero" aria-label="Current weather">
              <div className="hero-copy">
                <div className="location-line">
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M16.2 8.3c0 4.4-6.2 9-6.2 9s-6.2-4.6-6.2-9a6.2 6.2 0 1 1 12.4 0Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <circle cx="10" cy="8.2" r="2" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span>
                    {selectedLocation
                      ? `${selectedLocation.name}, ${selectedLocation.country}`
                      : "Finding your location"}
                  </span>
                </div>
                <p className="hero-temperature">
                  {Math.round(weatherData.current.temperature_2m)}
                  <span>{weatherData.current_units.temperature_2m}</span>
                </p>
                <p className="hero-condition">
                  {getWeatherDescription(weatherData.current.weather_code)}
                </p>
                <p className="hero-feels">
                  Feels like{" "}
                  {Math.round(weatherData.current.apparent_temperature)}
                  {weatherData.current_units.apparent_temperature}
                  <span className="hero-divider">/</span>
                  {currentDate}
                </p>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="sun-halo" />
                <div className="sun-disc" />
                <div className="cloud-shape">
                  <span className="cloud-shadow" />
                  <span className="cloud-puff cloud-puff-left" />
                  <span className="cloud-puff cloud-puff-right" />
                  <span className="cloud-base" />
                </div>
                <span className="art-sparkle sparkle-one">✦</span>
                <span className="art-sparkle sparkle-two">✧</span>
                <span className="art-sparkle sparkle-three">✦</span>
              </div>
              <div className="hero-index"><span>01</span> / CURRENT</div>
            </section>

            <section className="conditions-section" aria-label="Weather details">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Right now</p>
                  <h2>Today&apos;s conditions</h2>
                </div>
                <span className="live-badge"><span /> Live</span>
              </div>

              <div className="weather-grid">
                <article className="metric-card">
                  <div className="metric-top">
                    <span className="metric-icon humidity-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M12 3.5S5.7 10.1 5.7 14.5a6.3 6.3 0 1 0 12.6 0C18.3 10.1 12 3.5 12 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                        <path d="M9.3 15.5a2.8 2.8 0 0 0 2.8 2.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="metric-kicker">MOISTURE</span>
                  </div>
                  <div>
                    <p className="metric-label">Humidity</p>
                    <strong>
                      {weatherData.current.relative_humidity_2m}
                      <span>{weatherData.current_units.relative_humidity_2m}</span>
                    </strong>
                  </div>
                </article>

                <article className="metric-card">
                  <div className="metric-top">
                    <span className="metric-icon feels-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M14 14.8V5a3 3 0 0 0-6 0v9.8a5 5 0 1 0 6 0Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                        <path d="M11 12V6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="metric-kicker">COMFORT</span>
                  </div>
                  <div>
                    <p className="metric-label">Feels like</p>
                    <strong>
                      {Math.round(weatherData.current.apparent_temperature)}
                      <span>{weatherData.current_units.apparent_temperature}</span>
                    </strong>
                  </div>
                </article>

                <article className="metric-card">
                  <div className="metric-top">
                    <span className="metric-icon wind-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M3.5 8h11a2.5 2.5 0 1 0-2.5-2.5M2.5 12h16a2.5 2.5 0 1 1-2.5 2.5M5 16h6.5a2.5 2.5 0 1 0-2.5 2.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="metric-kicker">BREEZE</span>
                  </div>
                  <div>
                    <p className="metric-label">Wind speed</p>
                    <strong>
                      {weatherData.current.wind_speed_10m}
                      <span>{weatherData.current_units.wind_speed_10m}</span>
                    </strong>
                  </div>
                </article>

                <article className="metric-card">
                  <div className="metric-top">
                    <span className="metric-icon dew-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none">
                        <path d="M12 3.5S5.7 10.1 5.7 14.5a6.3 6.3 0 1 0 12.6 0C18.3 10.1 12 3.5 12 3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                        <path d="M9 15h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="metric-kicker">AIR</span>
                  </div>
                  <div>
                    <p className="metric-label">Dew point</p>
                    <strong>
                      {Math.round(weatherData.current.dew_point_2m)}
                      <span>{weatherData.current_units.dew_point_2m}</span>
                    </strong>
                  </div>
                </article>
              </div>
            </section>

            <footer className="app-footer">
              <span>Made for the mood outside.</span>
              <span>Weather data by Open-Meteo</span>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}

export default App;
