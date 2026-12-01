"use client";

import type { ReactNode, Ref } from "react";

export function Window({
  title,
  children,
  className = "",
  bodyClassName = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`os-window overflow-hidden ${className}`}>
      <div className="os-titlebar flex items-center gap-2 px-3 py-2">
        <span className="h-3 w-3 rounded-full border border-stone-900 bg-red-400" />
        <span className="h-3 w-3 rounded-full border border-stone-900 bg-yellow-300" />
        <span className="h-3 w-3 rounded-full border border-stone-900 bg-emerald-400" />
        {title ? <span className="font-mono-retro ml-1 truncate text-xs font-semibold text-stone-700">{title}</span> : null}
      </div>
      <div className={`p-4 sm:p-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

export function Check({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={on ? `Uncheck ${label}` : `Check ${label}`}
      onClick={onToggle}
      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-[#1c1917] ${on ? "bg-[#fde047]" : "bg-white"}`}
    >
      {on ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path d="M20 6 9 17 4 12" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </button>
  );
}

export function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-stone-900 ${on ? "bg-emerald-500" : "bg-stone-300"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full border-2 border-[#1c1917] bg-white ${on ? "left-5" : "left-0.5"}`} />
    </button>
  );
}

function dialogLabel(title: string) {
  const plain = title.replace(/\.txt$/i, "").replace(/-/g, " ").trim();
  return plain || "Dialog";
}

export function Sheet({
  title,
  onClose,
  children,
  panelRef,
  wide = false,
  showClose = true,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  panelRef?: Ref<HTMLDivElement>;
  wide?: boolean;
  showClose?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1c1917]/35 p-4 sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label={dialogLabel(title)} className={`os-window w-full overflow-hidden ${wide ? "max-w-xl" : "max-w-md"}`}>
        {showClose ? (
          <div className="os-titlebar flex items-center justify-end px-3 py-2">
            <button type="button" className="font-mono-retro text-[11px] underline" onClick={onClose}>
              close
            </button>
          </div>
        ) : null}
        <div className={showClose ? "bg-white p-4" : "bg-white px-4 py-7"}>{children}</div>
      </div>
    </div>
  );
}
