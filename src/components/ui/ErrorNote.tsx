export default function ErrorNote({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg border border-[#f3b4b4] bg-[#fdecec] px-4 py-3 text-[14px] text-[#e03131]">
      {children}
    </p>
  );
}
