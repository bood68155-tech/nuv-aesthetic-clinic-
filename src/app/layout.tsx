import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://nuv-aesthetics.ch";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NUV Aesthetics — Precision Dermatology, Laser & Aesthetic Care",
    template: "%s — NUV Aesthetics",
  },
  description:
    "NUV Aesthetics is a doctor-led laser, dermatology and aesthetic clinic in Zürich. Considered protocols, medical-grade technology and quietly precise care — under NUV® Studio.",
  applicationName: "NUV Aesthetics",
  keywords: [
    "NUV Aesthetics",
    "laser hair removal Zürich",
    "pico laser",
    "dermatology clinic",
    "dermal fillers",
    "Botox",
    "medical facials",
    "aesthetic clinic Zürich",
  ],
  authors: [{ name: "NUV® Studio" }],
  openGraph: {
    title: "NUV Aesthetics — Precision Dermatology, Laser & Aesthetic Care",
    description:
      "Doctor-led laser, dermatology and aesthetic care. A calm, evidence-first clinic under NUV® Studio.",
    type: "website",
    locale: "en_CH",
    siteName: "NUV Aesthetics",
    images: [
      {
        url: "/images/hero-treatment.webp",
        width: 1800,
        height: 1350,
        alt: "A calm medical facial treatment at NUV Aesthetics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NUV Aesthetics — Precision Dermatology, Laser & Aesthetic Care",
    description:
      "Doctor-led laser, dermatology and aesthetic care. A calm, evidence-first clinic under NUV® Studio.",
    images: ["/images/hero-treatment.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F5F0",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
