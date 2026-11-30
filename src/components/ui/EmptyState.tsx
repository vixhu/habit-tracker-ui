import type { ReactNode } from "react";

export default function EmptyState({
  heading,
  body,
  action,
}: {
  heading: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[10px] border border-border bg-surface px-6 py-10">
      <h2 className="font-cal text-[24px] font-normal tracking-[-0.02em] text-text">{heading}</h2>
      {body ? <p className="mt-2 max-w-md text-[14px] leading-[1.55] text-text-muted">{body}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
