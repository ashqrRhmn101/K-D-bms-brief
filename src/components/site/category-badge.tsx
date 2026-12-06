import { Beef, Bird, Fish, Hexagon, Sprout, Wheat } from "lucide-react";
import type { ReactNode } from "react";

export const categoryIcons: Record<string, typeof Sprout> = { rice: Wheat, cattle: Beef, poultry: Bird, fish: Fish, honey: Hexagon, other: Sprout };

export function CategoryBadge({ code, children }: { code: string; children: ReactNode }) {
  const Icon = categoryIcons[code] ?? Sprout;
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf4eb] px-2.5 py-1 text-[11px] font-bold text-[#246a4b]"><Icon size={12} strokeWidth={2} aria-hidden="true" />{children}</span>;
}
