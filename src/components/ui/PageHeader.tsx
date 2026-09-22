import type { ReactNode } from "react";

export default function PageHeader({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-[32px] font-medium leading-none tracking-[-0.8px] text-text">{title}</h1>
      {aside}
    </header>
  );
}
