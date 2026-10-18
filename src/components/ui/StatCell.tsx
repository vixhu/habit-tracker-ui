export default function StatCell({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="border-b border-r border-border bg-surface p-4 transition-colors hover:border-text">
      <p className={`text-[28px] font-normal leading-none tracking-[-0.02em] ${accent ? "text-accent" : "text-text"}`}>{value}</p>
      <p className="mt-2 text-[12px] text-text-muted">{label}</p>
    </div>
  );
}
