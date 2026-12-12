"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground px-container text-center gap-6">
      <span className="title-counter">[ERROR]</span>
      <h1 className="title">Something went wrong</h1>
      <p className="text-muted-foreground text-sm md:text-base max-w-md leading-relaxed">
        An unexpected error occurred while rendering this page.
      </p>
      <button
        type="button"
        onClick={reset}
        className="cursor-pointer rounded-full border border-border/60 bg-foreground text-background px-6 py-3 text-xs font-semibold tracking-[0.15em] uppercase transition-colors hover:bg-background hover:text-foreground"
      >
        Try Again
      </button>
    </div>
  );
}
