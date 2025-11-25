"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { useState } from "react";
import type { WeatherData } from "@/types/weather";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

const schema = yup
  .object({
    city: yup
      .string()
      .required("City name is required")
      .min(2, "City name must be at least 2 characters")
      .max(50, "City name must not exceed 50 characters")
      .matches(
        /^[a-zA-Z\s-]+$/,
        "City name can only contain letters, spaces, and hyphens"
      )
  })
  .required();

type FormData = yup.InferType<typeof schema>;

export function WeatherForm() {
  const [result, setResult] = useState<WeatherData | { error: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      city: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setResult(null);

    try {
      const { fetchWeatherData } = await import("@/lib/WeatherApi");
      const weatherData = await fetchWeatherData({
        city: data.city,
        units: "metric",
      });
      setResult(weatherData);
    } catch (error) {
      setResult({
        error:
          "Failed to fetch weather data. Please check the city name and try again.",
      });
      console.log(error)
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="city">City Name *</Label>
          <Input
            id="city"
            placeholder="e.g., London, New York, Tokyo"
            error={errors.city?.message}
            {...register("city")}
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading} className="flex-1">
            {loading ? "Searching..." : "Get Weather"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              reset();
              setResult(null);
            }}
          >
            Clear
          </Button>
        </div>
      </form>

      {result && !("error" in result) && (
        <Card>
          <CardHeader>
            <CardTitle>
              {result.name}, {result.sys.country}
            </CardTitle>
            <CardDescription className="capitalize">
              {result.weather[0].description}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Temperature
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round(result.main.temp)}°C
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Feels Like
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {Math.round(result.main.feels_like)}°C
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Humidity
                </p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {result.main.humidity}%
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Wind Speed
                </p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {result.wind.speed} m/s
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {result && "error" in result && (
        <Card className="border-red-300 dark:border-red-700">
          <CardContent>
            <p className="text-sm text-red-600 dark:text-red-400">
              {result.error}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
