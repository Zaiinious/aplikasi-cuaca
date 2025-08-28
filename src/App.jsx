import React, { useState, useEffect } from "react";
import "./App.css";

// ----------------- Custom Hooks -----------------

// 1. useFetch
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    setLoading(true);
    fetch(url)
      .then((res) => res.json())
      .then((result) => {
        setData(result);
        setError(null);
      })
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [url]);

  return { data, loading, error };
}

// 2. useLocalStorage
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

// 3. useToggle
function useToggle(initial = true) {
  const [state, setState] = useState(initial);
  const toggle = () => setState((prev) => !prev);
  return [state, toggle];
}

// 4. useWindowSize
function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
}

// ----------------- Main Component -----------------
export default function WeatherApp() {
  const [city, setCity] = useLocalStorage("lastCity", "Jakarta");
  const [input, setInput] = useState(city);
  const [isCelsius, toggleUnit] = useToggle(true);
  const { width } = useWindowSize();

  // Koordinat default beberapa kota
  const cityCoordinates = {
    Jakarta: { lat: -6.2, lon: 106.8 },
    Bandung: { lat: -6.9175, lon: 107.6191 },
    Surabaya: { lat: -7.2575, lon: 112.7521 },
    Bali: { lat: -8.4095, lon: 115.1889 },
  };

  const coords = cityCoordinates[city] || cityCoordinates["Jakarta"];

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&timezone=auto`;
  const { data, loading, error } = useFetch(url);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() !== "") {
      setCity(input);
    }
  };

  const convertTemp = (tempC) =>
    isCelsius ? tempC : (tempC * 9) / 5 + 32;

  return (
    <div className="weather-page">
      <div
        className="weather-card"
        style={{ width: width < 600 ? "90%" : "400px" }}
      >
        <h2 className="title">🌤 Aplikasi Cuaca</h2>

        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Masukkan kota (Jakarta, Bandung...)"
          />
          <button type="submit">Cari</button>
        </form>

        {loading && <p>Loading...</p>}
        {error && <p style={{ color: "red" }}>Gagal mengambil data!</p>}

        {data && data.current_weather && (
          <div className="result">
            <h3>{city}</h3>
            <p className="temp">
              {convertTemp(data.current_weather.temperature).toFixed(1)}°
              {isCelsius ? "C" : "F"}
            </p>
            <p>💨 {data.current_weather.windspeed} km/h</p>
            <p>🧭 Arah {data.current_weather.winddirection}°</p>
            <button onClick={toggleUnit} className="toggle-btn">
              Ubah ke °{isCelsius ? "F" : "C"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
