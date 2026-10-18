export default function Checkbox({
  checked,
  label,
  disabled,
  onChange,
}: {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange?: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className="flex h-7 w-7 shrink-0 items-center justify-center"
    >
      <span className="relative block h-[18px] w-[18px] border border-border bg-surface" style={{ borderRadius: 2 }}>
        <span
          className="absolute inset-0 bg-primary"
          style={{
            borderRadius: 2,
            transform: checked ? "scale(1)" : "scale(0)",
            transition: "transform var(--duration-check) var(--ease)",
          }}
        />
        {checked ? (
          <svg viewBox="0 0 20 20" className="relative h-full w-full text-on-primary" aria-hidden="true">
            <path d="M5 10.5 8.2 14 15 6" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        ) : null}
      </span>
    </button>
  );
}
