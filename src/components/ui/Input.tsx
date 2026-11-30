import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

const field =
  "w-full rounded-[6px] border border-border bg-white px-3.5 text-[15px] text-text outline-none transition-colors placeholder:text-text-muted hover:border-black/30 focus:border-[#1a1412]";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${field} h-11 ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${field} min-h-24 py-2.5 ${props.className ?? ""}`} />;
}
