import { ArrowLeft, Sprout } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-[#f6f8f5] px-4 py-12 text-[#192a22]">
      <section className="w-full max-w-md rounded-2xl border border-[#dfe9e0] bg-white p-7 text-center shadow-[0_12px_32px_#143c260d]">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-[#eaf4eb] text-[#0b6547]">
          <Sprout size={24} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <p className="mt-4 font-mono text-[11px] font-bold uppercase tracking-[.14em] text-[#5c7867]">404 · Not found</p>
        <h1 className="mt-2 text-[22px] font-semibold tracking-[-.03em] text-[#172e21]">পেজটি খুঁজে পাওয়া যায়নি</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#5c6d63]">
          আপনি যে পেজটি খুঁজছেন তা সরানো হয়েছে, ব্যক্তিগত হিসেবে লুকানো রয়েছে অথবা লিংকটি সঠিক নয়।
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b5b40] px-4 py-2 text-[12.5px] font-bold text-white hover:bg-[#08452f]">
            <ArrowLeft size={14} aria-hidden="true" />হোমপেজে ফিরুন
          </Link>
          <Link href="/projects" className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#31513d] hover:bg-[#f4f8f4]">
            প্রকল্প দেখুন
          </Link>
        </div>
      </section>
    </main>
  );
}
