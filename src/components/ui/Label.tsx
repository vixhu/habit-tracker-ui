import type { LabelHTMLAttributes } from "react";

export default function Label(props: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label {...props} className={`mb-2 block text-[14px] text-text ${props.className ?? ""}`} />;
}
