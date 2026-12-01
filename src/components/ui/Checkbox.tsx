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
      className="flex h-8 w-8 shrink-0 items-center justify-center"
    >
      <span
        className={`grid h-7 w-7 place-items-center rounded-lg border-2 border-[#1c1917] shadow-[2px_2px_0_#1c1917] ${checked ? "bg-[#fde047]" : "bg-white"}`}
      >
        {checked ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path d="M20 6 9 17 4 12" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </span>
    </button>
  );
}
