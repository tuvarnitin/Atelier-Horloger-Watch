"use client";

import type { ReactNode } from "react";
import { goToSection } from "@/lib/watch/controls";

/** Anchor that scrolls through the smooth-scroll layer and understands pinned sections. */
export function SectionLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`#${id}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        goToSection(id);
      }}
    >
      {children}
    </a>
  );
}
