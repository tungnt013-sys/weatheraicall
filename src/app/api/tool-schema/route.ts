import { NextResponse } from "next/server";

/**
 * Returns a JSON Schema describing the Boston Weather tool.
 * AI agents read this to understand when and how to call /api/weather.
 *
 * The schema follows the Anthropic Claude tool_use format, which is also
 * compatible with OpenAI function calling (same JSON Schema structure).
 */
export async function GET() {
  const schema = {
    name: "get_boston_weather",
    description:
      "Get the current weather conditions in Boston, MA and receive specific clothing recommendations based on temperature, wind, and precipitation. Use this when the user asks about Boston weather, what to wear in Boston, or whether they need an umbrella/coat/jacket in Boston.",
    input_schema: {
      type: "object",
      properties: {
        units: {
          type: "string",
          enum: ["imperial", "metric"],
          description:
            "Temperature and wind speed units. 'imperial' returns Fahrenheit and mph (default for US users). 'metric' returns Celsius and km/h.",
        },
      },
      required: [],
      additionalProperties: false,
    },
    returns: {
      type: "object",
      description: "Current Boston weather and clothing recommendations",
      properties: {
        location: { type: "string", description: "Always 'Boston, MA, USA'" },
        timestamp: { type: "string", description: "ISO 8601 timestamp of observation" },
        temperature: { type: "number", description: "Current temperature" },
        units: { type: "string", enum: ["fahrenheit", "celsius"] },
        condition: { type: "string", description: "Human-readable weather condition (e.g. 'Partly cloudy', 'Heavy snow')" },
        weatherCode: { type: "integer", description: "WMO weather interpretation code" },
        windSpeed: { type: "number", description: "Wind speed in mph or km/h depending on units" },
        windUnits: { type: "string", enum: ["mph", "kmh"] },
        precipitation: { type: "number", description: "Precipitation in mm" },
        precipitationUnits: { type: "string", description: "Always 'mm'" },
        humidity: { type: "number", description: "Relative humidity as a percentage" },
        clothing: {
          type: "object",
          description: "Clothing advice tailored to the current conditions",
          properties: {
            summary: { type: "string", description: "One-line clothing recommendation" },
            items: {
              type: "array",
              items: { type: "string" },
              description: "Specific clothing items recommended for today",
            },
          },
          required: ["summary", "items"],
        },
      },
      required: [
        "location", "timestamp", "temperature", "units", "condition",
        "weatherCode", "windSpeed", "windUnits", "precipitation",
        "precipitationUnits", "humidity", "clothing",
      ],
    },
    endpoint: {
      method: "GET",
      path: "/api/weather",
      parameters: "Query string: ?units=imperial|metric",
      example: "/api/weather?units=imperial",
    },
  };

  return NextResponse.json(schema, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
