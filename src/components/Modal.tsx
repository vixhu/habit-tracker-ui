"use client";

import type { ReactNode } from "react";

export default function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/20 p-4 sm:items-center" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="card-shadow w-full max-w-[420px] rounded-[2px] border border-border bg-white p-4"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-[19px] leading-[1.2] tracking-[-0.48px]">{title}</h2>
          <button type="button" onClick={onClose} className="min-h-11 px-2 text-[14px] text-text-muted">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
