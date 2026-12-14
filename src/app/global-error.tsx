"use client";

import "./globals.css";
import { useEffect } from "react";
import { StatusPage } from "@/components/ui/page-not-found";

export default function GlobalError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const handleRetry = retry ?? reset ?? (() => window.location.reload());

  return (
    <html lang="en">
      <head>
        <title>500 — Application Error | Top Supplements Online</title>
      </head>
      <body className="m-0 p-0 bg-black">
        <StatusPage
          code="500"
          title="Application Error"
          description="A critical error occurred while rendering this application. Reload to retry or return to the homepage."
          onRetry={handleRetry}
          retryLabel="Reload App"
          useNativeNavigation
        />
      </body>
    </html>
  );
}
