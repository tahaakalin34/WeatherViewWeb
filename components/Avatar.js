"use client";

import { useEffect, useRef } from "react";

// AvatarHelper.cs'deki çizimin birebir canvas karşılığı.
function bgColor(main) {
  switch (main) {
    case "rain":
    case "drizzle":
    case "thunderstorm":
      return "#B4C8DC";
    case "snow":
      return "#E6F0FF";
    case "clear":
      return "#FFF0B4";
    case "clouds":
      return "#C8D2DC";
    default:
      return "#F0F8FF";
  }
}

function clothColor(main) {
  switch (main) {
    case "rain":
    case "drizzle":
      return "#4682B4";
    case "thunderstorm":
      return "#3C3C50";
    case "snow":
      return "#C8DCFF";
    case "clear":
      return "#FFA500";
    case "clouds":
      return "#9696A0";
    default:
      return "#64B464";
  }
}

export default function Avatar({ weatherMain = "default" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = 150 * dpr;
    canvas.height = 150 * dpr;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const main = String(weatherMain || "default").toLowerCase();

    ctx.clearRect(0, 0, 150, 150);
    ctx.fillStyle = bgColor(main);
    ctx.fillRect(0, 0, 150, 150);

    // Gövde (kıyafet rengi hava durumuna göre)
    ctx.fillStyle = clothColor(main);
    ctx.beginPath();
    ctx.ellipse(75, 117.5, 40, 27.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kafa
    ctx.fillStyle = "#FFDCB1";
    ctx.beginPath();
    ctx.ellipse(75, 60, 30, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gözler
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.ellipse(65, 55, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(87, 55, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ağız (hava durumuna göre ifade)
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    if (main === "rain" || main === "thunderstorm") {
      // Üzgün ağız
      ctx.beginPath();
      ctx.ellipse(76, 79, 14, 7, 0, 0, Math.PI);
      ctx.stroke();
    } else if (main === "clear") {
      // Mutlu ağız
      ctx.beginPath();
      ctx.ellipse(76, 72, 14, 7, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    } else {
      // Düz ağız
      ctx.beginPath();
      ctx.moveTo(65, 72);
      ctx.lineTo(87, 72);
      ctx.stroke();
    }

    // Aksesuar (hava durumuna göre)
    if (main === "rain" || main === "drizzle" || main === "thunderstorm") {
      // Şemsiye
      ctx.strokeStyle = "#4682B4";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(115, 70, 20, 15, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(115, 55);
      ctx.lineTo(115, 85);
      ctx.stroke();
    } else if (main === "snow") {
      // Bere
      ctx.fillStyle = "#C83232";
      ctx.beginPath();
      ctx.ellipse(75, 34.5, 32, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(43, 32, 64, 10);
    } else if (main === "clear") {
      // Güneş gözlüğü
      ctx.fillStyle = "rgba(0, 0, 0, 0.31)";
      ctx.beginPath();
      ctx.ellipse(65, 55, 8, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(87, 55, 8, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(73, 55);
      ctx.lineTo(79, 55);
      ctx.stroke();
    }
  }, [weatherMain]);

  return (
    <canvas
      ref={canvasRef}
      className="avatar"
      style={{ width: 150, height: 150 }}
      aria-label="Hava durumuna göre avatar"
      role="img"
    />
  );
}
