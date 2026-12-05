"use client";

import { useEffect, useRef, useState } from "react";

// Masaüstü sürümündeki Leaflet haritasının web karşılığı.
// Sıcaklık katmanı /api/tiles üzerinden gelir; appid tarayıcıya sızmaz.
export default function WeatherMap({ lat, lon, city, active }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    function init() {
      if (cancelled || mapRef.current || !containerRef.current || !window.L) {
        return;
      }

      const L = window.L;
      const map = L.map(containerRef.current).setView([39.0, 35.0], 5);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap katkıcıları",
        maxZoom: 19,
      }).addTo(map);

      L.tileLayer("/api/tiles?z={z}&x={x}&y={y}", {
        opacity: 0.5,
        attribution: "&copy; OpenWeather",
      }).addTo(map);

      mapRef.current = map;
      setReady(true);
    }

    if (window.L) {
      init();
    } else {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = init;
      document.body.appendChild(script);
    }

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const L = window.L;
    const map = mapRef.current;
    if (!ready || !L || !map || typeof lat !== "number" || typeof lon !== "number") {
      return;
    }

    map.setView([lat, lon], 8);

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lon]);
      markerRef.current.setPopupContent(`<b>${city}</b>`);
      markerRef.current.openPopup();
    } else {
      markerRef.current = L.marker([lat, lon])
        .addTo(map)
        .bindPopup(`<b>${city}</b>`)
        .openPopup();
    }
  }, [ready, lat, lon, city]);

  useEffect(() => {
    if (active && mapRef.current) {
      const timer = setTimeout(() => mapRef.current?.invalidateSize(), 100);
      return () => clearTimeout(timer);
    }
  }, [active]);

  return <div ref={containerRef} className="map" />;
}
