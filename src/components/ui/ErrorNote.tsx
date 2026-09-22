export default function ErrorNote({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p role="alert" className="border border-border bg-white px-3 py-2 text-[14px] text-text">
      {children}
    </p>
  );
}
