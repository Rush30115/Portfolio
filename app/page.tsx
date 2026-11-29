"use client";

import { useEffect } from "react";

export default function RootPage() {
  useEffect(() => {
    window.location.replace("./en/");
  }, []);

  return (
    <html lang="en">
      <head>
        <meta httpEquiv="refresh" content="0; url=./en/" />
        <title>Rushank Kamatagi — Portfolio</title>
        <meta
          name="description"
          content="Official portfolio of Rushank Kamatagi — Electronics & Communication Engineering student specializing in Embedded Systems, VLSI, and IoT."
        />
        <link rel="canonical" href="https://rush30115.github.io/Portfolio/en/" />
      </head>
      <body className="bg-black text-white flex items-center justify-center min-h-screen">
        <p className="text-gray-400 text-sm">Redirecting to portfolio...</p>
      </body>
    </html>
  );
}