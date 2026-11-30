import type { HTMLAttributes } from "react";

export default function Card(props: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`rounded-[10px] border border-border bg-surface ${props.className ?? ""}`}
    />
  );
}
