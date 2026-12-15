import React from "react";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

// This is needed for the fonts
const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Quiniela del Día · Agencia Cuca",
  description:
    "Consulta los resultados de la quiniela de hoy en Agencia Cuca: Ciudad, Provincia, Córdoba, Santa Fe, Entre Ríos y Montevideo.",
  generator: "v0.app",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "Quiniela del Día · Agencia Cuca",
    description:
      "Resultados de la quiniela de hoy: Ciudad, Provincia, Córdoba, Santa Fe, Entre Ríos y Montevideo.",
    locale: "es_AR",
    type: "website",
    images: [
      {
        url: "/og-agencia-cuca.png",
        width: 1200,
        height: 630,
        alt: "Agencia Cuca, quiniela del día, desde 2004",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quiniela del Día · Agencia Cuca",
    description:
      "Resultados de la quiniela de hoy: Ciudad, Provincia, Córdoba, Santa Fe, Entre Ríos y Montevideo.",
    images: ["/og-agencia-cuca.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
