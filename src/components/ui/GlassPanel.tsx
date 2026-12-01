export default function GlassPanel({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <section className="mb-6 overflow-hidden rounded-[14px] border-2 border-[#1c1917] bg-white text-[#1c1917] shadow-[4px_4px_0_#1c1917]">
      <div className="border-b-2 border-[#1c1917] bg-[#f5f4f0] px-3 py-2">
        <p className="font-mono text-[11px] lowercase text-stone-600">{title}.txt</p>
      </div>
      <div className="px-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 border-b border-stone-200 py-3 text-[14px] last:border-b-0">
            <span className="font-mono text-[11px] lowercase text-stone-500">{row.label}</span>
            <span className="font-bold">{row.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
