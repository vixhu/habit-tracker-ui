import type { ReactNode } from "react";

export default function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 flex items-center gap-2 text-[12px] text-text">
      <span className="inline-block h-1.5 w-1.5 bg-primary" aria-hidden="true" />
      {children}
    </p>
  );
}
