import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/readex-pro";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://nuv-aesthetic-clinic.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NUV Aesthetics — Precision Dermatology, Laser & Aesthetic Care",
    template: "%s — NUV Aesthetics",
  },
  description:
    "NUV Aesthetics is a doctor-led laser, dermatology and aesthetic clinic concept by NUV® Studio. Considered protocols, medical-grade technology and quietly precise care — under NUV® Studio.",
  applicationName: "NUV Aesthetics",
  keywords: [
    "NUV Aesthetics",
    "laser hair removal",
    "pico laser",
    "dermatology clinic",
    "dermal fillers",
    "Botox",
    "medical facials",
    "aesthetic clinic",
  ],
  authors: [{ name: "NUV® Studio" }],
  openGraph: {
    title: "NUV Aesthetics — Precision Dermatology, Laser & Aesthetic Care",
    description:
      "Doctor-led laser, dermatology and aesthetic care. A calm, evidence-first clinic under NUV® Studio.",
    type: "website",
    locale: "en_US",
    siteName: "NUV Aesthetics",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "NUV Aesthetics — Clinic for Aesthetics and Dermatology",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NUV Aesthetics — Precision Dermatology, Laser & Aesthetic Care",
    description:
      "Doctor-led laser, dermatology and aesthetic care. A calm, evidence-first clinic under NUV® Studio.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4E6CD",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
