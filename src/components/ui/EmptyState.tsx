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
    <div className="border border-border bg-surface px-4 py-10">
      <h2 className="text-[19px] leading-[1.2] tracking-[-0.48px] text-text">{heading}</h2>
      {body ? <p className="mt-2 max-w-md text-[14px] text-text-muted">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
