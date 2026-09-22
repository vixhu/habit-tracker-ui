import type { ReactNode } from "react";

export default function PageHeader({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.5px] text-text md:text-[36px]">{title}</h1>
      {aside}
    </header>
  );
}
