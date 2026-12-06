import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ReviewShell } from "@/components/review-shell";
import "@fontsource-variable/inter";
import "@fontsource/hind-siliguri/bengali-400.css";
import "@fontsource/hind-siliguri/bengali-500.css";
import "@fontsource/hind-siliguri/bengali-600.css";
import "@fontsource/hind-siliguri/bengali-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Architecture Review | Khalid’s Dreams", template: "%s | Khalid’s Dreams" },
  description: "Sprint 0 architecture review for the Khalid’s Dreams Business Management System.",
  robots: { index: false, follow: false },
  icons: { icon: "/brand.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body><ReviewShell>{children}</ReviewShell></body>
    </html>
  );
}
