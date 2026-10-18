import type { ReactNode } from "react";
import AnimatedGround from "@/components/ui/AnimatedGround";

export default function GlassCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="relative min-h-[440px] overflow-hidden">
      <AnimatedGround />
      <div className="relative flex min-h-[440px] items-end p-4">
        <div
          className="w-full border border-border px-4 pb-4 pt-3 text-text"
          style={{ background: "rgba(247,245,239,0.96)" }}
        >
          <p className="text-[13px]">{title}</p>
          <div className="mt-3 border-t border-border pt-3">{children}</div>
        </div>
      </div>
    </section>
  );
}
