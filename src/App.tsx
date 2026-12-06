import { useState, useEffect } from "react";
import "./App.css";

interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    wind_speed_10m: number;
    dew_point_2m: number;
  };
  current_units: {
    temperature_2m: string;
    relative_humidity_2m: string;
    apparent_temperature: string;
    wind_speed_10m: string;
    dew_point_2m: string;
  };
}

function App() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
     fetchWeatherInformation();
}, [])

  async function fetchWeatherInformation() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=6.5244&longitude=3.3792&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,dew_point_2m",
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data: WeatherData = await response.json();
      setWeatherData(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="weather-app">
      <section className="weather-shell">
        <header className="weather-header">
          <div>
            <p className="eyebrow">Live weather</p>
            <h1>Lagos, Nigeria</h1>
          </div>
          <button
            className="refresh-button"
            onClick={fetchWeatherInformation}
            disabled={isLoading}
            aria-label="Refresh weather"
          >
            <span aria-hidden="true">{isLoading ? "◌" : "↻"}</span>
            <span className="button-label">
              {isLoading ? "Updating" : "Refresh"}
            </span>
          </button>
        </header>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {weatherData ? (
          <div className="weather-content">
            <section className="temperature-card">
              <div className="weather-icon" aria-hidden="true">☀</div>
              <div>
                <p className="temperature-label">Current temperature</p>
                <p className="temperature">
                  {Math.round(weatherData.current.temperature_2m)}
                  <span>{weatherData.current_units.temperature_2m}</span>
                </p>
              </div>
            </section>

            <section className="weather-grid" aria-label="Weather details">
              <article className="metric-card">
                <span className="metric-icon" aria-hidden="true">💧</span>
                <div>
                  <p>Humidity</p>
                  <strong>
                    {weatherData.current.relative_humidity_2m}
                    {weatherData.current_units.relative_humidity_2m}
                  </strong>
                </div>
              </article>

              <article className="metric-card">
                <span className="metric-icon" aria-hidden="true">🌡</span>
                <div>
                  <p>Feels like</p>
                  <strong>
                    {Math.round(weatherData.current.apparent_temperature)}
                    {weatherData.current_units.apparent_temperature}
                  </strong>
                </div>
              </article>

              <article className="metric-card">
                <span className="metric-icon" aria-hidden="true">≋</span>
                <div>
                  <p>Wind speed</p>
                  <strong>
                    {weatherData.current.wind_speed_10m}
                    {weatherData.current_units.wind_speed_10m}
                  </strong>
                </div>
              </article>

              <article className="metric-card">
                <span className="metric-icon" aria-hidden="true">◉</span>
                <div>
                  <p>Dew point</p>
                  <strong>
                    {Math.round(weatherData.current.dew_point_2m)}
                    {weatherData.current_units.dew_point_2m}
                  </strong>
                </div>
              </article>
            </section>
          </div>
        ) : (
          <section className="empty-state">
            <div className="empty-icon" aria-hidden="true">☁</div>
            <h2>Ready for a forecast</h2>
            <p>Refresh to check the latest weather conditions in Lagos.</p>
          </section>
        )}
      </section>
    </main>
  );
}

export default App;
