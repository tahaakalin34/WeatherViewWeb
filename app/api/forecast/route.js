import { NextResponse } from "next/server";
import { API_KEY, BASE_URL, missingKey, groupForecast } from "@/lib/weather";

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

  const url = `${BASE_URL}/forecast?q=${encodeURIComponent(
    city
  )}&appid=${API_KEY}&units=metric&lang=tr&cnt=40`;

  try {
    const res = await fetch(url, { next: { revalidate: 600 } });
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Tahmin verisi alınamadı." },
        { status: res.status }
      );
    }

    // Bugünün tarihi (yerel saat) - masaüstü sürümüyle aynı davranış.
    const today = new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd

    return NextResponse.json({ days: groupForecast(data.list, today) });
  } catch {
    return NextResponse.json(
      { error: "Tahmin servisine ulaşılamadı." },
      { status: 502 }
    );
  }
}
