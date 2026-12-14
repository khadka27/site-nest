import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import ThemeInitializer from "@/components/ThemeInitializer";
import { SITE_URL } from "@/lib/domain";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Top Supplements Online - Targeted Botanical Nutrition & Bioactive Formulations",
  description:
    "Pure, lab-verified botanical supplements engineered for vitality, cognitive resilience, and cellular longevity. Each product features its own dedicated research microsite.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] font-sans transition-colors duration-200"
        suppressHydrationWarning
      >
        <ThemeInitializer />
        {children}
      </body>
    </html>
  );
}
