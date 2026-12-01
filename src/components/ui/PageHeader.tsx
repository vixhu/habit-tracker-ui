import type { ReactNode } from "react";

export default function PageHeader({
  title,
  description,
  aside,
  badge,
}: {
  title: string;
  description?: string;
  aside?: ReactNode;
  badge?: string;
}) {
  return (
    <header className="mb-6">
      {badge ? <p className="font-mono text-[11px] lowercase text-stone-500">{badge}.txt</p> : null}
      <div className="mt-1 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <h1 className="font-hand text-[44px] lowercase leading-none text-[#1c1917] md:text-[56px]">{title}</h1>
        {description ? <p className="pb-1 font-mono text-[12px] text-stone-600">{description}</p> : null}
      </div>
      {aside ? <div className="mt-4">{aside}</div> : null}
    </header>
  );
}
