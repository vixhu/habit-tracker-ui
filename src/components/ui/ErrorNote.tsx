export default function ErrorNote({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="rounded-[10px] border border-[#f4f0ef]/40 bg-[#210e0a] px-4 py-3 text-[14px] text-[#f4f0ef]"
    >
      {children}
    </p>
  );
}
