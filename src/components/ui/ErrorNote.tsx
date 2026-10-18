export default function ErrorNote({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-[2px] border border-[#c9a3a3] bg-[#f3e6e2] px-4 py-3 text-[14px] text-[#8f2d2d]">
      {children}
    </p>
  );
}
