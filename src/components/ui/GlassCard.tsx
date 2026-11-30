import type { ReactNode } from "react";

export default function GlassCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[10px] bg-[#141414] p-6 text-white">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#777777]">
          {title}
        </p>
        <span className="rounded-full border border-white/25 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#e5e5e5]">
          Dark
        </span>
      </div>
      <div className="mt-4 border-t border-white/15 pt-4">{children}</div>
    </section>
  );
}
