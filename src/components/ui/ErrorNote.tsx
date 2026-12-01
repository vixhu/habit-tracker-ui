export default function ErrorNote({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="rounded-[14px] border-2 border-[#1c1917] bg-[#fecaca] px-4 py-3 text-[14px] text-[#1c1917] shadow-[3px_3px_0_#1c1917]"
    >
      {children}
    </p>
  );
}
