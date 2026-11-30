export default function StatCell({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="border-b border-r border-border bg-surface p-5 transition-colors hover:bg-black/5">
      <p className={`font-cal text-[32px] font-normal leading-none tracking-[-0.02em] ${accent ? "text-accent" : "text-text"}`}>
        {value}
      </p>
      <p className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">{label}</p>
    </div>
  );
}
