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
    <div className="rounded-[14px] border-2 border-[#1c1917] bg-white px-6 py-8 shadow-[4px_4px_0_#1c1917]">
      <h2 className="font-hand text-[36px] lowercase leading-none text-[#1c1917]">{heading}</h2>
      {body ? <p className="mt-2 max-w-md text-[14px] leading-[1.55] text-stone-600">{body}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
