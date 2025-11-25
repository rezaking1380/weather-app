import { WeatherData } from "@/types/weather";

interface FetchWeatherParams {
  city: string;
  country?: string;
  units?: "metric" | "imperial";
}

export class WeatherApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public apiMessage?: string
  ) {
    super(message);
    this.name = "WeatherApiError";
  }
}

function mapWmoCodeToDescription(code: number): { main: string; description: string } {
  const groups: Record<string, number[]> = {
    Clear: [0],
    Cloudy: [1, 2, 3],
    Fog: [45, 48],
    Drizzle: [51, 53, 55, 56, 57],
    Rain: [61, 63, 65, 66, 67],
    Snow: [71, 73, 75, 77, 85, 86],
    Thunderstorm: [80, 81, 82, 95, 96, 99],
  };

  for (const [main, list] of Object.entries(groups)) {
    if (list.includes(code)) {
      const description = {
        0: "clear sky",
        1: "mainly clear",
        2: "partly cloudy",
        3: "overcast",
        45: "fog",
        48: "depositing rime fog",
        51: "light drizzle",
        53: "moderate drizzle",
        55: "dense drizzle",
        56: "freezing light drizzle",
        57: "freezing dense drizzle",
        61: "slight rain",
        63: "moderate rain",
        65: "heavy rain",
        66: "freezing light rain",
        67: "freezing heavy rain",
        71: "slight snow",
        73: "moderate snow",
        75: "heavy snow",
        77: "snow grains",
        80: "rain showers",
        81: "heavy rain showers",
        82: "violent rain showers",
        85: "snow showers",
        86: "heavy snow showers",
        95: "thunderstorm",
        96: "thunderstorm with light hail",
        99: "thunderstorm with heavy hail",
      } as Record<number, string>;
      return { main, description: description[code] ?? main.toLowerCase() };
    }
  }
  return { main: "Unknown", description: "unknown weather" };
}

export async function fetchWeatherData({
  city,
  country,
  units = "metric",
}: FetchWeatherParams): Promise<WeatherData> {

  const query = country ? `${city},${country}` : city;
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=1&language=en&format=json`;

  try {
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) {
      throw new WeatherApiError("Failed to geocode location", geoRes.status);
    }
    const geo = await geoRes.json();
    const place = geo?.results?.[0];
    if (!place) {
      throw new WeatherApiError(
        `City "${city}" not found. Please check the spelling or try adding a country code.`,
        404
      );
    }

    const lat = place.latitude;
    const lon = place.longitude;
    const timezone = place.timezone ?? "auto";

    const temperature_unit = units === "imperial" ? "fahrenheit" : "celsius";
    const windspeed_unit = units === "imperial" ? "mph" : "ms";

    const currentParams = [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
      "weather_code",
      "cloud_cover",
      "visibility",
      "surface_pressure",
    ].join(",");

    const dailyParams = [
      "temperature_2m_max",
      "temperature_2m_min",
      "sunrise",
      "sunset",
    ].join(",");

    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=${currentParams}&daily=${dailyParams}&timezone=${encodeURIComponent(
      timezone
    )}&temperature_unit=${temperature_unit}&windspeed_unit=${windspeed_unit}`;

    const wxRes = await fetch(forecastUrl);
    if (!wxRes.ok) {
      throw new WeatherApiError("Failed to fetch weather data", wxRes.status);
    }
    const wxJson = await wxRes.json();

    const current = wxJson.current ?? {};
    const daily = wxJson.daily ?? {};
    const code = Number(current.weather_code ?? -1);
    const { main, description } = mapWmoCodeToDescription(code);

    const sunriseIso = daily.sunrise?.[0];
    const sunsetIso = daily.sunset?.[0];

    const data: WeatherData = {
      coord: { lon, lat },
      weather: [
        {
          id: isFinite(code) ? code : 0,
          main,
          description,
          icon: "",
        },
      ],
      base: "open-meteo",
      main: {
        temp: Number(current.temperature_2m ?? 0),
        feels_like: Number(current.apparent_temperature ?? current.temperature_2m ?? 0),
        temp_min: Number(daily.temperature_2m_min?.[0] ?? current.temperature_2m ?? 0),
        temp_max: Number(daily.temperature_2m_max?.[0] ?? current.temperature_2m ?? 0),
        pressure: Number(current.surface_pressure ?? current.pressure_msl ?? 0),
        humidity: Number(current.relative_humidity_2m ?? 0),
        sea_level: undefined,
        grnd_level: undefined,
      },
      visibility: Number(current.visibility ?? 0),
      wind: {
        speed: Number(current.wind_speed_10m ?? 0),
        deg: Number(current.wind_direction_10m ?? 0),
        gust: current.wind_gusts_10m != null ? Number(current.wind_gusts_10m) : undefined,
      },
      clouds: { all: Number(current.cloud_cover ?? 0) },
      dt: current.time ? Math.floor(Date.parse(current.time) / 1000) : Math.floor(Date.now() / 1000),
      sys: {
        country: place.country_code ?? place.country ?? "",
        sunrise: sunriseIso ? Math.floor(Date.parse(sunriseIso) / 1000) : 0,
        sunset: sunsetIso ? Math.floor(Date.parse(sunsetIso) / 1000) : 0,
      },
      timezone: 0,
      id: 0,
      name: place.name,
      cod: 200,
    };

    return data;
  } catch (error) {
    if (error instanceof WeatherApiError) {
      throw error;
    }
    throw new WeatherApiError(
      "Network error. Please check your internet connection and try again."
    );
  }
}

export function getWeatherIconUrl(
  iconCode: string,
  size: "2x" | "4x" = "2x"
): string {
  const px = size === "4x" ? 128 : 64;
  return `https://dummyimage.com/${px}x${px}/cccccc/000000&text=${encodeURIComponent(iconCode)}`;
}

export function formatTemperature(
  temp: number,
  units: "metric" | "imperial" = "metric"
): string {
  const rounded = Math.round(temp);
  const unit = units === "metric" ? "°C" : "°F";
  return `${rounded}${unit}`;
}

export function formatWindSpeed(
  speed: number,
  units: "metric" | "imperial" = "metric"
): string {
  const rounded = speed.toFixed(1);
  const unit = units === "metric" ? "m/s" : "mph";
  return `${rounded} ${unit}`;
}

export function getWindDirection(degrees: number): string {
  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}
