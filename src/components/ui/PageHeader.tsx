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
    <header className="mb-10 border-b border-border pb-6">
      {badge ? (
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-block rounded-full border border-black/25 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-text">
            {badge}
          </span>
        </div>
      ) : null}
      <div className="flex items-start justify-between gap-8">
        <h1 className="max-w-[14ch] font-cal text-[40px] font-normal leading-[1.05] tracking-[-0.02em] text-text md:text-[52px]">
          {title}
        </h1>
        {description ? (
          <p className="hidden max-w-[260px] pt-2 text-right text-[14px] leading-[1.55] text-text-muted sm:block">
            {description}
          </p>
        ) : null}
      </div>
      {description ? <p className="mt-3 max-w-[360px] text-[14px] leading-[1.55] text-text-muted sm:hidden">{description}</p> : null}
      {aside ? <div className="mt-5">{aside}</div> : null}
    </header>
  );
}
