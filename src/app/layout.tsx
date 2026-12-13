import type { Metadata } from "next";
import { SITE_URL } from "@/lib/domain";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "SiteNest Botanicals — Targeted Botanical Nutrition & Bioactive Formulations",
  description:
    "Pure, lab-verified botanical supplements engineered for vitality, cognitive resilience, and cellular longevity. Each product features its own dedicated research microsite.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('sitenest_theme');
                  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var isDark = stored !== null ? (stored === 'dark') : prefersDark;
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-white dark:bg-[#09090B] text-[#111827] dark:text-[#F9FAFB] transition-colors duration-200"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
