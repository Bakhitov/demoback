import { createTool } from "@mastra/core/tools";
import { z } from "zod";

type WttrResponse = {
  current_condition?: Array<{
    weatherDesc?: Array<{ value?: string }>;
    temp_C?: string;
    temp_F?: string;
    FeelsLikeC?: string;
    FeelsLikeF?: string;
    humidity?: string;
  }>;
};

const defaultWeatherEndpoint =
  process.env.MASTRA_WEATHER_ENDPOINT ?? "https://wttr.in";

export const weatherTool = createTool({
  id: "weather-tool",
  description:
    "Retrieves the current weather summary from wttr.in for a supplied city or location.",
  inputSchema: z.object({
    location: z
      .string()
      .describe("City or location to request weather for, e.g. 'London'."),
  }),
  outputSchema: z.object({
    weather: z
      .string()
      .describe("Human-friendly weather summary including temperature."),
  }),
  execute: async ({ context }) => {
    const location = context.location.trim();
    if (!location) {
      throw new Error("Location is required to fetch weather data.");
    }

    const url = new URL(
      `${encodeURIComponent(location)}?format=j1`,
      ensureTrailingSlash(defaultWeatherEndpoint)
    );

    const response = await fetch(url, {
      headers: {
        "User-Agent": "mastra-demo-app/1.0",
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch weather data (${response.status} ${response.statusText}).`
      );
    }

    const payload = (await response.json()) as WttrResponse;
    const current = payload.current_condition?.[0];

    if (!current) {
      throw new Error("Weather service returned an unexpected response.");
    }

    const description =
      current.weatherDesc?.[0]?.value ?? "Weather data unavailable";
    const temperatureC = current.temp_C ?? current.FeelsLikeC;
    const temperatureF = current.temp_F ?? current.FeelsLikeF;
    const humidity = current.humidity;

    const parts = [
      `${description}`,
      temperatureC ? `Temperature: ${temperatureC}°C` : undefined,
      temperatureF ? `(${temperatureF}°F)` : undefined,
      humidity ? `Humidity: ${humidity}%` : undefined,
    ].filter(Boolean);

    return {
      weather: parts.join(" "),
    };
  },
});

function ensureTrailingSlash(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}
