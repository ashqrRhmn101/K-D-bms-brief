import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource/hind-siliguri/bengali-400.css";
import "@fontsource/hind-siliguri/bengali-500.css";
import "@fontsource/hind-siliguri/bengali-600.css";
import "@fontsource/hind-siliguri/bengali-700.css";
import "./globals.css";

function safeSiteUrl() {
  const raw = process.env.SITE_URL?.trim();
  if (raw) {
    try {
      return new URL(raw);
    } catch {
      /* fallback below */
    }
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: safeSiteUrl(),
  title: { default: "Khalid’s Dreams — Projects & Ventures", template: "%s | Khalid’s Dreams" },
  description: "The approved public portfolio and private management workspace for Khalid’s Dreams agricultural projects.",
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
      { url: "/brand.svg", type: "image/svg+xml" },
    ],
  },
  openGraph: { type: "website", siteName: "Khalid’s Dreams", images: ["/images/architecture-field.jpg"] },
};

export const viewport: Viewport = {
  width: "device-width", initialScale: 1, themeColor: "#023926",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="bn"><body>{children}</body></html>;
}
