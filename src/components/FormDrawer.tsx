import Link from "next/link";
import type { ReactNode } from "react";

export default function FormDrawer({
  title,
  backHref,
  children,
}: {
  title: string;
  backHref: string;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40 bg-[#210e0a]/55 backdrop-blur-xs">
      <div className="ml-auto flex h-full w-full max-w-[480px] flex-col overflow-y-auto border-l border-border bg-bg text-text">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-bg px-6 py-4">
          <h1 className="font-cal text-[28px] font-normal tracking-[-0.02em] text-text">{title}</h1>
          <Link
            href={backHref}
            className="rounded-full border border-black/25 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-text hover:bg-black/5"
          >
            Close
          </Link>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}
