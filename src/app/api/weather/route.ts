import { NextRequest, NextResponse } from "next/server";

const BOSTON_LAT = 42.3601;
const BOSTON_LON = -71.0589;

const WMO_CODES: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Icy fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with heavy hail",
};

function getClothingRecommendation(
  tempF: number,
  weatherCode: number,
  windSpeedMph: number,
  precipitation: number
): { summary: string; items: string[] } {
  const items: string[] = [];
  const isRaining = [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode);
  const isSnowing = [71, 73, 75, 77, 85, 86].includes(weatherCode);
  const isStormy = [95, 96, 99].includes(weatherCode);
  const isWindy = windSpeedMph > 20;

  let summary: string;

  if (tempF < 20) {
    summary = "Extreme cold — bundle up completely";
    items.push("Heavy winter coat", "Thermal base layers", "Fleece mid-layer", "Insulated pants");
    items.push("Warm hat covering ears", "Heavy gloves or mittens", "Scarf", "Insulated waterproof boots");
  } else if (tempF < 32) {
    summary = "Below freezing — dress in full winter gear";
    items.push("Heavy winter coat", "Warm sweater or fleece", "Heavy pants");
    items.push("Hat", "Gloves", "Scarf", "Winter boots");
  } else if (tempF < 45) {
    summary = "Cold — a warm coat is essential";
    items.push("Winter coat or heavy jacket", "Warm sweater", "Jeans or heavier pants");
    items.push("Light hat", "Gloves");
  } else if (tempF < 55) {
    summary = "Cool — a jacket is needed";
    items.push("Medium-weight jacket or fleece", "Long-sleeve shirt", "Jeans or pants");
  } else if (tempF < 65) {
    summary = "Mild — light layers work well";
    items.push("Light jacket or hoodie", "Long-sleeve shirt or light sweater");
  } else if (tempF < 75) {
    summary = "Comfortable — light clothing";
    items.push("T-shirt or light shirt", "Jeans or casual pants");
  } else if (tempF < 85) {
    summary = "Warm — dress lightly";
    items.push("T-shirt", "Shorts or light pants");
  } else {
    summary = "Hot — keep it minimal and breathable";
    items.push("Lightweight t-shirt", "Shorts", "Sunglasses", "Sunscreen");
  }

  // Precipitation extras
  if (isRaining || (precipitation > 0 && !isSnowing)) {
    items.push("Umbrella or rain jacket");
  }
  if (isSnowing) {
    items.push("Waterproof outer layer", "Waterproof boots");
  }
  if (isStormy) {
    items.push("Stay indoors if possible");
  }
  if (isWindy && tempF < 55) {
    items.push("Windproof layer");
  }

  return { summary, items };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const units = searchParams.get("units") === "metric" ? "metric" : "imperial";

  const tempUnit = units === "metric" ? "celsius" : "fahrenheit";
  const windUnit = units === "metric" ? "kmh" : "mph";

  const openMeteoUrl = new URL("https://api.open-meteo.com/v1/forecast");
  openMeteoUrl.searchParams.set("latitude", String(BOSTON_LAT));
  openMeteoUrl.searchParams.set("longitude", String(BOSTON_LON));
  openMeteoUrl.searchParams.set(
    "current",
    "temperature_2m,weathercode,windspeed_10m,precipitation,relativehumidity_2m"
  );
  openMeteoUrl.searchParams.set("temperature_unit", tempUnit);
  openMeteoUrl.searchParams.set("windspeed_unit", windUnit);
  openMeteoUrl.searchParams.set("timezone", "America/New_York");

  try {
    const res = await fetch(openMeteoUrl.toString(), { next: { revalidate: 300 } });
    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch weather data" }, { status: 502 });
    }

    const data = await res.json();
    const current = data.current;

    const tempF =
      units === "metric"
        ? (current.temperature_2m * 9) / 5 + 32
        : current.temperature_2m;

    const windMph =
      units === "metric"
        ? current.windspeed_10m * 0.621371
        : current.windspeed_10m;

    const clothing = getClothingRecommendation(
      tempF,
      current.weathercode,
      windMph,
      current.precipitation
    );

    return NextResponse.json({
      location: "Boston, MA, USA",
      timestamp: current.time,
      temperature: current.temperature_2m,
      units: units === "metric" ? "celsius" : "fahrenheit",
      condition: WMO_CODES[current.weathercode as number] ?? "Unknown",
      weatherCode: current.weathercode,
      windSpeed: current.windspeed_10m,
      windUnits: windUnit,
      precipitation: current.precipitation,
      precipitationUnits: "mm",
      humidity: current.relativehumidity_2m,
      clothing,
    });
  } catch (err) {
    console.error("Weather fetch error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
