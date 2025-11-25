import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeToggle } from "@/components/ThemToggle";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Weather Dashboard - Real-time Weather Information",
  description:
    "Get real-time weather information for any city worldwide. Built with Next.js 14, TypeScript, and custom UI components.",
  keywords: ["weather", "dashboard", "next.js", "typescript", "real-time"],
  authors: [{ name: "Your Name" }],
  openGraph: {
    title: "Weather Dashboard",
    description: "Real-time weather information for cities worldwide",
    type: "website",
    url: "https://your-domain.com",
    siteName: "Weather Dashboard",
  },
  twitter: {
    card: "summary_large_image",
    title: "Weather Dashboard",
    description: "Real-time weather information for cities worldwide",
  },
  robots: {
    index: true,
    follow: true,
  },
  metadataBase: new URL("https://your-domain.com"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-gray-50 dark:bg-gray-900 transition-colors`}
      >
        <div className="min-h-screen">
          <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 shadow-sm">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                🌤️ Weather Dashboard
              </h1>
              <ThemeToggle />
            </div>
          </header>
          <main className="container mx-auto px-4 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
