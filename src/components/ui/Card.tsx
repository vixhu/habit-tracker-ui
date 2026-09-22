import type { HTMLAttributes } from "react";

export default function Card(props: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={`card-shadow rounded-xl border border-[#e5e3df] bg-white ${props.className ?? ""}`}
    />
  );
}
