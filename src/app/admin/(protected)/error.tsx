"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto my-8 max-w-lg rounded-2xl border border-[#efcfcc] bg-white p-6 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-xl bg-[#fdf2f1] text-[#933c3a]">
        <AlertTriangle size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <h1 className="mt-3 text-[18px] font-semibold text-[#1b3325]">ডাটা লোড করা যায়নি</h1>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5f7365]">
        Could not load this admin module. ডেটাবেস সংযোগ ও মাইগ্রেশন যাচাই করে পুনরায় চেষ্টা করুন।
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b5b40] px-3.5 py-2 text-[12px] font-bold text-white hover:bg-[#08452f]">
          <RotateCcw size={13} aria-hidden="true" />আবার চেষ্টা করুন
        </button>
        <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#385444]">
          ড্যাশবোর্ডে ফিরুন
        </Link>
      </div>
    </section>
  );
}
