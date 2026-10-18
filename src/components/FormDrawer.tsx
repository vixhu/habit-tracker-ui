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
    <div className="fixed inset-0 z-40 bg-[rgba(26,26,26,0.35)]">
      <div className="ml-auto flex h-full w-full max-w-[480px] flex-col overflow-y-auto border-l border-border bg-bg">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-bg px-5 py-4">
          <h1 className="text-[28px] font-normal tracking-[-0.02em]">{title}</h1>
          <Link href={backHref} className="text-[14px] text-text-muted">
            Close
          </Link>
        </div>
        <div className="px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
