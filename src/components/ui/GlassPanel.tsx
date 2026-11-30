export default function GlassPanel({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <section className="mb-10 rounded-[10px] border border-[#e7e1d8] bg-white p-5 text-[#1a1412]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#783525]">
          {title}
        </p>
        <span className="rounded-full border border-[#e6beb3] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#a94b34]">
          Summary
        </span>
      </div>
      <div>
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4 border-t border-[#eedcd7] py-3 text-[14px]"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#783525]">{row.label}</span>
            <span className="font-medium text-[#1a1412]">{row.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
