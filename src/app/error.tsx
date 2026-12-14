"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/ui/page-not-found";

export default function AppError({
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
    <StatusPage
      code="500"
      title="Server Error"
      description="Something unexpected happened on the server while loading this page. Try again or return to the homepage."
      onRetry={handleRetry}
      retryLabel="Try Again"
    />
  );
}
