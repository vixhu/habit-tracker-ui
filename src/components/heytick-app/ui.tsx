"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode, type Ref } from "react";

const COYOTE_MS = 120;

function pointerInside(event: PointerEvent<HTMLButtonElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  );
}

export function useCoyote(onFire: () => void, holdFocus = false) {
  const insideAt = useRef(0);
  const handled = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    handled.current = false;
    insideAt.current = performance.now();
    if (holdFocus) event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (pointerInside(event)) insideAt.current = performance.now();
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    handled.current = true;
    const inside = pointerInside(event);
    const slipped = performance.now() - insideAt.current <= COYOTE_MS;
    if (inside || slipped) onFire();
  }

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    if (handled.current) {
      event.preventDefault();
      return;
    }
    onFire();
  }

  return { onPointerDown, onPointerMove, onPointerUp, onClick };
}

export function Window({
  title,
  children,
  className = "",
  bodyClassName = "",
  bare = false,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  bare?: boolean;
}) {
  return (
    <section className={`os-window overflow-hidden ${className}`}>
      {bare ? null : (
        <div className="os-titlebar flex shrink-0 items-center gap-2 px-3 py-2">
          <span className="h-3 w-3 rounded-full border border-stone-900 bg-red-400" />
          <span className="h-3 w-3 rounded-full border border-stone-900 bg-yellow-300" />
          <span className="h-3 w-3 rounded-full border border-stone-900 bg-emerald-400" />
          {title ? <span className="font-mono-retro ml-1 truncate text-xs font-semibold text-stone-700">{title}</span> : null}
        </div>
      )}
      <div className={`p-4 sm:p-5 ${bodyClassName}`}>{children}</div>
    </section>
  );
}

export function Check({
  on,
  label,
  onToggle,
  impact = false,
}: {
  on: boolean;
  label: string;
  onToggle: () => void;
  impact?: boolean;
}) {
  const coyote = useCoyote(onToggle);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={on ? `Uncheck ${label}` : `Check ${label}`}
      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-[#1c1917] ${impact || on ? "bg-[#fde047]" : "bg-white"} ${impact ? "check-impact" : ""}`}
      {...coyote}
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
  iconClose = true,
  barTitle,
  panelClassName = "",
  bodyClassName,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  panelRef?: Ref<HTMLDivElement>;
  wide?: boolean;
  showClose?: boolean;
  iconClose?: boolean;
  barTitle?: string;
  panelClassName?: string;
  bodyClassName?: string;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const closeButton = iconClose ? (
    <button type="button" aria-label="Close" className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-[#1c1917] bg-white" onClick={onClose}>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </button>
  ) : (
    <button type="button" className="font-mono-retro shrink-0 text-[11px] underline" onClick={onClose}>
      close
    </button>
  );
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1c1917]/35 p-4 sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={panelRef} role="dialog" aria-modal="true" aria-label={dialogLabel(title)} className={`os-window flex w-full flex-col overflow-hidden ${wide ? "max-w-xl" : "max-w-md"} ${panelClassName}`}>
        {showClose ? (
          <div className="os-titlebar flex items-center gap-3 px-3 py-2">
            {barTitle ? (
              <span className="min-w-0 flex-1 truncate text-[16px] text-[#1c1917]" style={{ fontWeight: 700 }}>
                {barTitle}
              </span>
            ) : (
              <span className="flex-1" />
            )}
            {closeButton}
          </div>
        ) : null}
        <div className={bodyClassName ?? (showClose ? "bg-white p-4" : "bg-white px-4 py-7")}>{children}</div>
      </div>
    </div>
  );
}
