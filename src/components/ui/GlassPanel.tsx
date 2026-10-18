import AnimatedGround from "@/components/ui/AnimatedGround";

export default function GlassPanel({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <section className="relative mb-10 min-h-[300px] overflow-hidden">
      <AnimatedGround />
      <div className="relative flex min-h-[300px] items-center justify-center p-6">
        <div
          className="w-full max-w-[400px] border border-border px-5 pb-2 pt-4 text-text"
          style={{ background: "rgba(247,245,239,0.96)" }}
        >
          <p className="mb-1 text-[13px]">{title}</p>
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 border-t border-border py-3 text-[14px]"
            >
              <span>{row.label}</span>
              <span>{row.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
