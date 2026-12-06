import type { ReactNode } from "react";
import { DemoBanner, SiteFooter, SiteHeader } from "@/components/site/site-chrome";
import { getLang } from "@/lib/i18n";
import { headers } from "next/headers";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  const pathname = (await headers()).get("x-pathname") ?? "/";
  return (
    <div lang={lang} className="flex min-h-svh flex-col bg-[#fbfcfa]">
      <DemoBanner />
      <SiteHeader returnTo={pathname} />
      <main id="main-content" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
