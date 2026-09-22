import type { HTMLAttributes } from "react";

export default function Card(props: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`card-shadow rounded-[2px] border border-border bg-surface ${props.className ?? ""}`}
    />
  );
}
