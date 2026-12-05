"use client";

import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import WeatherMap from "./WeatherMap";
import { TURKISH_CITIES } from "@/lib/cities";

const HISTORY_KEY = "weatherview.history";
const FAVORITES_KEY = "weatherview.favorites";

// MainForm.GetWeatherMain ile aynı eşleme
function weatherMain(iconCode) {
  if (!iconCode) return "default";
  if (iconCode.startsWith("01")) return "clear";
  if (/^0[234]/.test(iconCode)) return "clouds";
  if (/^09/.test(iconCode) || /^10/.test(iconCode)) return "rain";
  if (iconCode.startsWith("11")) return "thunderstorm";
  if (iconCode.startsWith("13")) return "snow";
  return "default";
}

function capitalize(text) {
  if (!text) return "";
  return text.charAt(0).toLocaleUpperCase("tr-TR") + text.slice(1);
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function readList(key) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key, list) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // depolama kapalıysa sessizce geç
  }
}

export default function WeatherApp() {
  const [tab, setTab] = useState("current");
  const [cityInput, setCityInput] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [currentCity, setCurrentCity] = useState("");
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState(null);

  const messageTimer = useRef(null);

  useEffect(() => {
    setHistory(readList(HISTORY_KEY));
    setFavorites(readList(FAVORITES_KEY));
    return () => {
      if (messageTimer.current) clearTimeout(messageTimer.current);
    };
  }, []);

  function showMessage(text, type = "info") {
    setMessage({ text, type });
    if (messageTimer.current) clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(null), 5000);
  }

  function addHistory(city) {
    const now = new Date();
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    setHistory((prev) => {
      const next = [`${city} - ${stamp}`, ...prev].slice(0, 100);
      writeList(HISTORY_KEY, next);
      return next;
    });
  }

  async function searchWeather(value) {
    const city = String(value ?? cityInput).trim();
    if (!city || loading) return;

    setLoading(true);
    setMessage(null);

    try {
      const weatherRes = await fetch(
        `/api/weather?city=${encodeURIComponent(city)}`
      );
      const weatherData = await weatherRes.json();

      if (!weatherRes.ok) {
        throw new Error(weatherData.error || "Şehir bulunamadı veya internet yok!");
      }

      setWeather(weatherData);
      setCurrentCity(weatherData.cityName);
      addHistory(city);

      const forecastRes = await fetch(
        `/api/forecast?city=${encodeURIComponent(city)}`
      );
      const forecastData = await forecastRes.json();
      setForecast(forecastRes.ok ? forecastData.days || [] : []);
    } catch (error) {
      showMessage(error.message || "Bir hata oluştu.", "error");
    } finally {
      setLoading(false);
    }
  }

  function addFavorite() {
    if (!currentCity) {
      showMessage("Önce bir şehir arayın!", "warning");
      return;
    }

    if (favorites.includes(currentCity)) {
      showMessage(`${currentCity} zaten favorilerde!`, "info");
      return;
    }

    setFavorites((prev) => {
      const next = [...prev, currentCity];
      writeList(FAVORITES_KEY, next);
      return next;
    });
    showMessage(`${currentCity} favorilere eklendi!`, "success");
  }

  function removeFavorite() {
    if (!currentCity || !favorites.includes(currentCity)) {
      showMessage("Favorilerden çıkarılacak şehir seçili değil!", "warning");
      return;
    }

    setFavorites((prev) => {
      const next = prev.filter((item) => item !== currentCity);
      writeList(FAVORITES_KEY, next);
      return next;
    });
  }

  function clearHistory() {
    if (history.length === 0) return;
    if (!window.confirm("Tüm geçmiş silinsin mi?")) return;

    setHistory([]);
    writeList(HISTORY_KEY, []);
  }

  function getLocation() {
    if (!navigator.geolocation) {
      showMessage("Tarayıcınız konum özelliğini desteklemiyor.", "warning");
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `/api/reverse?lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.error || "Konumdan şehir bulunamadı.");
          }

          setCityInput(data.city);
          await searchWeather(data.city);
        } catch (error) {
          showMessage("Konum alınamadı: " + error.message, "error");
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setLocating(false);
        showMessage("Konum alınamadı: " + error.message, "warning");
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }

  function openHistoryItem(item) {
    const city = item.split(" - ")[0].trim();
    setCityInput(city);
    setTab("current");
    searchWeather(city);
  }

  function openFavoriteItem(city) {
    setCityInput(city);
    setTab("current");
    searchWeather(city);
  }

  const avatarMain = weather ? weatherMain(weather.iconCode) : "default";

  return (
    <div className="app-shell">
      <div className="titlebar">
        <span className="app-icon" aria-hidden="true">
          ⛅
        </span>
        <span className="app-title">WeatherView</span>
      </div>

      <div className="tabbar" role="tablist" aria-label="WeatherView sekmeleri">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "current"}
          className={`tab ${tab === "current" ? "active" : ""}`}
          onClick={() => setTab("current")}
        >
          Anlık Hava
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "forecast"}
          className={`tab ${tab === "forecast" ? "active" : ""}`}
          onClick={() => setTab("forecast")}
        >
          5 Günlük Tahmin
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "map"}
          className={`tab ${tab === "map" ? "active" : ""}`}
          onClick={() => setTab("map")}
        >
          Rüzgar &amp; Sıcaklık Haritası
        </button>
      </div>

      <div className="tab-content">
        {/* ---------------- Anlık Hava ---------------- */}
        <section
          className={`panel current-panel ${tab === "current" ? "visible" : ""}`}
          role="tabpanel"
          aria-label="Anlık Hava"
        >
          <div className="search-row">
            <input
              className="city-input"
              list="turkish-cities"
              value={cityInput}
              onChange={(event) => setCityInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") searchWeather();
              }}
              placeholder="Şehir seçin veya yazın..."
              aria-label="Şehir"
            />
            <datalist id="turkish-cities">
              {TURKISH_CITIES.map((city) => (
                <option value={city} key={city} />
              ))}
            </datalist>

            <button
              type="button"
              className="btn btn-blue"
              onClick={() => searchWeather()}
              disabled={loading}
            >
              {loading ? "Aranıyor..." : "Ara"}
            </button>
            <button type="button" className="btn btn-yellow" onClick={addFavorite}>
              Favorilere Ekle
            </button>
            <button
              type="button"
              className="btn btn-green"
              onClick={getLocation}
              disabled={locating}
            >
              {locating ? "Konum Alınıyor..." : "Konumumu Al"}
            </button>
          </div>

          <div className="current-grid">
            <div className="weather-info">
              <h2 className="city-name">
                {weather
                  ? `${weather.cityName}, ${weather.country}`
                  : "-- Şehir Seçilmedi --"}
              </h2>

              <div className="temperature">
                {weather ? `${Math.round(weather.temperature)}°C` : "--°C"}
              </div>

              <div className="description">
                {weather ? capitalize(weather.description) : "\u00A0"}
              </div>

              <ul className="details">
                <li>
                  Hissedilen:{" "}
                  {weather ? `${weather.feelsLike.toFixed(1)}°C` : "--"}
                </li>
                <li>Nem: {weather ? `%${weather.humidity}` : "--"}</li>
                <li>
                  Rüzgar: {weather ? `${weather.windSpeed} m/s` : "--"}
                </li>
                <li>
                  Basınç: {weather ? `${weather.pressure} hPa` : "--"}
                </li>
                <li>
                  Görüş Mesafesi: {weather ? `${weather.visibility} km` : "--"}
                </li>
              </ul>
            </div>

            <div className="visuals">
              {weather ? (
                <img
                  className="weather-icon"
                  src={`https://openweathermap.org/img/wn/${weather.iconCode}@2x.png`}
                  alt={weather.description}
                  width={150}
                  height={150}
                />
              ) : (
                <div className="weather-icon placeholder" aria-hidden="true">
                  ⛅
                </div>
              )}

              <Avatar weatherMain={avatarMain} />
            </div>

            <div className="lists">
              <div className="list-col">
                <h3>Arama Geçmişi</h3>
                <ul className="item-list" aria-label="Arama geçmişi">
                  {history.length === 0 && (
                    <li className="empty">Henüz arama yok.</li>
                  )}
                  {history.slice(0, 20).map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        className="item-button"
                        onClick={() => openHistoryItem(item)}
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="btn btn-red btn-small"
                  onClick={clearHistory}
                >
                  Geçmişi Temizle
                </button>
              </div>

              <div className="list-col">
                <h3>Favorilerim</h3>
                <ul className="item-list" aria-label="Favoriler">
                  {favorites.length === 0 && (
                    <li className="empty">Henüz favori yok.</li>
                  )}
                  {favorites.map((city) => (
                    <li key={city}>
                      <button
                        type="button"
                        className={`item-button ${
                          city === currentCity ? "selected" : ""
                        }`}
                        onClick={() => openFavoriteItem(city)}
                      >
                        {city}
                      </button>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="btn btn-red btn-small"
                  onClick={removeFavorite}
                >
                  Favoriden Çıkar
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 5 Günlük Tahmin ---------------- */}
        <section
          className={`panel forecast-panel ${tab === "forecast" ? "visible" : ""}`}
          role="tabpanel"
          aria-label="5 Günlük Tahmin"
        >
          {forecast.length === 0 ? (
            <div className="empty-state">
              Tahmin görmek için önce bir şehir arayın.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="forecast-table">
                <thead>
                  <tr>
                    <th>Tarih</th>
                    <th>Gün</th>
                    <th>Min C</th>
                    <th>Max C</th>
                    <th>Durum</th>
                    <th>Nem %</th>
                    <th>Rüzgar m/s</th>
                  </tr>
                </thead>
                <tbody>
                  {forecast.map((day) => (
                    <tr key={day.date}>
                      <td>{day.date}</td>
                      <td>{day.day}</td>
                      <td>{day.tempMin.toFixed(1)}°C</td>
                      <td>{day.tempMax.toFixed(1)}°C</td>
                      <td>{capitalize(day.description)}</td>
                      <td>%{day.humidity}</td>
                      <td>{day.windSpeed} m/s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ---------------- Harita ---------------- */}
        <section
          className={`panel map-panel ${tab === "map" ? "visible" : ""}`}
          role="tabpanel"
          aria-label="Rüzgar ve Sıcaklık Haritası"
        >
          <WeatherMap
            lat={weather ? weather.lat : null}
            lon={weather ? weather.lon : null}
            city={weather ? weather.cityName : ""}
            active={tab === "map"}
          />

          {!weather && (
            <div className="map-hint">
              Haritada şehrinizi görmek için önce bir şehir arayın.
            </div>
          )}
        </section>
      </div>

      <footer className="footer">
        Veriler OpenWeatherMap tarafından sağlanır.
      </footer>

      {message && (
        <div
          className={`toast toast-${message.type}`}
          role="status"
          aria-live="polite"
        >
          <span>{message.text}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setMessage(null)}
            aria-label="Kapat"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
