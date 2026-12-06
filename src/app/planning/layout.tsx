import type { ReactNode } from "react";
import { ReviewShell } from "@/components/review-shell";

export default function PlanningLayout({ children }: { children: ReactNode }) {
  return <ReviewShell>{children}</ReviewShell>;
}
