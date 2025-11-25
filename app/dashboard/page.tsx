"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { fetchWeatherData } from "@/lib/WeatherApi";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  CloudRain,
  Thermometer,
  Wind,
  Droplets,
  Eye,
  Gauge,
  MapPin,
} from "lucide-react";
import type { WeatherData } from "@/types/weather";

const searchSchema = yup
  .object({
    city: yup
      .string()
      .required("City name is required")
      .min(2, "City name must be at least 2 characters"),
  })
  .required();

type SearchForm = yup.InferType<typeof searchSchema>;

export default function DashboardPage() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SearchForm>({
    resolver: yupResolver(searchSchema),
    defaultValues: { city: "" },
  });

  const fetchWeather = async (cityName: string) => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchWeatherData({ city: cityName, units: "metric" });
      setWeather(data);
    } catch (err) {
      setError(
        "Failed to fetch weather data. Please check the city name and try again."
      );
      console.log(err)
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: SearchForm) => {
    if (data.city.trim()) {
      fetchWeather(data.city);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Weather Dashboard
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Location</CardTitle>
          <CardDescription>
            Enter a city name to get weather information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="flex gap-4">
            <div className="flex-1">
              <Input
                id="city"
                placeholder="Enter city name..."
                error={errors.city?.message}
                {...register("city")}
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Loading..." : "Search"}
            </Button>
          </form>
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 mt-2">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      {weather && (
        <>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-700 text-white border-0">
            <CardHeader>
              <div className="flex items-center gap-2">
                <MapPin className="h-6 w-6" />
                <CardTitle className="text-3xl text-white">
                  {weather.name}, {weather.sys.country}
                </CardTitle>
              </div>
              <CardDescription className="text-blue-100 capitalize text-lg">
                {weather.weather[0].description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-6xl font-bold">
                    {Math.round(weather.main.temp)}°C
                  </p>
                  <p className="text-xl mt-2 text-blue-100">
                    Feels like {Math.round(weather.main.feels_like)}°C
                  </p>
                </div>
                <CloudRain className="h-24 w-24 opacity-80" />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">
                  Temperature Range
                </CardTitle>
                <Thermometer className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round(weather.main.temp_min)}°C -{" "}
                  {Math.round(weather.main.temp_max)}°C
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Min - Max
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">Humidity</CardTitle>
                <Droplets className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {weather.main.humidity}%
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Moisture level
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">
                  Wind Speed
                </CardTitle>
                <Wind className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {weather.wind.speed} m/s
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Current wind
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">Pressure</CardTitle>
                <Gauge className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {weather.main.pressure} hPa
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Atmospheric pressure
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">
                  Visibility
                </CardTitle>
                <Eye className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {(weather.visibility / 1000).toFixed(1)} km
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  View distance
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium">
                  Cloudiness
                </CardTitle>
                <CloudRain className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {weather.clouds.all}%
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Cloud coverage
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
