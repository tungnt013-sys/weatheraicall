"use client";

import { useEffect, useState } from "react";

type WeatherData = {
  location: string;
  timestamp: string;
  temperature: number;
  units: "fahrenheit" | "celsius";
  condition: string;
  windSpeed: number;
  windUnits: string;
  precipitation: number;
  humidity: number;
  clothing: {
    summary: string;
    items: string[];
  };
  error?: string;
};

type SchemaData = Record<string, unknown>;

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [schema, setSchema] = useState<SchemaData | null>(null);
  const [units, setUnits] = useState<"imperial" | "metric">("imperial");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"weather" | "schema">("weather");

  const fetchWeather = async (u: "imperial" | "metric") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?units=${u}`);
      const data = await res.json();
      setWeather(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchSchema = async () => {
    const res = await fetch("/api/tool-schema");
    const data = await res.json();
    setSchema(data);
  };

  useEffect(() => {
    fetchWeather(units);
    fetchSchema();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUnitsChange = (u: "imperial" | "metric") => {
    setUnits(u);
    fetchWeather(u);
  };

  const tempSymbol = units === "imperial" ? "°F" : "°C";

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-mono">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Boston Weather Tool</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            An API endpoint + JSON Schema that AI agents can call
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/weather"
            target="_blank"
            className="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:border-gray-500 hover:text-white transition-colors"
          >
            GET /api/weather
          </a>
          <a
            href="/api/tool-schema"
            target="_blank"
            className="text-xs px-3 py-1.5 rounded border border-gray-700 text-gray-300 hover:border-gray-500 hover:text-white transition-colors"
          >
            GET /api/tool-schema
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="flex gap-1 border-b border-gray-800">
          {(["weather", "schema"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm capitalize transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-gray-500 hover:text-gray-300"
              }`}
            >
              {tab === "weather" ? "Live Response" : "Tool Schema"}
            </button>
          ))}
        </div>

        {activeTab === "weather" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400">Units:</span>
              {(["imperial", "metric"] as const).map((u) => (
                <button
                  key={u}
                  onClick={() => handleUnitsChange(u)}
                  className={`text-sm px-3 py-1 rounded transition-colors ${
                    units === u
                      ? "bg-blue-600 text-white"
                      : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                  }`}
                >
                  {u === "imperial" ? "°F / mph" : "°C / km/h"}
                </button>
              ))}
              <button
                onClick={() => fetchWeather(units)}
                className="ml-auto text-sm px-3 py-1 rounded bg-gray-800 text-gray-400 hover:bg-gray-700 transition-colors disabled:opacity-50"
                disabled={loading}
              >
                {loading ? "Loading…" : "↻ Refresh"}
              </button>
            </div>

            {weather && !weather.error && (
              <div className="rounded-lg border border-gray-800 bg-gray-900 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-gray-400">{weather.location}</p>
                      <p className="text-5xl font-bold mt-1">
                        {Math.round(weather.temperature)}{tempSymbol}
                      </p>
                      <p className="text-gray-300 mt-1">{weather.condition}</p>
                    </div>
                    <div className="text-right text-sm text-gray-500 space-y-1">
                      <p>Wind: {Math.round(weather.windSpeed)} {weather.windUnits}</p>
                      <p>Humidity: {weather.humidity}%</p>
                      <p>Precip: {weather.precipitation} mm</p>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-5">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">
                    What to wear
                  </p>
                  <p className="text-yellow-400 font-medium mb-3">{weather.clothing.summary}</p>
                  <ul className="space-y-1">
                    {weather.clothing.items.map((item, i) => (
                      <li key={i} className="text-sm text-gray-300 flex items-center gap-2">
                        <span className="text-gray-600">–</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="px-6 py-3 border-t border-gray-800 bg-gray-950">
                  <p className="text-xs text-gray-600">
                    Observed: {new Date(weather.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {weather?.error && (
              <div className="rounded border border-red-900 bg-red-950 px-4 py-3 text-red-400 text-sm">
                Error: {weather.error}
              </div>
            )}

            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                Raw JSON response (/api/weather)
              </p>
              <pre className="rounded-lg bg-gray-900 border border-gray-800 p-4 text-xs text-gray-300 overflow-auto max-h-72">
                {weather ? JSON.stringify(weather, null, 2) : "Loading…"}
              </pre>
            </div>
          </div>
        )}

        {activeTab === "schema" && (
          <div className="space-y-4">
            <p className="text-sm text-gray-400">
              This schema is served at{" "}
              <code className="text-blue-400">/api/tool-schema</code>. Pass it to Claude or any AI
              agent as a tool definition — the agent reads it to understand when to call this API.
            </p>

            <div className="rounded-lg border border-gray-800 bg-gray-900 p-5">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">
                How to use with Claude (Python)
              </p>
              <pre className="text-xs text-gray-300 overflow-auto whitespace-pre-wrap">{`import anthropic, requests

# 1. Fetch the schema this API publishes
schema = requests.get("http://localhost:3000/api/tool-schema").json()

client = anthropic.Anthropic()

# 2. Pass it directly to Claude as a tool
response = client.messages.create(
    model="claude-opus-4-6",
    max_tokens=1024,
    tools=[{
        "name": schema["name"],
        "description": schema["description"],
        "input_schema": schema["input_schema"],
    }],
    messages=[{"role": "user", "content": "What should I wear today in Boston?"}]
)
# Claude calls get_boston_weather → you hit /api/weather → return result`}</pre>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                Tool schema (/api/tool-schema)
              </p>
              <pre className="rounded-lg bg-gray-900 border border-gray-800 p-4 text-xs text-gray-300 overflow-auto max-h-[480px]">
                {schema ? JSON.stringify(schema, null, 2) : "Loading…"}
              </pre>
            </div>
          </div>
        )}

        <div className="rounded border border-gray-800 bg-gray-900/50 px-4 py-4 text-xs text-gray-500 space-y-1">
          <p className="text-gray-400 font-medium mb-2">How it works</p>
          <p><span className="text-gray-300">GET /api/weather</span> — fetches live data from Open-Meteo and returns weather + clothing advice for Boston</p>
          <p><span className="text-gray-300">GET /api/tool-schema</span> — returns the JSON Schema that AI agents read to decide when and how to call this tool</p>
          <p className="pt-1 text-gray-600">Agent reads schema → decides to call tool → hits /api/weather → includes result in response.</p>
        </div>
      </main>
    </div>
  );
}
