import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

const field =
  "w-full rounded-xl border-2 border-[#1c1917] bg-white px-3.5 text-[15px] text-[#1c1917] shadow-[3px_3px_0_#1c1917] outline-none placeholder:text-stone-400 focus:bg-[#fffdf2]";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${field} h-11 ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${field} min-h-24 py-2.5 ${props.className ?? ""}`} />;
}
