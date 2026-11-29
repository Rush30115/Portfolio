import type { Metadata } from "next";
import { Inter, Syne } from "next/font/google";
import "../globals.css";
import SmoothScroll from "@/providers/smooth-scroll-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { LanguageProvider } from "@/providers/language-provider";
import { Preloader } from "@/components/layout/preloader";
import { CustomCursor } from "@/components/layout/custom-cursor";
import Navbar from "@/components/layout/navbar";
import { isValidLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";
import { getDictionary, getContents, getSharedData } from "@/lib/loaders";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const basePath = process.env.NODE_ENV === "production" ? "/Portfolio" : "";

const siteUrl = "https://rush30115.github.io/Portfolio";

export const metadata: Metadata = {
  metadataBase: new URL("https://rush30115.github.io"),
  title: "Rushank Kamatagi | Embedded Systems, VLSI & IoT Portfolio",
  description:
    "Official portfolio of Rushank Kamatagi — Electronics & Communication Engineering (ECE) student specializing in Embedded Systems, ESP32/ESP-IDF firmware, VLSI, and Full-Stack development.",
  keywords: [
    "Rushank Kamatagi",
    "Rushank Kamatagi Portfolio",
    "Rushank",
    "Embedded Systems",
    "ESP32",
    "ESP-IDF",
    "IoT",
    "VLSI",
    "BLDEA",
    "Vijayapura",
  ],
  authors: [{ name: "Rushank Kamatagi", url: `${siteUrl}/en/` }],
  creator: "Rushank Kamatagi",
  alternates: {
    canonical: "/Portfolio/en/",
  },
  openGraph: {
    title: "Rushank Kamatagi | Embedded Systems, VLSI & IoT Portfolio",
    description:
      "Official portfolio of Rushank Kamatagi — Electronics & Communication Engineering student specializing in Embedded Systems, VLSI, and IoT.",
    url: `${siteUrl}/en/`,
    siteName: "Rushank Kamatagi",
    images: [
      {
        url: "/Portfolio/rushank.jpeg",
        width: 800,
        height: 800,
        alt: "Rushank Kamatagi",
      },
    ],
    locale: "en_US",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rushank Kamatagi | Embedded Systems, VLSI & IoT Portfolio",
    description:
      "Official portfolio of Rushank Kamatagi — Embedded Systems, VLSI, and IoT Portfolio.",
    creator: "@rushank3011",
    images: ["/Portfolio/rushank.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: [
      { url: `${basePath}/favicon.ico` },
      { url: `${basePath}/icon.png`, type: "image/png" }
    ],
    shortcut: `${basePath}/favicon.ico`,
    apple: `${basePath}/icon.png`
  }
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Rushank Kamatagi",
  alternateName: "Rushank",
  url: `${siteUrl}/en/`,
  image: `${siteUrl}/rushank.jpeg`,
  jobTitle: "Electronics & Communication Engineering Student | Embedded Systems & IoT Developer",
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "BLDEA's V.P. Dr. P.G.H. College of Engineering & Technology",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Vijayapura",
    addressRegion: "Karnataka",
    addressCountry: "IN",
  },
  email: "mailto:rushankrk63@gmail.com",
  sameAs: [
    "https://linkedin.com/in/rushank-k-b11213287",
    "https://github.com/Rush30115",
    "https://www.instagram.com/rushank3011/",
    "https://x.com/rushank3011",
    "https://www.youtube.com/@rushank3011",
  ],
  knowsAbout: [
    "Embedded Systems",
    "ESP32",
    "ESP-IDF",
    "FreeRTOS",
    "VLSI",
    "Digital Logic",
    "IoT",
    "Python",
    "Next.js",
  ],
};

export function generateStaticParams() {
  return [{ lang: 'en' }];
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!isValidLocale(lang)) {
    notFound();
  }

  const [dictionary, contents, shared] = await Promise.all([
    getDictionary(lang),
    getContents(lang),
    getSharedData(),
  ]);

  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${inter.variable} ${syne.variable} font-sans bg-background text-foreground antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <LanguageProvider lang={lang} dictionary={dictionary} contents={contents} shared={shared}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
          >
            <CustomCursor />
            <Preloader />
            <SmoothScroll>
              <Navbar />
              {children}
            </SmoothScroll>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
