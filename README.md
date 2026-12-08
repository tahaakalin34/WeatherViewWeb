# WeatherView Web

WeatherView masaüstü uygulamasının (C# / Windows Forms) birebir web uyarlaması.
Aynı özellikler, aynı arayüz düzeni ve aynı davranışlar; sadece web'e taşındı.

> **Masaüstü sürümü:** [**WeatherView**](https://github.com/tahaakalin34/WeatherView) —
> aynı uygulamanın C# / WinForms hali (SQLite, WebView2 haritası, `api_key.txt` ile
> yerel API anahtarı).

## Özellikler

- **Anlık Hava**: 81 Türk şehri için anlık hava durumu, hissedilen sıcaklık, nem,
  rüzgar, basınç ve görüş mesafesi.
- **Hava durumuna göre avatar**: Masaüstündeki `AvatarHelper` çizimi canvas ile
  aynı geometride yeniden üretildi.
- **Arama geçmişi**: Tarayıcıda `localStorage` ile saklanır (masaüstünde SQLite).
- **Favoriler**: Ekleme, çıkarma ve listeden tek tıkla arama.
- **Konumumu Al**: Tarayıcı konumu alınır, sunucuda şehir adına çevrilir.
- **5 Günlük Tahmin**: Masaüstündeki gruplama/min-max mantığının aynısı.
- **Rüzgar & Sıcaklık Haritası**: Leaflet + OpenWeather sıcaklık katmanı.

## API anahtarı gizliliği

OpenWeatherMap API anahtarı **hiçbir zaman tarayıcıya gönderilmez**.
Tüm istekler Next.js sunucu tarafındaki API rotalarından geçer:

| Rota | Görev |
| --- | --- |
| `/api/weather` | Anlık hava durumu |
| `/api/forecast` | 5 günlük tahmin |
| `/api/reverse` | Koordinat → şehir adı |
| `/api/tiles` | Harita sıcaklık katmanı vekili (proxy) |

Anahtar yalnızca `OPENWEATHER_API_KEY` ortam değişkeninde tutulur.

## Yerel çalıştırma

```bash
npm install
npm run dev
```

`.env.local` dosyası oluşturup anahtarı ekleyin:

```
OPENWEATHER_API_KEY=buraya_anahtar
```

Ardından http://localhost:3000 adresini açın.

## Vercel'e dağıtım

1. Projeyi GitHub'a yükleyin.
2. Vercel'de **Add New → Project** ile depoyu içe aktarın.
3. **Environment Variables** bölümüne `OPENWEATHER_API_KEY` ekleyin.
4. **Deploy**'a basın.

Vercel CLI ile:

```bash
npx vercel
npx vercel env add OPENWEATHER_API_KEY production
npx vercel --prod
```

## Teknolojiler

- Next.js (App Router)
- React
- Leaflet (CDN)
- OpenWeatherMap API
