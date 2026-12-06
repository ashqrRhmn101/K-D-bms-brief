"use client";
import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return <button type="button" onClick={() => window.print()} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[#d8e4da] bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-[#385444] hover:border-[#a9c7b1]"><Printer size={13} aria-hidden="true" />{label}</button>;
}
