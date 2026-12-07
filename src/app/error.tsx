"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center bg-[#f6f8f5] px-4 py-12 text-[#192a22]">
      <section className="w-full max-w-md rounded-2xl border border-[#eedfc3] bg-white p-7 text-center shadow-[0_12px_32px_#143c260d]">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-[#fcf3e1] text-[#9b5f1c]">
          <AlertTriangle size={23} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-[20px] font-semibold tracking-[-.02em] text-[#172e21]">সাময়িক একটি ত্রুটি ঘটেছে</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-[#5c6d63]">
          Something went wrong while loading this page. নিরাপত্তার কারণে বিস্তারিত তথ্য এখানে দেখানো হচ্ছে না। আবার চেষ্টা করুন।
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b5b40] px-4 py-2 text-[12.5px] font-bold text-white hover:bg-[#08452f]">
            <RotateCcw size={14} aria-hidden="true" />আবার চেষ্টা করুন
          </button>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#31513d] hover:bg-[#f4f8f4]">
            হোমপেজ
          </Link>
        </div>
      </section>
    </main>
  );
}
