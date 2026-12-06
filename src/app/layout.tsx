import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource/hind-siliguri/bengali-400.css";
import "@fontsource/hind-siliguri/bengali-500.css";
import "@fontsource/hind-siliguri/bengali-600.css";
import "@fontsource/hind-siliguri/bengali-700.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "Khalid’s Dreams — Projects & Ventures", template: "%s | Khalid’s Dreams" },
  description: "The approved public portfolio and private management workspace for Khalid’s Dreams agricultural projects.",
  robots: { index: true, follow: true },
  icons: { icon: "/brand.svg" },
  openGraph: { type: "website", siteName: "Khalid’s Dreams", images: ["/images/architecture-field.jpg"] },
};

export const viewport: Viewport = {
  width: "device-width", initialScale: 1, themeColor: "#023926",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="bn"><body>{children}</body></html>;
}
