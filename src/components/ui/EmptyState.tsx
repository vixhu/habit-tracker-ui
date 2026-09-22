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
    <div className="rounded-xl border border-[#e5e3df] bg-[#fafaf9] px-6 py-10">
      <h2 className="text-lg font-semibold text-text">{heading}</h2>
      {body ? <p className="mt-2 max-w-md text-[14px] text-text-muted">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
