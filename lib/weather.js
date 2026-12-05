// Sunucu tarafı OpenWeatherMap yardımcıları.
// API anahtarı yalnızca sunucuda (ortam değişkeni) tutulur, tarayıcıya gönderilmez.

export const API_KEY = process.env.OPENWEATHER_API_KEY;
export const BASE_URL = "https://api.openweathermap.org/data/2.5";
export const GEO_URL = "https://api.openweathermap.org/geo/1.0";
export const TILE_URL = "https://tile.openweathermap.org/map/temp_new";

export function missingKey() {
  return !API_KEY;
}

export function capitalize(text) {
  if (!text) return "";
  return text.charAt(0).toLocaleUpperCase("tr-TR") + text.slice(1);
}

// WeatherService.GetForecastAsync ile aynı mantık:
// bugünü atla, günlere göre grupla, min/max hesapla, ilk 5 günü döndür.
export function groupForecast(list, today) {
  const days = new Map();

  for (const item of list) {
    const dateStr = String(item.dt_txt).substring(0, 10);

    if (dateStr === today) continue;
    if (days.size >= 5) break;

    if (!days.has(dateStr)) {
      const dt = new Date(dateStr + "T00:00:00");
      days.set(dateStr, {
        date: dt.toLocaleDateString("tr-TR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        day: dt.toLocaleDateString("tr-TR", { weekday: "long" }),
        tempMin: item.main.temp_min,
        tempMax: item.main.temp_max,
        description: item.weather[0].description,
        iconCode: item.weather[0].icon,
        humidity: item.main.humidity,
        windSpeed: item.wind.speed,
      });
    } else {
      const day = days.get(dateStr);
      const tempMin = item.main.temp_min;
      const tempMax = item.main.temp_max;
      if (tempMin < day.tempMin) day.tempMin = tempMin;
      if (tempMax > day.tempMax) day.tempMax = tempMax;
    }
  }

  return Array.from(days.values());
}
