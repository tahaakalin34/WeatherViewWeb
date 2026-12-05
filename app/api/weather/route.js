import { NextResponse } from "next/server";
import { API_KEY, BASE_URL, missingKey } from "@/lib/weather";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const city = (searchParams.get("city") || "").trim();

  if (!city) {
    return NextResponse.json({ error: "Şehir adı gerekli." }, { status: 400 });
  }

  if (missingKey()) {
    return NextResponse.json(
      { error: "Sunucuda OPENWEATHER_API_KEY tanımlı değil." },
      { status: 500 }
    );
  }

  const url = `${BASE_URL}/weather?q=${encodeURIComponent(
    city
  )}&appid=${API_KEY}&units=metric&lang=tr`;

  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Şehir bulunamadı veya internet yok!" },
        { status: res.status }
      );
    }

    return NextResponse.json({
      cityName: data.name,
      country: data.sys?.country ?? "",
      temperature: Math.round(data.main.temp * 10) / 10,
      feelsLike: Math.round(data.main.feels_like * 10) / 10,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 10) / 10,
      pressure: data.main.pressure,
      visibility: Math.floor((data.visibility ?? 0) / 1000),
      description: data.weather?.[0]?.description ?? "",
      iconCode: data.weather?.[0]?.icon ?? "",
      lat: data.coord.lat,
      lon: data.coord.lon,
    });
  } catch {
    return NextResponse.json(
      { error: "Hava durumu servisine ulaşılamadı." },
      { status: 502 }
    );
  }
}
