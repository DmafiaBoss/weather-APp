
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

interface LocationData {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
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
      setError("Please enter a city name.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );

      if (!response.ok) {
        throw new Error("Could not search for this city.");
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Try another city.");
      }

      const location: LocationData = data.results[0];

      setSelectedLocation(location);

      await fetchWeatherInformation(
        location.latitude,
        location.longitude
      );

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchWeatherInformation(
    latitude: number,
    longitude: number
  ) {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,dew_point_2m`
    );

    if (!response.ok) {
      throw new Error("Could not fetch weather information.");
    }

    const data: WeatherData = await response.json();

    setWeatherData(data);
  }

  useEffect(() => {
    getCityCoordinates("Lagos");
  }, []);

  return (
    <main className="weather-app">
      <section className="weather-shell">

        <header className="weather-header">
          <div>
            <p className="eyebrow">Live weather</p>
            <h1>
              {selectedLocation
                ? `${selectedLocation.name}, ${selectedLocation.country}`
                : "Weather App"}
            </h1>
          </div>

          <button
            className="refresh-button"
            onClick={() =>
              selectedLocation &&
              getCityCoordinates(selectedLocation.name)
            }
            disabled={isLoading}
          >
            <span>{isLoading ? "◌" : "↻"}</span>
            <span className="button-label">
              {isLoading ? "Updating" : "Refresh"}
            </span>
          </button>
        </header>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search for a city..."
            value={cityName}
            onChange={(e) => setCityName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                getCityCoordinates(cityName);
              }
            }}
          />

          <button
            onClick={() => getCityCoordinates(cityName)}
            disabled={isLoading}
          >
            Search
          </button>
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {isLoading && (
          <p className="loading-message">
            Getting weather information...
          </p>
        )}

        {weatherData && (
          <div className="weather-content">

            <section className="temperature-card">
              <div className="weather-icon" aria-hidden="true">
                ☀
              </div>

              <div>
                <p className="temperature-label">
                  Current temperature
                </p>

                <p className="temperature">
                  {Math.round(weatherData.current.temperature_2m)}
                  <span>
                    {weatherData.current_units.temperature_2m}
                  </span>
                </p>
              </div>
            </section>

            <section className="weather-grid" aria-label="Weather details">

              <article className="metric-card">
                <span className="metric-icon">💧</span>
                <div>
                  <p>Humidity</p>
                  <strong>
                    {weatherData.current.relative_humidity_2m}
                    {weatherData.current_units.relative_humidity_2m}
                  </strong>
                </div>
              </article>

              <article className="metric-card">
                <span className="metric-icon">🌡</span>
                <div>
                  <p>Feels like</p>
                  <strong>
                    {Math.round(weatherData.current.apparent_temperature)}
                    {weatherData.current_units.apparent_temperature}
                  </strong>
                </div>
              </article>

              <article className="metric-card">
                <span className="metric-icon">≋</span>
                <div>
                  <p>Wind speed</p>
                  <strong>
                    {weatherData.current.wind_speed_10m}
                    {weatherData.current_units.wind_speed_10m}
                  </strong>
                </div>
              </article>

              <article className="metric-card">
                <span className="metric-icon">◉</span>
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
        )}

      </section>
    </main>
  );
}

export default App;
