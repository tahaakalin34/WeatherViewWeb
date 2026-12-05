import { API_KEY, TILE_URL, missingKey } from "@/lib/weather";

// OpenWeather sıcaklık katmanı için sunucu tarafı vekil (proxy).
// Böylece harita katmanındaki appid tarayıcıya hiç görünmez.
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const z = searchParams.get("z");
  const x = searchParams.get("x");
  const y = searchParams.get("y");

  if (!z || !x || !y) {
    return new Response("Eksik parametre", { status: 400 });
  }

  if (missingKey()) {
    return new Response("API anahtarı yapılandırılmamış", { status: 500 });
  }

  const url = `${TILE_URL}/${z}/${x}/${y}.png?appid=${API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
      headers: { "User-Agent": "WeatherViewWeb/1.0" },
    });

    if (!res.ok) {
      return new Response("Katman alınamadı", { status: res.status });
    }

    const buffer = await res.arrayBuffer();

    return new Response(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response("Katman servisine ulaşılamadı", { status: 502 });
  }
}
