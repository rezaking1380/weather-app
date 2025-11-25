import Link from "next/link";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { WeatherForm } from "@/components/WeatherForm";
import { Cloud, Thermometer, Wind } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <section className="text-center space-y-4">
        <h2 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
          Welcome to Weather Dashboard
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Get real-time weather information for any city around the world
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-col items-center text-center border-none ">
            <Cloud className="h-12 w-12 mb-3 text-blue-600 dark:text-blue-400" />
            <CardTitle>Weather Data</CardTitle>
            <CardDescription>
              Real-time weather conditions from Open‑Meteo API
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="flex flex-col items-center text-center border-none ">
            <Thermometer className="h-12 w-12 mb-3 text-red-600 dark:text-red-400" />
            <CardTitle>Temperature</CardTitle>
            <CardDescription>
              Current temperature readings and feels-like data
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className=" border-none flex flex-col items-center text-center">
            <Wind className="h-12 w-12 mb-3 text-green-600 dark:text-green-400" />
            <CardTitle>Wind Speed</CardTitle>
            <CardDescription>
              Live wind information and atmospheric data
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Search Weather</CardTitle>
          <CardDescription>
            Enter a city name to get started or visit the dashboard for detailed
            information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <WeatherForm />
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">
                Go to Full Dashboard →
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
