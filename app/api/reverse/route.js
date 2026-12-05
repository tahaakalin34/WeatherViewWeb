import { NextResponse } from "next/server";
import { API_KEY, GEO_URL, missingKey } from "@/lib/weather";

// Tarayıcıdan gelen koordinatı şehir adına çevirir (Konumumu Al butonu).
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return NextResponse.json({ error: "lat ve lon gerekli." }, { status: 400 });
  }

  if (missingKey()) {
    return NextResponse.json(
      { error: "Sunucuda OPENWEATHER_API_KEY tanımlı değil." },
      { status: 500 }
    );
  }

  const url = `${GEO_URL}/reverse?lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lon)}&limit=1&appid=${API_KEY}`;

  try {
    const res = await fetch(url, { next: { revalidate: 86400 } });
    const data = await res.json();

    if (!res.ok || !Array.isArray(data) || data.length === 0) {
      return NextResponse.json(
        { error: "Konumdan şehir bulunamadı." },
        { status: 404 }
      );
    }

    return NextResponse.json({ city: data[0].name });
  } catch {
    return NextResponse.json(
      { error: "Konum servisine ulaşılamadı." },
      { status: 502 }
    );
  }
}
