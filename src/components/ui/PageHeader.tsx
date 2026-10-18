import type { ReactNode } from "react";

export default function PageHeader({
  title,
  description,
  aside,
}: {
  title: string;
  description?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="mb-8">
      <div className="flex items-start justify-between gap-8">
        <h1 className="max-w-[14ch] text-[44px] font-normal leading-[1.02] tracking-[-0.02em] text-text md:text-[56px]">
          {title}
        </h1>
        {description ? (
          <p className="hidden max-w-[240px] pt-3 text-right text-[14px] leading-snug text-text-muted sm:block">
            {description}
          </p>
        ) : null}
      </div>
      {description ? <p className="mt-3 max-w-[360px] text-[14px] text-text-muted sm:hidden">{description}</p> : null}
      {aside ? <div className="mt-5">{aside}</div> : null}
    </header>
  );
}
