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
    <div className="fixed inset-0 z-40 bg-[#1c1917]/35">
      <div className="ml-auto flex h-full w-full max-w-[480px] flex-col overflow-y-auto border-l-2 border-[#1c1917] bg-[#faf9f6] text-[#1c1917] shadow-[-6px_0_0_#1c1917]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-[#1c1917] bg-[#f5f4f0] px-5 py-3">
          <h1 className="font-hand text-[32px] leading-none text-[#1c1917]">{title}</h1>
          <Link
            href={backHref}
            className="rounded-xl border-2 border-[#1c1917] bg-white px-3 py-1 font-mono text-[11px] text-[#1c1917] shadow-[2px_2px_0_#1c1917]"
          >
            close
          </Link>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}
